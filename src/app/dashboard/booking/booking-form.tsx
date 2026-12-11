"use client";

import { startTransition, useActionState, useState } from "react";
import type { FormState } from "@/lib/actions";
import { calcTotals, countNights, addDays, type ExtraLine } from "@/lib/pricing";
import { rupiah } from "@/lib/format";
import { MoneyInput } from "@/components/money-input";
import { Button, Card, Field, Input, SectionTitle, Textarea, cx } from "@/components/ui";
import { IconPlus, IconX } from "@/components/icons";

export type BookingFormDefaults = {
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

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  defaults: BookingFormDefaults;
  /** Harga dari pengaturan, untuk tombol "pakai harga standar" */
  standardPrice: { weekday: number; weekend: number };
  maxGuests: number;
  submitLabel: string;
};

const presetExtras = ["Extra bed", "Paket BBQ", "Early check-in", "Late check-out"];

export function BookingForm({ action, defaults, standardPrice, maxGuests, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, null);
  const fe = state?.fieldErrors ?? {};

  const [checkIn, setCheckIn] = useState(defaults.checkIn);
  const [checkOut, setCheckOut] = useState(defaults.checkOut);
  const [weekdayPrice, setWeekdayPrice] = useState(defaults.weekdayPrice);
  const [weekendPrice, setWeekendPrice] = useState(defaults.weekendPrice);
  const [discount, setDiscount] = useState(defaults.discount);
  const [extras, setExtras] = useState<ExtraLine[]>(defaults.extras);
  const [editPrice, setEditPrice] = useState(
    defaults.weekdayPrice !== standardPrice.weekday ||
      defaults.weekendPrice !== standardPrice.weekend,
  );

  const nights = countNights(checkIn, checkOut);
  const validExtras = extras.filter((e) => e.label.trim() && e.price > 0);
  const totals = calcTotals({
    weekdayNights: nights.weekday,
    weekendNights: nights.weekend,
    weekdayPrice,
    weekendPrice,
    discount,
    extras: validExtras,
  });

  const updateExtra = (i: number, patch: Partial<ExtraLine>) =>
    setExtras((xs) => xs.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  return (
    <form
      // Submit manual supaya isian tidak dikosongkan React saat validasi gagal.
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => formAction(fd));
      }}
      className="space-y-8"
    >
      {/* --- Tamu --- */}
      <section>
        <SectionTitle>Tamu</SectionTitle>
        <div className="space-y-4">
          <Field label="Nama tamu" htmlFor="guestName" error={fe.guestName}>
            <Input
              id="guestName"
              name="guestName"
              defaultValue={defaults.guestName}
              autoComplete="off"
              autoCapitalize="words"
              aria-invalid={!!fe.guestName}
              required
            />
          </Field>
          <div className="grid grid-cols-[1fr_7rem] gap-3">
            <Field label="No. WhatsApp" htmlFor="guestPhone">
              <Input
                id="guestPhone"
                name="guestPhone"
                type="tel"
                inputMode="tel"
                placeholder="08…"
                defaultValue={defaults.guestPhone}
                autoComplete="off"
              />
            </Field>
            <Field label="Jumlah orang" htmlFor="guestCount" hint={`Maks. ${maxGuests}`}>
              <Input
                id="guestCount"
                name="guestCount"
                type="number"
                inputMode="numeric"
                min={1}
                max={999}
                defaultValue={defaults.guestCount}
                className="tnum"
              />
            </Field>
          </div>
        </div>
      </section>

      {/* --- Tanggal --- */}
      <section>
        <SectionTitle>Tanggal menginap</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Check-in" htmlFor="checkIn" error={fe.checkIn}>
            <Input
              id="checkIn"
              name="checkIn"
              type="date"
              value={checkIn}
              onChange={(e) => {
                const v = e.target.value;
                setCheckIn(v);
                // Otomatis isi check-out 1 malam kalau masih kosong/tidak valid
                if (v && (!checkOut || checkOut <= v)) setCheckOut(addDays(v, 1));
              }}
              aria-invalid={!!fe.checkIn}
              required
              className="tnum"
            />
          </Field>
          <Field label="Check-out" htmlFor="checkOut" error={fe.checkOut}>
            <Input
              id="checkOut"
              name="checkOut"
              type="date"
              value={checkOut}
              min={checkIn ? addDays(checkIn, 1) : undefined}
              onChange={(e) => setCheckOut(e.target.value)}
              aria-invalid={!!fe.checkOut}
              required
              className="tnum"
            />
          </Field>
        </div>
        {nights.total > 0 && (
          <p className="tnum mt-2 text-sm text-muted">
            {nights.total} malam
            {nights.weekend > 0 &&
              ` · ${nights.weekday} weekday, ${nights.weekend} weekend (Jumat/Sabtu)`}
          </p>
        )}
      </section>

      {/* --- Harga --- */}
      <section>
        <SectionTitle
          action={
            !editPrice && (
              <button
                type="button"
                onClick={() => setEditPrice(true)}
                className="text-sm text-forest hover:underline"
              >
                Ubah harga
              </button>
            )
          }
        >
          Harga per malam
        </SectionTitle>
        {editPrice ? (
          <div className="grid grid-cols-2 gap-3">
            <Field label="Weekday" htmlFor="weekdayPrice">
              <MoneyInput
                id="weekdayPrice"
                name="weekdayPrice"
                value={weekdayPrice}
                onValueChange={setWeekdayPrice}
              />
            </Field>
            <Field label="Weekend" htmlFor="weekendPrice">
              <MoneyInput
                id="weekendPrice"
                name="weekendPrice"
                value={weekendPrice}
                onValueChange={setWeekendPrice}
              />
            </Field>
          </div>
        ) : (
          <Card className="tnum flex divide-x divide-line text-sm">
            <div className="flex-1 px-4 py-3">
              <p className="text-muted">Weekday</p>
              <p className="mt-0.5 font-medium">{rupiah(weekdayPrice)}</p>
            </div>
            <div className="flex-1 px-4 py-3">
              <p className="text-muted">Weekend</p>
              <p className="mt-0.5 font-medium">{rupiah(weekendPrice)}</p>
            </div>
            <input type="hidden" name="weekdayPrice" value={weekdayPrice} />
            <input type="hidden" name="weekendPrice" value={weekendPrice} />
          </Card>
        )}
      </section>

      {/* --- Biaya tambahan --- */}
      <section>
        <SectionTitle>Biaya tambahan</SectionTitle>
        <input type="hidden" name="extras" value={JSON.stringify(validExtras)} />
        {extras.length > 0 && (
          <ul className="mb-3 space-y-3">
            {extras.map((x, i) => (
              <li key={i} className="rounded-lg border border-line bg-surface p-3">
                <div className="flex gap-2">
                  <Input
                    aria-label="Nama biaya"
                    placeholder="Contoh: Extra bed"
                    value={x.label}
                    onChange={(e) => updateExtra(i, { label: e.target.value })}
                    className="flex-1"
                  />
                  <button
                    type="button"
                    aria-label="Hapus biaya"
                    onClick={() => setExtras((xs) => xs.filter((_, j) => j !== i))}
                    className="grid size-11 shrink-0 place-items-center rounded-md text-muted hover:bg-sunken hover:text-clay"
                  >
                    <IconX size={18} />
                  </button>
                </div>
                <div className="mt-2 grid grid-cols-[5rem_1fr] gap-2">
                  <Input
                    aria-label="Jumlah"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    value={x.qty}
                    onChange={(e) => updateExtra(i, { qty: Math.max(1, Number(e.target.value) || 1) })}
                    className="tnum"
                  />
                  <MoneyInput
                    aria-label="Harga satuan"
                    value={x.price}
                    onValueChange={(n) => updateExtra(i, { price: n })}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setExtras((xs) => [...xs, { label: "", qty: 1, price: 0 }])}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3.5 text-sm text-ink-2 hover:bg-sunken"
          >
            <IconPlus size={16} /> Tambah biaya
          </button>
          {presetExtras
            .filter((p) => !extras.some((x) => x.label === p))
            .map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setExtras((xs) => [...xs, { label: p, qty: 1, price: 0 }])}
                className="inline-flex h-9 items-center rounded-full border border-dashed border-line-strong px-3.5 text-sm text-muted hover:border-solid hover:bg-sunken hover:text-ink-2"
              >
                {p}
              </button>
            ))}
        </div>
      </section>

      {/* --- Diskon & catatan --- */}
      <section className="space-y-4">
        <SectionTitle>Lainnya</SectionTitle>
        <Field label="Diskon" htmlFor="discount" hint="Potongan harga dalam Rupiah, kosongkan jika tidak ada.">
          <MoneyInput id="discount" name="discount" value={discount} onValueChange={setDiscount} />
        </Field>
        <Field label="Catatan" htmlFor="notes" hint="Hanya terlihat oleh admin.">
          <Textarea id="notes" name="notes" defaultValue={defaults.notes} rows={3} />
        </Field>
      </section>

      {/* --- Ringkasan + simpan: menempel di bawah layar HP --- */}
      <div
        className="sticky bottom-[calc(64px+env(safe-area-inset-bottom))] z-10 -mx-4 border-t border-line bg-paper/95 px-4 pt-3 pb-3 backdrop-blur sm:mx-0 sm:rounded-lg sm:border sm:bg-surface sm:px-5 lg:bottom-4"
      >
        {state?.error && (
          <p role="alert" className="mb-3 rounded-md bg-clay-soft px-3 py-2.5 text-sm text-clay">
            {state.error}
          </p>
        )}
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-[13px] text-muted">
              Total{nights.total > 0 && ` · ${nights.total} malam`}
              {(totals.extrasTotal > 0 || discount > 0) && (
                <span className="hidden sm:inline">
                  {totals.extrasTotal > 0 && ` · +${rupiah(totals.extrasTotal)} tambahan`}
                  {discount > 0 && ` · −${rupiah(discount)} diskon`}
                </span>
              )}
            </p>
            <p className="tnum text-xl font-semibold tracking-tight">{rupiah(totals.total)}</p>
          </div>
          <Button type="submit" size="lg" disabled={pending} className={cx("shrink-0")}>
            {pending ? "Menyimpan…" : submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
}
