"use client";

import Image from "next/image";
import { AnimatePresence, m } from "framer-motion";
import { useEffect, useRef } from "react";
import { getAlbumDurationMinutes } from "@/lib/music";
import type { HydratedAlbum } from "@/types/music";

interface AlbumDetailModalProps {
  album: HydratedAlbum | null;
  albums?: HydratedAlbum[];
  monthLabel: string;
  year: number;
  onClose: () => void;
  onSelectAlbum?: (album: HydratedAlbum) => void;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SPOTIFY_ID_RE = /^[A-Za-z0-9]+$/;

function safeHttpsUrl(raw: string | undefined, allowedHosts: string[]): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:") return null;
    if (!allowedHosts.includes(parsed.hostname)) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

function getSpotifyUrl(album: HydratedAlbum): string {
  const valid = safeHttpsUrl(album.spotifyUrl, ["open.spotify.com"]);
  if (valid) return valid;
  const safeId = SPOTIFY_ID_RE.test(album.spotifyAlbumId)
    ? album.spotifyAlbumId
    : "";
  return safeId
    ? `https://open.spotify.com/album/${safeId}`
    : "https://open.spotify.com";
}

function getAppleMusicUrl(album: HydratedAlbum): string {
  const valid = safeHttpsUrl(album.appleMusicUrl, ["music.apple.com"]);
  if (valid) return valid;
  const term = encodeURIComponent(`${album.title} ${album.artist}`);
  return `https://music.apple.com/search?term=${term}`;
}

function getYouTubeMusicUrl(album: HydratedAlbum): string {
  const valid = safeHttpsUrl(album.youtubeMusicUrl, [
    "music.youtube.com",
    "www.youtube.com",
    "youtube.com",
  ]);
  if (valid) return valid;
  const query = encodeURIComponent(`${album.title} ${album.artist}`);
  return `https://music.youtube.com/search?q=${query}`;
}

function getAlbumMinutes(album: HydratedAlbum): number | null {
  return getAlbumDurationMinutes(album);
}

export function AlbumDetailModal({
  album,
  albums = [],
  monthLabel,
  year,
  onClose,
  onSelectAlbum,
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
  const spotifyUrl = album ? getSpotifyUrl(album) : "";
  const appleMusicUrl = album ? getAppleMusicUrl(album) : "";
  const youtubeMusicUrl = album ? getYouTubeMusicUrl(album) : "";
  const safeEmbedId =
    album && SPOTIFY_ID_RE.test(album.spotifyAlbumId)
      ? album.spotifyAlbumId
      : null;

  const currentIdx = album
    ? albums.findIndex((item) => item.spotifyAlbumId === album.spotifyAlbumId)
    : -1;
  const canNavigate = Boolean(onSelectAlbum) && albums.length > 1 && currentIdx >= 0;
  const prevAlbum = canNavigate
    ? albums[(currentIdx - 1 + albums.length) % albums.length]
    : null;
  const nextAlbum = canNavigate
    ? albums[(currentIdx + 1) % albums.length]
    : null;

  return (
    <AnimatePresence>
      {album && (
        <m.div
          key="album-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: EASE_OUT }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-sm sm:p-6"
          onClick={onClose}
          role="presentation"
        >
          <m.div
            ref={panelRef}
            tabIndex={-1}
            key="album-modal-panel"
            initial={{ opacity: 0, scale: 0.97, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.26, ease: EASE_OUT }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="album-modal-title"
            className="relative flex max-h-[92vh] w-full max-w-[860px] flex-col overflow-hidden rounded-2xl border border-white/12 bg-[var(--surface-modal)] text-zinc-100 shadow-2xl outline-none lg:h-[min(650px,92vh)]"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Header superior limpio */}
            <header className="flex shrink-0 items-center justify-between border-b border-white/10 px-6 py-3">
              <div className="flex items-center gap-2.5 font-mono text-xs text-zinc-400">
                <span
                  aria-hidden="true"
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: album.palette.accent }}
                />
                <span>
                  Sesión · {monthLabel} {year}
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar ficha del disco"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/14 bg-white/[0.04] font-mono text-xs text-zinc-300 transition-colors hover:border-white/35 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                ✕
              </button>
            </header>

            {/* Cuerpo en 1 columna con scroll en móvil, 2 columnas fijas en escritorio */}
            <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-5 sm:p-6 lg:grid lg:grid-cols-12">
              {/* Columna izquierda: portada, identidad, notas y plataformas */}
              <div className="flex shrink-0 flex-col justify-between gap-4 lg:col-span-5 lg:min-h-0">
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col items-start gap-4 sm:flex-row lg:flex-col">
                    <div className="relative aspect-square w-36 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-zinc-950 shadow-xl lg:w-44">
                      <Image
                        src={album.coverUrl}
                        alt={`Portada de ${album.title} de ${album.artist}`}
                        fill
                        sizes="(max-width: 1024px) 144px, 176px"
                        className="object-cover"
                        unoptimized={album.coverUrl.endsWith(".svg")}
                      />
                    </div>

                    <div className="flex min-w-0 flex-col gap-1">
                      <h2
                        id="album-modal-title"
                        className="text-balance font-serif text-2xl leading-none tracking-tight text-zinc-100 sm:text-3xl"
                      >
                        {album.title}
                      </h2>
                      <p className="text-sm font-medium text-zinc-300">
                        {album.artist}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] tabular-nums text-zinc-400">
                        {album.releaseYear} · {album.totalTracks} tracks
                        {totalMinutes ? ` · ${totalMinutes} min` : ""}
                      </p>
                    </div>
                  </div>

                  <section
                    aria-label="Notas del selector"
                    className="flex flex-col gap-1.5 border-t border-white/10 pt-4"
                  >
                    <h3 className="font-mono text-[10px] tracking-wider uppercase text-zinc-400">
                      Notas del selector
                    </h3>
                    <p className="min-h-[5.25rem] line-clamp-4 text-pretty text-[13.5px] leading-relaxed text-zinc-200">
                      {album.review}
                    </p>
                  </section>
                </div>

                {/* Plataformas circulares */}
                <div className="flex shrink-0 items-center justify-between gap-4 border-t border-white/10 pt-3.5">
                  <span className="font-mono text-xs text-zinc-400">
                    Escúchalo en
                  </span>
                  <div className="flex items-center gap-2.5">
                    <a
                      href={spotifyUrl}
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

              {/* Columna derecha: reproductor completo de Spotify */}
              <div className="flex h-[352px] shrink-0 flex-col gap-2 lg:col-span-7 lg:h-auto lg:min-h-0 lg:border-l lg:border-white/10 lg:pl-6">
                <div className="flex shrink-0 items-center justify-between font-mono text-[10px] text-zinc-400">
                  <span className="tracking-wider uppercase">Reproducir álbum</span>
                  <span>Spotify</span>
                </div>
                <div className="min-h-0 flex-1 overflow-hidden rounded-xl border border-white/12 bg-zinc-950">
                  {safeEmbedId && (
                    <iframe
                      key={safeEmbedId}
                      title={`Reproductor de Spotify: ${album.title}`}
                      src={`https://open.spotify.com/embed/album/${safeEmbedId}?utm_source=generator&theme=0`}
                      width="100%"
                      height="100%"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      loading="lazy"
                      className="block h-full w-full border-0"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Footer de navegación entre discos */}
            {canNavigate && prevAlbum && nextAlbum && (
              <footer className="flex shrink-0 items-center justify-between gap-4 border-t border-white/10 bg-black/40 px-6 py-2.5 text-xs sm:text-sm">
                <button
                  type="button"
                  onClick={() => onSelectAlbum?.(prevAlbum)}
                  className="inline-flex min-w-0 cursor-pointer items-center gap-2 text-zinc-400 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span aria-hidden="true">←</span>
                  <span className="truncate">{prevAlbum.title}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectAlbum?.(nextAlbum)}
                  className="inline-flex min-w-0 cursor-pointer items-center gap-2 text-zinc-400 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span className="truncate">{nextAlbum.title}</span>
                  <span aria-hidden="true">→</span>
                </button>
              </footer>
            )}
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
