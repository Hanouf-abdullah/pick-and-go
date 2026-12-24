"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag, Trash2 } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { ItemThumb } from "@/components/ui/ItemThumb";
import { QtyStepper } from "@/components/ui/QtyStepper";
import { getCafeteria } from "@/data/cafeterias";
import { POINTS_PER_ORDER } from "@/lib/constants";
import { useStore } from "@/lib/store";
import { formatSAR } from "@/lib/utils";

export default function Cart() {
  const { cartItems, subtotal, setQty, cafeteriaId } = useStore();
  const cafeteria = cafeteriaId ? getCafeteria(cafeteriaId) : undefined;
  const [removing, setRemoving] = useState<{ id: string; name: string } | null>(null);
  const menuHref = cafeteria ? `/cafeteria/${cafeteria.id}` : "/home";

  return (
    <main className="flex flex-1 flex-col pb-6">
      <PageHeader title="My Cart" back={menuHref} subtitle={cartItems.length ? cafeteria?.name : undefined} />
      {cartItems.length === 0 ? (
        <EmptyState icon={ShoppingBag} title="Your cart is empty" text="Add something tasty from a cafeteria menu." href="/home" action="Browse cafeterias" />
      ) : (
        <>
          <ul className="space-y-3 px-6">
            <AnimatePresence initial={false}>
              {cartItems.map(({ item, qty }) => (
                <motion.li key={item.id} layout exit={{ opacity: 0, x: -40 }} className="rounded-lg bg-beige p-3">
                  <div className="flex items-center gap-3">
                    <ItemThumb item={item} size="sm" />
                    <div className="flex-1">
                      <p className="text-base font-bold">{item.name} x{qty}</p>
                      <p className="text-sm">{formatSAR(item.price * qty)}</p>
                    </div>
                    <button type="button" onClick={() => setRemoving(item)} className="rounded-lg p-2 text-danger hover:bg-white" aria-label={`Remove ${item.name}`}>
                      <Trash2 className="h-5 w-5" aria-hidden />
                    </button>
                  </div>
                  <div className="mt-2 flex justify-end">
                    <QtyStepper value={qty} onChange={(n) => setQty(item.id, n)} label={item.name} />
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <div className="mt-auto px-6 pt-8">
            <div className="flex justify-between border-t border-line pt-3 text-base font-bold">
              <span>Total</span>
              <span>{formatSAR(subtotal)}</span>
            </div>
            <p className="my-3 rounded-md bg-cream px-3 py-2 text-sm font-semibold text-teal">You will earn {POINTS_PER_ORDER} points with this order</p>
            <ButtonLink href="/checkout">Checkout</ButtonLink>
          </div>
        </>
      )}
      <ConfirmModal
        open={removing !== null}
        title="Remove item?"
        text={`Do you want to remove ${removing?.name ?? "this item"} from your order?`}
        confirmLabel="Yes, remove"
        onClose={() => setRemoving(null)}
        onConfirm={() => {
          if (removing) setQty(removing.id, 0);
          setRemoving(null);
        }}
      />
    </main>
  );
}
