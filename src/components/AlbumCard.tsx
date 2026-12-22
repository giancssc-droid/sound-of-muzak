import Image from "next/image";
import type { HydratedAlbum } from "@/types/music";

interface AlbumCardProps {
  album: HydratedAlbum;
  index: number;
  onSelect: (album: HydratedAlbum) => void;
  onHover: (album: HydratedAlbum | null) => void;
}

export function AlbumCard({ album, index, onSelect, onHover }: AlbumCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(album)}
      onMouseEnter={() => onHover(album)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(album)}
      onBlur={() => onHover(null)}
      className="group relative flex h-full w-full cursor-pointer flex-col gap-4 overflow-hidden rounded-2xl border border-white/10 bg-[var(--surface)] p-4 text-left transition duration-300 hover:-translate-y-1 hover:border-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      {/* Glow inferior al hacer hover usando la paleta de la portada */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: `radial-gradient(85% 65% at 50% 0%, ${album.palette.dominant}66 0%, transparent 72%)`,
        }}
      />

      <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-white/10 bg-zinc-950">
        <Image
          src={album.coverUrl}
          alt={`Portada de ${album.title} de ${album.artist}`}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          unoptimized={album.coverUrl.endsWith(".svg")}
        />
        <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/55 px-2.5 py-0.5 font-mono text-[11px] text-zinc-200 backdrop-blur-sm">
          {String(index + 2).padStart(2, "0")}
        </span>
      </div>

      <div className="relative flex flex-1 flex-col gap-2">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-serif text-2xl leading-tight tracking-tight text-zinc-100">
            {album.title}
          </h3>
          <span className="shrink-0 font-mono text-xs text-zinc-500">
            {album.releaseYear}
          </span>
        </div>

        <p className="text-sm text-zinc-400">{album.artist}</p>

        <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-[var(--text-muted)]">
          {album.review}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/8 pt-3 font-mono text-xs">
          <span
            className="truncate"
            style={{ color: album.palette.muted }}
            title={album.favoriteTrack}
          >
            ♪ {album.favoriteTrack}
          </span>
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: album.palette.accent }}
            aria-hidden="true"
          />
        </div>
      </div>
    </button>
  );
}
