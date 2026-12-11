import Link from "next/link";
import { getBookingsInRange } from "@/lib/data";
import { isYM, monthGrid, occupancyMap, shiftMonth, weekdayLabels } from "@/lib/calendar";
import { fmtDateShort, fmtMonth, fmtRange, todayWIB } from "@/lib/format";
import { addDays } from "@/lib/pricing";
import { EmptyState, PageHeader, SectionTitle, cx } from "@/components/ui";
import { IconChevronLeft, IconChevronRight } from "@/components/icons";
import { DateBlock } from "@/components/booking-card";

export const metadata = { title: "Kalender" };

export default async function CalendarPage({ searchParams }: PageProps<"/dashboard/kalender">) {
  const sp = await searchParams;
  const today = todayWIB();
  const ym = isYM(sp.bulan) ? sp.bulan : today.slice(0, 7);
  const { cells, start, end } = monthGrid(ym);

  const rows = await getBookingsInRange(start, end);
  const occ = occupancyMap(rows, start, end);
  const bookedNights = occ.size;
  const daysInMonth = cells.filter(Boolean).length;

  return (
    <>
      <PageHeader title="Kalender" description={`${bookedNights} dari ${daysInMonth} malam terisi`} />

      <div className="mb-3 flex items-center justify-between">
        <Link
          href={`/dashboard/kalender?bulan=${shiftMonth(ym, -1)}`}
          aria-label="Bulan sebelumnya"
          className="grid size-11 place-items-center rounded-md text-ink-2 hover:bg-sunken"
        >
          <IconChevronLeft />
        </Link>
        <div className="text-center">
          <p className="font-serif text-xl capitalize">{fmtMonth(ym)}</p>
          {ym !== today.slice(0, 7) && (
            <Link href="/dashboard/kalender" className="text-[13px] text-forest hover:underline">
              Kembali ke bulan ini
            </Link>
          )}
        </div>
        <Link
          href={`/dashboard/kalender?bulan=${shiftMonth(ym, 1)}`}
          aria-label="Bulan berikutnya"
          className="grid size-11 place-items-center rounded-md text-ink-2 hover:bg-sunken"
        >
          <IconChevronRight />
        </Link>
      </div>

      <div className="overflow-hidden rounded-lg border border-line bg-surface">
        <div className="grid grid-cols-7 border-b border-line bg-paper text-center text-[12px] font-medium text-muted">
          {weekdayLabels.map((d, i) => (
            <div key={d} className={cx("py-2", i >= 4 && i <= 5 && "text-ink-2")}>
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {cells.map((d, i) => {
            if (!d) return <div key={`e${i}`} className="aspect-square border-b border-line bg-paper/50 sm:aspect-[4/3]" />;
            const b = occ.get(d);
            const isStart = b && (b.checkIn === d || d === start);
            const continues = b && addDays(d, 1) < b.checkOut;
            const isToday = d === today;
            const isPast = d < today;
            const day = Number(d.slice(8));

            const inner = (
              <>
                <span
                  className={cx(
                    "tnum grid size-7 place-items-center rounded-full text-[14px]",
                    isToday && !b && "bg-ink text-paper font-semibold",
                    isToday && b && "ring-2 ring-white font-semibold",
                  )}
                >
                  {day}
                </span>
                {isStart && (
                  <span className="mt-auto hidden truncate text-[11px] leading-tight font-medium sm:block">
                    {b.guestName}
                  </span>
                )}
              </>
            );

            const cls = cx(
              "relative flex aspect-square flex-col items-start border-b border-line p-1 sm:aspect-[4/3] sm:p-1.5",
              b
                ? "bg-forest text-white"
                : isPast
                  ? "text-muted/70"
                  : "text-ink hover:bg-forest-soft active:bg-forest-soft",
              b && continues && "border-r-0",
              !b && (i % 7 !== 6) && "border-r border-r-line",
              b && !continues && i % 7 !== 6 && "border-r-2 border-r-surface",
            );

            return b ? (
              <Link key={d} href={`/dashboard/booking/${b.id}`} className={cls} title={b.guestName}>
                {inner}
              </Link>
            ) : isPast ? (
              <div key={d} className={cls}>{inner}</div>
            ) : (
              <Link
                key={d}
                href={`/dashboard/booking/baru?checkIn=${d}`}
                className={cls}
                aria-label={`Booking baru mulai ${fmtDateShort(d)}`}
              >
                {inner}
              </Link>
            );
          })}
        </div>
      </div>
      <p className="mt-2 text-[13px] text-muted">
        Kotak hijau = malam terisi. Ketuk tanggal kosong untuk membuat booking.
      </p>

      <section className="mt-8">
        <SectionTitle>Booking bulan ini</SectionTitle>
        {rows.length ? (
          <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
            {rows.map((b) => (
              <li key={b.id}>
                <Link
                  href={`/dashboard/booking/${b.id}`}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-paper"
                >
                  <DateBlock iso={b.checkIn} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{b.guestName}</p>
                    <p className="tnum text-sm text-muted">
                      {fmtRange(b.checkIn, b.checkOut)} ·{" "}
                      {b.weekdayNights + b.weekendNights} malam · {b.guestCount} orang
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="Belum ada booking di bulan ini." />
        )}
      </section>
    </>
  );
}
