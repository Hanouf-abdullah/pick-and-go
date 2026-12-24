"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { getItem, menuItems } from "@/data/menu";
import { seedOrders } from "@/data/seed";
import {
  POINTS_PER_ORDER,
  REDEEM_POINTS,
  REDEEM_VALUE_SAR,
  STARTING_POINTS,
} from "@/lib/constants";
import { isFirebaseConfigured } from "@/lib/firebase";
import { setFrictionUser } from "@/lib/friction";
import { nextOrderNumber } from "@/lib/orders";
import { loadAccount, pushChanges, type RemoteAccount } from "@/lib/remote";
import { restoreState } from "@/lib/restore";
import type { CancelSource, CartLine, MenuItem, Order, PaymentMethod, User } from "@/types";

const STORAGE_KEY = "pickgo-state-v3";

interface PersistedState {
  user: User | null;
  pendingUser: User | null;
  /** Who the saved cart, points and orders belong to. */
  account: User | null;
  cafeteriaId: string | null;
  cart: CartLine[];
  pickupTime: string | null;
  redeem: boolean;
  points: number;
  orders: Order[];
}

const initialState = (): PersistedState => ({
  user: null,
  pendingUser: null,
  account: null,
  cafeteriaId: null,
  cart: [],
  pickupTime: null,
  redeem: false,
  points: STARTING_POINTS,
  orders: [],
});

export type AddResult = "added" | "conflict" | "out-of-stock";

interface Store extends PersistedState {
  hydrated: boolean;
  /** True while the account is being read from Firestore. */
  syncing: boolean;
  /** Set when Firestore could not be reached; the app keeps working on local data. */
  syncError: string | null;
  retrySync: () => void;
  cartItems: Array<{ item: MenuItem; qty: number }>;
  cartCount: number;
  subtotal: number;
  discount: number;
  total: number;
  prepMinutes: number;
  canRedeem: boolean;
  login: (email: string) => void;
  register: (user: User) => void;
  verify: () => void;
  logout: () => void;
  addToCart: (itemId: string, qty?: number, replace?: boolean) => AddResult;
  setQty: (itemId: string, qty: number) => void;
  setPickupTime: (t: string | null) => void;
  setRedeem: (v: boolean) => void;
  placeOrder: (payment: PaymentMethod) => Order;
  reorder: (orderId: string) => { added: number; skipped: string[] };
  markCollected: (orderId: string) => void;
  spendPoints: (cost: number) => void;
  cancelOrder: (orderId: string, by: CancelSource) => void;
}

const StoreContext = createContext<Store | null>(null);

