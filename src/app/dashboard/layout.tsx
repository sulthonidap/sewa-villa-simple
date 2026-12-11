import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BottomNav, BottomNavView, SideNav, SideNavView } from "./nav";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · Dashboard" },
  robots: { index: false, follow: false },
};

/**
 * Layout dashboard sengaja statis (tidak membaca sesi).
 * Pengecekan login ada di setiap fungsi data & server action (src/lib/session.ts)
 * dan redirect cepat di src/proxy.ts.
 */
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className="flex min-h-dvh">
      <aside className="no-print sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-line bg-surface px-4 py-6 lg:flex">
        <Link href="/dashboard" className="mb-8 block px-3">
          <span className="font-serif text-xl tracking-tight">Panel Villa</span>
        </Link>
        <Suspense fallback={<SideNavView pathname="" />}>
          <SideNav />
        </Suspense>
      </aside>

      <div className="min-w-0 flex-1">
        <main className="mx-auto w-full max-w-3xl px-4 pt-5 pb-40 sm:px-6 lg:px-10 lg:pt-10 lg:pb-16">
          {children}
        </main>
      </div>

      <Suspense fallback={<BottomNavView pathname="" />}>
        <BottomNav />
      </Suspense>
    </div>
  );
}
