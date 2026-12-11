import Link from "next/link";
import { notFound } from "next/navigation";
import { getBooking, getSettings } from "@/lib/data";
import { fmtDate, fmtDateFull, rupiah, waLink } from "@/lib/format";
import { statusLabel } from "@/lib/pricing";
import { ButtonLink, Card, PageHeader, SectionTitle, StatusBadge, buttonClass } from "@/components/ui";
import { IconDownload, IconEdit, IconPrinter } from "@/components/icons";
import {
  BookingDangerZone,
  DeletePaymentButton,
  PaymentForm,
  SendWhatsappButton,
} from "./client-parts";

export const metadata = { title: "Detail booking" };

const methodLabel = { transfer: "Transfer", tunai: "Tunai", lainnya: "Lainnya" } as const;

export default async function BookingDetailPage({
  params,
}: PageProps<"/dashboard/booking/[id]">) {
  const { id } = await params;
  const [b, settings] = await Promise.all([getBooking(Number(id)), getSettings()]);
  if (!b) notFound();

  const t = b.totals;
  const nights = b.weekdayNights + b.weekendNights;
  const cancelled = b.status === "batal";
  const invoicePath = `/invoice/${b.publicCode}`;

  const waMessage = [
    `Halo ${b.guestName}, berikut rincian booking di ${settings.villaName}:`,
    ``,
    `No. invoice: ${b.invoiceNumber}`,
    `Check-in: ${fmtDateFull(b.checkIn)}`,
    `Check-out: ${fmtDateFull(b.checkOut)} (${nights} malam)`,
    `Total: ${rupiah(t.total)}`,
    t.paid > 0 ? `Sudah dibayar: ${rupiah(t.paid)}` : null,
    t.balance > 0 ? `Sisa tagihan: ${rupiah(t.balance)}` : `Status: ${statusLabel[t.status]}`,
  ]
    .filter((l) => l !== null)
    .join("\n");

  return (
    <>
      <PageHeader
        back={{ href: "/dashboard/booking", label: "Booking" }}
        title={b.guestName}
        description={
          <span className="tnum inline-flex flex-wrap items-center gap-2">
            {b.invoiceNumber}
            <StatusBadge status={t.status} cancelled={cancelled} />
          </span>
        }
      />

      {/* Aksi utama */}
      <div className="mb-8 grid grid-cols-2 gap-2 sm:flex">
        <Link href={invoicePath} target="_blank" className={buttonClass("primary")}>
          <IconPrinter size={18} /> Invoice
        </Link>
        <a href={`${invoicePath}/pdf`} download className={buttonClass("secondary")}>
          <IconDownload size={18} /> PDF
        </a>
        <SendWhatsappButton phone={b.guestPhone} message={waMessage} invoicePath={invoicePath} />
        <ButtonLink href={`/dashboard/booking/${b.id}/edit`} variant="ghost">
          <IconEdit size={18} /> Edit booking
        </ButtonLink>
      </div>

      {/* Info menginap */}
      <section className="mb-8">
        <SectionTitle>Menginap</SectionTitle>
        <Card>
          <dl className="tnum grid grid-cols-2 divide-x divide-line border-b border-line">
            <div className="px-4 py-3">
              <dt className="text-[13px] text-muted">Check-in</dt>
              <dd className="mt-0.5 font-medium">{fmtDate(b.checkIn)}</dd>
            </div>
            <div className="px-4 py-3">
              <dt className="text-[13px] text-muted">Check-out</dt>
              <dd className="mt-0.5 font-medium">{fmtDate(b.checkOut)}</dd>
            </div>
          </dl>
          <dl className="divide-y divide-line text-[15px]">
            <Row label="Lama menginap" value={`${nights} malam`} />
            <Row label="Jumlah tamu" value={`${b.guestCount} orang`} />
            <Row
              label="No. WhatsApp"
              value={
                b.guestPhone ? (
                  <a href={waLink(b.guestPhone)} target="_blank" rel="noopener" className="text-forest underline-offset-2 hover:underline">
                    {b.guestPhone}
                  </a>
                ) : (
                  "–"
                )
              }
            />
          </dl>
          {b.notes && (
            <p className="border-t border-line px-4 py-3 text-[15px] whitespace-pre-line text-ink-2">
              {b.notes}
            </p>
          )}
        </Card>
      </section>

      {/* Rincian biaya */}
      <section className="mb-8">
        <SectionTitle>Rincian biaya</SectionTitle>
        <Card className="tnum text-[15px]">
          <ul className="divide-y divide-line">
            {b.weekdayNights > 0 && (
              <Line
                label={`Weekday · ${b.weekdayNights} × ${rupiah(b.weekdayPrice)}`}
                value={rupiah(b.weekdayNights * b.weekdayPrice)}
              />
            )}
            {b.weekendNights > 0 && (
              <Line
                label={`Weekend · ${b.weekendNights} × ${rupiah(b.weekendPrice)}`}
                value={rupiah(b.weekendNights * b.weekendPrice)}
              />
            )}
            {b.extras.map((e) => (
              <Line
                key={e.id}
                label={`${e.label}${e.qty > 1 ? ` · ${e.qty} × ${rupiah(e.price)}` : ""}`}
                value={rupiah(e.qty * e.price)}
              />
            ))}
            {b.discount > 0 && <Line label="Diskon" value={`− ${rupiah(b.discount)}`} />}
          </ul>
          <div className="space-y-1.5 border-t border-line-strong bg-paper/60 px-4 py-3">
            <div className="flex justify-between font-semibold">
              <span>Total</span>
              <span>{rupiah(t.total)}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Sudah dibayar</span>
              <span>{rupiah(t.paid)}</span>
            </div>
            <div className={`flex justify-between font-medium ${t.balance > 0 ? "text-clay" : "text-moss"}`}>
              <span>{t.balance > 0 ? "Sisa tagihan" : t.balance < 0 ? "Kelebihan bayar" : "Lunas"}</span>
              <span>{rupiah(Math.abs(t.balance))}</span>
            </div>
          </div>
        </Card>
      </section>

      {/* Pembayaran */}
      <section className="mb-10">
        <SectionTitle>Pembayaran</SectionTitle>
        {b.payments.length > 0 && (
          <Card className="mb-3">
            <ul className="divide-y divide-line">
              {b.payments.map((p) => (
                <li key={p.id} className="tnum flex items-center gap-3 py-2 pr-2 pl-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{rupiah(p.amount)}</p>
                    <p className="truncate text-[13px] text-muted">
                      {fmtDate(p.paidAt)} · {methodLabel[p.method]}
                      {p.note && ` · ${p.note}`}
                    </p>
                  </div>
                  <DeletePaymentButton paymentId={p.id} />
                </li>
              ))}
            </ul>
          </Card>
        )}
        {!cancelled && <PaymentForm bookingId={b.id} balance={Math.max(0, t.balance)} />}
      </section>

      <section className="border-t border-line pt-6">
        <SectionTitle>Lainnya</SectionTitle>
        <BookingDangerZone bookingId={b.id} status={b.status} />
      </section>
    </>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 px-4 py-3">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex justify-between gap-4 px-4 py-3">
      <span className="text-ink-2">{label}</span>
      <span className="shrink-0">{value}</span>
    </li>
  );
}
