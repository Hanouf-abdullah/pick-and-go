"use client";

import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { RewardProgress } from "@/components/ui/RewardProgress";
import { useStore } from "@/lib/store";
import { formatSAR } from "@/lib/utils";

export default function Confirmation() {
  const { id } = useParams<{ id: string }>();
  const { orders, points } = useStore();
  const order = orders.find((o) => o.id === id);

  if (!order) {
    return (
      <main className="flex-1">
        <PageHeader title="Order not found" back="/orders" />
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col px-6 py-8 text-center">
      <motion.div
        className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-teal text-white"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 14 }}
      >
        <Check className="h-12 w-12" strokeWidth={3} aria-hidden />
      </motion.div>
      <h1 className="mt-4 text-[26px] font-bold">Order confirmed!</h1>
      <p>Thank you!</p>

      <div className="mt-6 text-left">
        <p className="text-sm">Order number</p>
        <p className="text-4xl font-bold">#{order.number}</p>
        <dl className="mt-3 space-y-1 text-base">
          <div className="flex justify-between"><dt>Pickup time</dt><dd className="font-semibold">{order.pickupTime}</dd></div>
          <div className="flex justify-between"><dt>Estimated preparation</dt><dd className="font-semibold">{order.prepMinutes} min</dd></div>
          <div className="flex justify-between"><dt>Paid</dt><dd className="font-semibold">{formatSAR(order.total)}</dd></div>
        </dl>
      </div>

      {order.collected ? null : (
        <div className="mt-5 rounded-lg bg-cream p-4 text-left">
          <p className="text-sm">Loyalty points</p>
          <p className="mb-2 text-lg font-bold">+{order.pointsEarned} points after pickup!</p>
          <RewardProgress points={points + order.pointsEarned} />
        </div>
      )}

      <div className="mt-auto space-y-2 pt-6">
        <ButtonLink href={`/orders/${order.id}`}>Track my order</ButtonLink>
        <ButtonLink href={`/cafeteria/${order.cafeteriaId}`} variant="outline">Back to menu</ButtonLink>
      </div>
    </main>
  );
}
