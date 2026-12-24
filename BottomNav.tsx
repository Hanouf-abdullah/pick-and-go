"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, ReceiptText, Star, User } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/home", label: "Home", icon: House, match: ["/home", "/cafeteria"] },
  { href: "/orders", label: "Orders", icon: ReceiptText, match: ["/orders"] },
  { href: "/rewards", label: "Points", icon: Star, match: ["/rewards"] },
  { href: "/profile", label: "Profile", icon: User, match: ["/profile"] },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 mx-auto h-20 max-w-[430px] border-t border-divider bg-cream pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="grid h-full grid-cols-4">
        {tabs.map(({ href, label, icon: Icon, match }) => {
          const active = match.some((m) => pathname.startsWith(m));
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-full flex-col items-center justify-center gap-1 text-[13px] font-semibold",
                  active ? "text-teal" : "text-muted hover:text-teal",
                )}
              >
                {active && (
                  <motion.span layoutId="nav-pill" className="absolute top-2 h-8 w-14 rounded-full bg-mint" transition={{ type: "spring", stiffness: 500, damping: 35 }} />
                )}
                <Icon className="relative h-5 w-5" aria-hidden />
                <span className="relative">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
