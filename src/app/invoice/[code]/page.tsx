import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getBookingByCode, getSettings } from "@/lib/data";
import { fmtDateFull, rupiah, todayWIB } from "@/lib/format";
import { cx } from "@/components/ui";
import { PrintButton } from "./print-button";

export const metadata: Metadata = {
  title: "Invoice",
  robots: { index: false, follow: false },
};

const methodLabel = { transfer: "Transfer", tunai: "Tunai", lainnya: "Lainnya" } as const;

export default function InvoicePage({ params }: PageProps<"/invoice/[code]">) {
  return (
    <main className="min-h-dvh bg-sunken px-3 py-4 sm:px-6 sm:py-10">
      <Suspense fallback={<div className="mx-auto h-[80dvh] max-w-[210mm] animate-pulse rounded-lg bg-surface" />}>
        <Invoice params={params} />
      </Suspense>
    </main>
  );
}

async function Invoice({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const [b, s] = await Promise.all([getBookingByCode(code), getSettings()]);
  if (!b) notFound();

  const t = b.totals;
  const nights = b.weekdayNights + b.weekendNights;
  const cancelled = b.status === "batal";
  const stamp = cancelled
    ? { text: "Dibatalkan", cls: "text-muted border-muted" }
    : t.status === "lunas"
      ? { text: "Lunas", cls: "text-moss border-moss" }
      : t.status === "dp"
        ? { text: "DP diterima", cls: "text-amber border-amber" }
        : { text: "Belum dibayar", cls: "text-clay border-clay" };

  const lines: { label: string; detail?: string; amount: number }[] = [];
  if (b.weekdayNights > 0)
    lines.push({
      label: "Sewa villa · weekday",
      detail: `${b.weekdayNights} malam × ${rupiah(b.weekdayPrice)}`,
      amount: b.weekdayNights * b.weekdayPrice,
    });
  if (b.weekendNights > 0)
    lines.push({
      label: "Sewa villa · weekend",
      detail: `${b.weekendNights} malam × ${rupiah(b.weekendPrice)}`,
      amount: b.weekendNights * b.weekendPrice,
    });
  for (const e of b.extras)
    lines.push({
      label: e.label,
      detail: e.qty > 1 ? `${e.qty} × ${rupiah(e.price)}` : undefined,
      amount: e.qty * e.price,
    });

  return (
    <>
      <div className="no-print mx-auto mb-4 flex max-w-[210mm] items-center justify-between gap-3">
        <p className="text-sm text-muted">Invoice {b.invoiceNumber}</p>
        <PrintButton />
      </div>

      <article className="print-flat mx-auto max-w-[210mm] rounded-lg border border-line bg-white px-5 py-7 text-[14px] leading-relaxed text-ink shadow-[0_1px_2px_rgb(0_0_0/0.04)] sm:px-12 sm:py-12">
        {/* Kop */}
        <header className="flex flex-col gap-6 border-b border-ink pb-6 sm:flex-row sm:items-start sm:justify-between print:flex-row print:items-start print:justify-between">
          <div>
            <p className="font-serif text-[26px] leading-tight tracking-tight">{s.villaName}</p>
            <div className="mt-2 space-y-0.5 text-[13px] text-ink-2">
              {s.address && <p className="max-w-xs">{s.address}</p>}
              {(s.whatsapp || s.email) && (
                <p>{[s.whatsapp && `WA ${s.whatsapp}`, s.email].filter(Boolean).join(" · ")}</p>
              )}
            </div>
          </div>
          <div className="sm:text-right print:text-right">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-muted">Invoice</p>
            <p className="tnum mt-1 font-mono text-[15px]">{b.invoiceNumber}</p>
            <p className="tnum mt-1 text-[13px] text-ink-2">
              Tanggal: {fmtDateFull(todayWIB(b.createdAt))}
            </p>
          </div>
        </header>

        {/* Tamu & menginap */}
        <section className="grid gap-6 py-6 sm:grid-cols-[1fr_1fr_auto] print:grid-cols-[1fr_1fr_auto]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Ditagihkan kepada</p>
            <p className="mt-1.5 text-[15px] font-medium">{b.guestName}</p>
            {b.guestPhone && <p className="tnum text-ink-2">{b.guestPhone}</p>}
            <p className="text-ink-2">{b.guestCount} orang</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Menginap</p>
            <p className="tnum mt-1.5">
              {fmtDateFull(b.checkIn)} <span className="text-muted">({s.checkInTime})</span>
            </p>
            <p className="tnum">
              s.d. {fmtDateFull(b.checkOut)} <span className="text-muted">({s.checkOutTime})</span>
            </p>
            <p className="text-ink-2">{nights} malam</p>
          </div>
          <div className="self-start">
            <span
              className={cx(
                "inline-block -rotate-3 rounded-sm border-2 px-3 py-1 text-[13px] font-bold uppercase tracking-[0.14em]",
                stamp.cls,
              )}
            >
              {stamp.text}
            </span>
          </div>
        </section>

        {/* Rincian */}
        <table className="tnum w-full border-collapse">
          <thead>
            <tr className="border-y border-line-strong text-left text-[11px] uppercase tracking-[0.14em] text-muted">
              <th className="py-2.5 font-semibold">Keterangan</th>
              <th className="py-2.5 text-right font-semibold">Jumlah</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l, i) => (
              <tr key={i} className="border-b border-line align-top">
                <td className="py-3 pr-4">
                  <p>{l.label}</p>
                  {l.detail && <p className="text-[13px] text-muted">{l.detail}</p>}
                </td>
                <td className="py-3 text-right whitespace-nowrap">{rupiah(l.amount)}</td>
              </tr>
            ))}
            {b.discount > 0 && (
              <tr className="border-b border-line">
                <td className="py-3 pr-4">Diskon</td>
                <td className="py-3 text-right whitespace-nowrap">− {rupiah(b.discount)}</td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Total */}
        <div className="tnum mt-4 ml-auto w-full max-w-xs space-y-1.5 sm:max-w-[18rem] print:max-w-[18rem]">
          <div className="flex justify-between text-[16px] font-semibold">
            <span>Total</span>
            <span>{rupiah(t.total)}</span>
          </div>
          {b.payments.map((p) => (
            <div key={p.id} className="flex justify-between gap-3 text-[13px] text-ink-2">
              <span>
                {p.note || "Pembayaran"} · {fmtDateFull(p.paidAt)}
                <span className="text-muted"> ({methodLabel[p.method]})</span>
              </span>
              <span className="whitespace-nowrap">− {rupiah(p.amount)}</span>
            </div>
          ))}
          <div className="!mt-3 flex justify-between border-t-2 border-ink pt-2 text-[16px] font-semibold">
            <span>{t.balance > 0 ? "Sisa tagihan" : "Sisa"}</span>
            <span>{rupiah(Math.max(0, t.balance))}</span>
          </div>
        </div>

        {/* Pembayaran & catatan */}
        <footer className="mt-10 grid gap-6 border-t border-line pt-6 text-[13px] sm:grid-cols-2 print:grid-cols-2">
          {s.bankAccount && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                Pembayaran ke
              </p>
              <p className="mt-1.5 text-[14px] font-medium">{s.bankName}</p>
              <p className="tnum font-mono text-[15px]">{s.bankAccount}</p>
              <p className="text-ink-2">a.n. {s.bankHolder}</p>
            </div>
          )}
          {s.invoiceNote && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Ketentuan</p>
              <p className="mt-1.5 whitespace-pre-line text-ink-2">{s.invoiceNote}</p>
            </div>
          )}
        </footer>

        <p className="mt-10 text-center text-[12px] text-muted">
          Terima kasih telah memilih {s.villaName}.
        </p>
      </article>
    </>
  );
}
