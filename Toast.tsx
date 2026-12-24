"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CircleCheck } from "lucide-react";
import { useEffect, useState } from "react";

const EVENT = "pickgo-toast";

export function showToast(message: string) {
  window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: message }));
}

export function Toast() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let timer: number | undefined;
    const onToast = (e: Event) => {
      window.clearTimeout(timer);
      setMessage((e as CustomEvent<string>).detail);
      timer = window.setTimeout(() => setMessage(null), 5000);
    };
    window.addEventListener(EVENT, onToast);
    return () => {
      window.removeEventListener(EVENT, onToast);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-[60] mx-auto max-w-[430px] px-4" role="status">
      <AnimatePresence>
        {message && (
          <motion.div initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -60, opacity: 0 }} className="flex items-center gap-3 rounded-2xl bg-teal p-4 text-lg font-bold text-white shadow-xl">
            <CircleCheck className="h-7 w-7 shrink-0" aria-hidden />
            <span>{message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
