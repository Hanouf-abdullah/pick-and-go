import type { Order } from "@/types";

const day = 24 * 60 * 60 * 1000;

/** Past orders so "Previous orders", reorder and recommendations have data. */
export function seedOrders(now: number): Order[] {
  return [
    {
      id: "seed-121",
      number: "A-121",
      cafeteriaId: "your-meal",
      lines: [
        { itemId: "your-meal--sandwich", name: "Sandwich", price: 12, qty: 1 },
        { itemId: "your-meal--coffee", name: "Coffee", price: 8, qty: 1 },
      ],
      subtotal: 20, discount: 0, total: 20, pointsEarned: 20, pointsRedeemed: 0,
      payment: "apple-pay", pickupTime: "10:10 AM", prepMinutes: 10,
      placedAt: now - 1 * day, collected: true,
    },
    {
      id: "seed-118",
      number: "A-118",
      cafeteriaId: "your-meal",
      lines: [
        { itemId: "your-meal--coffee", name: "Coffee", price: 8, qty: 1 },
      ],
      subtotal: 8, discount: 0, total: 8, pointsEarned: 20, pointsRedeemed: 0,
      payment: "mada", pickupTime: "12:20 PM", prepMinutes: 5,
      placedAt: now - 3 * day, collected: true,
    },
    {
      id: "seed-112",
      number: "A-112",
      cafeteriaId: "rooby-cafe",
      lines: [
        { itemId: "rooby-cafe--spanish-latte", name: "Spanish Latte", price: 14, qty: 1 },
        { itemId: "rooby-cafe--cookie", name: "Chocolate Chip Cookie", price: 6, qty: 1 },
      ],
      subtotal: 20, discount: 0, total: 20, pointsEarned: 20, pointsRedeemed: 0,
      payment: "visa", pickupTime: "1:40 PM", prepMinutes: 6,
      placedAt: now - 6 * day, collected: true,
    },
  ];
}
