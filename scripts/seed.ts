/**
 * Isi data awal:
 *   npm run db:seed          → akun admin + pengaturan villa (placeholder)
 *   npm run db:seed -- --demo → plus beberapa booking contoh
 *
 * Aman dijalankan berulang: admin & pengaturan yang sudah ada tidak ditimpa.
 */
import "dotenv/config";
import { randomBytes, randomUUID } from "node:crypto";
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { hashPassword } from "better-auth/crypto";
import * as schema from "../src/db/schema";
import { countNights, addDays } from "../src/lib/pricing";

const client = postgres(process.env.DATABASE_URL!, { max: 1 });
const db = drizzle(client, { schema });

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || "Admin";
  if (!email || !password) throw new Error("ADMIN_EMAIL dan ADMIN_PASSWORD wajib diisi di .env");
  if (password.length < 8) throw new Error("ADMIN_PASSWORD minimal 8 karakter");

  const existing = await db.query.user.findFirst({ where: eq(schema.user.email, email) });
  if (existing) {
    console.log(`• Admin ${email} sudah ada, dilewati.`);
    return;
  }
  const userId = randomUUID();
  await db.insert(schema.user).values({ id: userId, name, email, emailVerified: true });
  await db.insert(schema.account).values({
    id: randomUUID(),
    accountId: userId,
    providerId: "credential",
    userId,
    password: await hashPassword(password),
  });
  console.log(`✓ Admin dibuat: ${email}`);
}

async function seedSettings() {
  await db
    .insert(schema.settings)
    .values({
      id: 1,
      villaName: "Villa Contoh",
      tagline: "Rumah liburan untuk keluarga, tenang dan dekat alam.",
      description:
        "Villa satu lantai dengan halaman rumput luas dan kolam renang pribadi. Cocok untuk keluarga atau rombongan kecil yang ingin istirahat dari kota. (Teks ini placeholder, ganti di menu Pengaturan.)",
      address: "Jl. Contoh No. 1, Kota Wisata",
      whatsapp: "081234567890",
      weekdayPrice: 1_500_000,
      weekendPrice: 2_000_000,
      maxGuests: 12,
      bedrooms: 4,
      facilities: [
        "Kolam renang pribadi",
        "4 kamar tidur, 3 kamar mandi",
        "Dapur lengkap",
        "Area BBQ",
        "Wi-Fi",
        "Parkir 3 mobil",
        "Karaoke",
        "Air panas",
      ].join("\n"),
      bankName: "BCA",
      bankAccount: "1234567890",
      bankHolder: "Nama Pemilik",
      invoiceNote:
        "DP minimal 50% untuk mengunci tanggal. Pelunasan paling lambat saat check-in. DP tidak dapat dikembalikan jika pembatalan kurang dari 7 hari sebelum check-in.",
    })
    .onConflictDoNothing();
  console.log("✓ Pengaturan villa siap.");
}

async function seedDemo() {
  const count = await db.$count(schema.booking);
  if (count > 0) {
    console.log("• Sudah ada booking, data contoh dilewati.");
    return;
  }
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
  const ym = today.slice(0, 7).split("-");
  const demos = [
    { guestName: "Budi Santoso", guestPhone: "081211112222", guestCount: 8, in: -6, nights: 2, dp: 1.0, extras: [{ label: "Extra bed", qty: 2, price: 150_000 }] },
    { guestName: "Rina Wulandari", guestPhone: "085733334444", guestCount: 10, in: 0, nights: 2, dp: 0.5, extras: [] },
    { guestName: "Keluarga Hartono", guestPhone: "081955556666", guestCount: 12, in: 5, nights: 3, dp: 0.5, extras: [{ label: "Paket BBQ", qty: 1, price: 350_000 }] },
    { guestName: "Dimas Pratama", guestPhone: "082177778888", guestCount: 6, in: 12, nights: 1, dp: 0, extras: [] },
  ];

  let seq = 1;
  for (const d of demos) {
    const checkIn = addDays(today, d.in);
    const checkOut = addDays(checkIn, d.nights);
    const n = countNights(checkIn, checkOut);
    const [row] = await db
      .insert(schema.booking)
      .values({
        invoiceNumber: `INV/${ym[0]}/${ym[1]}/${String(seq++).padStart(4, "0")}`,
        publicCode: randomBytes(9).toString("base64url"),
        guestName: d.guestName,
        guestPhone: d.guestPhone,
        guestCount: d.guestCount,
        checkIn,
        checkOut,
        weekdayNights: n.weekday,
        weekendNights: n.weekend,
        weekdayPrice: 1_500_000,
        weekendPrice: 2_000_000,
      })
      .returning();
    if (d.extras.length) {
      await db.insert(schema.bookingExtra).values(d.extras.map((e) => ({ ...e, bookingId: row.id })));
    }
    const total =
      n.weekday * 1_500_000 + n.weekend * 2_000_000 + d.extras.reduce((s, e) => s + e.qty * e.price, 0);
    if (d.dp > 0) {
      const dp = Math.round((total * Math.min(d.dp, 0.5)) / 1000) * 1000;
      await db.insert(schema.payment).values({ bookingId: row.id, amount: dp, paidAt: addDays(checkIn, -14), method: "transfer", note: "DP" });
      if (d.dp >= 1) {
        await db.insert(schema.payment).values({ bookingId: row.id, amount: total - dp, paidAt: checkIn, method: "tunai", note: "Pelunasan" });
      }
    }
  }
  console.log(`✓ ${demos.length} booking contoh dibuat.`);
}

async function main() {
  await seedAdmin();
  await seedSettings();
  if (process.argv.includes("--demo")) await seedDemo();
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => client.end());
