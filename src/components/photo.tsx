import type { Photo as PhotoT } from "@/lib/site";
import { cx } from "./ui";

/** Foto villa, atau kotak placeholder kalau file belum diisi (lihat src/lib/site.ts). */
export function Photo({
  photo,
  className,
  priority,
}: {
  photo: PhotoT;
  className?: string;
  priority?: boolean;
}) {
  if (photo.src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={photo.src}
        alt={photo.alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        style={photo.position ? { objectPosition: photo.position } : undefined}
        className={cx("h-full w-full object-cover", className)}
      />
    );
  }
  return (
    <div
      role="img"
      aria-label={`Placeholder foto: ${photo.alt}`}
      className={cx("photo-slot flex h-full w-full items-end p-3", className)}
    >
      <span className="rounded-sm bg-white/75 px-2 py-1 text-[12px] text-ink-2">
        Foto · {photo.alt}
      </span>
    </div>
  );
}
