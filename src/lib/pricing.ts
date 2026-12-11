/**
 * Logika harga yang dipakai di server dan di form (client).
 * Tanggal selalu string "YYYY-MM-DD" dan dihitung dalam UTC supaya tidak geser karena zona waktu.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  return toISODate(new Date(parseISODate(iso).getTime() + days * DAY_MS));
}

/** Malam Jumat & Sabtu dihitung tarif weekend. */
export function isWeekendNight(iso: string): boolean {
  const day = parseISODate(iso).getUTCDay(); // 0 = Minggu
  return day === 5 || day === 6;
}

export function countNights(checkIn: string, checkOut: string) {
  let weekday = 0;
  let weekend = 0;
  if (!checkIn || !checkOut || checkOut <= checkIn) {
    return { weekday, weekend, total: 0 };
  }
  for (let d = checkIn; d < checkOut; d = addDays(d, 1)) {
    if (isWeekendNight(d)) weekend++;
    else weekday++;
  }
  return { weekday, weekend, total: weekday + weekend };
}

export type ExtraLine = { label: string; qty: number; price: number };

export type PaymentStatus = "belum" | "dp" | "lunas";

export function calcTotals(input: {
  weekdayNights: number;
  weekendNights: number;
  weekdayPrice: number;
  weekendPrice: number;
  discount: number;
  extras: ExtraLine[];
  payments?: { amount: number }[];
}) {
  const nightsSubtotal =
    input.weekdayNights * input.weekdayPrice +
    input.weekendNights * input.weekendPrice;
  const extrasTotal = input.extras.reduce((s, e) => s + e.qty * e.price, 0);
  const total = Math.max(0, nightsSubtotal + extrasTotal - input.discount);
  const paid = (input.payments ?? []).reduce((s, p) => s + p.amount, 0);
  const balance = total - paid;
  const status: PaymentStatus =
    paid <= 0 && total > 0 ? "belum" : balance > 0 ? "dp" : "lunas";
  return { nightsSubtotal, extrasTotal, total, paid, balance, status };
}

export const statusLabel: Record<PaymentStatus, string> = {
  belum: "Belum bayar",
  dp: "DP",
  lunas: "Lunas",
};
