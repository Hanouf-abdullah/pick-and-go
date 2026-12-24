"use client";

import { Minus, Plus } from "lucide-react";

interface Props {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  label: string;
}

export function QtyStepper({ value, onChange, min = 1, max = 20, label }: Props) {
  const btn =
    "flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-white text-teal hover:bg-mint/50 disabled:opacity-40";
  return (
    <div className="flex items-center gap-3" role="group" aria-label={`Quantity for ${label}`}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Decrease quantity">
        <Minus className="h-4 w-4" aria-hidden />
      </button>
      <span className="w-6 text-center text-base font-semibold" aria-live="polite">{value}</span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">
        <Plus className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}
