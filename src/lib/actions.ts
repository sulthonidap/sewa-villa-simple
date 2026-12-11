"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, desc, eq, gt, like, lt, ne } from "drizzle-orm";
import { db } from "@/db";
import { booking, bookingExtra, payment, settings } from "@/db/schema";
import { requireAdmin } from "./session";
import { countNights, type ExtraLine } from "./pricing";
import { todayWIB, fmtDateShort } from "./format";

export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  ok?: boolean;
} | null;

/* ---------------------------------------------------------------
 * Helper
 * ------------------------------------------------------------- */

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

/** Terima "1.500.000", "1500000", "Rp 1.500.000" → 1500000 */
function money(fd: FormData, key: string): number {
  const digits = str(fd, key).replace(/\D/g, "");
  return digits ? Math.min(Number(digits), 2_000_000_000) : 0;
}

function int(fd: FormData, key: string, fallback = 0): number {
  const n = Number.parseInt(str(fd, key), 10);
  return Number.isFinite(n) ? n : fallback;
}

const isISODate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);

function parseExtras(raw: string): ExtraLine[] {
  try {
    const parsed = JSON.parse(raw || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((e) => ({
        label: String(e?.label ?? "").trim().slice(0, 100),
        qty: Math.max(1, Math.min(999, Math.trunc(Number(e?.qty) || 1))),
        price: Math.max(0, Math.min(1_000_000_000, Math.trunc(Number(e?.price) || 0))),
      }))
      .filter((e) => e.label && e.price > 0);
  } catch {
    return [];
  }
}

async function findConflict(checkIn: string, checkOut: string, excludeId?: number) {
  const conds = [
    eq(booking.status, "aktif"),
    lt(booking.checkIn, checkOut),
    gt(booking.checkOut, checkIn),
  ];
  if (excludeId) conds.push(ne(booking.id, excludeId));
  return db.query.booking.findFirst({ where: and(...conds) });
}

async function nextInvoiceNumber(): Promise<string> {
  const [y, m] = todayWIB().split("-");
  const prefix = `INV/${y}/${m}/`;
  const last = await db
    .select({ n: booking.invoiceNumber })
    .from(booking)
    .where(like(booking.invoiceNumber, `${prefix}%`))
    .orderBy(desc(booking.invoiceNumber))
    .limit(1);
  const seq = last[0] ? Number(last[0].n.slice(prefix.length)) + 1 : 1;
  return prefix + String(seq).padStart(4, "0");
}

function revalidateAll() {
  revalidatePath("/", "layout");
}

/* ---------------------------------------------------------------
 * Booking
 * ------------------------------------------------------------- */

type BookingInput = {
  guestName: string;
  guestPhone: string;
  guestCount: number;
  checkIn: string;
  checkOut: string;
  weekdayPrice: number;
  weekendPrice: number;
  discount: number;
  notes: string;
  extras: ExtraLine[];
};

function readBookingForm(fd: FormData):
  | { data: BookingInput; fieldErrors?: undefined }
  | { data?: undefined; fieldErrors: Record<string, string> } {
  const data: BookingInput = {
    guestName: str(fd, "guestName").slice(0, 120),
    guestPhone: str(fd, "guestPhone").slice(0, 30),
    guestCount: Math.max(1, int(fd, "guestCount", 1)),
    checkIn: str(fd, "checkIn"),
    checkOut: str(fd, "checkOut"),
    weekdayPrice: money(fd, "weekdayPrice"),
    weekendPrice: money(fd, "weekendPrice"),
    discount: money(fd, "discount"),
    notes: str(fd, "notes").slice(0, 2000),
    extras: parseExtras(str(fd, "extras")),
  };
  const fieldErrors: Record<string, string> = {};
  if (!data.guestName) fieldErrors.guestName = "Nama tamu wajib diisi.";
  if (!isISODate(data.checkIn)) fieldErrors.checkIn = "Pilih tanggal check-in.";
  if (!isISODate(data.checkOut)) fieldErrors.checkOut = "Pilih tanggal check-out.";
  else if (isISODate(data.checkIn) && data.checkOut <= data.checkIn)
    fieldErrors.checkOut = "Check-out harus setelah check-in.";
  if (Object.keys(fieldErrors).length) return { fieldErrors };
  return { data };
}

function conflictMessage(c: { guestName: string; checkIn: string; checkOut: string }) {
  return `Tanggal bentrok dengan booking ${c.guestName} (${fmtDateShort(c.checkIn)} – ${fmtDateShort(c.checkOut)}).`;
}

export async function createBooking(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = readBookingForm(fd);
  if (!parsed.data) return { fieldErrors: parsed.fieldErrors };
  const d = parsed.data;

  const conflict = await findConflict(d.checkIn, d.checkOut);
  if (conflict) return { error: conflictMessage(conflict) };

  const nights = countNights(d.checkIn, d.checkOut);
  let newId: number | undefined;

  // Coba ulang kalau nomor invoice kebetulan sama (dua booking dibuat bersamaan).
  for (let attempt = 0; attempt < 3 && !newId; attempt++) {
    try {
      newId = await db.transaction(async (tx) => {
        const [row] = await tx
          .insert(booking)
          .values({
            invoiceNumber: await nextInvoiceNumber(),
            publicCode: randomBytes(9).toString("base64url"),
            guestName: d.guestName,
            guestPhone: d.guestPhone,
            guestCount: d.guestCount,
            checkIn: d.checkIn,
            checkOut: d.checkOut,
            weekdayNights: nights.weekday,
            weekendNights: nights.weekend,
            weekdayPrice: d.weekdayPrice,
            weekendPrice: d.weekendPrice,
            discount: d.discount,
            notes: d.notes,
          })
          .returning({ id: booking.id });
        if (d.extras.length) {
          await tx
            .insert(bookingExtra)
            .values(d.extras.map((e) => ({ ...e, bookingId: row.id })));
        }
        return row.id;
      });
    } catch (err) {
      if (attempt === 2) throw err;
    }
  }

  revalidateAll();
  redirect(`/dashboard/booking/${newId}`);
}

export async function updateBooking(
  id: number,
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  await requireAdmin();
  const existing = await db.query.booking.findFirst({ where: eq(booking.id, id) });
  if (!existing) return { error: "Booking tidak ditemukan." };

  const parsed = readBookingForm(fd);
  if (!parsed.data) return { fieldErrors: parsed.fieldErrors };
  const d = parsed.data;

  if (existing.status === "aktif") {
    const conflict = await findConflict(d.checkIn, d.checkOut, id);
    if (conflict) return { error: conflictMessage(conflict) };
  }

  const nights = countNights(d.checkIn, d.checkOut);
  await db.transaction(async (tx) => {
    await tx
      .update(booking)
      .set({
        guestName: d.guestName,
        guestPhone: d.guestPhone,
        guestCount: d.guestCount,
        checkIn: d.checkIn,
        checkOut: d.checkOut,
        weekdayNights: nights.weekday,
        weekendNights: nights.weekend,
        weekdayPrice: d.weekdayPrice,
        weekendPrice: d.weekendPrice,
        discount: d.discount,
        notes: d.notes,
        updatedAt: new Date(),
      })
      .where(eq(booking.id, id));
    await tx.delete(bookingExtra).where(eq(bookingExtra.bookingId, id));
    if (d.extras.length) {
      await tx.insert(bookingExtra).values(d.extras.map((e) => ({ ...e, bookingId: id })));
    }
  });

  revalidateAll();
  redirect(`/dashboard/booking/${id}`);
}

export async function setBookingStatus(
  id: number,
  status: "aktif" | "batal",
): Promise<FormState> {
  await requireAdmin();
  const existing = await db.query.booking.findFirst({ where: eq(booking.id, id) });
  if (!existing) return { error: "Booking tidak ditemukan." };
  if (status === "aktif") {
    const conflict = await findConflict(existing.checkIn, existing.checkOut, id);
    if (conflict) return { error: conflictMessage(conflict) };
  }
  await db
    .update(booking)
    .set({ status, updatedAt: new Date() })
    .where(eq(booking.id, id));
  revalidateAll();
  return { ok: true };
}

export async function deleteBooking(id: number) {
  await requireAdmin();
  await db.delete(booking).where(eq(booking.id, id));
  revalidateAll();
  redirect("/dashboard/booking");
}

/* ---------------------------------------------------------------
 * Pembayaran
 * ------------------------------------------------------------- */

export async function addPayment(
  bookingId: number,
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  await requireAdmin();
  const amount = money(fd, "amount");
  const paidAt = str(fd, "paidAt") || todayWIB();
  const methodRaw = str(fd, "method");
  const method = (["transfer", "tunai", "lainnya"] as const).includes(
    methodRaw as "transfer",
  )
    ? (methodRaw as "transfer" | "tunai" | "lainnya")
    : "transfer";

  const fieldErrors: Record<string, string> = {};
  if (amount <= 0) fieldErrors.amount = "Isi nominal pembayaran.";
  if (!isISODate(paidAt)) fieldErrors.paidAt = "Tanggal tidak valid.";
  if (Object.keys(fieldErrors).length) return { fieldErrors };

  const exists = await db.query.booking.findFirst({ where: eq(booking.id, bookingId) });
  if (!exists) return { error: "Booking tidak ditemukan." };

  await db.insert(payment).values({
    bookingId,
    amount,
    paidAt,
    method,
    note: str(fd, "note").slice(0, 200),
  });
  revalidateAll();
  return { ok: true };
}

export async function deletePayment(paymentId: number) {
  await requireAdmin();
  await db.delete(payment).where(eq(payment.id, paymentId));
  revalidateAll();
}

/* ---------------------------------------------------------------
 * Pengaturan
 * ------------------------------------------------------------- */

export async function saveSettings(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const villaName = str(fd, "villaName");
  if (!villaName) return { fieldErrors: { villaName: "Nama villa wajib diisi." } };

  const values = {
    villaName: villaName.slice(0, 120),
    tagline: str(fd, "tagline").slice(0, 200),
    description: str(fd, "description").slice(0, 3000),
    address: str(fd, "address").slice(0, 300),
    mapsUrl: str(fd, "mapsUrl").slice(0, 500),
    whatsapp: str(fd, "whatsapp").slice(0, 30),
    email: str(fd, "email").slice(0, 120),
    weekdayPrice: money(fd, "weekdayPrice"),
    weekendPrice: money(fd, "weekendPrice"),
    maxGuests: Math.max(1, int(fd, "maxGuests", 1)),
    bedrooms: Math.max(0, int(fd, "bedrooms", 0)),
    checkInTime: str(fd, "checkInTime").slice(0, 10) || "14:00",
    checkOutTime: str(fd, "checkOutTime").slice(0, 10) || "12:00",
    facilities: str(fd, "facilities").slice(0, 2000),
    bankName: str(fd, "bankName").slice(0, 60),
    bankAccount: str(fd, "bankAccount").slice(0, 40),
    bankHolder: str(fd, "bankHolder").slice(0, 120),
    invoiceNote: str(fd, "invoiceNote").slice(0, 1000),
    updatedAt: new Date(),
  };

  await db
    .insert(settings)
    .values({ id: 1, ...values })
    .onConflictDoUpdate({ target: settings.id, set: values });

  revalidateAll();
  return { ok: true };
}
