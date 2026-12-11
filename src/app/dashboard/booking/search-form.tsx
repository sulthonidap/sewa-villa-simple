"use client";

import { cx, inputClass } from "@/components/ui";
import { IconSearch } from "@/components/icons";

/** Form GET biasa; bulan langsung diterapkan saat dipilih (tanpa tombol cari). */
export function SearchForm({ q, month, status }: { q: string; month: string; status: string }) {
  return (
    <form action="/dashboard/booking" className="mb-3 flex gap-2">
      {status && <input type="hidden" name="status" value={status} />}
      <div className="relative flex-1">
        <IconSearch
          size={18}
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
        />
        <input
          type="search"
          name="q"
          defaultValue={q}
          enterKeyHint="search"
          placeholder="Cari nama, no. WA, invoice"
          className={cx(inputClass, "pl-10")}
        />
      </div>
      <input
        type="month"
        name="bulan"
        defaultValue={month}
        aria-label="Bulan check-in"
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        className={cx(inputClass, "w-[9.5rem] shrink-0 px-2 text-sm")}
      />
      <button type="submit" className="sr-only">
        Cari
      </button>
    </form>
  );
}
