import { Suspense, type CSSProperties } from "react";
import { getBookedRanges, getSettings } from "@/lib/data";
import { monthGrid, occupancyMap, shiftMonth, weekdayLabels } from "@/lib/calendar";
import { fmtMonth, rupiah, todayWIB, waLink } from "@/lib/format";
import { gallery, heroPhoto } from "@/lib/site";
import { Photo } from "@/components/photo";
import { buttonClass, cx } from "@/components/ui";
import { IconMapPin, IconWhatsapp } from "@/components/icons";

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <Landing />
    </Suspense>
  );
}

async function Landing() {
  const s = await getSettings();
  const today = todayWIB();
  const thisMonth = today.slice(0, 7);
  const months = [thisMonth, shiftMonth(thisMonth, 1)];
  const booked = await getBookedRanges(`${thisMonth}-01`, `${shiftMonth(thisMonth, 2)}-01`);

  const minPrice = Math.min(s.weekdayPrice, s.weekendPrice || s.weekdayPrice);
  const facilities = s.facilities.split("\n").map((f) => f.trim()).filter(Boolean);
  const wa = waLink(
    s.whatsapp,
    `Halo, saya mau tanya ketersediaan ${s.villaName} untuk tanggal …`,
  );

  return (
    <div id="top" className="pb-24 lg:pb-0">
      {/* Header */}
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 lg:px-8">
        <a href="#top" className="font-serif text-xl tracking-tight">
          {s.villaName}
        </a>
        <nav className="flex items-center gap-1 text-[15px]">
          <a href="#ketersediaan" className="hidden rounded px-3 py-2 text-ink-2 hover:text-ink sm:block">
            Ketersediaan
          </a>
          <a href="#harga" className="hidden rounded px-3 py-2 text-ink-2 hover:text-ink sm:block">
            Harga
          </a>
          <a href={wa} target="_blank" rel="noopener" className={buttonClass("secondary", "sm", "ml-2")}>
            <IconWhatsapp size={17} /> Booking
          </a>
        </nav>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-0 sm:px-5 lg:px-8">
        <div className="aspect-[4/5] overflow-hidden sm:aspect-[16/9] sm:rounded-lg lg:aspect-[21/9]">
          <Photo photo={heroPhoto} priority className="settle" />
        </div>
        <div className="grid gap-6 px-5 pt-7 sm:px-0 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:pt-10">
          <div>
            <h1 className="enter font-serif text-[44px] leading-[1.02] tracking-[-0.02em] sm:text-[64px]">
              {s.villaName}
            </h1>
            {s.tagline && (
              <p style={{ "--d": "0.12s" } as CSSProperties} className="enter mt-3 max-w-xl text-[17px] leading-relaxed text-ink-2 sm:text-lg">
                {s.tagline}
              </p>
            )}
          </div>
          <div style={{ "--d": "0.22s" } as CSSProperties} className="enter lg:justify-self-end lg:text-right">
            {minPrice > 0 && (
              <p className="tnum text-[15px] text-muted">
                Mulai <span className="text-xl font-semibold text-ink">{rupiah(minPrice)}</span> / malam
              </p>
            )}
            <a
              href={wa}
              target="_blank"
              rel="noopener"
              className={buttonClass("primary", "lg", "mt-3 hidden w-full sm:inline-flex sm:w-auto")}
            >
              <IconWhatsapp size={19} /> Tanya tanggal via WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Fakta singkat */}
      <section className="mx-auto mt-10 max-w-6xl px-5 lg:px-8">
        <dl style={{ "--d": "0.3s" } as CSSProperties} className="enter tnum grid grid-cols-2 border-y border-line sm:grid-cols-4">
          <Fact label="Kapasitas" value={`${s.maxGuests} orang`} />
          <Fact label="Kamar tidur" value={String(s.bedrooms)} />
          <Fact label="Check-in" value={s.checkInTime} />
          <Fact label="Check-out" value={s.checkOutTime} />
        </dl>
      </section>

      {/* Tentang */}
      {s.description && (
        <section className="reveal mx-auto mt-16 grid max-w-6xl gap-6 px-5 lg:grid-cols-[1fr_1.6fr] lg:px-8">
          <h2 className="font-serif text-[28px] leading-tight tracking-tight sm:text-[34px]">Tentang villa</h2>
          <p className="max-w-2xl text-[17px] leading-relaxed whitespace-pre-line text-ink-2">
            {s.description}
          </p>
        </section>
      )}

      {/* Galeri: geser di HP, grid di layar lebar */}
      <section className="reveal mt-14" aria-label="Galeri foto">
        <div className="mx-auto flex max-w-6xl snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] lg:grid lg:grid-cols-4 lg:grid-rows-[repeat(2,16rem)] lg:overflow-visible lg:px-8 lg:pb-0">
          {gallery.slice(0, 5).map((p, i) => (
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
      </section>

      {/* Fasilitas */}
      {facilities.length > 0 && (
        <section className="reveal mx-auto mt-16 grid max-w-6xl gap-6 px-5 lg:grid-cols-[1fr_1.6fr] lg:px-8">
          <h2 className="font-serif text-[28px] leading-tight tracking-tight sm:text-[34px]">Fasilitas</h2>
          <ul className="grid border-t border-line sm:grid-cols-2 sm:gap-x-8">
            {facilities.map((f) => (
              <li key={f} className="border-b border-line py-3 text-[16px] text-ink-2">
                {f}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Harga */}
      <section id="harga" className="reveal mx-auto mt-16 grid max-w-6xl scroll-mt-6 gap-6 px-5 lg:grid-cols-[1fr_1.6fr] lg:px-8">
        <div>
          <h2 className="font-serif text-[28px] leading-tight tracking-tight sm:text-[34px]">Harga</h2>
          <p className="mt-2 text-[15px] text-muted">Per malam, untuk seluruh villa.</p>
        </div>
        <div className="tnum grid grid-cols-2 overflow-hidden rounded-lg border border-line bg-surface">
          <div className="border-r border-line px-4 py-5 sm:p-5">
            <p className="text-[14px] text-muted">Minggu – Kamis</p>
            <p className="mt-1 text-[19px] font-semibold tracking-tight whitespace-nowrap sm:text-[26px]">{rupiah(s.weekdayPrice)}</p>
          </div>
          <div className="px-4 py-5 sm:p-5">
            <p className="text-[14px] text-muted">Jumat & Sabtu</p>
            <p className="mt-1 text-[19px] font-semibold tracking-tight whitespace-nowrap sm:text-[26px]">{rupiah(s.weekendPrice)}</p>
          </div>
        </div>
      </section>

      {/* Ketersediaan */}
      <section id="ketersediaan" className="reveal mx-auto mt-16 max-w-6xl scroll-mt-6 px-5 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-serif text-[28px] leading-tight tracking-tight sm:text-[34px]">Ketersediaan</h2>
          <p className="flex items-center gap-4 text-[13px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-3 rounded-sm bg-ink-2" /> Terisi
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-3 rounded-sm border border-line-strong bg-surface" /> Tersedia
            </span>
          </p>
        </div>
        <div className="grid gap-8 sm:grid-cols-2">
          {months.map((ym) => (
            <MiniMonth key={ym} ym={ym} today={today} booked={booked} />
          ))}
        </div>
        <p className="mt-4 text-[14px] text-muted">
          Tanggal di atas diperbarui otomatis. Konfirmasi booking tetap melalui WhatsApp.
        </p>
      </section>

      {/* Lokasi */}
      {(s.address || s.mapsUrl) && (
        <section className="reveal mx-auto mt-16 grid max-w-6xl gap-6 px-5 lg:grid-cols-[1fr_1.6fr] lg:px-8">
          <h2 className="font-serif text-[28px] leading-tight tracking-tight sm:text-[34px]">Lokasi</h2>
          <div>
            {s.address && <p className="text-[17px] leading-relaxed text-ink-2">{s.address}</p>}
            {s.mapsUrl && (
              <a
                href={s.mapsUrl}
                target="_blank"
                rel="noopener"
                className="mt-3 inline-flex items-center gap-1.5 text-[15px] font-medium text-forest underline-offset-4 hover:underline"
              >
                <IconMapPin size={18} /> Buka di Google Maps
              </a>
            )}
          </div>
        </section>
      )}

      {/* Penutup */}
      <section className="reveal mx-auto mt-20 max-w-6xl px-5 lg:px-8">
        <div className="rounded-lg bg-forest px-6 py-10 text-white sm:px-10 sm:py-14">
          <h2 className="max-w-lg font-serif text-[30px] leading-tight tracking-tight sm:text-[40px]">
            Sudah ada tanggal yang cocok?
          </h2>
          <p className="mt-3 max-w-md text-[16px] text-white/80">
            Kirim tanggal dan jumlah tamu lewat WhatsApp, kami balas dengan konfirmasi dan rincian harga.
          </p>
          <a
            href={wa}
            target="_blank"
            rel="noopener"
            className="press mt-6 inline-flex h-12 items-center gap-2 rounded-md bg-white px-5 text-[15px] font-medium text-forest hover:bg-paper"
          >
            <IconWhatsapp size={19} /> Chat WhatsApp
          </a>
        </div>
      </section>

      <footer className="mx-auto mt-14 flex max-w-6xl flex-col gap-1 border-t border-line px-5 py-8 text-[13px] text-muted sm:flex-row sm:justify-between lg:px-8">
        <p>
          © {today.slice(0, 4)} {s.villaName}
        </p>
        {s.whatsapp && <p className="tnum">WhatsApp {s.whatsapp}</p>}
      </footer>

      {/* Bar booking menempel di bawah layar HP */}
      <div className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-line bg-paper/95 backdrop-blur sm:hidden">
        <div className="flex items-center gap-3 px-4 py-3">
          <div className="tnum min-w-0 flex-1 leading-tight">
            <p className="text-[12px] text-muted">Mulai</p>
            <p className="truncate font-semibold">
              {rupiah(minPrice)} <span className="text-[13px] font-normal text-muted">/ malam</span>
            </p>
          </div>
          <a href={wa} target="_blank" rel="noopener" className={buttonClass("primary", "lg")}>
            <IconWhatsapp size={19} /> Booking
          </a>
        </div>
      </div>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-line py-4 odd:border-r sm:border-r sm:px-5 sm:first:pl-0 sm:last:border-r-0 [&:nth-child(n+3)]:border-t sm:[&:nth-child(n+3)]:border-t-0 odd:pr-4 even:pl-4 sm:odd:pr-5 sm:even:pl-5">
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd className="mt-0.5 text-[17px] font-medium">{value}</dd>
    </div>
  );
}

function MiniMonth({
  ym,
  today,
  booked,
}: {
  ym: string;
  today: string;
  booked: { checkIn: string; checkOut: string }[];
}) {
  const { cells, start, end } = monthGrid(ym);
  const occ = occupancyMap(booked, start, end);
  return (
    <div>
      <p className="mb-3 text-[15px] font-medium capitalize">{fmtMonth(ym)}</p>
      <div className="tnum grid grid-cols-7 gap-1 text-center text-[13px]">
        {weekdayLabels.map((d) => (
          <div key={d} className="pb-1 text-[11px] text-muted">
            {d}
          </div>
        ))}
        {cells.map((d, i) => {
          if (!d) return <div key={`e${i}`} />;
          const taken = occ.has(d);
          const past = d < today;
          return (
            <div
              key={d}
              className={cx(
                "grid aspect-square place-items-center rounded-sm",
                past
                  ? "text-line-strong"
                  : taken
                    ? "bg-ink-2 text-paper/80 line-through decoration-paper/40"
                    : "border border-line bg-surface text-ink",
                d === today && !taken && "border-ink font-semibold",
              )}
            >
              <span className="sr-only">{taken ? "Terisi: " : "Tersedia: "}</span>
              {Number(d.slice(8))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
