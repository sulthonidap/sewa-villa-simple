"use client";

import { buttonClass } from "@/components/ui";
import { IconPrinter } from "@/components/icons";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className={buttonClass("ghost")}>
      <IconPrinter size={18} /> Cetak
    </button>
  );
}
