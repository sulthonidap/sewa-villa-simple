"use client";

import { useState, type ComponentProps } from "react";
import { cx, inputClass } from "./ui";

const fmt = (n: number) => (n ? n.toLocaleString("id-ID") : "");

/**
 * Input Rupiah: tampil "1.500.000", keyboard angka di HP.
 * Bisa dipakai controlled (value + onValueChange) atau uncontrolled (defaultValue).
 */
export function MoneyInput({
  value,
  defaultValue,
  onValueChange,
  className,
  ...props
}: Omit<ComponentProps<"input">, "value" | "defaultValue" | "type"> & {
  value?: number;
  defaultValue?: number;
  onValueChange?: (n: number) => void;
}) {
  const [inner, setInner] = useState(defaultValue ?? 0);
  const current = value ?? inner;

  return (
    <div className="relative">
      <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[15px] text-muted">
        Rp
      </span>
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={fmt(current)}
        onChange={(e) => {
          const n = Number(e.target.value.replace(/\D/g, "").slice(0, 12)) || 0;
          setInner(n);
          onValueChange?.(n);
        }}
        className={cx(inputClass, "tnum pl-10", className)}
        {...props}
      />
    </div>
  );
}
