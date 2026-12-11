import Link from "next/link";
import { twMerge } from "tailwind-merge";
import type { ComponentProps, ReactNode } from "react";
import type { PaymentStatus } from "@/lib/pricing";
import { statusLabel } from "@/lib/pricing";

/**
 * Gabungkan class Tailwind. Kalau ada yang bentrok (mis. `w-full` vs `w-36`,
 * `inline-flex` vs `hidden`), yang ditulis belakangan yang menang.
 */
export function cx(...parts: (string | false | null | undefined)[]) {
  return twMerge(parts.filter(Boolean).join(" "));
}

/* ---------------------------------------------------------------
 * Tombol
 * ------------------------------------------------------------- */

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-forest text-white hover:bg-forest-hover active:bg-forest-hover disabled:bg-forest/50",
  secondary:
    "bg-surface text-ink border border-line-strong hover:bg-sunken active:bg-sunken disabled:text-muted",
  ghost: "text-ink-2 hover:bg-sunken active:bg-sunken",
  danger:
    "bg-surface text-clay border border-clay/40 hover:bg-clay-soft active:bg-clay-soft",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3 text-sm gap-1.5",
  md: "h-11 px-4 text-[15px] gap-2",
  lg: "h-12 px-5 text-base gap-2",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra?: string) {
  return cx(
    "press inline-flex items-center justify-center rounded-md font-medium whitespace-nowrap select-none disabled:cursor-not-allowed",
    variants[variant],
    sizes[size],
    extra,
  );
}

export function Button({
  variant,
  size,
  className,
  ...props
}: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return <button className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}

/* ---------------------------------------------------------------
 * Form
 * ------------------------------------------------------------- */

export const inputClass =
  "block w-full h-11 rounded-md border border-line-strong bg-surface px-3 text-[16px] text-ink placeholder:text-muted/70 transition-colors focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15 aria-invalid:border-clay";

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("space-y-1.5", className)}>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-ink-2">
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-sm text-clay">{error}</p>
      ) : hint ? (
        <p className="text-[13px] text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cx(inputClass, className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cx(inputClass, "h-auto min-h-24 py-2.5 leading-relaxed", className)}
      {...props}
    />
  );
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select className={cx(inputClass, "pr-8", className)} {...props} />;
}

/* ---------------------------------------------------------------
 * Tata letak
 * ------------------------------------------------------------- */

export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cx("rounded-lg border border-line bg-surface", className)}
      {...props}
    />
  );
}

export function SectionTitle({
  children,
  action,
}: {
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-3 mb-3">
      <h2 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-muted">
        {children}
      </h2>
      {action}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  action,
  back,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <header className="mb-6">
      {back && (
        <Link
          href={back.href}
          className="mb-3 -ml-1 inline-flex items-center gap-1 rounded px-1 py-1 text-sm text-muted hover:text-ink"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m15 18-6-6 6-6" /></svg>
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-serif text-[28px] leading-tight tracking-[-0.01em] text-ink sm:text-[32px]">
            {title}
          </h1>
          {description && <p className="mt-1 text-[15px] text-muted">{description}</p>}
        </div>
        {action}
      </div>
    </header>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-line-strong px-5 py-10 text-center">
      <p className="font-medium text-ink-2">{title}</p>
      {children && <div className="mt-2 text-sm text-muted">{children}</div>}
    </div>
  );
}

/* ---------------------------------------------------------------
 * Status
 * ------------------------------------------------------------- */

const statusStyle: Record<PaymentStatus | "batal", string> = {
  belum: "bg-clay-soft text-clay",
  dp: "bg-amber-soft text-amber",
  lunas: "bg-moss-soft text-moss",
  batal: "bg-sunken text-muted line-through decoration-1",
};

export function StatusBadge({
  status,
  cancelled,
  className,
}: {
  status: PaymentStatus;
  cancelled?: boolean;
  className?: string;
}) {
  const key = cancelled ? "batal" : status;
  return (
    <span
      className={cx(
        "inline-flex h-6 items-center rounded-sm px-2 text-xs font-semibold tracking-wide",
        statusStyle[key],
        className,
      )}
    >
      {cancelled ? "Batal" : statusLabel[status]}
    </span>
  );
}
