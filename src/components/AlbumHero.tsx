import Image from "next/image";
import type { HydratedAlbum } from "@/types/music";

interface AlbumHeroProps {
  album: HydratedAlbum;
  monthLabel: string;
  onSelect: (album: HydratedAlbum) => void;
  onHover: (album: HydratedAlbum | null) => void;
}

export function AlbumHero({
  album,
  monthLabel,
  onSelect,
  onHover,
}: AlbumHeroProps) {
  return (
    <article
      onMouseEnter={() => onHover(album)}
      onMouseLeave={() => onHover(null)}
      className="group relative grid grid-cols-1 gap-8 overflow-hidden rounded-3xl border border-white/10 bg-[var(--surface)]/80 p-6 transition-shadow duration-500 sm:p-8 lg:grid-cols-[minmax(0,360px)_1fr] lg:items-end lg:gap-12 lg:p-10"
      style={{
        boxShadow: `0 24px 80px -32px ${album.palette.accent}44`,
      }}
    >
      {/* Tinte sutil dentro de la tarjeta según la paleta del disco */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-0 opacity-30 transition-opacity duration-500 group-hover:opacity-45"
        style={{
          background: `radial-gradient(75% 85% at 15% 20%, ${album.palette.dominant} 0%, transparent 70%)`,
        }}
      />

      {/* Portada protagonista (botón para abrir el modal) */}
      <button
        type="button"
        onClick={() => onSelect(album)}
        aria-label={`Ver detalle de ${album.title}`}
        className="relative z-10 aspect-square w-full cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 text-left shadow-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        <Image
          src={album.coverUrl}
          alt={`Portada de ${album.title} de ${album.artist}`}
          fill
          sizes="(max-width: 1024px) 100vw, 360px"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          unoptimized={album.coverUrl.endsWith(".svg")}
          priority
        />
      </button>

      {/* Información editorial */}
      <div className="relative z-10 flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.18em]">
          <span
            className="rounded-full border px-3 py-1"
            style={{
              borderColor: `${album.palette.accent}66`,
              color: album.palette.muted,
              backgroundColor: `${album.palette.dominant}66`,
            }}
          >
            Disco de {monthLabel}
          </span>
          <span className="text-[var(--text-muted)]">
            {album.releaseYear} · {album.totalTracks} tracks
          </span>
        </div>

        <div className="space-y-1.5">
          <h2 className="font-serif text-5xl leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
            <button
              type="button"
              onClick={() => onSelect(album)}
              className="cursor-pointer text-left transition hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              {album.title}
            </button>
          </h2>
          <p className="text-lg text-zinc-300 sm:text-xl">{album.artist}</p>
        </div>

        <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
          {album.review}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500">
              Track clave
            </span>
            <span
              className="font-mono text-sm font-medium"
              style={{ color: album.palette.muted }}
            >
              ♪ {album.favoriteTrack}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onSelect(album)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] text-white transition hover:border-white/35 hover:bg-white/15"
            >
              Escuchar y leer
            </button>
            <a
              href={album.spotifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] text-zinc-300 transition hover:border-white/25 hover:text-white"
            >
              Spotify <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
