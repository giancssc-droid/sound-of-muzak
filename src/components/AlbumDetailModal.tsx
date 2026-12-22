"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { formatDuration, isFavoriteTrack } from "@/lib/music";
import type { HydratedAlbum } from "@/types/music";

interface AlbumDetailModalProps {
  album: HydratedAlbum | null;
  monthLabel: string;
  year: number;
  onClose: () => void;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

function getAppleMusicUrl(album: HydratedAlbum): string {
  if (album.appleMusicUrl) return album.appleMusicUrl;
  const term = encodeURIComponent(`${album.title} ${album.artist}`);
  return `https://music.apple.com/search?term=${term}`;
}

function getAlbumMinutes(album: HydratedAlbum): number | null {
  const totalMs = album.tracks.reduce((sum, track) => sum + track.durationMs, 0);
  if (totalMs <= 0) return null;
  return Math.round(totalMs / 60_000);
}

export function AlbumDetailModal({
  album,
  monthLabel,
  year,
  onClose,
}: AlbumDetailModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!album) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [album, onClose]);

  const totalMinutes = album ? getAlbumMinutes(album) : null;
  const appleMusicUrl = album ? getAppleMusicUrl(album) : "";

  return (
    <AnimatePresence>
      {album && (
        <motion.div
          key="album-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: EASE_OUT }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:p-6"
          onClick={onClose}
          role="presentation"
        >
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            key={album.spotifyAlbumId}
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="album-modal-title"
            className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto overscroll-contain rounded-2xl border border-white/10 bg-[#0c0c0e] shadow-2xl outline-none"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar detalle del disco"
              className="absolute top-5 right-5 z-20 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] font-mono text-sm text-zinc-300 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              ✕
            </button>

            <div className="flex flex-col gap-8 p-6 sm:p-8">
              {/* Cabecera del disco: portada + datos + botones Spotify / Apple Music */}
              <div className="grid grid-cols-1 gap-6 pr-10 sm:grid-cols-[192px_1fr] sm:items-end">
                <div className="relative aspect-square w-full max-w-[192px] overflow-hidden rounded-xl border border-white/10 bg-zinc-950">
                  <Image
                    src={album.coverUrl}
                    alt={`Portada de ${album.title} de ${album.artist}`}
                    fill
                    sizes="192px"
                    className="object-cover"
                    unoptimized={album.coverUrl.endsWith(".svg")}
                  />
                </div>

                <div className="flex min-w-0 flex-col gap-3">
                  <div className="inline-flex items-center gap-2 font-mono text-xs tabular-nums text-zinc-400">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: album.palette.accent }}
                      aria-hidden="true"
                    />
                    <span>
                      Sesión · {monthLabel} {year}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h2
                      id="album-modal-title"
                      className="text-balance font-serif text-4xl leading-[0.98] tracking-tight text-zinc-100 sm:text-5xl"
                    >
                      {album.title}
                    </h2>
                    <p className="text-base text-zinc-200 sm:text-lg">
                      {album.artist}
                    </p>
                    <p className="flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums text-zinc-400">
                      <span>{album.releaseYear}</span>
                      <span aria-hidden="true" className="text-zinc-600">
                        ·
                      </span>
                      <span>{album.totalTracks}&nbsp;tracks</span>
                      {totalMinutes !== null && (
                        <>
                          <span aria-hidden="true" className="text-zinc-600">
                            ·
                          </span>
                          <span>{totalMinutes}&nbsp;min</span>
                        </>
                      )}
                    </p>
                  </div>

                  {/* Botones directos: Spotify y Apple Music */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <a
                      href={album.spotifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Abrir ${album.title} en Spotify`}
                      className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-zinc-100 px-3.5 py-2 font-mono text-xs font-medium text-zinc-950 transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      Spotify
                      <span aria-hidden="true">↗</span>
                    </a>
                    <a
                      href={appleMusicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Abrir ${album.title} en Apple Music`}
                      className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.05] px-3.5 py-2 font-mono text-xs font-medium text-zinc-100 transition-colors hover:border-white/30 hover:bg-white/[0.1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      Apple Music
                      <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Notas del selector + track clave */}
              <div className="grid grid-cols-1 gap-6 border-t border-white/10 pt-6 md:grid-cols-[1fr_240px] md:items-start">
                <div className="space-y-2">
                  <h3 className="font-mono text-xs text-zinc-500">
                    Notas del selector
                  </h3>
                  <p className="text-pretty text-sm leading-relaxed text-zinc-200 sm:text-base">
                    {album.review}
                  </p>
                </div>

                <div className="flex flex-col gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <span className="font-mono text-xs text-zinc-500">
                    Track clave
                  </span>
                  <p
                    className="font-mono text-sm font-medium leading-snug"
                    style={{ color: album.palette.muted }}
                  >
                    {album.favoriteTrack}
                  </p>
                </div>
              </div>

              {/* Reproductor Embed oficial de Spotify */}
              <div className="space-y-2.5">
                <h3 className="font-mono text-xs text-zinc-500">
                  Escuchar muestra
                </h3>
                <div className="overflow-hidden rounded-xl border border-white/10 bg-zinc-950">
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
                  <h3 className="font-mono text-xs tabular-nums text-zinc-500">
                    Tracklist ({album.tracks.length}
                    {album.totalTracks > album.tracks.length
                      ? ` de ${album.totalTracks} mostrados`
                      : ""}
                    )
                  </h3>
                  <ol className="divide-y divide-white/[0.06]">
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
                            <span className="w-6 shrink-0 font-mono text-xs tabular-nums text-zinc-500">
                              {track.number}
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
                                className="shrink-0 rounded-md border border-white/15 px-2 py-0.5 font-mono text-xs"
                                style={{ color: album.palette.muted }}
                              >
                                Clave
                              </span>
                            )}
                          </div>
                          <span className="shrink-0 font-mono text-xs tabular-nums text-zinc-500">
                            {formatDuration(track.durationMs)}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
