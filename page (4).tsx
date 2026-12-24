"use client";

import { useState } from "react";
import { Gift, Star } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { RewardProgress } from "@/components/ui/RewardProgress";
import { POINTS_PER_ORDER, REWARDS } from "@/lib/constants";
import { useStore } from "@/lib/store";

const makeVoucherCode = () => `PG-${Math.floor(1000 + Math.random() * 9000)}`;

export default function Points() {
  const { points, spendPoints } = useStore();
  const [voucher, setVoucher] = useState<{ title: string; code: string } | null>(null);

  function redeem(cost: number, title: string) {
    spendPoints(cost);
    setVoucher({ title, code: makeVoucherCode() });
  }

  return (
    <main className="flex-1">
      <PageHeader title="My Points" />
      <div className="px-6">
        <div className="rounded-xl bg-beige p-5">
          <p className="flex items-center gap-2 text-4xl font-bold"><Star className="h-8 w-8 fill-teal text-teal" aria-hidden />{points}</p>
          <p className="mb-3 text-sm">points · earn {POINTS_PER_ORDER} with every order</p>
          <RewardProgress points={points} />
        </div>

        <h2 className="mt-6 mb-3 text-2xl font-bold text-teal">Rewards</h2>
        <ul className="space-y-3">
          {REWARDS.map((r, i) => {
            const unlocked = points >= r.points;
            return (
              <li key={r.title} className="flex items-center gap-3 rounded-lg border border-line p-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mint text-teal"><Gift className="h-5 w-5" aria-hidden /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-bold">{r.title}</span>
                  <span className="block text-[13px] text-muted">{r.points} points · {r.description}</span>
                </span>
                {/* The first reward is applied on the payment screen. */}
                {i === 0 ? (
                  <span className="text-[13px] font-semibold text-teal">{unlocked ? "Available" : "Locked"}</span>
                ) : (
                  <Button variant="secondary" size="sm" full={false} disabled={!unlocked} onClick={() => redeem(r.points, r.title)}>Redeem</Button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <Modal open={voucher !== null} onClose={() => setVoucher(null)} title="Reward redeemed">
        <p>{voucher?.title}. Show this code at the counter:</p>
        <p className="my-4 text-center text-4xl font-bold">{voucher?.code}</p>
        <Button onClick={() => setVoucher(null)}>Done</Button>
      </Modal>
    </main>
  );
}
