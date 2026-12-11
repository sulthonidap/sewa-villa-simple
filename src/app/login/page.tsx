import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Masuk",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh flex-col px-5 py-8 sm:items-center sm:justify-center">
      <div className="w-full max-w-sm sm:rounded-lg sm:border sm:border-line sm:bg-surface sm:p-8">
        <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-muted">
          Panel admin
        </p>
        <h1 className="mt-2 font-serif text-[32px] leading-tight tracking-tight">Masuk</h1>
        <p className="mt-1 text-[15px] text-muted">
          Untuk mencatat booking dan membuat invoice.
        </p>
        <LoginForm />
      </div>
      <Link href="/" className="mt-8 text-sm text-muted hover:text-ink sm:mt-6">
        ← Kembali ke halaman villa
      </Link>
    </main>
  );
}
