import Link from "next/link";
import { getDashboardSummary } from "@/lib/data";
import { fmtDate, fmtMonth, rupiah } from "@/lib/format";
import { BookingList } from "@/components/booking-card";
import { Card, EmptyState, SectionTitle, StatusBadge } from "@/components/ui";

export const metadata = { title: "Beranda" };

export default async function DashboardHome() {
  const s = await getDashboardSummary();

  return (
    <>
      <header className="mb-6">
        <p className="text-sm text-muted">{fmtDate(s.today)}</p>
        <h1 className="mt-1 font-serif text-[28px] leading-tight tracking-[-0.01em] sm:text-[32px]">
          {s.staying ? "Villa sedang terisi" : "Villa kosong hari ini"}
        </h1>
      </header>

      {s.staying && (
        <Link
          href={`/dashboard/booking/${s.staying.id}`}
          className="mb-8 block rounded-lg bg-forest px-5 py-4 text-white active:bg-forest-hover"
        >
          <p className="text-[13px] font-medium uppercase tracking-[0.08em] text-white/70">
            Sedang menginap
          </p>
          <div className="mt-1 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-lg font-medium">{s.staying.guestName}</p>
              <p className="tnum text-sm text-white/80">
                Check-out {fmtDate(s.staying.checkOut)}
              </p>
            </div>
            {s.staying.totals.balance > 0 ? (
              <p className="tnum shrink-0 text-right text-sm">
                <span className="block text-white/70">Sisa tagihan</span>
                <span className="font-medium">{rupiah(s.staying.totals.balance)}</span>
              </p>
            ) : (
              <StatusBadge status="lunas" className="bg-white/15! text-white!" />
            )}
          </div>
        </Link>
      )}

      <section className="mb-8">
        <SectionTitle>{fmtMonth(s.month)}</SectionTitle>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line">
          <Stat label="Booking" value={String(s.stats.bookings)} />
          <Stat label="Malam terisi" value={String(s.stats.nights)} />
          <Stat label="Nilai booking" value={rupiah(s.stats.revenue)} />
          <Stat
            label="Sudah diterima"
            value={rupiah(s.stats.received)}
            sub={
              s.stats.revenue > s.stats.received
                ? `kurang ${rupiah(s.stats.revenue - s.stats.received)}`
                : undefined
            }
          />
        </div>
      </section>

      <section className="mb-8">
        <SectionTitle
          action={
            <Link href="/dashboard/kalender" className="text-sm text-forest hover:underline">
              Kalender
            </Link>
          }
        >
          Check-in 30 hari ke depan
        </SectionTitle>
        {s.upcoming.length ? (
          <BookingList items={s.upcoming} />
        ) : (
          <EmptyState title="Belum ada check-in terjadwal." />
        )}
      </section>

      <section>
        <SectionTitle>Belum lunas</SectionTitle>
        {s.unpaid.length ? (
          <BookingList items={s.unpaid} />
        ) : (
          <Card className="px-4 py-4 text-sm text-muted">
            Semua booking yang berjalan sudah lunas.
          </Card>
        )}
      </section>
    </>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="bg-surface px-4 py-3.5">
      <p className="text-[13px] text-muted">{label}</p>
      <p className="tnum mt-1 text-lg font-semibold tracking-tight text-ink sm:text-xl">
        {value}
      </p>
      {sub && <p className="tnum mt-0.5 text-xs text-clay">{sub}</p>}
    </div>
  );
}
