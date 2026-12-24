"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { Clock, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { ItemThumb } from "@/components/ui/ItemThumb";
import { PointsBadge } from "@/components/ui/PointsBadge";
import { SearchInput } from "@/components/ui/SearchInput";
import { cafeterias, getCafeteria } from "@/data/cafeterias";
import { getMenu } from "@/data/menu";
import { useRecommendations } from "@/lib/store";
import { cn, formatSAR } from "@/lib/utils";

export default function Home() {
  const [query, setQuery] = useState("");
  const suggestions = useRecommendations(null);
  const q = query.trim().toLowerCase();
  const shown = cafeterias.filter(
    (c) => !q || c.name.toLowerCase().includes(q) || getMenu(c.id).some((i) => i.name.toLowerCase().includes(q)),
  );

  return (
    <main className="flex-1">
      <PageHeader title="Cafeteria Menu" right={<PointsBadge />} />
      <div className="px-6">
        <SearchInput value={query} onChange={setQuery} label="Search cafeterias or food" />
      </div>

      {!q && suggestions.length > 0 && (
        <section className="mt-5" aria-labelledby="usual">
          <h2 id="usual" className="flex items-center gap-2 px-6 text-lg font-bold text-teal">
            <Sparkles className="h-4 w-4" aria-hidden /> Your usuals
          </h2>
          <ul className="no-scrollbar mt-2 flex gap-3 overflow-x-auto px-6 pb-1">
            {suggestions.map(({ item }) => (
              <li key={item.id} className="w-40 shrink-0">
                <Link href={`/item/${item.id}`} className="block h-full rounded-xl border border-divider p-3 hover:border-teal">
                  <ItemThumb item={item} size="sm" />
                  <p className="mt-2 text-sm font-bold">{item.name}</p>
                  <p className="text-[13px] text-muted">{getCafeteria(item.cafeteriaId)?.name}</p>
                  <p className="text-sm font-semibold text-teal">{formatSAR(item.price)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ul className="mt-5 space-y-3 px-6">
        {shown.map((c, i) => {
          const Icon = c.icon;
          return (
            <motion.li key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
              <Link href={`/cafeteria/${c.id}`} className="flex min-h-[110px] items-center gap-4 rounded-lg bg-beige p-4 transition-shadow hover:shadow-md active:scale-[0.99]">
                <span className={cn("flex h-20 w-20 shrink-0 items-center justify-center rounded-full", c.logoClass)}>
                  <Icon className="h-9 w-9" strokeWidth={1.5} aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-base font-bold">{c.name}</span>
                  <span className="mt-1 flex items-center gap-1 text-[13px] font-semibold text-teal-darker">
                    <Clock className="h-3.5 w-3.5" aria-hidden /> Open until {c.closesAt}
                  </span>
                </span>
              </Link>
            </motion.li>
          );
        })}
      </ul>
      {shown.length === 0 && <p className="px-6 py-10 text-center text-muted">No cafeteria matches “{query}”.</p>}
    </main>
  );
}
