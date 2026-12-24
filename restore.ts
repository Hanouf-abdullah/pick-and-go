import { getItem } from "@/data/menu";
import type { CartLine, Order, User } from "@/types";

/*
 * Browser storage can be edited or corrupted, so nothing read from it is
 * trusted: every field is checked and anything invalid is dropped.
 */

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const isText = (v: unknown): v is string => typeof v === "string" && v.length <= 200;
const isAmount = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

function user(v: unknown): User | null {
  return isObj(v) && isText(v.name) && isText(v.email) ? { name: v.name, email: v.email } : null;
}

function isLine(v: unknown) {
  if (!isObj(v) || !isText(v.itemId) || !isText(v.name) || !isAmount(v.price)) return false;
  const qty = v.qty;
  return typeof qty === "number" && Number.isInteger(qty) && qty >= 1 && qty <= 20;
}

export function isOrder(v: unknown): v is Order {
  return (
    isObj(v) &&
    [v.id, v.number, v.cafeteriaId, v.pickupTime, v.payment].every(isText) &&
    [v.subtotal, v.discount, v.total, v.pointsEarned, v.pointsRedeemed, v.prepMinutes, v.placedAt].every(isAmount) &&
    Array.isArray(v.lines) &&
    v.lines.every(isLine)
  );
}

function cart(v: unknown): CartLine[] {
  const lines = list(v).flatMap((l) => {
    if (!isObj(l) || !isText(l.itemId) || !getItem(l.itemId)?.inStock) return [];
    const qty = l.qty;
    return typeof qty === "number" && Number.isInteger(qty) && qty >= 1 && qty <= 20 ? [{ itemId: l.itemId, qty }] : [];
  });
  // One order belongs to one cafeteria.
  return lines.filter((l) => getItem(l.itemId)!.cafeteriaId === getItem(lines[0].itemId)!.cafeteriaId);
}

export function restoreState(raw: string) {
  const data: unknown = JSON.parse(raw);
  if (!isObj(data) || !Array.isArray(data.orders)) return null;
  const account = user(data.account);
  const pendingUser = user(data.pendingUser);
  // Without a valid owner, saved cart, points and orders belong to nobody:
  // return only the sign-up in progress so the defaults replace the rest.
  if (!account) return { pendingUser };
  const lines = cart(data.cart);
  return {
    // A session is only valid for the account that owns the data.
    user: user(data.user)?.email === account.email ? account : null,
    pendingUser,
    account,
    cart: lines,
    cafeteriaId: lines.length ? getItem(lines[0].itemId)!.cafeteriaId : null,
    pickupTime: isText(data.pickupTime) ? data.pickupTime : null,
    redeem: data.redeem === true,
    points: isAmount(data.points) ? Math.floor(data.points) : 0,
    orders: data.orders.filter(isOrder),
  };
}
