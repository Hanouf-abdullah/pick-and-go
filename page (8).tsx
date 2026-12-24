"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { POINTS_PER_ORDER } from "@/lib/constants";
import { getPickupSlots } from "@/lib/orders";
import { useNow, useStore } from "@/lib/store";
import { cn, formatSAR } from "@/lib/utils";

export default function OrderSummary() {
  const router = useRouter();
  const { cartItems, subtotal, prepMinutes, pickupTime, setPickupTime } = useStore();
  const now = useNow(15_000);
  const [error, setError] = useState(false);

  if (cartItems.length === 0) {
    return (
      <main className="flex-1">
        <PageHeader title="Order Summary" back="/home" />
        <EmptyState icon={ShoppingBag} title="Nothing to check out" text="Your cart is empty." href="/home" action="Browse cafeterias" />
      </main>
    );
  }

  const slots = getPickupSlots(new Date(now), prepMinutes);
  // A previously chosen time can expire while the student is on this screen.
  const selected = slots.find((s) => s.label === pickupTime && s.available)?.label ?? null;

  function next() {
    if (!selected) {
      setError(true);
      document.getElementById("pickup")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    router.push("/payment");
  }

  return (
    <main className="flex flex-1 flex-col pb-6">
      <PageHeader title="Order Summary" back="/cart" />
      <ul className="space-y-1 px-6">
        {cartItems.map(({ item, qty }) => (
          <li key={item.id} className="flex justify-between text-base">
            <span>{item.name} x{qty}</span>
            <span>{formatSAR(item.price * qty)}</span>
          </li>
        ))}
      </ul>

      <fieldset id="pickup" className="mt-5 px-6">
        <legend className="mb-2 text-base font-bold">Pickup time</legend>
        <div className={cn("grid grid-cols-3 gap-2 rounded-lg", error && !selected && "ring-2 ring-danger ring-offset-4")}>
          {slots.map((slot) => (
            <label
              key={slot.label}
              className={cn(
                "flex h-12 flex-col items-center justify-center rounded-lg border text-sm font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-teal",
                !slot.available && "cursor-not-allowed border-divider bg-divider/60 text-muted",
                slot.available && "cursor-pointer border-line hover:border-teal",
                selected === slot.label && "border-teal bg-teal text-white",
              )}
            >
              <input
                type="radio"
                name="pickup"
                className="sr-only"
                disabled={!slot.available}
                checked={selected === slot.label}
                onChange={() => { setPickupTime(slot.label); setError(false); }}
              />
              {slot.label}
              {!slot.available && <span className="text-[13px] font-normal">{slot.reason}</span>}
            </label>
          ))}
        </div>
        {error && !selected && <p role="alert" className="mt-3 text-sm text-danger">Choose an available pickup time to continue.</p>}
      </fieldset>

      <p className="mt-4 px-6 text-sm">Preparation time: {prepMinutes} minutes</p>

      <div className="mt-auto px-6 pt-6">
        <p className="mb-4 rounded-md bg-cream px-3 py-3 text-sm font-bold">You will earn {POINTS_PER_ORDER} points</p>
        <div className="flex justify-between border-t border-line py-3 text-lg font-bold">
          <span>Total</span>
          <span>{formatSAR(subtotal)}</span>
        </div>
        <Button onClick={next}>Continue to payment</Button>
      </div>
    </main>
  );
}
