import type { MenuItem } from "@/types";
import { cn } from "@/lib/utils";

const sizes = { sm: "h-12 w-12 rounded-lg [&_svg]:h-6 [&_svg]:w-6", md: "h-20 w-20 rounded-xl [&_svg]:h-9 [&_svg]:w-9", lg: "h-56 w-full rounded-2xl [&_svg]:h-24 [&_svg]:w-24" };

/** Icon illustration standing in for the food photo. */
export function ItemThumb({ item, size = "md", className }: { item: MenuItem; size?: keyof typeof sizes; className?: string }) {
  const Icon = item.icon;
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center text-teal-darker",
        item.tint === "bg-mint" ? "bg-gradient-to-br from-mint to-white" : "bg-gradient-to-br from-beige to-cream",
        sizes[size],
        !item.inStock && "grayscale opacity-60",
        className,
      )}
      aria-hidden
    >
      <Icon strokeWidth={1.5} />
    </div>
  );
}
