# Sewa Villa

Website satu villa: halaman utama untuk tamu, dan panel admin untuk mencatat booking, pembayaran (DP / pelunasan), dan mencetak invoice. Booking dari tamu tetap lewat WhatsApp; tidak ada payment gateway.

**Stack:** Next.js 16 (App Router, Cache Components), Tailwind CSS 4, PostgreSQL + Drizzle ORM, Better Auth (email + password).

## Menjalankan di laptop

Butuh Node.js 20+ dan Docker.

```bash
npm install
cp .env.example .env          # lalu isi BETTER_AUTH_SECRET dengan string acak panjang
docker compose up -d          # Postgres lokal di port 5433
npm run db:migrate            # buat tabel
npm run db:seed               # akun admin + pengaturan awal
npm run db:seed -- --demo     # (opsional) tambah 4 booking contoh
npm run dev
```

- Halaman villa: http://localhost:3000
- Panel admin: http://localhost:3000/login (email & password dari `ADMIN_EMAIL` / `ADMIN_PASSWORD` di `.env`)

## Halaman

| Route | Isi | Login |
|---|---|---|
| `/` | Landing page: foto, fasilitas, harga, kalender ketersediaan, tombol WhatsApp | – |
| `/invoice/[kode]` | Invoice yang bisa dicetak / disimpan PDF, link-nya bisa dikirim ke tamu | – |
| `/login` | Masuk admin | – |
| `/dashboard` | Ringkasan bulan ini, tamu yang sedang menginap, check-in terdekat, tagihan belum lunas | ✓ |
| `/dashboard/booking` | Daftar booking, cari & filter status/bulan | ✓ |
| `/dashboard/booking/baru` | Catat booking (cek bentrok tanggal otomatis) | ✓ |
| `/dashboard/booking/[id]` | Detail, catat pembayaran, kirim invoice ke WA, batal/hapus | ✓ |
| `/dashboard/kalender` | Kalender bulanan, ketuk tanggal kosong untuk booking baru | ✓ |
| `/dashboard/pengaturan` | Data villa, harga, kontak, rekening, ketentuan invoice | ✓ |

## Aturan bisnis

- Harga weekend berlaku untuk **malam Jumat dan Sabtu**; malam lain memakai harga weekday.
- Harga disimpan per booking, jadi mengubah harga di Pengaturan tidak mengubah invoice lama.
- Booking aktif tidak boleh tumpang tindih. Check-in di hari check-out tamu sebelumnya diperbolehkan.
- Status bayar dihitung dari total pembayaran: **Belum bayar** → **DP** → **Lunas**.
- Nomor invoice otomatis per bulan: `INV/2026/12/0001`.

## Mengganti foto

Taruh foto di `public/foto/`, lalu isi `src` di [src/lib/site.ts](src/lib/site.ts). Selama `src` kosong, yang tampil adalah kotak placeholder berlabel.

## Struktur kode

```
src/
  app/                 halaman (App Router)
  components/          komponen UI bersama
  db/schema.ts         tabel database
  lib/
    actions.ts         server actions (semua cek login di sini)
    data.ts            query database (fungsi admin cek login di sini)
    pricing.ts         hitung malam, total, status bayar
    session.ts         requireAdmin()
  proxy.ts             redirect cepat ke /login kalau belum ada cookie sesi
scripts/seed.ts        isi akun admin & data awal
drizzle/               file migrasi SQL
```

Setelah mengubah `src/db/schema.ts`: `npm run db:generate` lalu `npm run db:migrate`.
