"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { BottomNav } from "./BottomNav";
import { CancelNotice } from "./CancelNotice";
import { CartBar } from "./CartBar";
import { ReadyNotifier } from "./ReadyNotifier";
import { SyncStatus } from "./SyncStatus";
import { Toast } from "./Toast";

const PUBLIC = ["/", "/login", "/register", "/verify"];
const WITH_NAV = ["/home", "/cafeteria", "/orders", "/rewards", "/profile"];
const WITH_CART_BAR = ["/home", "/cafeteria"];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, hydrated } = useStore();

  const isPublic = PUBLIC.includes(pathname);
  const showNav = WITH_NAV.some((p) => pathname.startsWith(p));
  const showCartBar = WITH_CART_BAR.some((p) => pathname.startsWith(p));

  useEffect(() => {
    if (hydrated && !user && !isPublic) router.replace("/login");
  }, [hydrated, user, isPublic, router]);

  const blocked = !isPublic && (!hydrated || !user);

  return (
    <div className="min-h-dvh bg-[#efe6d6] sm:py-6">
      <div
        className={cn(
          "relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-white sm:min-h-[calc(100dvh-3rem)] sm:overflow-hidden sm:rounded-[28px] sm:shadow-2xl",
          showNav && (showCartBar ? "pb-40" : "pb-24"),
        )}
      >
        {blocked ? <div className="flex-1" aria-busy="true" /> : children}
      </div>
      {!blocked && showNav && <BottomNav />}
      {!blocked && showCartBar && <CartBar />}
      {!blocked && user && <ReadyNotifier />}
      {!blocked && user && <SyncStatus />}
      <Toast />
      <CancelNotice />
    </div>
  );
}
