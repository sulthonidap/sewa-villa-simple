import "server-only";
import { connection } from "next/server";
import { and, asc, desc, eq, gte, ilike, inArray, lt, gt, or } from "drizzle-orm";
import { db } from "@/db";
import {
  booking,
  bookingExtra,
  payment,
  settings,
  type Booking,
  type BookingExtra,
  type Payment,
  type Settings,
} from "@/db/schema";
import { requireAdmin } from "./session";
import { addDays, calcTotals } from "./pricing";
import { todayWIB } from "./format";

/* ---------------------------------------------------------------
 * Pengaturan (dipakai juga oleh halaman publik)
 * ------------------------------------------------------------- */

export async function getSettings(): Promise<Settings> {
  await connection();
  const row = await db.query.settings.findFirst({ where: eq(settings.id, 1) });
  if (row) return row;
  const [created] = await db
    .insert(settings)
    .values({ id: 1 })
    .onConflictDoNothing()
    .returning();
  return created ?? (await db.query.settings.findFirst({ where: eq(settings.id, 1) }))!;
}

/* ---------------------------------------------------------------
 * Booking
 * ------------------------------------------------------------- */

export type BookingWithTotals = Booking & {
  extras: BookingExtra[];
  payments: Payment[];
  totals: ReturnType<typeof calcTotals>;
};

async function attachTotals(rows: Booking[]): Promise<BookingWithTotals[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const [extras, payments] = await Promise.all([
    db.select().from(bookingExtra).where(inArray(bookingExtra.bookingId, ids)),
    db
      .select()
      .from(payment)
      .where(inArray(payment.bookingId, ids))
      .orderBy(asc(payment.paidAt), asc(payment.id)),
  ]);
  return rows.map((b) => {
    const ex = extras.filter((e) => e.bookingId === b.id);
    const pay = payments.filter((p) => p.bookingId === b.id);
    return {
      ...b,
      extras: ex,
      payments: pay,
      totals: calcTotals({ ...b, extras: ex, payments: pay }),
    };
  });
}

export type BookingFilter = {
  q?: string;
  /** "YYYY-MM": booking yang check-in di bulan ini */
  month?: string;
  /** belum | dp | lunas | batal */
  status?: string;
};

export async function listBookings(filter: BookingFilter = {}) {
  await requireAdmin();
  const conds = [];
  if (filter.q) {
    const q = `%${filter.q}%`;
    conds.push(
      or(
        ilike(booking.guestName, q),
        ilike(booking.guestPhone, q),
        ilike(booking.invoiceNumber, q),
      ),
    );
  }
  if (filter.month && /^\d{4}-\d{2}$/.test(filter.month)) {
    const start = `${filter.month}-01`;
    const [y, m] = filter.month.split("-").map(Number);
    const next = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, "0")}-01`;
    conds.push(and(gte(booking.checkIn, start), lt(booking.checkIn, next)));
  }
  if (filter.status === "batal") conds.push(eq(booking.status, "batal"));
  else if (filter.status) conds.push(eq(booking.status, "aktif"));

  const rows = await db
    .select()
    .from(booking)
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(booking.checkIn), desc(booking.id));

  const withTotals = await attachTotals(rows);
  if (filter.status && filter.status !== "batal") {
    return withTotals.filter((b) => b.totals.status === filter.status);
  }
  return withTotals;
}

export const PAGE_SIZE = 20;

/**
 * Daftar booking per halaman. Status bayar dihitung dari pembayaran,
 * jadi filter & potong halaman dilakukan setelah total dihitung.
 * Untuk satu villa (ratusan booking per tahun) ini masih ringan.
 */
export async function listBookingsPage(filter: BookingFilter & { page?: number } = {}) {
  const all = await listBookings(filter);
  const total = all.length;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, Math.trunc(filter.page ?? 1) || 1), pageCount);
  const start = (page - 1) * PAGE_SIZE;
  const outstanding = all
    .filter((b) => b.status === "aktif")
    .reduce((s, b) => s + Math.max(0, b.totals.balance), 0);
  return {
    items: all.slice(start, start + PAGE_SIZE),
    total,
    page,
    pageCount,
    from: total ? start + 1 : 0,
    to: Math.min(start + PAGE_SIZE, total),
    outstanding,
  };
}

export async function getBooking(id: number) {
  await requireAdmin();
  if (!Number.isInteger(id)) return null;
  const row = await db.query.booking.findFirst({ where: eq(booking.id, id) });
  if (!row) return null;
  return (await attachTotals([row]))[0];
}

/** Untuk halaman invoice publik: tanpa login, dicari pakai kode acak. */
export async function getBookingByCode(code: string) {
  await connection();
  const row = await db.query.booking.findFirst({
    where: eq(booking.publicCode, code),
  });
  if (!row) return null;
  return (await attachTotals([row]))[0];
}

/** Booking aktif yang menginap di rentang [from, to). */
export async function getBookingsInRange(from: string, to: string) {
  await requireAdmin();
  return db
    .select()
    .from(booking)
    .where(
      and(
        eq(booking.status, "aktif"),
        lt(booking.checkIn, to),
        gt(booking.checkOut, from),
      ),
    )
    .orderBy(asc(booking.checkIn));
}

/** Tanggal terisi untuk ditampilkan di landing page (tanpa data tamu). */
export async function getBookedRanges(from: string, to: string) {
  await connection();
  return db
    .select({ checkIn: booking.checkIn, checkOut: booking.checkOut })
    .from(booking)
    .where(
      and(
        eq(booking.status, "aktif"),
        lt(booking.checkIn, to),
        gt(booking.checkOut, from),
      ),
    )
    .orderBy(asc(booking.checkIn));
}

export async function getDashboardSummary() {
  await requireAdmin();
  const today = todayWIB();
  const month = today.slice(0, 7);

  const [monthBookings, upcomingRows, activeRows] = await Promise.all([
    listBookings({ month }),
    db
      .select()
      .from(booking)
      .where(
        and(
          eq(booking.status, "aktif"),
          gte(booking.checkIn, today),
          lt(booking.checkIn, addDays(today, 30)),
        ),
      )
      .orderBy(asc(booking.checkIn))
      .limit(5),
    // Booking yang belum selesai (checkout hari ini atau nanti), untuk cek tagihan
    db
      .select()
      .from(booking)
      .where(and(eq(booking.status, "aktif"), gte(booking.checkOut, today)))
      .orderBy(asc(booking.checkIn)),
  ]);

  const activeMonth = monthBookings.filter((b) => b.status === "aktif");
  const nightsBooked = activeMonth.reduce(
    (s, b) => s + b.weekdayNights + b.weekendNights,
    0,
  );
  const [upcoming, active] = await Promise.all([
    attachTotals(upcomingRows),
    attachTotals(activeRows),
  ]);

  const staying = active.find((b) => b.checkIn <= today && b.checkOut > today) ?? null;

  return {
    today,
    month,
    staying,
    upcoming,
    unpaid: active.filter((b) => b.totals.balance > 0),
    stats: {
      bookings: activeMonth.length,
      nights: nightsBooked,
      revenue: activeMonth.reduce((s, b) => s + b.totals.total, 0),
      received: activeMonth.reduce((s, b) => s + b.totals.paid, 0),
    },
  };
}
