"use client";

import { useState, type ComponentProps } from "react";
import { cx, inputClass } from "./ui";
import { IconEye, IconEyeOff } from "./icons";

/** Input password dengan tombol mata untuk menampilkan / menyembunyikan isinya. */
export function PasswordInput({ className, ...props }: Omit<ComponentProps<"input">, "type">) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        type={visible ? "text" : "password"}
        className={cx(inputClass, "pr-12", className)}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-md text-muted hover:text-ink"
      >
        {visible ? <IconEyeOff size={19} /> : <IconEye size={19} />}
      </button>
    </div>
  );
}
