import type { BookingWithTotals } from "./data";
import { rupiah } from "./format";

/** Dipakai bersama oleh halaman invoice (HTML) dan file PDF-nya. */

export const methodLabel = { transfer: "Transfer", tunai: "Tunai", lainnya: "Lainnya" } as const;

export type StampTone = "muted" | "moss" | "amber" | "clay";

export function invoiceStamp(b: BookingWithTotals): { text: string; tone: StampTone } {
  if (b.status === "batal") return { text: "Dibatalkan", tone: "muted" };
  if (b.totals.status === "lunas") return { text: "Lunas", tone: "moss" };
  if (b.totals.status === "dp") return { text: "DP diterima", tone: "amber" };
  return { text: "Belum dibayar", tone: "clay" };
}

export type InvoiceLine = { label: string; detail?: string; amount: number };

export function invoiceLines(b: BookingWithTotals): InvoiceLine[] {
  const lines: InvoiceLine[] = [];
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
  return lines;
}

/** "INV/2026/12/0001" → "INV-2026-12-0001.pdf" */
export function invoiceFileName(invoiceNumber: string): string {
  return `${invoiceNumber.replace(/[^A-Za-z0-9-]+/g, "-")}.pdf`;
}
