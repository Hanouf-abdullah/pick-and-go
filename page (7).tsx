"use client";

import { showToast } from "@/components/layout/Toast";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CreditCard, Lock, Smartphone, TriangleAlert, Wallet } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { REDEEM_POINTS, REDEEM_VALUE_SAR } from "@/lib/constants";
import { getPickupSlots } from "@/lib/orders";
import { useStore } from "@/lib/store";
import { cn, formatSAR } from "@/lib/utils";
import type { PaymentMethod } from "@/types";

const methods: Array<{ id: PaymentMethod; name: string; hint: string; icon: typeof Wallet }> = [
  { id: "apple-pay", name: "Apple Pay", hint: "Fastest · confirm with Face ID", icon: Smartphone },
  { id: "mada", name: "Mada", hint: "Debit card", icon: Wallet },
  { id: "visa", name: "Visa", hint: "Ending 4242", icon: CreditCard },
];

/** Payment is simulated: no card details are collected or sent anywhere. */
export default function Payment() {
  const router = useRouter();
  const { cartItems, subtotal, discount, total, pickupTime, points, redeem, setRedeem, canRedeem, placeOrder, prepMinutes, setPickupTime } = useStore();
  const [method, setMethod] = useState<PaymentMethod>("apple-pay");
  const [simulateFail, setSimulateFail] = useState(false);
  const [status, setStatus] = useState<"idle" | "processing" | "failed" | "done">("idle");
  const timer = useRef<number | undefined>(undefined);

  const ready = cartItems.length > 0 && Boolean(pickupTime);
  useEffect(() => {
    if (!ready && status === "idle") router.replace(cartItems.length ? "/checkout" : "/cart");
  }, [ready, status, cartItems.length, router]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function pay() {
    // The chosen slot may have expired while this screen was open.
    if (!getPickupSlots(new Date(), prepMinutes).some((s) => s.label === pickupTime && s.available)) {
      setPickupTime(null); // sends the student back to choose another time
      return;
    }
    setStatus("processing");
    timer.current = window.setTimeout(() => {
      if (simulateFail) {
        setStatus("failed");
        setSimulateFail(false);
        return;
      }
      setStatus("done");
      const order = placeOrder(method);
      showToast("Order placed successfully! 🎉");
      router.replace(`/confirmation/${order.id}`);
    }, 1200);
  }

  if (status === "done" || (!ready && status === "idle")) return <main className="flex-1" aria-busy="true" />;

  const busy = status === "processing";

  return (
    <main className="flex flex-1 flex-col pb-6">
      <PageHeader title="Payment" back="/checkout" subtitle={`Pickup ${pickupTime} at the Fast-Pickup counter`} />

      {status === "failed" && (
        <div role="alert" className="mx-6 mb-3 flex gap-2 rounded-lg bg-danger-soft p-3 text-sm text-danger">
          <TriangleAlert className="h-5 w-5 shrink-0" aria-hidden />
          <span><strong>Payment failed.</strong> You weren&apos;t charged. Try again or choose another method — your cart is saved.</span>
        </div>
      )}

      <fieldset className="space-y-3 px-6" disabled={busy}>
        <legend className="mb-2 text-sm">Choose payment method</legend>
        {methods.map(({ id, name, hint, icon: Icon }) => (
          <label key={id} className={cn("flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border px-4 py-2", method === id ? "border-2 border-teal bg-success-soft" : "border-line hover:border-teal")}>
            <input type="radio" name="method" checked={method === id} onChange={() => setMethod(id)} className="h-4 w-4 accent-teal" />
            <span className="flex-1">
              <span className="block text-base font-semibold">{name}</span>
              <span className="block text-[13px] text-muted">{hint}</span>
            </span>
            <Icon className="h-5 w-5 text-teal" aria-hidden />
          </label>
        ))}
      </fieldset>

      <div className="mx-6 mt-5 flex items-center justify-between gap-3 rounded-lg bg-cream p-3">
        <span className="text-sm">
          <span className="block font-semibold">Use my points ({REDEEM_POINTS} points = {REDEEM_VALUE_SAR} SAR)</span>
          <span className="text-[13px] text-muted">{canRedeem ? `You have ${points} points` : `Not available — you have ${points} points`}</span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={redeem && canRedeem}
          aria-label="Use my points"
          disabled={!canRedeem || busy}
          onClick={() => setRedeem(!redeem)}
          className={cn("relative h-8 w-14 shrink-0 rounded-full transition-colors disabled:opacity-40", redeem && canRedeem ? "bg-teal" : "bg-line")}
        >
          <span className={cn("absolute top-1 left-1 h-6 w-6 rounded-full bg-white transition-transform", redeem && canRedeem && "translate-x-6")} />
        </button>
      </div>

      <label className="mx-6 mt-3 flex items-center gap-2 text-[13px] text-muted">
        <input type="checkbox" checked={simulateFail} onChange={(e) => setSimulateFail(e.target.checked)} className="accent-teal" />
        Demo: simulate a failed payment
      </label>

      <div className="mt-auto px-6 pt-6">
        {discount > 0 && (
          <div className="mb-1 space-y-1 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatSAR(subtotal)}</span></div>
            <div className="flex justify-between text-teal"><span>Points discount</span><span>−{formatSAR(discount)}</span></div>
          </div>
        )}
        <div className="flex justify-between border-t border-line py-3 text-lg font-bold">
          <span>Total</span>
          <span>{formatSAR(total)}</span>
        </div>
        <Button onClick={pay} disabled={busy}>{busy ? "Processing…" : "Pay now"}</Button>
        <p className="mt-2 flex items-center justify-center gap-1 text-[13px] text-muted">
          <Lock className="h-3.5 w-3.5" aria-hidden /> Demo payment — no money is charged
        </p>
      </div>
    </main>
  );
}
