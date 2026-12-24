"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { Logo } from "@/components/ui/Logo";
import { useStore } from "@/lib/store";

/** Splash screen. */
export default function Splash() {
  const router = useRouter();
  const { hydrated, user } = useStore();

  useEffect(() => {
    if (!hydrated) return;
    const t = window.setTimeout(() => router.replace(user ? "/home" : "/login"), 1400);
    return () => window.clearTimeout(t);
  }, [hydrated, user, router]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5 }}>
        <Logo size="lg" />
      </motion.div>
    </main>
  );
}
