import { cn } from "@/lib/utils";

export function StockBadge({ inStock, className }: { inStock: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full px-2 text-[13px] font-semibold",
        inStock ? "bg-success-soft text-teal-darker" : "bg-danger-soft text-danger",
        className,
      )}
    >
      {inStock ? "In stock" : "Out of stock"}
    </span>
  );
}
