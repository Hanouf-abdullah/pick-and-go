"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/** No email is really sent in the demo; this is the code that is accepted. */
const DEMO_CODE = "1234";

export default function Verify() {
  const router = useRouter();
  const { pendingUser, verify } = useStore();
  const [digits, setDigits] = useState(["", "", "", ""]);
  const [error, setError] = useState("");
  const [resent, setResent] = useState(false);
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  function setDigit(i: number, raw: string) {
    const value = raw.replace(/\D/g, "");
    const next = [...digits];
    if (value.length > 1) {
      value.slice(0, 4 - i).split("").forEach((c, k) => (next[i + k] = c));
      refs.current[Math.min(3, i + value.length)]?.focus();
    } else {
      next[i] = value;
      if (value && i < 3) refs.current[i + 1]?.focus();
    }
    setDigits(next);
    setError("");
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (digits.join("") !== DEMO_CODE) {
      setError("That code doesn't match. Check it and try again.");
      return;
    }
    if (!pendingUser) {
      router.replace("/register");
      return;
    }
    verify();
    router.replace("/home");
  }

  return (
    <main className="flex flex-1 flex-col">
      <PageHeader title="Confirm" back="/register" subtitle={`Enter the code we sent to ${pendingUser?.email ?? "your email"}`} />
      <form onSubmit={submit} className="px-6">
        <p className="mb-4 rounded-md bg-cream px-3 py-2 text-sm">Demo code: <strong>{DEMO_CODE}</strong></p>
        <div className="flex gap-3" role="group" aria-label="4-digit verification code">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => { refs.current[i] = el; }}
              value={d}
              inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              aria-label={`Digit ${i + 1}`}
              aria-invalid={Boolean(error)}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => { if (e.key === "Backspace" && !d && i > 0) refs.current[i - 1]?.focus(); }}
              className={cn("h-16 w-full min-w-0 rounded-md border text-center text-2xl font-bold", error ? "border-danger" : "border-line")}
            />
          ))}
        </div>
        {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
        <div className="mt-6">
          <Button type="submit" disabled={digits.some((d) => !d)}>Confirm</Button>
        </div>
        <button type="button" onClick={() => { setResent(true); setDigits(["", "", "", ""]); refs.current[0]?.focus(); }} className="mt-4 text-sm font-semibold text-teal hover:underline">
          Resend code
        </button>
        {resent && <p role="status" className="mt-1 text-sm text-muted">A new code is on its way (demo code is still {DEMO_CODE}).</p>}
      </form>
    </main>
  );
}
