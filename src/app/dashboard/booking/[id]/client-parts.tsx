"use client";

import { startTransition, useActionState, useState, useTransition } from "react";
import {
  addPayment,
  deleteBooking,
  deletePayment,
  setBookingStatus,
  type FormState,
} from "@/lib/actions";
import { rupiah, todayWIB, waLink } from "@/lib/format";
import { MoneyInput } from "@/components/money-input";
import { Button, Field, Input, buttonClass, cx } from "@/components/ui";
import { IconTrash, IconWhatsapp } from "@/components/icons";

/* ---------------------------------------------------------------
 * Form catat pembayaran
 * ------------------------------------------------------------- */

const methods = [
  { value: "transfer", label: "Transfer" },
  { value: "tunai", label: "Tunai" },
  { value: "lainnya", label: "Lainnya" },
] as const;

export function PaymentForm({ bookingId, balance }: { bookingId: number; balance: number }) {
  const [open, setOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [amount, setAmount] = useState(0);
  const [method, setMethod] = useState<string>("transfer");

  const [state, formAction, pending] = useActionState(
    async (prev: FormState, fd: FormData) => {
      const res = await addPayment(bookingId, prev, fd);
      if (res?.ok) {
        setOpen(false);
        setAmount(0);
        setFormKey((k) => k + 1);
      }
      return res;
    },
    null,
  );

  if (!open) {
    return (
      <Button type="button" variant="secondary" className="w-full" onClick={() => setOpen(true)}>
        Catat pembayaran
      </Button>
    );
  }

  const fe = state?.fieldErrors ?? {};
  return (
    <form
      key={formKey}
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => formAction(fd));
      }}
      className="space-y-4 rounded-lg border border-line bg-surface p-4"
    >
      <Field label="Nominal" htmlFor="amount" error={fe.amount}>
        <MoneyInput id="amount" name="amount" value={amount} onValueChange={setAmount} autoFocus />
      </Field>
      {balance > 0 && (
        <div className="-mt-2 flex flex-wrap gap-2">
          <QuickAmount label="Lunasi sisa" value={balance} onPick={setAmount} />
          {balance >= 100_000 && (
            <QuickAmount label="50%" value={Math.round(balance / 2 / 1000) * 1000} onPick={setAmount} />
          )}
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Tanggal" htmlFor="paidAt" error={fe.paidAt}>
          <Input id="paidAt" name="paidAt" type="date" defaultValue={todayWIB()} className="tnum" />
        </Field>
        <Field label="Catatan" htmlFor="note">
          <Input id="note" name="note" placeholder="DP, pelunasan…" autoComplete="off" />
        </Field>
      </div>
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium text-ink-2">Metode</legend>
        <input type="hidden" name="method" value={method} />
        <div className="grid grid-cols-3 rounded-md border border-line-strong bg-paper p-1">
          {methods.map((m) => (
            <button
              key={m.value}
              type="button"
              onClick={() => setMethod(m.value)}
              aria-pressed={method === m.value}
              className={cx(
                "h-9 rounded text-sm",
                method === m.value ? "bg-surface font-medium text-ink shadow-sm" : "text-muted",
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
      </fieldset>
      {state?.error && <p className="text-sm text-clay">{state.error}</p>}
      <div className="flex gap-2">
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
          Batal
        </Button>
        <Button type="submit" disabled={pending} className="flex-1">
          {pending ? "Menyimpan…" : "Simpan pembayaran"}
        </Button>
      </div>
    </form>
  );
}

function QuickAmount({
  label,
  value,
  onPick,
}: {
  label: string;
  value: number;
  onPick: (n: number) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onPick(value)}
      className="tnum inline-flex h-8 items-center rounded-full border border-line-strong px-3 text-[13px] text-ink-2 hover:bg-sunken"
    >
      {label} · {rupiah(value)}
    </button>
  );
}

export function DeletePaymentButton({ paymentId }: { paymentId: number }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      aria-label="Hapus pembayaran"
      disabled={pending}
      onClick={() => {
        if (confirm("Hapus catatan pembayaran ini?")) start(() => deletePayment(paymentId));
      }}
      className="grid size-9 place-items-center rounded-md text-muted hover:bg-clay-soft hover:text-clay disabled:opacity-50"
    >
      <IconTrash size={17} />
    </button>
  );
}

/* ---------------------------------------------------------------
 * Kirim invoice lewat WhatsApp
 * ------------------------------------------------------------- */

export function SendWhatsappButton({
  phone,
  message,
  invoicePath,
}: {
  phone: string;
  message: string;
  invoicePath: string;
}) {
  if (!phone) {
    return (
      <span className={buttonClass("secondary", "md", "pointer-events-none opacity-50")}>
        <IconWhatsapp size={18} /> No. WA kosong
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={() => {
        const url = `${window.location.origin}${invoicePath}`;
        window.open(waLink(phone, `${message}\n\nInvoice: ${url}`), "_blank", "noopener");
      }}
      className={buttonClass("secondary")}
    >
      <IconWhatsapp size={18} /> Kirim ke WA
    </button>
  );
}

/* ---------------------------------------------------------------
 * Batal / aktifkan / hapus booking
 * ------------------------------------------------------------- */

export function BookingDangerZone({
  bookingId,
  status,
}: {
  bookingId: number;
  status: "aktif" | "batal";
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      {error && <p className="text-sm text-clay">{error}</p>}
      <div className="flex flex-wrap gap-2">
        {status === "aktif" ? (
          <Button
            type="button"
            variant="secondary"
            disabled={pending}
            onClick={() => {
              if (!confirm("Batalkan booking ini? Tanggalnya akan kosong lagi di kalender.")) return;
              start(async () => {
                const res = await setBookingStatus(bookingId, "batal");
                setError(res?.error ?? null);
              });
            }}
          >
            Batalkan booking
          </Button>
        ) : (
          <Button
            type="button"
            variant="secondary"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const res = await setBookingStatus(bookingId, "aktif");
                setError(res?.error ?? null);
              })
            }
          >
            Aktifkan lagi
          </Button>
        )}
        <Button
          type="button"
          variant="danger"
          disabled={pending}
          onClick={() => {
            if (!confirm("Hapus booking ini permanen, termasuk catatan pembayarannya?")) return;
            start(() => deleteBooking(bookingId));
          }}
        >
          <IconTrash size={17} /> Hapus permanen
        </Button>
      </div>
    </div>
  );
}
