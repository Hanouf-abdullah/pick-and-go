"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Logo } from "@/components/ui/Logo";
import { useStore } from "@/lib/store";

export default function Login() {
  const router = useRouter();
  const { login } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [help, setHelp] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Enter a valid email, e.g. sarah@uqu.edu.sa";
    if (password.length < 6) next.password = "Password must be at least 6 characters";
    setErrors(next);
    if (Object.keys(next).length) return;
    login(email.trim().toLowerCase());
    router.replace("/home");
  }

  return (
    <main className="flex flex-1 flex-col justify-center px-6 py-10">
      <h1 className="sr-only">Log in to Pick &amp; Go</h1>
      <Logo className="mb-10" />
      <form onSubmit={submit} noValidate className="space-y-3">
        <Field label="Email" type="email" autoComplete="email" maxLength={100} value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        <div className="relative">
          <Field label="Password" type={showPassword ? "text" : "password"} autoComplete="current-password" maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} className="pr-12" />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute right-3 top-[34px] flex h-8 w-8 items-center justify-center rounded-md text-muted hover:text-teal focus-visible:outline-2 focus-visible:outline-teal"
          >
            {showPassword ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
          </button>
        </div>
        <div className="pt-2">
          <Button type="submit">Login</Button>
        </div>
      </form>
      <button type="button" onClick={() => setHelp(true)} className="mt-4 self-start text-sm text-muted underline-offset-2 hover:underline">
        Forgot password?
      </button>
      {help && (
        <p role="status" className="mt-1 text-sm text-teal">
          Password reset isn&apos;t available in this demo — any 6+ character password works.
        </p>
      )}
      <Link href="/register" className="mt-3 self-start text-base font-semibold hover:text-teal">
        Create new account
      </Link>
    </main>
  );
}
