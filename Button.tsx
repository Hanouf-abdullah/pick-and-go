"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";

const styles: Record<Variant, string> = {
  primary: "bg-teal text-white hover:bg-teal-dark active:bg-teal-darker disabled:bg-line disabled:text-muted",
  secondary: "bg-mint text-teal-darker hover:bg-[#a9d8d1] active:bg-[#93cdc5] disabled:opacity-50",
  outline: "border-2 border-teal bg-white text-teal hover:bg-cream active:bg-mint disabled:opacity-50",
  ghost: "text-teal hover:bg-mint/50 active:bg-mint disabled:opacity-50",
  danger: "bg-danger text-white hover:brightness-90 active:brightness-75 disabled:opacity-50",
};

interface BaseProps {
  variant?: Variant;
  size?: "md" | "sm";
  full?: boolean;
  children: ReactNode;
  className?: string;
}

const sizeClass = { md: "h-12 px-5 text-base", sm: "h-[34px] min-w-20 px-3 text-sm" };

export function Button({
  variant = "primary",
  size = "md",
  full = true,
  className,
  children,
  ...rest
}: BaseProps & Omit<ComponentProps<typeof motion.button>, "children">) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed",
        sizeClass[size],
        full && "w-full",
        styles[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  full = true,
  className,
  children,
}: BaseProps & { href: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors active:scale-[0.97]",
        sizeClass[size],
        full && "w-full",
        styles[variant],
        className,
      )}
    >
      {children}
    </Link>
  );
}
