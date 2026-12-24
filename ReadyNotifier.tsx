"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, X } from "lucide-react";
import { getOrderStatus } from "@/lib/orders";
import { useNow, useStore } from "@/lib/store";

/**
 * In-app stand-in for the push notification (storyboard step 7): watches
 * active orders and shows a banner the moment one becomes ready.
 */
export function ReadyNotifier() {
  const { orders } = useStore();
  const now = useNow(1000);
  const seen = useRef<Set<string> | null>(null);
  const [banner, setBanner] = useState<{ id: string; number: string } | null>(null);

  useEffect(() => {
    const ready = orders.filter((o) => getOrderStatus(o, now) === "ready");
    if (seen.current === null) {
      // Don't announce orders that were already ready when the app opened.
      seen.current = new Set(ready.map((o) => o.id));
      return;
    }
    for (const o of ready) {
      if (!seen.current.has(o.id)) {
        seen.current.add(o.id);
        setBanner({ id: o.id, number: o.number });
      }
    }
  }, [orders, now]);

  useEffect(() => {
    if (!banner) return;
    const t = window.setTimeout(() => setBanner(null), 8000);
    return () => window.clearTimeout(t);
  }, [banner]);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-50 mx-auto max-w-[430px] px-4" aria-live="assertive">
      <AnimatePresence>
        {banner && (
          <motion.div
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -80, opacity: 0 }}
            className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-line bg-white p-4 shadow-xl"
            role="status"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-mint text-teal">
              <Bell className="h-5 w-5" aria-hidden />
            </span>
            <Link href={`/orders/${banner.id}`} className="flex-1" onClick={() => setBanner(null)}>
              <p className="font-semibold">Your order is ready!</p>
              <p className="text-sm text-muted">Order #{banner.number} — pick it up at the Fast-Pickup counter.</p>
            </Link>
            <button type="button" onClick={() => setBanner(null)} className="rounded p-1 text-muted hover:bg-cream" aria-label="Dismiss notification">
              <X className="h-4 w-4" aria-hidden />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
