import Link from "next/link";
import type { BookingWithTotals } from "@/lib/data";
import { fmtDateShort, fmtRange, rupiah } from "@/lib/format";
import { StatusBadge, cx } from "./ui";
import { IconChevronRight } from "./icons";

export function BookingRow({
  b,
  meta = "balance",
}: {
  b: BookingWithTotals;
  /** Info di kanan bawah: sisa tagihan atau total */
  meta?: "balance" | "total";
}) {
  const nights = b.weekdayNights + b.weekendNights;
  const cancelled = b.status === "batal";
  return (
    <Link
      href={`/dashboard/booking/${b.id}`}
      className={cx(
        "flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-paper active:bg-sunken",
        cancelled && "opacity-60",
      )}
    >
      <DateBlock iso={b.checkIn} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate font-medium text-ink">{b.guestName}</p>
        </div>
        <p className="tnum mt-0.5 text-sm text-muted">
          {fmtRange(b.checkIn, b.checkOut)} · {nights} malam
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <StatusBadge status={b.totals.status} cancelled={cancelled} />
        <p className="tnum text-sm text-ink-2">
          {meta === "balance" && b.totals.balance > 0 && !cancelled ? (
            <>
              <span className="text-muted">sisa </span>
              {rupiah(b.totals.balance)}
            </>
          ) : (
            rupiah(b.totals.total)
          )}
        </p>
      </div>
      <IconChevronRight size={18} className="-mr-1 hidden shrink-0 text-line-strong sm:block" />
    </Link>
  );
}

/** Blok tanggal kecil: "12 / Des" */
export function DateBlock({ iso }: { iso: string }) {
  const [day, mon] = fmtDateShort(iso).split(" ");
  return (
    <div className="tnum flex h-12 w-11 shrink-0 flex-col items-center justify-center rounded-md border border-line bg-paper leading-none">
      <span className="text-[17px] font-semibold text-ink">{day}</span>
      <span className="mt-1 text-[11px] uppercase tracking-wide text-muted">{mon}</span>
    </div>
  );
}

export function BookingList({
  items,
  meta,
}: {
  items: BookingWithTotals[];
  meta?: "balance" | "total";
}) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
      {items.map((b) => (
        <li key={b.id}>
          <BookingRow b={b} meta={meta} />
        </li>
      ))}
    </ul>
  );
}
