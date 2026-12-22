"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { formatDuration, isFavoriteTrack } from "@/lib/music";
import type { HydratedAlbum } from "@/types/music";

interface AlbumDetailModalProps {
  album: HydratedAlbum | null;
  monthLabel: string;
  onClose: () => void;
}

export function AlbumDetailModal({
  album,
  monthLabel,
  onClose,
}: AlbumDetailModalProps) {
  useEffect(() => {
    if (!album) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [album, onClose]);

  return (
    <AnimatePresence>
      {album && (
        <motion.div
          key="album-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md sm:p-6"
          onClick={onClose}
          role="presentation"
        >
          <motion.div
            key={album.spotifyAlbumId}
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="album-modal-title"
            className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/15 bg-[#0e0e12] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
            style={{
              boxShadow: `0 32px 100px -24px ${album.palette.accent}55`,
            }}
          >
            {/* Cabecera tintada con la paleta de la portada */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-72 opacity-50"
              style={{
                background: `radial-gradient(85% 95% at 15% 0%, ${album.palette.dominant} 0%, transparent 72%)`,
              }}
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar detalle del disco"
              className="sticky top-4 float-right mr-4 z-20 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/60 font-mono text-sm text-zinc-200 backdrop-blur-sm transition hover:border-white/35 hover:bg-black/80"
            >
              ✕
            </button>

            <div className="relative z-10 flex flex-col gap-8 p-6 sm:p-8">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-[200px_1fr] sm:items-end">
                <div className="relative aspect-square w-full max-w-[200px] overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 shadow-xl">
                  <Image
                    src={album.coverUrl}
                    alt={`Portada de ${album.title} de ${album.artist}`}
                    fill
                    sizes="200px"
                    className="object-cover"
                    unoptimized={album.coverUrl.endsWith(".svg")}
                  />
                </div>

                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em]">
                    <span
                      className="rounded-full border px-2.5 py-1"
                      style={{
                        borderColor: `${album.palette.accent}66`,
                        color: album.palette.muted,
                        backgroundColor: `${album.palette.dominant}66`,
                      }}
                    >
                      {monthLabel} 2027
                    </span>
                    <span className="text-zinc-400">
                      {album.releaseYear} · {album.totalTracks} tracks
                    </span>
                  </div>

                  <h2
                    id="album-modal-title"
                    className="font-serif text-4xl leading-[0.98] tracking-tight text-white sm:text-5xl"
                  >
                    {album.title}
                  </h2>
                  <p className="text-base text-zinc-300 sm:text-lg">
                    {album.artist}
                  </p>
                </div>
              </div>

              {/* Reseña + track clave */}
              <div className="grid grid-cols-1 gap-6 border-t border-white/10 pt-6 md:grid-cols-[1fr_240px]">
                <div className="space-y-2">
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
                    Por qué me marcó este mes
                  </h3>
                  <p className="text-sm leading-relaxed text-zinc-200 sm:text-base">
                    {album.review}
                  </p>
                </div>

                <div
                  className="flex flex-col justify-between gap-3 rounded-2xl border p-4"
                  style={{
                    borderColor: `${album.palette.accent}44`,
                    backgroundColor: `${album.palette.dominant}33`,
                  }}
                >
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
                    Track clave
                  </span>
                  <p
                    className="font-mono text-sm font-medium"
                    style={{ color: album.palette.muted }}
                  >
                    ♪ {album.favoriteTrack}
                  </p>
                  <a
                    href={album.spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-200 underline decoration-white/30 underline-offset-4 transition hover:text-white"
                  >
                    Abrir en Spotify ↗
                  </a>
                </div>
              </div>

              {/* Reproductor Embed oficial de Spotify */}
              <div className="space-y-2">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
                  Escuchar en Spotify
                </h3>
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-950">
                  <iframe
                    title={`Reproductor de Spotify: ${album.title}`}
                    src={`https://open.spotify.com/embed/album/${album.spotifyAlbumId}?utm_source=generator&theme=0`}
                    width="100%"
                    height="152"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    className="block border-0"
                  />
                </div>
              </div>

              {/* Tracklist */}
              {album.tracks.length > 0 && (
                <div className="space-y-3 border-t border-white/10 pt-6">
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
                    Tracklist ({album.tracks.length}
                    {album.totalTracks > album.tracks.length
                      ? ` de ${album.totalTracks} mostrados`
                      : ""}
                    )
                  </h3>
                  <ul className="divide-y divide-white/5">
                    {album.tracks.map((track) => {
                      const isFavorite = isFavoriteTrack(
                        track.name,
                        album.favoriteTrack,
                      );

                      return (
                        <li
                          key={`${album.spotifyAlbumId}-${track.number}`}
                          className="flex items-center justify-between gap-4 py-2.5 text-sm"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="w-5 shrink-0 font-mono text-xs text-zinc-500">
                              {String(track.number).padStart(2, "0")}
                            </span>
                            <span
                              className={
                                isFavorite
                                  ? "truncate font-medium text-white"
                                  : "truncate text-zinc-300"
                              }
                            >
                              {track.name}
                            </span>
                            {isFavorite && (
                              <span
                                className="shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider"
                                style={{
                                  borderColor: `${album.palette.accent}66`,
                                  color: album.palette.muted,
                                }}
                              >
                                Clave
                              </span>
                            )}
                          </div>
                          <span className="shrink-0 font-mono text-xs text-zinc-500">
                            {formatDuration(track.durationMs)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
