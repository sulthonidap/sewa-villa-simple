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

## Deploy (Dokploy)

1. **Database:** di project Dokploy → Create Service → Database → PostgreSQL. Setelah dibuat, salin **Internal Connection URL**.
2. **Aplikasi:** Create Service → Application → sambungkan repo GitHub, branch `main`, Build Type **Dockerfile** (path `Dockerfile`).
3. **Environment** aplikasi:
   ```
   DATABASE_URL=<Internal Connection URL dari langkah 1>
   BETTER_AUTH_SECRET=<string acak min. 32 karakter>
   BETTER_AUTH_URL=https://domain-kamu.com
   ADMIN_NAME=Admin
   ADMIN_EMAIL=email-admin@domain.com
   ADMIN_PASSWORD=<password kuat>
   ```
4. **Domain:** tab Domains → isi domain, port `3000`, aktifkan HTTPS (Let's Encrypt).
5. Deploy. Saat container start, migrasi tabel, pengaturan awal, dan akun admin dibuat otomatis (lihat `scripts/prestart.ts`). Aman diulang; data yang ada tidak ditimpa.

Aktifkan **backup terjadwal** di halaman database Dokploy.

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
