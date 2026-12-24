"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import { Bell, Check, X } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { showCancelNotice } from "@/components/layout/CancelNotice";
import { cancelMessage } from "@/lib/cancel";
import { ConfirmModal }  from "@/components/ui/ConfirmModal";
import { Button } from "@/components/ui/Button";
import { ReorderButton } from "@/components/ui/ReorderButton";
import { getCafeteria } from "@/data/cafeterias";
import { getOrderStatus, minutesLeft, orderProgress } from "@/lib/orders";
import { useNow, useStore } from "@/lib/store";
import { cn, formatSAR, formatTime } from "@/lib/utils";
import type { Order } from "@/types";

export default function OrderPage() {
  const { id } = useParams<{ id: string }>();
  const { orders, markCollected, cancelOrder } = useStore();
  const [asking, setAsking] = useState(false);
  const router = useRouter();
  const now = useNow(1000);
  const order = orders.find((o) => o.id === id);

  if (!order) {
    return (
      <main className="flex-1">
        <PageHeader title="Order not found" back="/orders" />
      </main>
    );
  }

  if (order.cancelled) {
    const message = cancelMessage(order.cancelledBy ?? "user", order.total);
    return (
      <main className="flex flex-1 flex-col px-6 py-6 text-center">
        <div className="mx-auto mt-10 flex h-24 w-24 items-center justify-center rounded-full bg-danger text-white">
          <X className="h-12 w-12" strokeWidth={3} aria-hidden />
        </div>
        <h1 className="mt-5 text-[26px] font-bold text-danger">Order cancelled</h1>
        <p className="text-lg font-bold">Order #{order.number}</p>
        <div className="mt-6 rounded-lg bg-danger-soft px-4 py-4" role="status">
          <p className="font-semibold">{message.title}</p>
          <p className="mt-2">{message.text}</p>
        </div>
        <div className="mt-auto pt-6">
          <Button onClick={() => router.push("/orders")}>Back to my orders</Button>
        </div>
      </main>
    );
  }

  const status = getOrderStatus(order, now);
  if (status === "collected") return <PastOrder order={order} />;

  if (status === "ready") {
    return (
      <main className="flex flex-1 flex-col px-6 py-6 text-center">
        <motion.div initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} role="status" className="mx-auto flex items-center gap-2 rounded-lg border border-teal/50 bg-mint px-5 py-3">
          <Bell className="h-5 w-5 text-teal" aria-hidden />
          <span className="text-sm font-bold">Your order is ready!</span>
        </motion.div>
        <h1 className="mt-12 text-xl font-bold">Order ready for pickup</h1>
        <p className="mt-6 text-sm">Your order number</p>
        <motion.p className="text-6xl font-bold" initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring" }}>
          #{order.number}
        </motion.p>
        <p className="mt-4">Go to the Fast-Pickup counter at {getCafeteria(order.cafeteriaId)?.name} and show this number.</p>
        <p className="mt-6 rounded-md bg-cream px-3 py-3 text-sm font-semibold text-teal">After collecting your order, tap Done to add {order.pointsEarned} reward points to your account.</p>
        <div className="mt-8">
          <Button onClick={() => { markCollected(order.id); router.push("/orders"); }}>Done</Button>
        </div>
      </main>
    );
  }

  const readyAt = formatTime(new Date(order.placedAt));
  const timeline = [
    { title: "Order received", text: `${readyAt} · payment confirmed`, state: status === "received" ? "active" : "done" },
    { title: "In preparation", text: `Estimated ${order.prepMinutes} minutes`, state: status === "preparing" ? "active" : "todo" },
    { title: "Ready for pickup", text: "You will get a notification", state: "todo" },
  ];

  return (
    <main className="flex-1">
      <PageHeader title={`Order #${order.number}`} back="/orders" />
      <div className="px-6">
        <div className="rounded-lg bg-beige p-4 text-center" role="status">
          <p className="text-sm">Ready in about</p>
          <p className="text-4xl font-bold text-teal">{minutesLeft(order, now)} min</p>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white">
            <div className="h-full rounded-full bg-teal transition-[width] duration-1000 ease-linear" style={{ width: `${orderProgress(order, now) * 100}%` }} />
          </div>
        </div>

        <ol className="mt-5 space-y-4 rounded-lg border border-line p-4">
          {timeline.map((step) => (
            <li key={step.title} className="flex items-start gap-3" aria-current={step.state === "active" ? "step" : undefined}>
              <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2", step.state === "done" && "border-teal bg-teal text-white", step.state === "active" && "border-brown bg-beige", step.state === "todo" && "border-line")}>
                {step.state === "done" && <Check className="h-4 w-4" aria-hidden />}
                {step.state === "active" && <span className="h-2 w-2 animate-pulse rounded-full bg-brown" />}
              </span>
              <span>
                <span className={cn("block text-base", step.state !== "todo" && "font-bold")}>{step.title}</span>
                <span className="block text-[13px] text-muted">{step.text}</span>
              </span>
            </li>
          ))}
        </ol>

        <p className="mt-4 rounded-md bg-success-soft px-3 py-2 text-sm text-teal-darker">
          Pickup time {order.pickupTime}. Collect from the Fast-Pickup counter — no payment queue.
        </p>

        <div className="my-4">
          <Button variant="outline" onClick={() => setAsking(true)}>Cancel my order</Button>
          <button type="button" className="mt-3 w-full text-sm text-muted underline" onClick={() => { cancelOrder(order.id, "restaurant"); showCancelNotice("restaurant", order.total); }}>
            Demo: cafeteria cancels this order
          </button>
        </div>
        <ConfirmModal
          open={asking}
          title="Cancel order?"
          text={`Are you sure you want to cancel order #${order.number}?`}
          confirmLabel="Yes, cancel order"
          onClose={() => setAsking(false)}
          onConfirm={() => {
            setAsking(false);
            cancelOrder(order.id, "user");
            showCancelNotice("user", order.total);
          }}
        />
      </div>
    </main>
  );
}

function PastOrder({ order }: { order: Order }) {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader
        title={`Order #${order.number}`}
        back="/orders"
        subtitle={`${new Date(order.placedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })} · ${order.pickupTime} · ${getCafeteria(order.cafeteriaId)?.name}`}
      />
      <div className="px-6">
        <ul className="space-y-1">
          {order.lines.map((l) => (
            <li key={l.itemId} className="flex justify-between"><span>{l.name} x{l.qty}</span><span>{formatSAR(l.price * l.qty)}</span></li>
          ))}
        </ul>
        {order.discount > 0 && <p className="mt-1 flex justify-between text-teal"><span>Points discount</span><span>−{formatSAR(order.discount)}</span></p>}
        <div className="mt-4 flex justify-between border-t border-line pt-3 text-lg font-bold">
          <span>Total</span><span>{formatSAR(order.total)}</span>
        </div>
        <p className="mt-4 rounded-md bg-cream px-3 py-3 text-sm font-semibold">Points earned: {order.pointsEarned}</p>
        <div className="mt-6"><ReorderButton orderId={order.id} /></div>
      </div>
    </main>
  );
}
