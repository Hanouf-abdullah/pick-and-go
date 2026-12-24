import { DEMO_SPEED, RECEIVED_MINUTES } from "@/lib/constants";
import { formatTime } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types";

/** Simulated minutes elapsed since the order was placed. */
export function simulatedMinutes(order: Order, now: number) {
  return ((now - order.placedAt) / 1000) * (DEMO_SPEED / 60);
}

export function getOrderStatus(order: Order, now: number): OrderStatus {
  if (order.collected || order.cancelled) return "collected";
  const m = simulatedMinutes(order, now);
  if (m < RECEIVED_MINUTES) return "received";
  if (m < RECEIVED_MINUTES + order.prepMinutes) return "preparing";
  return "ready";
}

/** Simulated minutes left until ready (0 when ready). */
export function minutesLeft(order: Order, now: number) {
  const left = RECEIVED_MINUTES + order.prepMinutes - simulatedMinutes(order, now);
  return Math.max(0, Math.ceil(left));
}

/** 0..1 progress toward ready. */
export function orderProgress(order: Order, now: number) {
  const total = RECEIVED_MINUTES + order.prepMinutes;
  return Math.min(1, simulatedMinutes(order, now) / total);
}

export interface PickupSlot {
  label: string;
  available: boolean;
  reason?: "Too soon" | "Full";
}

/**
 * Pickup slots every 10 minutes. Slots earlier than now + prep time are greyed
 * out (Phase 2 heuristic finding #2), and one slot is shown as fully booked.
 */
export function getPickupSlots(now: Date, prepMinutes: number, count = 6): PickupSlot[] {
  const start = new Date(now);
  start.setSeconds(0, 0);
  start.setMinutes(Math.ceil(start.getMinutes() / 10) * 10);
  const earliest = now.getTime() + prepMinutes * 60_000;
  const slots: PickupSlot[] = [];
  for (let i = 0; i < count; i++) {
    const t = new Date(start.getTime() + i * 10 * 60_000);
    const label = formatTime(t);
    if (t.getTime() < earliest) slots.push({ label, available: false, reason: "Too soon" });
    else if (i === 3) slots.push({ label, available: false, reason: "Full" });
    else slots.push({ label, available: true });
  }
  return slots;
}

export function nextOrderNumber(existing: Order[]) {
  const max = existing.reduce((m, o) => Math.max(m, parseInt(o.number.split("-")[1] ?? "0", 10)), 123);
  return `A-${max + 1}`;
}
