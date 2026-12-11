"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { authClient } from "@/lib/auth-client";
import { cx } from "@/components/ui";
import {
  IconCalendar,
  IconHome,
  IconList,
  IconLogout,
  IconPlus,
  IconSettings,
} from "@/components/icons";

const items = [
  { href: "/dashboard", label: "Beranda", icon: IconHome, exact: true },
  { href: "/dashboard/booking", label: "Booking", icon: IconList },
  { href: "/dashboard/kalender", label: "Kalender", icon: IconCalendar },
  { href: "/dashboard/pengaturan", label: "Pengaturan", icon: IconSettings },
];

function activeChecker(pathname: string) {
  return (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");
}

/** Navigasi bawah untuk HP */
export function BottomNav() {
  return <BottomNavView pathname={usePathname()} />;
}

/** Tampilan tanpa hook, dipakai juga sebagai fallback Suspense (pathname kosong). */
export function BottomNavView({ pathname }: { pathname: string }) {
  const isActive = activeChecker(pathname);
  const hideFab = pathname.startsWith("/dashboard/booking/baru") || pathname.endsWith("/edit");

  return (
    <>
      {!hideFab && (
        <Link
          href="/dashboard/booking/baru"
          className="no-print fixed right-4 z-30 inline-flex h-14 items-center gap-2 rounded-full bg-forest pl-4 pr-5 text-[15px] font-medium text-white shadow-[0_6px_20px_-6px_rgb(44_74_59/0.6)] active:bg-forest-hover lg:hidden"
          style={{ bottom: "calc(76px + env(safe-area-inset-bottom))" }}
        >
          <IconPlus size={22} />
          Booking
        </Link>
      )}
      <nav
        aria-label="Navigasi utama"
        className="no-print pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur lg:hidden"
      >
        <ul className="mx-auto grid h-16 max-w-md grid-cols-4">
          {items.map(({ href, label, icon: Icon, exact }) => {
            const active = isActive(href, exact);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cx(
                    "flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium",
                    active ? "text-forest" : "text-muted",
                  )}
                >
                  <Icon size={22} strokeWidth={active ? 2.1 : 1.75} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}

/** Sidebar untuk layar lebar */
export function SideNav() {
  return <SideNavView pathname={usePathname()} />;
}

export function SideNavView({ pathname }: { pathname: string }) {
  const isActive = activeChecker(pathname);
  return (
    <nav aria-label="Navigasi utama" className="flex flex-1 flex-col">
      <Link
        href="/dashboard/booking/baru"
        className="mb-6 inline-flex h-11 items-center justify-center gap-2 rounded-md bg-forest text-[15px] font-medium text-white hover:bg-forest-hover"
      >
        <IconPlus size={18} />
        Booking baru
      </Link>
      <ul className="space-y-0.5">
        {items.map(({ href, label, icon: Icon, exact }) => {
          const active = isActive(href, exact);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "flex h-10 items-center gap-3 rounded-md px-3 text-[15px]",
                  active
                    ? "bg-forest-soft font-medium text-forest"
                    : "text-ink-2 hover:bg-sunken",
                )}
              >
                <Icon size={19} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-auto">
        <LogoutButton />
      </div>
    </nav>
  );
}

export function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await authClient.signOut();
          router.replace("/login");
          router.refresh();
        })
      }
      className={cx(
        "flex h-10 w-full items-center gap-3 rounded-md px-3 text-[15px] text-muted hover:bg-sunken hover:text-ink disabled:opacity-60",
        className,
      )}
    >
      <IconLogout size={19} />
      {pending ? "Keluar…" : "Keluar"}
    </button>
  );
}
