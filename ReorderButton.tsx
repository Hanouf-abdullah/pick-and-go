"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { useStore } from "@/lib/store";
import { Button } from "./Button";
import { Modal } from "./Modal";

/** One-tap reorder; confirms before replacing a cart and reports sold-out items. */
export function ReorderButton({ orderId, compact = false }: { orderId: string; compact?: boolean }) {
  const router = useRouter();
  const { reorder, cartCount } = useStore();
  const [dialog, setDialog] = useState<null | "confirm" | { added: number; skipped: string[] }>(null);

  function run() {
    const result = reorder(orderId);
    if (result.skipped.length) setDialog(result);
    else router.push("/cart");
  }

  return (
    <>
      <Button
        variant={compact ? "secondary" : "primary"}
        size={compact ? "sm" : "md"}
        full={!compact}
        className={compact ? "border border-teal/40" : undefined}
        onClick={() => (cartCount > 0 ? setDialog("confirm") : run())}
      >
        <RotateCcw className="h-4 w-4" aria-hidden /> Reorder
      </Button>

      <Modal open={dialog === "confirm"} onClose={() => setDialog(null)} title="Replace your cart?">
        <p className="mb-4">Reordering will replace the items currently in your cart.</p>
        <div className="space-y-2">
          <Button onClick={() => { setDialog(null); run(); }}>Replace cart</Button>
          <Button variant="outline" onClick={() => setDialog(null)}>Cancel</Button>
        </div>
      </Modal>

      <Modal open={typeof dialog === "object" && dialog !== null} onClose={() => setDialog(null)} title="Some items are out of stock">
        {typeof dialog === "object" && dialog && (
          <>
            <p className="mb-4">Unavailable right now: {dialog.skipped.join(", ")}.</p>
            <div className="space-y-2">
              {dialog.added > 0 && <Button onClick={() => router.push("/cart")}>Continue with the rest</Button>}
              <Button variant="outline" onClick={() => setDialog(null)}>Close</Button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
