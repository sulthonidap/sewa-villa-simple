import Link from "next/link";
import { listBookingsPage } from "@/lib/data";
import { rupiah } from "@/lib/format";
import { BookingList } from "@/components/booking-card";
import { ButtonLink, EmptyState, PageHeader, cx } from "@/components/ui";
import { IconChevronLeft, IconChevronRight, IconPlus } from "@/components/icons";
import { SearchForm } from "./search-form";

export const metadata = { title: "Booking" };

const filters = [
  { value: "", label: "Semua" },
  { value: "belum", label: "Belum bayar" },
  { value: "dp", label: "DP" },
  { value: "lunas", label: "Lunas" },
  { value: "batal", label: "Batal" },
];

export default async function BookingPage({ searchParams }: PageProps<"/dashboard/booking">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const status = typeof sp.status === "string" ? sp.status : "";
  const month = typeof sp.bulan === "string" ? sp.bulan : "";

  const pageParam = typeof sp.hal === "string" ? Number(sp.hal) : 1;

  const { items, total, page, pageCount, from, to, outstanding } = await listBookingsPage({
    q,
    status,
    month,
    page: pageParam,
  });

  const href = (patch: Record<string, string>) => {
    const p = new URLSearchParams({ q, status, bulan: month, ...patch });
    for (const [k, v] of [...p.entries()]) if (!v) p.delete(k);
    const s = p.toString();
    return s ? `/dashboard/booking?${s}` : "/dashboard/booking";
  };

  return (
    <>
      <PageHeader
        title="Booking"
        description={
          total
            ? `${total} booking${outstanding > 0 ? ` · sisa tagihan ${rupiah(outstanding)}` : ""}`
            : undefined
        }
        action={
          <ButtonLink href="/dashboard/booking/baru" className="hidden lg:inline-flex">
            <IconPlus size={18} /> Booking baru
          </ButtonLink>
        }
      />

      <SearchForm q={q} month={month} status={status} />

      <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0">
        {filters.map((f) => {
          const active = status === f.value;
          return (
            <Link
              key={f.value}
              href={href({ status: f.value })}
              className={cx(
                "inline-flex h-9 shrink-0 items-center rounded-full border px-3.5 text-sm",
                active
                  ? "border-ink bg-ink text-paper"
                  : "border-line-strong bg-surface text-ink-2 hover:bg-sunken",
              )}
            >
              {f.label}
            </Link>
          );
        })}
        {(q || month) && (
          <Link
            href={href({ q: "", bulan: "" })}
            className="inline-flex h-9 shrink-0 items-center px-2 text-sm text-forest underline-offset-2 hover:underline"
          >
            Reset pencarian
          </Link>
        )}
      </div>

      {items.length ? (
        <>
          <BookingList items={items} />
          {pageCount > 1 && (
            <nav aria-label="Halaman" className="mt-4 flex items-center justify-between gap-3">
              <PageLink href={page > 1 ? href({ hal: String(page - 1) }) : null} label="Sebelumnya">
                <IconChevronLeft size={18} /> <span className="hidden sm:inline">Sebelumnya</span>
              </PageLink>
              <p className="tnum text-center text-sm text-muted">
                {from}–{to} dari {total}
                <span className="block text-[12px]">
                  Halaman {page} / {pageCount}
                </span>
              </p>
              <PageLink href={page < pageCount ? href({ hal: String(page + 1) }) : null} label="Berikutnya">
                <span className="hidden sm:inline">Berikutnya</span> <IconChevronRight size={18} />
              </PageLink>
            </nav>
          )}
        </>
      ) : (
        <EmptyState title={q || status || month ? "Tidak ada booking yang cocok." : "Belum ada booking."}>
          {!(q || status || month) && (
            <Link href="/dashboard/booking/baru" className="text-forest underline">
              Catat booking pertama
            </Link>
          )}
        </EmptyState>
      )}
    </>
  );
}

function PageLink({
  href,
  label,
  children,
}: {
  href: string | null;
  label: string;
  children: React.ReactNode;
}) {
  const cls =
    "press inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-md border px-3 text-[15px]";
  if (!href) {
    return (
      <span aria-disabled className={cx(cls, "border-line text-line-strong")}>
        {children}
      </span>
    );
  }
  return (
    <Link href={href} aria-label={label} className={cx(cls, "border-line-strong bg-surface text-ink-2 hover:bg-sunken")}>
      {children}
    </Link>
  );
}