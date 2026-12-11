import Link from "next/link";
import { getSettings } from "@/lib/data";
import { requireAdmin } from "@/lib/session";
import { Card, PageHeader, SectionTitle } from "@/components/ui";
import { IconExternal } from "@/components/icons";
import { LogoutButton } from "../nav";
import { SettingsForm } from "./settings-form";

export const metadata = { title: "Pengaturan" };

export default async function SettingsPage() {
  const [admin, settings] = await Promise.all([requireAdmin(), getSettings()]);

  return (
    <>
      <PageHeader
        title="Pengaturan"
        description="Data ini muncul di halaman utama dan di invoice."
        action={
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 text-sm text-forest hover:underline"
          >
            Lihat halaman villa <IconExternal size={15} />
          </Link>
        }
      />
      <SettingsForm s={settings} />

      <section className="mt-12">
        <SectionTitle>Akun</SectionTitle>
        <Card className="flex items-center justify-between gap-3 py-2 pr-2 pl-4">
          <div className="min-w-0">
            <p className="truncate font-medium">{admin.name}</p>
            <p className="truncate text-sm text-muted">{admin.email}</p>
          </div>
          <div className="shrink-0">
            <LogoutButton className="w-auto" />
          </div>
        </Card>
      </section>
    </>
  );
}
