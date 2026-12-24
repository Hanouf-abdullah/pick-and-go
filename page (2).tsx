"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Clock } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { ConflictModal } from "@/components/ui/ConflictModal";
import { ItemThumb } from "@/components/ui/ItemThumb";
import { PointsBadge } from "@/components/ui/PointsBadge";
import { SearchInput } from "@/components/ui/SearchInput";
import { StockBadge } from "@/components/ui/StockBadge";
import { getCafeteria } from "@/data/cafeterias";
import { getMenu } from "@/data/menu";
import { useStore } from "@/lib/store";
import { cn, formatSAR } from "@/lib/utils";
import type { Category } from "@/types";

const categories: Category[] = ["Meals", "Drinks", "Desserts"];

export default function CafeteriaMenu() {
  const { id } = useParams<{ id: string }>();
  const cafeteria = getCafeteria(id);
  const { addToCart } = useStore();
  const [category, setCategory] = useState<Category | null>(null);
  const [query, setQuery] = useState("");
  const [added, setAdded] = useState<string | null>(null);
  const [conflict, setConflict] = useState<string | null>(null);

  if (!cafeteria) {
    return (
      <main className="flex-1">
        <PageHeader title="Cafeteria not found" back="/home" />
      </main>
    );
  }

  const q = query.trim().toLowerCase();
  const items = getMenu(cafeteria.id).filter(
    (i) => (!category || i.category === category) && (!q || i.name.toLowerCase().includes(q)),
  );

  function flash(itemId: string) {
    setAdded(itemId);
    window.setTimeout(() => setAdded((a) => (a === itemId ? null : a)), 1200);
  }

  function add(itemId: string) {
    const result = addToCart(itemId);
    if (result === "conflict") setConflict(itemId);
    else if (result === "added") flash(itemId);
  }

  return (
    <main className="flex-1">
      <PageHeader title={cafeteria.name.length > 14 ? cafeteria.name : `${cafeteria.name} Menu`} back="/home" right={<PointsBadge />} />
      <div className="space-y-3 px-6">
        <p className="flex items-start gap-2 rounded-md bg-success-soft px-3 py-2 text-sm text-teal-darker">
          <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          Open until {cafeteria.closesAt} · Fast-pickup counter available
        </p>
        <SearchInput value={query} onChange={setQuery} label="Search this menu" />
        <div className="flex gap-3" role="group" aria-label="Filter by category">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(category === c ? null : c)}
              className={cn(
                "h-8 flex-1 rounded-full border text-sm font-semibold transition-colors",
                category === c ? "border-teal bg-teal text-white" : "border-teal/40 bg-mint text-teal-darker hover:border-teal",
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <ul className="mt-4 space-y-3 px-6">
        {items.map((item) => (
          <motion.li layout key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={cn("flex gap-3 rounded-lg bg-beige p-3", !item.inStock && "bg-cream")}>
            <Link href={`/item/${item.id}`} aria-label={`${item.name} details`}>
              <ItemThumb item={item} />
            </Link>
            <div className="min-w-0 flex-1">
              <Link href={`/item/${item.id}`} className="block hover:underline">
                <h2 className="text-base font-bold">{item.name}</h2>
              </Link>
              <p className="line-clamp-1 text-[13px]">{item.description}</p>
              <p className="text-base">{formatSAR(item.price)}</p>
              <div className="mt-1 flex items-center justify-between gap-2">
                <StockBadge inStock={item.inStock} />
                {item.inStock && (
                  <Button variant="secondary" size="sm" full={false} onClick={() => add(item.id)} aria-label={`Add ${item.name} to cart`} className="border border-teal/40">
                    {added === item.id ? <><Check className="h-4 w-4" aria-hidden /> Added</> : "Add"}
                  </Button>
                )}
              </div>
            </div>
          </motion.li>
        ))}
      </ul>
      {items.length === 0 && <p className="px-6 py-10 text-center text-muted">Nothing here matches. Try another search or category.</p>}

      <ConflictModal
        open={conflict !== null}
        onCancel={() => setConflict(null)}
        onConfirm={() => {
          if (conflict) { addToCart(conflict, 1, true); flash(conflict); }
          setConflict(null);
        }}
      />
    </main>
  );
}
