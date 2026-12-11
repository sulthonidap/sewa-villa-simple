import {
  boolean,
  date,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/* ---------------------------------------------------------------
 * Tabel Better Auth (login admin)
 * ------------------------------------------------------------- */

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

/* ---------------------------------------------------------------
 * Pengaturan villa (selalu satu baris, id = 1)
 * ------------------------------------------------------------- */

export const settings = pgTable("settings", {
  id: integer("id").primaryKey().default(1),
  villaName: text("villa_name").notNull().default("Villa Contoh"),
  tagline: text("tagline").notNull().default(""),
  description: text("description").notNull().default(""),
  address: text("address").notNull().default(""),
  mapsUrl: text("maps_url").notNull().default(""),
  whatsapp: text("whatsapp").notNull().default(""),
  email: text("email").notNull().default(""),
  weekdayPrice: integer("weekday_price").notNull().default(0),
  weekendPrice: integer("weekend_price").notNull().default(0),
  maxGuests: integer("max_guests").notNull().default(10),
  bedrooms: integer("bedrooms").notNull().default(3),
  checkInTime: text("check_in_time").notNull().default("14:00"),
  checkOutTime: text("check_out_time").notNull().default("12:00"),
  /** Fasilitas, satu per baris */
  facilities: text("facilities").notNull().default(""),
  bankName: text("bank_name").notNull().default(""),
  bankAccount: text("bank_account").notNull().default(""),
  bankHolder: text("bank_holder").notNull().default(""),
  invoiceNote: text("invoice_note").notNull().default(""),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

/* ---------------------------------------------------------------
 * Booking
 * ------------------------------------------------------------- */

export const booking = pgTable(
  "booking",
  {
    id: serial("id").primaryKey(),
    /** Nomor invoice, contoh: INV/2026/12/0001 */
    invoiceNumber: text("invoice_number").notNull().unique(),
    /** Kode acak untuk link invoice publik /invoice/[code] */
    publicCode: text("public_code").notNull().unique(),
    guestName: text("guest_name").notNull(),
    guestPhone: text("guest_phone").notNull().default(""),
    guestCount: integer("guest_count").notNull().default(1),
    checkIn: date("check_in", { mode: "string" }).notNull(),
    checkOut: date("check_out", { mode: "string" }).notNull(),
    /** Harga yang berlaku saat booking dibuat (disimpan supaya invoice lama tidak berubah) */
    weekdayNights: integer("weekday_nights").notNull(),
    weekendNights: integer("weekend_nights").notNull(),
    weekdayPrice: integer("weekday_price").notNull(),
    weekendPrice: integer("weekend_price").notNull(),
    discount: integer("discount").notNull().default(0),
    notes: text("notes").notNull().default(""),
    /** aktif | batal */
    status: text("status", { enum: ["aktif", "batal"] })
      .notNull()
      .default("aktif"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("booking_dates_idx").on(t.checkIn, t.checkOut)],
);

/** Biaya tambahan per booking: extra bed, BBQ, dll. */
export const bookingExtra = pgTable("booking_extra", {
  id: serial("id").primaryKey(),
  bookingId: integer("booking_id")
    .notNull()
    .references(() => booking.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  qty: integer("qty").notNull().default(1),
  price: integer("price").notNull(),
});

/** Pembayaran yang dicatat manual (DP, pelunasan, dll.) */
export const payment = pgTable("payment", {
  id: serial("id").primaryKey(),
  bookingId: integer("booking_id")
    .notNull()
    .references(() => booking.id, { onDelete: "cascade" }),
  paidAt: date("paid_at", { mode: "string" }).notNull(),
  amount: integer("amount").notNull(),
  /** transfer | tunai | lainnya */
  method: text("method", { enum: ["transfer", "tunai", "lainnya"] })
    .notNull()
    .default("transfer"),
  note: text("note").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Settings = typeof settings.$inferSelect;
export type Booking = typeof booking.$inferSelect;
export type BookingExtra = typeof bookingExtra.$inferSelect;
export type Payment = typeof payment.$inferSelect;
