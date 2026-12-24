import { Search } from "lucide-react";

export function SearchInput({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <label className="flex h-[46px] items-center gap-2 rounded-md border border-line bg-white px-3 focus-within:border-teal focus-within:ring-2 focus-within:ring-mint">
      <Search className="h-4 w-4 text-muted" aria-hidden />
      <span className="sr-only">{label}</span>
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder="Search..." className="w-full bg-transparent text-base outline-none placeholder:text-muted" />
    </label>
  );
}
