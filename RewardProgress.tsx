"use client";

import { motion } from "framer-motion";
import { REWARDS } from "@/lib/constants";

/** Goal-gradient progress toward the next reward (hypothesis H1). */
export function RewardProgress({ points }: { points: number }) {
  const next = REWARDS.find((r) => r.points > points) ?? REWARDS[REWARDS.length - 1];
  const pct = Math.min(100, (points / next.points) * 100);
  return (
    <div>
      <div className="h-2.5 overflow-hidden rounded-full bg-divider" role="progressbar" aria-valuemin={0} aria-valuemax={next.points} aria-valuenow={Math.min(points, next.points)} aria-label={`Progress to ${next.title}`}>
        <motion.div className="h-full rounded-full bg-teal" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }} />
      </div>
      <p className="mt-1 text-[13px]">
        {points >= next.points ? `${next.title} unlocked!` : `${points} / ${next.points} points to get: ${next.title.toLowerCase()}`}
      </p>
    </div>
  );
}
