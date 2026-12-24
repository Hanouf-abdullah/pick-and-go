"use client";

import { Button } from "./Button";
import { Modal } from "./Modal";

/** One order = one cafeteria: confirm before replacing the cart. */
export function ConflictModal({ open, onCancel, onConfirm }: { open: boolean; onCancel: () => void; onConfirm: () => void }) {
  return (
    <Modal open={open} onClose={onCancel} title="Start a new cart?">
      <p className="mb-4 text-base">Your cart has items from another cafeteria. Adding this item will replace them.</p>
      <div className="space-y-2">
        <Button onClick={onConfirm}>Replace cart</Button>
        <Button variant="outline" onClick={onCancel}>Keep my cart</Button>
      </div>
    </Modal>
  );
}
