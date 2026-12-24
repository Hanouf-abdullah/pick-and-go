import { ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ size = "md", className }: { size?: "md" | "lg"; className?: string }) {
  const big = size === "lg";
  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <div className={cn("flex items-center justify-center rounded-full bg-teal text-white", big ? "h-28 w-28" : "h-20 w-20")}>
        <ShoppingBag className={big ? "h-12 w-12" : "h-9 w-9"} strokeWidth={1.75} aria-hidden />
      </div>
      <span className={cn("font-bold text-teal", big ? "text-4xl" : "text-[28px]")}>Pick&amp;Go</span>
    </div>
  );
}
