import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types";

const steps = ["Received", "Preparing", "Ready"];
const index: Record<OrderStatus, number> = { received: 0, preparing: 1, ready: 2, collected: 3 };

export function StatusSteps({ status }: { status: OrderStatus }) {
  const current = index[status];
  return (
    <ol className="flex" aria-label={`Order status: ${status}`}>
      {steps.map((label, i) => {
        const done = i < current || status === "ready";
        const active = i === current && !done;
        return (
          <li key={label} className="relative flex flex-1 flex-col items-center gap-1" aria-current={active ? "step" : undefined}>
            {i > 0 && <span className={cn("absolute top-4 right-1/2 h-0.5 w-full", i <= current ? "bg-teal" : "bg-line")} aria-hidden />}
            <span
              className={cn(
                "relative flex h-8 w-8 items-center justify-center rounded-full border-2",
                done && "border-teal bg-teal text-white",
                active && "border-teal bg-mint",
                !done && !active && "border-line bg-white",
              )}
            >
              {done && <Check className="h-4 w-4" aria-hidden />}
              {active && <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-teal" />}
            </span>
            <span className={cn("text-[13px]", (done || active) && "font-semibold")}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