function nameFromEmail(email: string) {
  const local = email.split("@")[0] ?? "Student";
  const word = local.split(/[._-]/)[0] || "Student";
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/** A different account never sees the previous account's cart, points or orders. */
function signIn(s: PersistedState, user: User): PersistedState {
  const base =
    s.account && s.account.email !== user.email
      ? { ...initialState(), orders: seedOrders(Date.now()) }
      : s;
  return { ...base, user, account: user };
}

const LOAD_ERROR = "Can't reach the server. Showing the data saved on this device.";
const SAVE_ERROR = "Couldn't save to the server. Your changes are kept on this device and will sync when you're back online.";

/** What Firestore is known to hold for the signed-in user (nothing is sent until it is loaded). */
interface Synced {
  email: string;
  points: number;
  /** order id -> closed (collected or cancelled) */
  orders: Map<string, boolean>;
}

/**
 * Combines the Firestore copy with this device's copy. Firestore wins, but
 * orders that exist only here (placed while offline, or before Firestore was
 * added) are kept, with their points effect, and are uploaded afterwards.
 */
function mergeRemote(s: PersistedState, remote: RemoteAccount): PersistedState {
  let points = remote.points;
  const remoteIds = new Set(remote.orders.map((o) => o.id));
  const orders = remote.orders.map((o) => {
    const local = s.orders.find((l) => l.id === o.id);
    if (local?.collected && !o.collected) {
      points += o.pointsEarned;
      return { ...o, collected: true };
    }
    if (local?.cancelled && !o.cancelled) {
      points += o.pointsRedeemed;
      return { ...o, cancelled: true, cancelledBy: local.cancelledBy };
    }
    return o;
  });
  for (const o of s.orders) {
    // Old localStorage seed orders were replaced by the copies stored in Firestore.
    if (remoteIds.has(o.id) || o.id.startsWith("seed-")) continue;
    orders.push(o);
    points += (o.collected ? o.pointsEarned : 0) - (o.cancelled ? 0 : o.pointsRedeemed);
  }
  orders.sort((a, b) => b.placedAt - a.placedAt);
  const user = s.user ? { ...s.user, name: remote.name ?? s.user.name } : s.user;
  return { ...s, user, account: user, points: Math.max(0, points), orders };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(initialState);
  const [hydrated, setHydrated] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncTick, setSyncTick] = useState(0);
  const stateRef = useRef(state);
  const syncRun = useRef(0);
  const synced = useRef<Synced | null>(null);

  useEffect(() => {
    stateRef.current = state;
  });

  // Load saved state once in the browser.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const saved = raw ? restoreState(raw) : null;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from storage
      setState({ ...initialState(), orders: seedOrders(Date.now()), ...saved });
    } catch {
      /* storage unavailable or unreadable — keep defaults */
      setState({ ...initialState(), orders: seedOrders(Date.now()) });
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state, hydrated]);

  // If another tab logs out or switches account, this tab's copy is stale and
  // must not be written back: reload it from storage.
  const sessionEmail = state.user?.email ?? null;
  useEffect(() => {
    if (!hydrated) return;
    const sync = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY && e.key !== null) return;
      let email: string | null = null;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        email = (raw ? restoreState(raw)?.user?.email : null) ?? null;
      } catch {
        /* unreadable storage counts as logged out */
      }
      if (email !== sessionEmail) window.location.reload();
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [hydrated, sessionEmail]);

  // ── Firestore ──────────────────────────────────────────────────────────
  // localStorage (above) stays as the backup. Firestore is read once when a
  // session starts (login, verify, or a page reload while signed in) and every
  // later change to orders or points is sent to it. A Firestore failure only
  // sets `syncError`; it never stops the app.
  useEffect(() => {
    setFrictionUser(sessionEmail);
  }, [sessionEmail]);

  const pullRemote = useCallback(async (user: User) => {
    if (!isFirebaseConfigured) return;
    const run = ++syncRun.current;
    synced.current = null;
    setSyncing(true);
    try {
      const remote = await loadAccount(user);
      if (run !== syncRun.current) return; // signed out or switched account meanwhile
      synced.current = {
        email: user.email,
        points: remote.points,
        orders: new Map(remote.orders.map((o) => [o.id, Boolean(o.collected || o.cancelled)] as [string, boolean])),
      };
      setState((s) => (s.user?.email === user.email ? mergeRemote(s, remote) : s));
      setSyncError(null);
    } catch {
      if (run === syncRun.current) setSyncError(LOAD_ERROR);
    } finally {
      if (run === syncRun.current) setSyncing(false);
    }
  }, []);

  useEffect(() => {
    if (!hydrated || !sessionEmail) return;
    const user = stateRef.current.user;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- starts the Firestore read for this session
    if (user) void pullRemote(user);
  }, [hydrated, sessionEmail, pullRemote]);

  // Sends whatever differs from what Firestore already has: new orders
  // (placeOrder), orders that became collected (markCollected) and a changed
  // points balance (placeOrder with points, markCollected, spendPoints).
  useEffect(() => {
    const known = synced.current;
    const user = state.user;
    if (!hydrated || !user || !known || known.email !== user.email) return;

    const changed = state.orders.filter((o) => {
      const was = known.orders.get(o.id);
      // Unsuffixed seed orders are the old local copies; Firestore has its own.
      if (was === undefined) return !o.id.startsWith("seed-");
      return Boolean(o.collected || o.cancelled) && !was;
    });
    const pointsChanged = state.points !== known.points;
    if (!changed.length && !pointsChanged) return;

    const before = { points: known.points, orders: changed.map((o) => [o.id, known.orders.get(o.id)] as const) };
    for (const o of changed) known.orders.set(o.id, Boolean(o.collected || o.cancelled));
    known.points = state.points;

    pushChanges(user, { orders: changed, points: pointsChanged ? state.points : null }).then(
      () => setSyncError(null),
      () => {
        // Forget the failed write so the next change, "online" event or Retry sends it again.
        for (const [id, was] of before.orders) {
          if (was === undefined) known.orders.delete(id);
          else known.orders.set(id, was);
        }
        known.points = before.points;
        setSyncError(SAVE_ERROR);
      },
    );
  }, [hydrated, state.user, state.orders, state.points, syncTick]);

  const retrySync = useCallback(() => {
    const user = stateRef.current.user;
    if (!user) return;
    if (synced.current?.email === user.email) setSyncTick((t) => t + 1);
    else void pullRemote(user);
  }, [pullRemote]);

  useEffect(() => {
    window.addEventListener("online", retrySync);
    return () => window.removeEventListener("online", retrySync);
  }, [retrySync]);

  const cartItems = useMemo(
    () =>
      state.cart
        .map((l) => ({ item: getItem(l.itemId), qty: l.qty }))
        .filter((x): x is { item: MenuItem; qty: number } => Boolean(x.item)),
    [state.cart],
  );
  const cartCount = cartItems.reduce((n, l) => n + l.qty, 0);
  const subtotal = cartItems.reduce((n, l) => n + l.qty * l.item.price, 0);
  const canRedeem = state.points >= REDEEM_POINTS && subtotal > REDEEM_VALUE_SAR;
  const discount = state.redeem && canRedeem ? REDEEM_VALUE_SAR : 0;
  const total = Math.max(0, subtotal - discount);
  const prepMinutes = cartItems.length ? Math.max(...cartItems.map((l) => l.item.prepMinutes)) + 2 : 0;

  const login = useCallback((email: string) => {
    setState((s) =>
      signIn(s, s.account?.email === email ? s.account : { name: nameFromEmail(email), email }),
    );
  }, []);

  const register = useCallback((user: User) => setState((s) => ({ ...s, pendingUser: user })), []);
  const verify = useCallback(
    () => setState((s) => (s.pendingUser ? { ...signIn(s, s.pendingUser), pendingUser: null } : s)),
    [],
  );
  const logout = useCallback(() => {
    syncRun.current++; // ignore a Firestore read that is still in flight
    synced.current = null;
    setSyncing(false);
    setSyncError(null);
    setState((s) => ({ ...s, user: null, pendingUser: null }));
  }, []);

  const addToCart = useCallback(
    (itemId: string, qty = 1, replace = false): AddResult => {
      const item = getItem(itemId);
      if (!item || !item.inStock) return "out-of-stock";
      if (!replace && state.cart.length > 0 && state.cafeteriaId !== item.cafeteriaId) return "conflict";
      setState((s) => {
        const sameCafe = !replace && s.cafeteriaId === item.cafeteriaId;
        // Copy each line: state updaters must not mutate the previous state.
        const cart = sameCafe ? s.cart.map((l) => ({ ...l })) : [];
        const existing = cart.find((l) => l.itemId === itemId);
        if (existing) existing.qty = Math.min(20, existing.qty + qty);
        else cart.push({ itemId, qty });
        return {
          ...s,
          cafeteriaId: item.cafeteriaId,
          cart,
          pickupTime: sameCafe ? s.pickupTime : null,
        };
      });
      return "added";
    },
    [state.cart.length, state.cafeteriaId],
  );

  const setQty = useCallback((itemId: string, qty: number) => {
    setState((s) => ({
      ...s,
      cart:
        qty <= 0
          ? s.cart.filter((l) => l.itemId !== itemId)
          : s.cart.map((l) => (l.itemId === itemId ? { ...l, qty: Math.min(20, qty) } : l)),
    }));
  }, []);

  const setPickupTime = useCallback((t: string | null) => setState((s) => ({ ...s, pickupTime: t })), []);
  const setRedeem = useCallback((v: boolean) => setState((s) => ({ ...s, redeem: v })), []);

  const placeOrder = useCallback(
    (payment: PaymentMethod): Order => {
      const order: Order = {
        // Random suffix: order ids are shared by all students in Firestore.
        id: `o-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        number: nextOrderNumber(state.orders),
        cafeteriaId: state.cafeteriaId ?? cartItems[0]?.item.cafeteriaId ?? "",
        lines: cartItems.map(({ item, qty }) => ({ itemId: item.id, name: item.name, price: item.price, qty })),
        subtotal,
        discount,
        total,
        pointsEarned: POINTS_PER_ORDER,
        pointsRedeemed: discount ? REDEEM_POINTS : 0,
        payment,
        pickupTime: state.pickupTime ?? "ASAP",
        prepMinutes,
        placedAt: Date.now(),
      };
      setState((s) => ({
        ...s,
        orders: [order, ...s.orders],
        points: s.points - order.pointsRedeemed,
        cart: [],
        pickupTime: null,
        redeem: false,
      }));
      return order;
    },
    [state.orders, state.cafeteriaId, state.pickupTime, cartItems, subtotal, discount, total, prepMinutes],
  );

  const reorder = useCallback(
    (orderId: string) => {
      const order = state.orders.find((o) => o.id === orderId);
      if (!order) return { added: 0, skipped: [] };
      const skipped: string[] = [];
      const lines: CartLine[] = [];
      for (const l of order.lines) {
        const item = getItem(l.itemId);
        if (!item || !item.inStock) skipped.push(l.name);
        else lines.push({ itemId: l.itemId, qty: l.qty });
      }
      if (lines.length) {
        setState((s) => ({ ...s, cafeteriaId: order.cafeteriaId, cart: lines, pickupTime: null, redeem: false }));
      }
      return { added: lines.length, skipped };
    },
    [state.orders],
  );

  const markCollected = useCallback((orderId: string) => {
    setState((s) => {
      const order = s.orders.find((o) => o.id === orderId);
      if (!order || order.collected || order.cancelled) return s;
      return {
        ...s,
        points: s.points + order.pointsEarned,
        orders: s.orders.map((o) => (o.id === orderId ? { ...o, collected: true } : o)),
      };
    });
  }, []);

  const spendPoints = useCallback((cost: number) => {
    setState((s) => (s.points >= cost ? { ...s, points: s.points - cost } : s));
  }, []);

  const cancelOrder = useCallback((orderId: string, by: CancelSource) => {
    setState((s) => {
      const order = s.orders.find((o) => o.id === orderId);
      if (!order || order.collected || order.cancelled) return s;
      return {
        ...s,
        points: s.points + order.pointsRedeemed,
        orders: s.orders.map((o) => (o.id === orderId ? { ...o, cancelled: true, cancelledBy: by } : o)),
      };
    });
  }, []);

  const value: Store = {
    ...state,
    hydrated,
    syncing,
    syncError,
    retrySync,
    cartItems,
    cartCount,
    subtotal,
    discount,
    total,
    prepMinutes,
    canRedeem,
    login,
    register,
    verify,
    logout,
    addToCart,
    setQty,
    setPickupTime,
    setRedeem,
    placeOrder,
    reorder,
    markCollected,
    spendPoints,
    cancelOrder,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <AppProvider>");
  return ctx;
}

/**
 * Personalised suggestions (Phase 2 §2.2 adaptive feature): ranks this
 * cafeteria's in-stock items by how often the student ordered them before.
 */
export function useRecommendations(cafeteriaId: string | null, limit = 3) {
  const { orders } = useStore();
  return useMemo(() => {
    const counts = new Map<string, number>();
    for (const o of orders) {
      if (o.cancelled) continue;
      for (const l of o.lines) {
        const key = l.itemId.split("--")[1];
        counts.set(key, (counts.get(key) ?? 0) + l.qty);
      }
    }
    return menuItems
      .filter((i) => (!cafeteriaId || i.cafeteriaId === cafeteriaId) && i.inStock)
      .map((i) => ({ item: i, score: counts.get(i.id.split("--")[1]) ?? 0 }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .filter((x, idx, arr) => arr.findIndex((y) => y.item.name === x.item.name) === idx)
      .slice(0, limit);
  }, [orders, cafeteriaId, limit]);
}

/** Re-renders every `ms` milliseconds; used for live order tracking. */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), ms);
    return () => window.clearInterval(id);
  }, [ms]);
  return now;
}
