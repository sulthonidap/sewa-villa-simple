import { parseISODate } from "./pricing";

const rupiahFmt = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function rupiah(value: number): string {
  // "Rp 1.500.000" — Intl memakai spasi khusus (nbsp), dirapikan jadi spasi biasa.
  return rupiahFmt.format(value).replace(/ /g, " ");
}

const dateLong = new Intl.DateTimeFormat("id-ID", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const dateShort = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const dateFull = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const monthFmt = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** "Jum, 12 Des 2026" */
export const fmtDate = (iso: string) => dateLong.format(parseISODate(iso));
/** "12 Des" */
export const fmtDateShort = (iso: string) => dateShort.format(parseISODate(iso));
/** Rentang ringkas: "11–13 Des" (bulan sama) atau "30 Des – 2 Jan" */
export function fmtRange(from: string, to: string): string {
  if (from.slice(0, 7) === to.slice(0, 7)) {
    return `${Number(from.slice(8))}–${fmtDateShort(to)}`;
  }
  return `${fmtDateShort(from)} – ${fmtDateShort(to)}`;
}
/** "12 Desember 2026" */
export const fmtDateFull = (iso: string) => dateFull.format(parseISODate(iso));
/** "Desember 2026" — terima "YYYY-MM" */
export const fmtMonth = (ym: string) => monthFmt.format(parseISODate(`${ym}-01`));

/** Tanggal (default: hari ini) menurut WIB, format YYYY-MM-DD */
export function todayWIB(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** Ubah 0812xxxx / +62812xxxx jadi 62812xxxx untuk link wa.me */
export function waNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) return "62" + digits.slice(1);
  return digits;
}

export function waLink(phone: string, text?: string): string {
  const base = `https://wa.me/${waNumber(phone)}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
