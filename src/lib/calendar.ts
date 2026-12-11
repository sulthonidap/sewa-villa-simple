import { addDays, parseISODate, toISODate } from "./pricing";

export const weekdayLabels = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

/** "YYYY-MM" valid? */
export const isYM = (v: unknown): v is string => typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);

export function shiftMonth(ym: string, delta: number): string {
  const d = parseISODate(`${ym}-01`);
  d.setUTCMonth(d.getUTCMonth() + delta);
  return toISODate(d).slice(0, 7);
}

/**
 * Grid bulan mulai Senin. Sel di luar bulan berisi null.
 * Mengembalikan juga rentang [start, end) untuk query.
 */
export function monthGrid(ym: string) {
  const first = `${ym}-01`;
  const next = `${shiftMonth(ym, 1)}-01`;
  const lead = (parseISODate(first).getUTCDay() + 6) % 7; // Senin = 0
  const cells: (string | null)[] = Array(lead).fill(null);
  for (let d = first; d < next; d = addDays(d, 1)) cells.push(d);
  while (cells.length % 7) cells.push(null);
  return { cells, start: first, end: next };
}

/** Peta tanggal → booking yang menginap pada malam itu. */
export function occupancyMap<T extends { checkIn: string; checkOut: string }>(
  rows: T[],
  start: string,
  end: string,
) {
  const map = new Map<string, T>();
  for (const r of rows) {
    const from = r.checkIn > start ? r.checkIn : start;
    const to = r.checkOut < end ? r.checkOut : end;
    for (let d = from; d < to; d = addDays(d, 1)) map.set(d, r);
  }
  return map;
}
