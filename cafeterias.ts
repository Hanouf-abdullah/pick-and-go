import { Cat, Coffee, UtensilsCrossed } from "lucide-react";
import type { Cafeteria } from "@/types";

export const cafeterias: Cafeteria[] = [
  { id: "your-meal", name: "Your Meal", closesAt: "4:00 PM", icon: UtensilsCrossed, logoClass: "bg-white text-brown" },
  { id: "9n-cafe", name: "9N Cafe", closesAt: "2:30 PM", icon: Coffee, logoClass: "bg-[#1f2a5c] text-white" },
  { id: "rooby-cafe", name: "Rooby Cafe", closesAt: "6:00 PM", icon: Cat, logoClass: "bg-[#f4b6d2] text-[#5b2340]" },
];

export const getCafeteria = (id: string) => cafeterias.find((c) => c.id === id);
