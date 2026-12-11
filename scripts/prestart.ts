/**
 * Dijalankan otomatis setiap container start (lihat Dockerfile), sebelum server:
 *   1. migrasi tabel database (folder ./drizzle)
 *   2. pengaturan villa awal, kalau belum ada
 *   3. akun admin dari ADMIN_EMAIL / ADMIN_PASSWORD, kalau belum ada
 *
 * Di-bundle jadi satu file (dist/prestart.mjs) saat build image,
 * jadi tidak butuh tsx / drizzle-kit di server.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import * as schema from "../src/db/schema";
import { seedAdmin, seedSettings } from "./tasks";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("✗ DATABASE_URL belum diisi.");
  process.exit(1);
}

const client = postgres(url, { max: 1, onnotice: () => {} });
const db = drizzle(client, { schema });

async function waitForDb(retries = 20) {
  for (let i = 1; i <= retries; i++) {
    try {
      await client`select 1`;
      return;
    } catch (err) {
      if (i === retries) throw err;
      console.log(`• Menunggu database siap (${i}/${retries})…`);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

async function main() {
  await waitForDb();
  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log("✓ Migrasi database selesai.");
  await seedSettings(db);
  await seedAdmin(db);
}

main()
  .catch((err) => {
    console.error("✗ Persiapan database gagal:", err);
    process.exitCode = 1;
  })
  .finally(() => client.end());
