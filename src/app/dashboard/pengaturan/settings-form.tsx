"use client";

import { startTransition, useActionState } from "react";
import { saveSettings } from "@/lib/actions";
import type { Settings } from "@/db/schema";
import { MoneyInput } from "@/components/money-input";
import { Button, Field, Input, SectionTitle, Textarea } from "@/components/ui";

export function SettingsForm({ s }: { s: Settings }) {
  const [state, formAction, pending] = useActionState(saveSettings, null);
  const fe = state?.fieldErrors ?? {};

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => formAction(fd));
      }}
      className="space-y-10"
    >
      <section className="space-y-4">
        <SectionTitle>Villa</SectionTitle>
        <Field label="Nama villa" htmlFor="villaName" error={fe.villaName}>
          <Input id="villaName" name="villaName" defaultValue={s.villaName} required />
        </Field>
        <Field label="Tagline" htmlFor="tagline" hint="Kalimat pendek di bawah nama villa pada halaman utama.">
          <Input id="tagline" name="tagline" defaultValue={s.tagline} />
        </Field>
        <Field label="Deskripsi" htmlFor="description">
          <Textarea id="description" name="description" defaultValue={s.description} rows={4} />
        </Field>
        <Field label="Fasilitas" htmlFor="facilities" hint="Satu fasilitas per baris.">
          <Textarea id="facilities" name="facilities" defaultValue={s.facilities} rows={6} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Kapasitas (orang)" htmlFor="maxGuests">
            <Input id="maxGuests" name="maxGuests" type="number" inputMode="numeric" min={1} defaultValue={s.maxGuests} className="tnum" />
          </Field>
          <Field label="Kamar tidur" htmlFor="bedrooms">
            <Input id="bedrooms" name="bedrooms" type="number" inputMode="numeric" min={0} defaultValue={s.bedrooms} className="tnum" />
          </Field>
          <Field label="Jam check-in" htmlFor="checkInTime">
            <Input id="checkInTime" name="checkInTime" type="time" defaultValue={s.checkInTime} className="tnum" />
          </Field>
          <Field label="Jam check-out" htmlFor="checkOutTime">
            <Input id="checkOutTime" name="checkOutTime" type="time" defaultValue={s.checkOutTime} className="tnum" />
          </Field>
        </div>
      </section>

      <section className="space-y-4">
        <SectionTitle>Harga standar per malam</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Weekday" htmlFor="weekdayPrice" hint="Minggu – Kamis malam">
            <MoneyInput id="weekdayPrice" name="weekdayPrice" defaultValue={s.weekdayPrice} />
          </Field>
          <Field label="Weekend" htmlFor="weekendPrice" hint="Jumat & Sabtu malam">
            <MoneyInput id="weekendPrice" name="weekendPrice" defaultValue={s.weekendPrice} />
          </Field>
        </div>
        <p className="text-[13px] text-muted">
          Mengubah harga tidak mengubah booking yang sudah tercatat.
        </p>
      </section>

      <section className="space-y-4">
        <SectionTitle>Kontak & lokasi</SectionTitle>
        <Field label="No. WhatsApp" htmlFor="whatsapp" hint="Dipakai untuk tombol booking di halaman utama.">
          <Input id="whatsapp" name="whatsapp" type="tel" inputMode="tel" defaultValue={s.whatsapp} />
        </Field>
        <Field label="Email" htmlFor="email">
          <Input id="email" name="email" type="email" inputMode="email" defaultValue={s.email} />
        </Field>
        <Field label="Alamat" htmlFor="address">
          <Textarea id="address" name="address" defaultValue={s.address} rows={2} className="min-h-16" />
        </Field>
        <Field label="Link Google Maps" htmlFor="mapsUrl">
          <Input id="mapsUrl" name="mapsUrl" type="url" inputMode="url" placeholder="https://maps.app.goo.gl/…" defaultValue={s.mapsUrl} />
        </Field>
      </section>

      <section className="space-y-4">
        <SectionTitle>Invoice</SectionTitle>
        <div className="grid grid-cols-[7rem_1fr] gap-3">
          <Field label="Bank" htmlFor="bankName">
            <Input id="bankName" name="bankName" defaultValue={s.bankName} placeholder="BCA" />
          </Field>
          <Field label="No. rekening" htmlFor="bankAccount">
            <Input id="bankAccount" name="bankAccount" inputMode="numeric" defaultValue={s.bankAccount} className="tnum" />
          </Field>
        </div>
        <Field label="Atas nama" htmlFor="bankHolder">
          <Input id="bankHolder" name="bankHolder" defaultValue={s.bankHolder} />
        </Field>
        <Field label="Ketentuan di invoice" htmlFor="invoiceNote" hint="Contoh: aturan DP, pembatalan, deposit.">
          <Textarea id="invoiceNote" name="invoiceNote" defaultValue={s.invoiceNote} rows={4} />
        </Field>
      </section>

      <div className="sticky bottom-[calc(64px+env(safe-area-inset-bottom))] z-10 -mx-4 flex items-center justify-end gap-3 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-lg sm:border sm:bg-surface lg:bottom-4">
        {state?.error && <p className="mr-auto text-sm text-clay">{state.error}</p>}
        {state?.ok && !pending && (<p className="mr-auto text-sm text-moss" role="status">Tersimpan.</p>)}
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Menyimpan…" : "Simpan pengaturan"}
        </Button>
      </div>
    </form>
  );
}
