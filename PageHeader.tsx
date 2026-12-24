"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Props {
  title: string;
  back?: boolean | string;
  right?: ReactNode;
  subtitle?: ReactNode;
  className?: string;
}

export function PageHeader({ title, back, right, subtitle, className }: Props) {
  const router = useRouter();
  return (
    <header className={cn("px-6 pt-5 pb-3", className)}>
      {back && (
        <button
          type="button"
          onClick={() => (typeof back === "string" ? router.push(back) : router.back())}
          className="-ml-2 mb-2 inline-flex h-9 items-center gap-0.5 rounded-lg pr-3 pl-1 text-sm font-semibold text-teal hover:bg-mint/50"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden /> Back
        </button>
      )}
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-[26px] leading-tight font-bold text-teal">{title}</h1>
        {right}
      </div>
      {subtitle && <div className="mt-1 text-sm text-muted">{subtitle}</div>}
    </header>
  );
}
