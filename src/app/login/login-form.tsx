"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { authClient } from "@/lib/auth-client";
import { Button, Field, Input } from "@/components/ui";
import { PasswordInput } from "@/components/password-input";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError(null);
    start(async () => {
      const { error } = await authClient.signIn.email({
        email: String(fd.get("email")),
        password: String(fd.get("password")),
        // Dicentang: sesi bertahan 30 hari. Tidak: keluar saat browser ditutup.
        rememberMe: fd.get("remember") === "on",
      });
      if (error) {
        setError(
          error.status === 429
            ? "Terlalu banyak percobaan. Coba lagi sebentar lagi."
            : "Email atau password salah.",
        );
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-4">
      <Field label="Email" htmlFor="email">
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          inputMode="email"
          required
          autoFocus
        />
      </Field>
      <Field label="Password" htmlFor="password">
        <PasswordInput id="password" name="password" autoComplete="current-password" required />
      </Field>
      <label className="flex cursor-pointer items-start gap-3 py-1 pb-2 text-[15px] text-ink-2 select-none">
        <input
          type="checkbox"
          name="remember"
          defaultChecked
          className="mt-0.5 size-5 shrink-0 cursor-pointer rounded border-line-strong accent-forest"
        />
        <span>
          Ingat saya
          <span className="block text-[13px] text-muted">
            Tetap masuk 30 hari. Matikan kalau memakai perangkat orang lain.
          </span>
        </span>
      </label>
      {error && (
        <p role="alert" className="rounded-md bg-clay-soft px-3 py-2.5 text-sm text-clay">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {pending ? "Memeriksa…" : "Masuk"}
      </Button>
    </form>
  );
}
