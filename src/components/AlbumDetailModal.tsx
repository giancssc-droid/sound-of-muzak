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

function getYouTubeMusicUrl(album: HydratedAlbum): string {
  if (album.youtubeMusicUrl) return album.youtubeMusicUrl;
  const query = encodeURIComponent(`${album.title} ${album.artist}`);
  return `https://music.youtube.com/search?q=${query}`;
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
  const youtubeMusicUrl = album ? getYouTubeMusicUrl(album) : "";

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
                    <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                      <span className="font-mono text-xs text-zinc-400">
                        Escúchalo en
                      </span>
                      <div className="flex items-center gap-2.5">
                        <a
                          href={album.spotifyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Spotify"
                          aria-label={`Escuchar ${album.title} en Spotify`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-zinc-100 transition-colors hover:border-[#1DB954]/60 hover:bg-[#1DB954]/15 hover:text-[#1DB954] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                            className="h-[18px] w-[18px]"
                          >
                            <path d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12S6.2 22.5 12 22.5 22.5 17.8 22.5 12 17.8 1.5 12 1.5zm4.81 15.16a.66.66 0 0 1-.91.22c-2.49-1.52-5.63-1.87-9.33-1.02a.66.66 0 1 1-.29-1.29c4.05-.92 7.52-.53 10.31 1.18.31.19.41.6.22.91zm1.29-2.86a.83.83 0 0 1-1.14.27c-2.85-1.75-7.2-2.26-10.57-1.24a.83.83 0 0 1-.48-1.59c3.85-1.17 8.64-.6 11.92 1.42.39.24.51.75.27 1.14zm.11-2.98c-3.42-2.03-9.06-2.22-12.33-1.23a.99.99 0 0 1-.57-1.9c3.75-1.14 9.98-.92 13.91 1.41a.99.99 0 1 1-1.01 1.72z" />
                          </svg>
                        </a>
                        <a
                          href={appleMusicUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Apple Music"
                          aria-label={`Escuchar ${album.title} en Apple Music`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-zinc-100 transition-colors hover:border-[#FA243C]/60 hover:bg-[#FA243C]/15 hover:text-[#FA243C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                            className="h-[18px] w-[18px]"
                          >
                            <path d="M18.75 3.1a.9.9 0 0 0-.77-.19l-8.4 1.68A.9.9 0 0 0 8.86 5.5v10.22a3.35 3.35 0 1 0 1.8 2.97V9.46l6.75-1.35v6.11a3.35 3.35 0 1 0 1.8 2.97V3.8a.9.9 0 0 0-.46-.7z" />
                          </svg>
                        </a>
                        <a
                          href={youtubeMusicUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="YouTube Music"
                          aria-label={`Escuchar ${album.title} en YouTube Music`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-zinc-100 transition-colors hover:border-[#FF0000]/60 hover:bg-[#FF0000]/15 hover:text-[#FF3333] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                            className="h-[18px] w-[18px]"
                          >
                            <path d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12S6.2 22.5 12 22.5 22.5 17.8 22.5 12 17.8 1.5 12 1.5zm0 16.5a6 6 0 1 1 0-12 6 6 0 0 1 0 12zm0-10.7a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4zm-1.6 7.05V9.65L14.6 12l-4.2 2.35z" />
                          </svg>
                        </a>
                      </div>
                    </div>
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
