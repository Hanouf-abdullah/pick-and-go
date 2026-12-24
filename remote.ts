import {
  collection,
  doc,
  getDocs,
  query,
  runTransaction,
  serverTimestamp,
  where,
  writeBatch,
} from "firebase/firestore";
import { seedOrders } from "@/data/seed";
import { STARTING_POINTS } from "@/lib/constants";
import { getDb } from "@/lib/firebase";
import { isOrder } from "@/lib/restore";
import type { Order, User } from "@/types";

/*
 * Firestore access for the store. Nothing here is called while rendering, and
 * every function can throw: the store catches the error and keeps running on
 * its localStorage copy.
 */

export interface RemoteAccount {
  name: string | null;
  points: number;
  orders: Order[];
}

/** A request that never answers (weak network) is treated as a failure. */
const TIMEOUT_MS = 10_000;

function withTimeout<T>(p: Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Firestore request timed out")), TIMEOUT_MS);
    p.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      },
    );
  });
}

/** users/{email}: "/" is the only character a document id cannot contain. */
export const userDocId = (email: string) => email.replace(/\//g, "%2F");

function shortHash(text: string) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

/** Firestore rejects `undefined` values, so drop them (e.g. a missing `collected`). */
function toDoc(order: Order, userEmail: string): Record<string, unknown> {
  return JSON.parse(JSON.stringify({ ...order, userEmail }));
}

/**
 * Reads the user's document and orders. A new user is created with
 * STARTING_POINTS and a copy of seedOrders, in one transaction so the copy
 * happens only once even if two tabs sign in at the same moment.
 */
export async function loadAccount(user: User): Promise<RemoteAccount> {
  const db = getDb();
  if (!db) throw new Error("Firestore is not available");

  const userRef = doc(db, "users", userDocId(user.email));
  const profile = await withTimeout(
    runTransaction(db, async (tx) => {
      const snap = await tx.get(userRef);
      if (snap.exists()) return snap.data() as Record<string, unknown>;
      tx.set(userRef, {
        name: user.name,
        email: user.email,
        points: STARTING_POINTS,
        createdAt: serverTimestamp(),
      });
      // orders/{orderId} is shared by all users, so each copy gets its own id.
      const suffix = shortHash(user.email);
      for (const seed of seedOrders(Date.now())) {
        const order = { ...seed, id: `${seed.id}-${suffix}` };
        tx.set(doc(db, "orders", order.id), toDoc(order, user.email));
      }
      return { name: user.name, points: STARTING_POINTS } as Record<string, unknown>;
    }),
  );

  const snap = await withTimeout(getDocs(query(collection(db, "orders"), where("userEmail", "==", user.email))));
  const orders: Order[] = [];
  snap.forEach((d) => {
    const data: Record<string, unknown> = { ...d.data() };
    delete data.userEmail;
    // Same checks as localStorage: anything malformed is ignored.
    if (isOrder(data)) orders.push(data);
  });
  orders.sort((a, b) => b.placedAt - a.placedAt);

  const { name, points } = profile;
  return {
    name: typeof name === "string" && name.length > 0 && name.length <= 200 ? name : null,
    points: typeof points === "number" && Number.isFinite(points) && points >= 0 ? Math.floor(points) : 0,
    orders,
  };
}

/**
 * Saves new or changed orders and the points balance in one atomic batch.
 * Every write is a full-value merge, so repeating a write is harmless.
 */
export async function pushChanges(user: User, changes: { orders: Order[]; points: number | null }) {
  const db = getDb();
  if (!db) throw new Error("Firestore is not available");

  const batch = writeBatch(db);
  for (const order of changes.orders) {
    if (order.id.includes("/")) continue;
    batch.set(doc(db, "orders", order.id), toDoc(order, user.email), { merge: true });
  }
  if (changes.points !== null) {
    batch.set(
      doc(db, "users", userDocId(user.email)),
      { name: user.name, email: user.email, points: changes.points },
      { merge: true },
    );
  }
  await withTimeout(batch.commit());
}
