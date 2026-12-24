"use client";

import Link from "next/link";
import { Star } from "lucide-react";
import { useStore } from "@/lib/store";

export function PointsBadge() {
  const { points } = useStore();
  return (
    <Link
      href="/rewards"
      className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-mint px-3 text-sm font-semibold text-teal-darker"
      aria-label={`${points} loyalty points. View rewards`}
    >
      <Star className="h-4 w-4 fill-teal text-teal" aria-hidden />
      {points} points
    </Link>
  );
}
