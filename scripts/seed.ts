/**
 * Isi data awal (di laptop):
 *   npm run db:seed           → akun admin + pengaturan villa (placeholder)
 *   npm run db:seed -- --demo → plus beberapa booking contoh
 */
import "dotenv/config";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/db/schema";
import { seedAdmin, seedDemo, seedSettings } from "./tasks";

const client = postgres(process.env.DATABASE_URL!, { max: 1 });
const db = drizzle(client, { schema });

async function main() {
  await seedAdmin(db, { required: true });
  await seedSettings(db);
  if (process.argv.includes("--demo")) await seedDemo(db);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => client.end());