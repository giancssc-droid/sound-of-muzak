"use client";

import Image from "next/image";
import { m } from "framer-motion";
import { useMemo, useState } from "react";
import { computeYearRecap } from "@/lib/music";
import type { CatalogSnapshot, HydratedAlbum } from "@/types/music";

interface YearRecapViewProps {
  catalog: CatalogSnapshot;
  onSelectAlbum: (
    album: HydratedAlbum,
    monthLabel: string,
    monthAlbums: HydratedAlbum[],
  ) => void;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Columnas en escritorio adaptadas a la cantidad de discos de cada sesión
 * (3, 4, 5 o 6 entran siempre en una sola fila sin dejar portadas huérfanas).
 */
function getDesktopGridCols(count: number): string {
  if (count <= 3) return "lg:grid-cols-3";
  if (count === 4) return "lg:grid-cols-4";
  if (count === 5) return "lg:grid-cols-5";
  return "lg:grid-cols-6";
}

export function YearRecapView({ catalog, onSelectAlbum }: YearRecapViewProps) {
  const stats = useMemo(() => computeYearRecap(catalog), [catalog]);

  // Sesiones más recientes primero
  const orderedMonths = useMemo(
    () => [...catalog.months].reverse(),
    [catalog.months],
  );

  // Mapeo rápido mes -> lista de álbumes para mantener navegación prev/next coherente
  const albumsByMonthLabel = useMemo(
    () => new Map(catalog.months.map((m) => [m.label, m.albums])),
    [catalog.months],
  );

  // Mapeo rápido artista -> primer álbum para hacer clickeable el índice
  const albumByArtist = useMemo(() => {
    const map = new Map<string, (typeof stats.albums)[number]>();
    for (const album of stats.albums) {
      if (!map.has(album.artist)) {
        map.set(album.artist, album);
      }
    }
    return map;
  }, [stats]);

  return (
    <m.section
      key="recap-view"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: EASE_OUT }}
      aria-label={`Archivo ${catalog.year} de Sound of Muzak`}
      className="flex flex-col gap-12"
    >
      {/* Cabecera editorial + ficha técnica compacta */}
      <div className="flex flex-col gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
        <h2 className="text-balance font-serif text-5xl leading-[0.95] tracking-tight text-zinc-100 sm:text-6xl">
          Archivo <span className="text-zinc-400">{catalog.year}</span>
        </h2>

        <dl className="grid grid-cols-2 divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10 bg-[var(--surface)]/85 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <SpecCell label="Discos" value={String(stats.totalAlbums)} />
          <SpecCell
            label="Sesiones"
            value={`${stats.publishedMonths} / 12`}
          />
          <SpecCell label="Tracks" value={String(stats.totalTracks)} />
          <SpecCell label="Duración" value={stats.totalDurationLabel} />
        </dl>
      </div>

