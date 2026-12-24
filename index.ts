import type { LucideIcon } from "lucide-react";

export type Category = "Meals" | "Drinks" | "Desserts";

export interface Cafeteria {
  id: string;
  name: string;
  closesAt: string;
  icon: LucideIcon;
  /** Tailwind classes for the logo circle */
  logoClass: string;
}

export interface MenuItem {
  id: string;
  cafeteriaId: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  prepMinutes: number;
  inStock: boolean;
  icon: LucideIcon;
  /** Background tint behind the icon */
  tint: string;
}

export interface CartLine {
  itemId: string;
  qty: number;
}

export type PaymentMethod = "apple-pay" | "mada" | "visa";

export type OrderStatus = "received" | "preparing" | "ready" | "collected";

export interface OrderLine {
  itemId: string;
  name: string;
  price: number;
  qty: number;
}

export type CancelSource = "user" | "restaurant";

export interface Order {
  id: string;
  number: string;
  cafeteriaId: string;
  lines: OrderLine[];
  subtotal: number;
  discount: number;
  total: number;
  pointsEarned: number;
  pointsRedeemed: number;
  payment: PaymentMethod;
  pickupTime: string;
  prepMinutes: number;
  /** epoch ms */
  placedAt: number;
  /** set for historical orders that are already collected */
  collected?: boolean;
  cancelled?: boolean;
  cancelledBy?: CancelSource;
}

export interface User {
  name: string;
  email: string;
}
