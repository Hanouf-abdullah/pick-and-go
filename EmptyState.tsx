import type { LucideIcon } from "lucide-react";
import { ButtonLink } from "./Button";

export function EmptyState({ icon: Icon, title, text, href, action }: { icon: LucideIcon; title: string; text: string; href: string; action: string }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-mint text-teal">
        <Icon className="h-9 w-9" strokeWidth={1.5} aria-hidden />
      </span>
      <h2 className="mt-4 text-xl font-bold text-teal">{title}</h2>
      <p className="mt-1 text-base">{text}</p>
      <ButtonLink href={href} className="mt-6">{action}</ButtonLink>
    </div>
  );
}
