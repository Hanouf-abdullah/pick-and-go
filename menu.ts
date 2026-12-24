import { Coffee, Cookie, Croissant, Donut, EggFried, Sandwich } from "lucide-react";
import type { MenuItem } from "@/types";

type Entry = Omit<MenuItem, "id" | "cafeteriaId" | "tint">;

/** One item per category in each cafeteria. "Your Meal" matches the Figma screens. */
const menus: Record<string, Record<string, Entry>> = {
  "your-meal": {
    sandwich: { name: "Sandwich", description: "Toasted sandwich with grilled chicken and fresh greens.", price: 12, category: "Meals", prepMinutes: 8, inStock: true, icon: Sandwich },
    coffee: { name: "Coffee", description: "Freshly brewed hot coffee.", price: 8, category: "Drinks", prepMinutes: 3, inStock: true, icon: Coffee },
    croissant: { name: "Croissant", description: "Flaky, freshly baked croissant.", price: 6, category: "Desserts", prepMinutes: 2, inStock: false, icon: Croissant },
  },
  "9n-cafe": {
    "egg-wrap": { name: "Egg & Cheese Wrap", description: "Scrambled eggs and cheese in a warm tortilla.", price: 9, category: "Meals", prepMinutes: 6, inStock: true, icon: EggFried },
    cappuccino: { name: "Cappuccino", description: "Hot, medium size.", price: 9, category: "Drinks", prepMinutes: 3, inStock: true, icon: Coffee },
    donut: { name: "Glazed Donut", description: "Ring donut with vanilla glaze.", price: 5, category: "Desserts", prepMinutes: 1, inStock: true, icon: Donut },
  },
  "rooby-cafe": {
    "halloumi-sandwich": { name: "Halloumi Sandwich", description: "Grilled halloumi, cucumber and mint.", price: 11, category: "Meals", prepMinutes: 7, inStock: true, icon: Sandwich },
    "spanish-latte": { name: "Spanish Latte", description: "Iced espresso with sweetened milk.", price: 14, category: "Drinks", prepMinutes: 4, inStock: true, icon: Coffee },
    cookie: { name: "Chocolate Chip Cookie", description: "Soft cookie with chocolate chips.", price: 6, category: "Desserts", prepMinutes: 1, inStock: true, icon: Cookie },
  },
};

export const menuItems: MenuItem[] = Object.entries(menus).flatMap(([cafeteriaId, items]) =>
  Object.entries(items).map(([key, item]) => ({
    ...item,
    id: `${cafeteriaId}--${key}`,
    cafeteriaId,
    tint: item.category === "Drinks" ? "bg-mint" : "bg-beige",
  })),
);

export const getItem = (id: string) => menuItems.find((i) => i.id === id);
export const getMenu = (cafeteriaId: string) => menuItems.filter((i) => i.cafeteriaId === cafeteriaId);
