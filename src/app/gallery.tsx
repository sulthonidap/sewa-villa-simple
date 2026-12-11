"use client";

import { useEffect, useRef, useState } from "react";
import type { Photo as PhotoT } from "@/lib/site";
import { Photo } from "@/components/photo";
import { cx } from "@/components/ui";

const INTERVAL_MS = 4000;
/** Setelah disentuh/digeser manual, tunggu sebentar sebelum geser otomatis lagi. */
const RESUME_AFTER_MS = 7000;

/**
 * Galeri foto.
 * - HP & tablet: geser ke samping, bergeser otomatis tiap 4 detik.
 * - Desktop (lg): grid 1 foto besar + 4 kecil, tanpa geser otomatis.
 */
export function Gallery({ photos }: { photos: PhotoT[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const pausedUntil = useRef(0);
  const hovering = useRef(false);
  const inView = useRef(false);

  const items = photos.slice(0, 5);

  // Index foto yang sedang di posisi paling kiri
  const currentIndex = () => {
    const el = scroller.current;
    if (!el) return 0;
    const max = el.scrollWidth - el.clientWidth;
    if (el.scrollLeft >= max - 2) return items.length - 1;
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    let best = 0;
    let bestDist = Infinity;
    [...el.children].forEach((child, i) => {
      const d = Math.abs((child as HTMLElement).offsetLeft - pad - el.scrollLeft);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    return best;
  };

  const goTo = (i: number) => {
    const el = scroller.current;
    const child = el?.children[i] as HTMLElement | undefined;
    if (!el || !child) return;
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    el.scrollTo({ left: child.offsetLeft - pad, behavior: "smooth" });
  };

  // Indikator titik mengikuti posisi geser
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setActive(currentIndex()));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Geser otomatis
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const io = new IntersectionObserver(([entry]) => (inView.current = entry.isIntersecting), {
      threshold: 0.4,
    });
    io.observe(el);

    const timer = setInterval(() => {
      const scrollable = el.scrollWidth > el.clientWidth + 4; // grid desktop: tidak bisa digeser
      if (
        !scrollable ||
        reduceMotion.matches ||
        !inView.current ||
        hovering.current ||
        document.hidden ||
        Date.now() < pausedUntil.current
      )
        return;
      goTo((currentIndex() + 1) % items.length);
    }, INTERVAL_MS);

    return () => {
      clearInterval(timer);
      io.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length]);

  const pause = () => {
    pausedUntil.current = Date.now() + RESUME_AFTER_MS;
  };

  return (
    <>
      <div
        ref={scroller}
        onPointerDown={pause}
        onTouchStart={pause}
        onWheel={pause}
        onMouseEnter={() => (hovering.current = true)}
        onMouseLeave={() => (hovering.current = false)}
        className="relative mx-auto flex max-w-6xl scroll-pl-5 snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] lg:grid lg:grid-cols-4 lg:grid-rows-[repeat(2,16rem)] lg:overflow-visible lg:px-8 lg:pb-0"
      >
        {items.map((p, i) => (
          <div
            key={i}
            className={cx(
              "zoom-on-hover aspect-[4/5] w-[78%] shrink-0 snap-start overflow-hidden rounded-md sm:w-[45%] lg:aspect-auto lg:h-full lg:w-auto",
              i === 0 && "lg:col-span-2 lg:row-span-2",
            )}
          >
            <Photo photo={p} />
          </div>
        ))}
      </div>

      {/* Titik indikator (HP & tablet) */}
      <div className="mt-3 flex justify-center gap-1 lg:hidden">
        {items.map((p, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              pause();
              goTo(i);
            }}
            aria-label={`Foto ${i + 1}: ${p.alt}`}
            aria-current={active === i}
            className="grid h-6 w-6 place-items-center"
          >
            <span
              className={cx(
                "block h-1.5 rounded-full transition-all duration-300",
                active === i ? "w-5 bg-ink-2" : "w-1.5 bg-line-strong",
              )}
            />
          </button>
        ))}
      </div>
    </>
  );
}
