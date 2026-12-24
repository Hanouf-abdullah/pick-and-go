"use client";

import { useRouter } from "next/navigation";
import { LogOut, Mail, Star } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { useStore } from "@/lib/store";

export default function Profile() {
  const router = useRouter();
  const { user, points, logout } = useStore();
  if (!user) return null;

  const rows = [
    { icon: Mail, label: "Email", value: user.email },
    { icon: Star, label: "Loyalty points", value: String(points) },
  ];

  return (
    <main className="flex-1">
      <PageHeader title="Profile" />
      <div className="px-6">
        <div className="flex items-center gap-4 rounded-xl bg-beige p-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-teal text-2xl font-bold text-white" aria-hidden>{user.name.charAt(0)}</span>
          <div>
            <p className="text-xl font-bold">{user.name}</p>
            <p className="text-sm">Umm Al-Qura University</p>
          </div>
        </div>
        <dl className="mt-4 divide-y divide-divider rounded-lg border border-line">
          {rows.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3 p-3">
              <Icon className="h-5 w-5 shrink-0 text-teal" aria-hidden />
              <dt className="text-sm">{label}</dt>
              <dd className="ml-auto truncate text-sm font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6">
          <Button variant="outline" onClick={() => { logout(); router.replace("/login"); }}>
            <LogOut className="h-4 w-4" aria-hidden /> Log out
          </Button>
        </div>
      </div>
    </main>
  );
}
