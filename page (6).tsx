"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { useStore } from "@/lib/store";

type Form = { name: string; email: string; password: string; phone: string };

export default function Register() {
  const router = useRouter();
  const { register } = useStore();
  const [form, setForm] = useState<Form>({ name: "", email: "", password: "", phone: "" });
  const [errors, setErrors] = useState<Partial<Form>>({});

  const bind = (key: keyof Form) => ({
    value: form[key],
    error: errors[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value }),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    const next: Partial<Form> = {};
    if (form.name.trim().length < 2) next.name = "Enter your full name";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid university email";
    if (form.password.length < 6) next.password = "Use at least 6 characters";
    if (!/^(\+9665|05)\d{8}$/.test(form.phone.replace(/\s/g, ""))) next.phone = "Use a Saudi mobile number, e.g. 05XXXXXXXX";
    setErrors(next);
    if (Object.keys(next).length) return;
    register({ name: form.name.trim(), email: form.email.trim().toLowerCase() });
    router.push("/verify");
  }

  return (
    <main className="flex flex-1 flex-col">
      <PageHeader title="Create Account" back="/login" />
      <form onSubmit={submit} noValidate className="space-y-3 px-6">
        <Field label="Full name" autoComplete="name" maxLength={60} {...bind("name")} />
        <Field label="Email" type="email" autoComplete="email" maxLength={100} {...bind("email")} />
        <Field label="Password" type="password" autoComplete="new-password" maxLength={128} {...bind("password")} />
        <Field label="Phone number" type="tel" autoComplete="tel" maxLength={20} {...bind("phone")} />
        <div className="pt-3">
          <Button type="submit">Sign up</Button>
        </div>
      </form>
    </main>
  );
}
