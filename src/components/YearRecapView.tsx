"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { computeYearRecap } from "@/lib/music";
import type { CatalogSnapshot, HydratedAlbum } from "@/types/music";

interface YearRecapViewProps {
  catalog: CatalogSnapshot;
  onSelectAlbum: (album: HydratedAlbum, monthLabel: string) => void;
}

export function YearRecapView({ catalog, onSelectAlbum }: YearRecapViewProps) {
  const stats = computeYearRecap(catalog);

  return (
    <motion.section
      key="recap-view"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      aria-label={`Resumen anual Mi ${catalog.year} en discos`}
      className="flex flex-col gap-10"
    >
      {/* Titular editorial */}
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-zinc-500">
          Resumen acumulado
        </p>
        <h2 className="font-serif text-5xl leading-[0.95] tracking-tight sm:text-6xl">
          Mi <span className="italic text-zinc-400">{catalog.year}</span> en discos
        </h2>
      </div>

      {/* Tarjetas de métricas principales */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Discos guardados" value={String(stats.totalAlbums)} />
        <StatTile
          label="Meses publicados"
          value={`${stats.publishedMonths} / 12`}
        />
        <StatTile label="Tracks totales" value={String(stats.totalTracks)} />
        <StatTile label="Tiempo estimado" value={stats.totalDurationLabel} />
      </div>

      {/* Espectro cromático de las portadas */}
      <div className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-[var(--surface)] p-6 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">
            Espectro cromático de {catalog.year}
          </h3>
          <span className="font-mono text-xs text-zinc-500">
            Extraído automáticamente de cada portada
          </span>
        </div>

        <div className="flex h-20 w-full overflow-hidden rounded-2xl border border-white/10">
          {stats.albums.map((album) => (
            <button
              key={`swatch-${album.monthLabel}-${album.spotifyAlbumId}`}
              type="button"
              onClick={() => onSelectAlbum(album, album.monthLabel)}
              title={`${album.title} — ${album.artist} (${album.palette.accent})`}
              aria-label={`Abrir ${album.title} de ${album.artist}`}
              className="group relative flex-1 cursor-pointer transition-all duration-300 hover:flex-[1.8]"
              style={{
                background: `linear-gradient(180deg, ${album.palette.accent} 0%, ${album.palette.dominant} 100%)`,
              }}
            >
              <span className="sr-only">{album.title}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          {stats.albums.map((album) => (
            <span
              key={`hex-${album.monthLabel}-${album.spotifyAlbumId}`}
              className="inline-flex items-center gap-2 font-mono text-[11px] text-zinc-400"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: album.palette.accent }}
                aria-hidden="true"
              />
              {album.title} ({album.palette.accent})
            </span>
          ))}
        </div>
      </div>

      {/* Décadas + Artistas */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-5 rounded-3xl border border-white/10 bg-[var(--surface)] p-6 sm:p-8">
          <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">
            Por década de lanzamiento
          </h3>
          <div className="flex flex-col gap-4">
            {stats.decades.map((item) => (
              <div key={item.decade} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between font-mono text-xs">
                  <span className="text-zinc-200">{item.decade}</span>
                  <span className="text-zinc-500">
                    {item.count} {item.count === 1 ? "disco" : "discos"} ·{" "}
                    {item.percentage}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full origin-left rounded-full bg-gradient-to-r from-zinc-300 to-white"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-5 rounded-3xl border border-white/10 bg-[var(--surface)] p-6 sm:p-8">
          <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">
            Artistas del archivo
          </h3>
          <ul className="divide-y divide-white/8">
            {stats.artists.map((artist, index) => (
              <li
                key={artist.artist}
                className="flex items-center justify-between py-3 text-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="w-5 font-mono text-xs text-zinc-500">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-zinc-100">{artist.artist}</span>
                </div>
                <span className="font-mono text-xs text-zinc-500">
                  {artist.count} {artist.count === 1 ? "disco" : "discos"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Mosaico de todas las portadas del año */}
      <div className="flex flex-col gap-4">
        <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">
          Todas las portadas de {catalog.year}
        </h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {stats.albums.map((album) => (
            <button
              key={`mosaic-${album.monthLabel}-${album.spotifyAlbumId}`}
              type="button"
              onClick={() => onSelectAlbum(album, album.monthLabel)}
              className="group relative aspect-square cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Image
                src={album.coverUrl}
                alt={`Portada de ${album.title} de ${album.artist}`}
                fill
                sizes="(max-width: 640px) 50vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                unoptimized={album.coverUrl.endsWith(".svg")}
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <p className="truncate font-serif text-lg leading-tight text-white">
                  {album.title}
                </p>
                <p className="truncate font-mono text-[11px] text-zinc-300">
                  {album.monthLabel} · {album.artist}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-[var(--surface)] p-5">
      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500">
        {label}
      </span>
      <span className="font-serif text-4xl tracking-tight text-white sm:text-5xl">
        {value}
      </span>
    </div>
  );
}
