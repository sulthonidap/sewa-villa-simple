import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

/**
 * Pastikan yang mengakses adalah admin yang login.
 * Dipanggil di setiap fungsi data dan server action dashboard,
 * bukan hanya di layout (layout tidak dirender ulang saat navigasi di client).
 */
export const requireAdmin = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  return { id: session.user.id, name: session.user.name, email: session.user.email };
});
