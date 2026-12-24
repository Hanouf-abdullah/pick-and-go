"use client";

import Link from "next/link";
import { useState } from "react";
import { ReceiptText } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { ItemThumb } from "@/components/ui/ItemThumb";
import { ReorderButton } from "@/components/ui/ReorderButton";
import { StatusSteps } from "@/components/ui/StatusSteps";
import { getCafeteria } from "@/data/cafeterias";
import { getItem } from "@/data/menu";
import { getOrderStatus, minutesLeft } from "@/lib/orders";
import { useNow, useStore } from "@/lib/store";
import { cn, formatSAR } from "@/lib/utils";

type Tab = "current" | "previous";

export default function MyOrders() {
  const { orders } = useStore();
  const now = useNow(1000);
  const [tab, setTab] = useState<Tab>("current");

  const current = orders.filter((o) => !o.collected && !o.cancelled);
  const previous = orders.filter((o) => o.collected || o.cancelled);

  return (
    <main className="flex-1">
      <PageHeader title="My Orders" />
      <div role="tablist" aria-label="Orders" className="mx-6 grid grid-cols-2 overflow-hidden rounded-md border border-line">
        {(["current", "previous"] as const).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cn("h-11 text-sm font-bold capitalize", tab === t ? "bg-mint text-teal-darker" : "bg-white hover:bg-cream")}>
            {t}{t === "current" && current.length > 0 ? ` (${current.length})` : ""}
          </button>
        ))}
      </div>

      {tab === "current" &&
        (current.length === 0 ? (
          <EmptyState icon={ReceiptText} title="No active orders" text="Orders you place will be tracked here." href="/home" action="Order now" />
        ) : (
          <ul className="mt-4 space-y-3 px-6">
            {current.map((o) => {
              const status = getOrderStatus(o, now);
              return (
                <li key={o.id}>
                  <Link href={`/orders/${o.id}`} className="block rounded-lg bg-beige p-4 hover:shadow-md">
                    <p className="text-lg font-bold">Order #{o.number}</p>
                    <p className="text-[13px]">Pickup time: {o.pickupTime} · {getCafeteria(o.cafeteriaId)?.name}</p>
                    <div className="my-4"><StatusSteps status={status} /></div>
                    <p className="text-base font-bold">
                      {status === "ready" ? "Ready for pickup!" : `Estimated time: ${minutesLeft(o, now)} min`}
                    </p>
                    <p className="mt-2 rounded-md border border-line bg-white px-3 py-2 text-[13px] font-semibold text-teal">+{o.pointsEarned} points after pickup</p>
                  </Link>
                </li>
              );
            })}
          </ul>
        ))}

      {tab === "previous" &&
        (previous.length === 0 ? (
          <EmptyState icon={ReceiptText} title="No previous orders" text="Your order history will appear here." href="/home" action="Order now" />
        ) : (
          <ul className="mt-4 space-y-3 px-6">
            {previous.map((o) => {
              const count = o.lines.reduce((n, l) => n + l.qty, 0);
              return (
                <li key={o.id} className="rounded-lg bg-beige p-4">
                  <Link href={`/orders/${o.id}`} className="block hover:underline">
                    <span className="flex items-baseline justify-between">
                      <span className="text-base font-bold">
                        Order #{o.number}
                        {o.cancelled && <span className="ml-2 rounded-md bg-danger px-2 py-0.5 text-[13px] text-white">Cancelled</span>}
                      </span>
                      <span className="text-[13px]">{new Date(o.placedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                    </span>
                    <span className="block text-sm">{o.lines.map((l) => l.name).join(", ")}</span>
                  </Link>
                  <div className="mt-2 flex items-center gap-1">
                    {o.lines.slice(0, 3).map((l) => {
                      const item = getItem(l.itemId);
                      return item ? <ItemThumb key={l.itemId} item={{ ...item, inStock: true }} size="sm" /> : null;
                    })}
                    <span className="ml-1 text-[13px]">{count} {count === 1 ? "item" : "items"}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <p className="text-sm"><strong>{formatSAR(o.total)}</strong> {!o.cancelled && <span className="ml-2 font-semibold text-teal">+{o.pointsEarned} pts</span>}</p>
                    <ReorderButton orderId={o.id} compact />
                  </div>
                </li>
              );
            })}
          </ul>
        ))}
    </main>
  );
}