      {/* Catálogo visual agrupado por sesión mensual (5 columnas = 1 mes completo) */}
      <div className="flex flex-col gap-10">
        {orderedMonths.map((month) => {
          const featured =
            month.albums.find((a) => a.featured) ?? month.albums[0];

          return (
            <section
              key={month.month}
              aria-labelledby={`session-heading-${month.month}`}
              className="flex flex-col gap-4"
            >
              <div className="flex items-baseline justify-between gap-4 border-b border-white/8 pb-2.5">
                <h3
                  id={`session-heading-${month.month}`}
                  className="inline-flex items-center gap-2.5 font-mono text-xs font-medium text-zinc-200"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: featured?.palette.accent ?? "#e4e4e7",
                    }}
                    aria-hidden="true"
                  />
                  {month.label} {catalog.year}
                </h3>
                <span className="font-mono text-xs tabular-nums text-zinc-400">
                  {month.albums.length}{" "}
                  {month.albums.length === 1 ? "disco" : "discos"}
                </span>
              </div>

              <div
                className={`grid grid-cols-2 gap-4 sm:grid-cols-3 ${getDesktopGridCols(month.albums.length)}`}
              >
                {month.albums.map((album) => (
                  <button
                    key={`archive-${month.month}-${album.spotifyAlbumId}`}
                    type="button"
                    onClick={() => onSelectAlbum(album, month.label, month.albums)}
                    className="group flex cursor-pointer flex-col gap-2.5 rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                  >
                    <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-white/10 bg-zinc-950 transition-colors group-hover:border-white/30">
                      <Image
                        src={album.coverUrl}
                        alt={`Portada de ${album.title} de ${album.artist}`}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                        className="object-cover"
                        unoptimized={album.coverUrl.endsWith(".svg")}
                      />
                    </div>
                    <div className="flex min-w-0 flex-col gap-0.5 px-0.5">
                      <span className="truncate font-serif text-lg leading-snug text-zinc-100 transition-colors group-hover:text-white">
                        {album.title}
                      </span>
                      <span className="truncate font-mono text-xs tabular-nums text-zinc-400">
                        {album.artist} · {album.releaseYear}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* Espectro cromático interactivo (aislado para no re-renderizar toda la vista al hacer hover) */}
      <ChromaticSpectrum
        year={catalog.year}
        albums={stats.albums}
        onSelectAlbum={(album, monthLabel) =>
          onSelectAlbum(
            album,
            monthLabel,
            albumsByMonthLabel.get(monthLabel) ?? [album],
          )
        }
      />

      {/* Bloque analítico inferior equilibrado (sin cajas estiradas vacías) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.45fr] lg:items-start">
        <div className="flex flex-col gap-5 rounded-2xl border border-white/10 bg-[var(--surface)]/85 p-6">
          <h3 className="font-mono text-xs text-zinc-400">
            Por década de lanzamiento
          </h3>
          <div className="flex flex-col gap-4">
            {stats.decades.map((item) => (
              <div key={item.decade} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between font-mono text-xs tabular-nums">
                  <span className="text-zinc-200">{item.decade}</span>
                  <span className="text-zinc-400">
                    {item.count} {item.count === 1 ? "disco" : "discos"} ·{" "}
                    {item.percentage}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                  <m.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.45, ease: EASE_OUT }}
                    className="h-full origin-left rounded-full bg-zinc-200"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[var(--surface)]/85 p-6">
          <div className="flex items-baseline justify-between">
            <h3 className="font-mono text-xs text-zinc-400">
              Artistas del archivo
            </h3>
            <span className="font-mono text-xs tabular-nums text-zinc-400">
              {stats.artists.length}
            </span>
          </div>

          <ul className="grid grid-cols-1 gap-x-6 divide-y divide-white/[0.06] sm:grid-cols-2 sm:divide-y-0">
            {stats.artists.map((artist, index) => {
              const target = albumByArtist.get(artist.artist);
              return (
                <li
                  key={artist.artist}
                  className="border-white/[0.06] sm:border-b"
                >
                  <button
                    type="button"
                    onClick={() =>
                      target &&
                      onSelectAlbum(
                        target,
                        target.monthLabel,
                        albumsByMonthLabel.get(target.monthLabel) ?? [target],
                      )
                    }
                    className="flex w-full cursor-pointer items-center justify-between gap-3 py-2.5 text-left text-sm transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="w-5 shrink-0 font-mono text-xs tabular-nums text-zinc-400">
                        {index + 1}
                      </span>
                      <span className="truncate text-zinc-200">
                        {artist.artist}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-xs tabular-nums text-zinc-400">
                      {artist.count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </m.section>
  );
}

function ChromaticSpectrum({
  year,
  albums,
  onSelectAlbum,
}: {
  year: number;
  albums: (HydratedAlbum & { monthLabel: string })[];
  onSelectAlbum: (album: HydratedAlbum, monthLabel: string) => void;
}) {
  const [activeSwatch, setActiveSwatch] = useState<
    (HydratedAlbum & { monthLabel: string }) | null
  >(null);

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[var(--surface)]/85 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
        <h3 className="text-zinc-300">Espectro cromático de {year}</h3>
        {activeSwatch ? (
          <span className="inline-flex items-center gap-2 text-zinc-200">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: activeSwatch.palette.accent }}
              aria-hidden="true"
            />
            <span>
              {activeSwatch.title} · {activeSwatch.artist} ·{" "}
              {activeSwatch.monthLabel}
            </span>
          </span>
        ) : (
          <span className="tabular-nums text-zinc-400">
            {albums.length} portadas · selecciona una franja
          </span>
        )}
      </div>

      <div
        className="flex h-14 w-full overflow-hidden rounded-xl border border-white/10"
        onMouseLeave={() => setActiveSwatch(null)}
      >
        {albums.map((album) => (
          <button
            key={`swatch-${album.monthLabel}-${album.spotifyAlbumId}`}
            type="button"
            onClick={() => onSelectAlbum(album, album.monthLabel)}
            onMouseEnter={() => setActiveSwatch(album)}
            onFocus={() => setActiveSwatch(album)}
            onBlur={() => setActiveSwatch(null)}
            title={`${album.title} — ${album.artist}`}
            aria-label={`Abrir ${album.title} de ${album.artist}`}
            className="group relative flex-1 cursor-pointer transition-[flex-grow] duration-300 hover:flex-[1.8] focus-visible:flex-[1.8] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
            style={{
              background: `linear-gradient(180deg, ${album.palette.accent} 0%, ${album.palette.dominant} 100%)`,
            }}
          >
            <span className="sr-only">{album.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function SpecCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 px-5 py-3.5">
      <dt className="font-mono text-xs text-zinc-400">{label}</dt>
      <dd className="font-serif text-2xl leading-none tabular-nums tracking-tight text-zinc-100 sm:text-3xl">
        {value}
      </dd>
    </div>
  );
}
