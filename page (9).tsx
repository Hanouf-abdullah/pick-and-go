"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { ConflictModal } from "@/components/ui/ConflictModal";
import { ItemThumb } from "@/components/ui/ItemThumb";
import { QtyStepper } from "@/components/ui/QtyStepper";
import { getItem, getMenu } from "@/data/menu";
import { useStore } from "@/lib/store";
import { formatSAR } from "@/lib/utils";

export default function ItemDetails() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const item = getItem(id);
  const { addToCart } = useStore();
  const [qty, setQty] = useState(1);
  const [conflict, setConflict] = useState(false);

  if (!item) {
    return (
      <main className="flex-1">
        <PageHeader title="Item not found" back="/home" />
      </main>
    );
  }

  // Error recovery: offer in-stock alternatives, same category first.
  const alternatives = item.inStock
    ? []
    : getMenu(item.cafeteriaId)
        .filter((i) => i.inStock)
        .sort((a, b) => Number(b.category === item.category) - Number(a.category === item.category))
        .slice(0, 2);

  function add(replace = false) {
    const result = addToCart(item!.id, qty, replace);
    if (result === "conflict") setConflict(true);
    else if (result === "added") router.push(`/cafeteria/${item!.cafeteriaId}`);
  }

  return (
    <main className="flex flex-1 flex-col pb-6">
      <header className="px-6 pt-5">
        <button type="button" onClick={() => router.back()} className="mb-3 text-sm font-semibold text-teal hover:underline">‹ Back</button>
      </header>
      <motion.div className="px-6" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
        <ItemThumb item={item} size="lg" />
      </motion.div>
      <div className="px-6 pt-5">
        <h1 className="text-[26px] font-bold">{item.name}</h1>
        <p className="mt-1 text-base">{formatSAR(item.price)}</p>
        <p className={item.inStock ? "mt-2 text-sm font-semibold text-teal" : "mt-2 text-sm font-semibold text-danger"}>
          {item.inStock ? "Available" : "Currently unavailable"}
        </p>
        {item.inStock && <p className="text-sm">Prep time: {item.prepMinutes} min</p>}
        <p className="mt-3 text-base">{item.description}</p>
      </div>

      <div className="mt-auto space-y-4 px-6 pt-6">
        {item.inStock ? (
          <>
            <QtyStepper value={qty} onChange={setQty} label={item.name} />
            <Button onClick={() => add()}>Add to cart · {formatSAR(item.price * qty)}</Button>
          </>
        ) : (
          <>
            {alternatives.length > 0 && (
              <section aria-labelledby="alt">
                <h2 id="alt" className="mb-2 text-base font-bold text-teal">Try instead</h2>
                <ul className="space-y-2">
                  {alternatives.map((a) => (
                    <li key={a.id}>
                      <Link href={`/item/${a.id}`} replace className="flex items-center gap-3 rounded-lg bg-beige p-2 hover:shadow">
                        <ItemThumb item={a} size="sm" />
                        <span className="flex-1 text-sm font-bold">{a.name}</span>
                        <span className="pr-2 text-sm">{formatSAR(a.price)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <Button disabled>Out of stock</Button>
          </>
        )}
      </div>
      <ConflictModal open={conflict} onCancel={() => setConflict(false)} onConfirm={() => { setConflict(false); add(true); }} />
    </main>
  );
}
