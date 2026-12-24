"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { cancelMessage } from "@/lib/cancel";
import type { CancelSource } from "@/types";

const EVENT = "pickgo-cancelled";

type Detail = { by: CancelSource; amount: number };

export function showCancelNotice(by: CancelSource, amount: number) {
  window.dispatchEvent(new CustomEvent<Detail>(EVENT, { detail: { by, amount } }));
}

/** Stays in the middle of the screen until the student closes it. */
export function CancelNotice() {
  const [notice, setNotice] = useState<Detail | null>(null);

  useEffect(() => {
    const onCancel = (e: Event) => setNotice((e as CustomEvent<Detail>).detail);
    window.addEventListener(EVENT, onCancel);
    return () => window.removeEventListener(EVENT, onCancel);
  }, []);

  const message = notice ? cancelMessage(notice.by, notice.amount) : null;
  return (
    <Modal open={message !== null} onClose={() => setNotice(null)} title={message?.title ?? ""} center>
      <p className="mb-5 text-base">{message?.text}</p>
      <Button onClick={() => setNotice(null)}>OK</Button>
    </Modal>
  );
}
