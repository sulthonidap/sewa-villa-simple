import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[70dvh] flex-col items-start justify-center px-6 py-16 sm:items-center sm:text-center">
      <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-muted">404</p>
      <h1 className="mt-2 font-serif text-[32px] leading-tight tracking-tight">
        Halaman tidak ditemukan
      </h1>
      <p className="mt-2 max-w-sm text-[15px] text-muted">
        Mungkin link-nya salah atau datanya sudah dihapus.
      </p>
      <Link href="/" className="mt-6 text-[15px] font-medium text-forest underline-offset-4 hover:underline">
        Ke halaman utama
      </Link>
    </main>
  );
}
