"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { useStore } from "@/lib/store";
import { formatSAR } from "@/lib/utils";

/** Floating "View cart" bar shown above the bottom nav while browsing. */
export function CartBar() {
  const { cartCount, subtotal } = useStore();
  return (
    <AnimatePresence>
      {cartCount > 0 && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          className="fixed inset-x-0 bottom-[88px] z-20 mx-auto max-w-[430px] px-6"
        >
          <Link
            href="/cart"
            className="flex h-12 items-center justify-between rounded-lg bg-teal px-4 font-semibold text-white shadow-lg hover:bg-teal-dark"
          >
            <span className="flex items-center gap-2">
              <span className="relative">
                <ShoppingBag className="h-5 w-5" aria-hidden />
                <span className="absolute -top-2 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-beige px-1 text-[11px] text-teal-darker">
                  {cartCount}
                </span>
              </span>
              View cart
            </span>
            <span>{formatSAR(subtotal)}</span>
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
