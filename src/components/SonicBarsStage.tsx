"use client";

import Image from "next/image";
import { m } from "framer-motion";
import { useState } from "react";
import { getAlbumDurationMinutes as resolveAlbumMinutes } from "@/lib/music";
import type { HydratedAlbum } from "@/types/music";

interface SonicBarsStageProps {
  albums: HydratedAlbum[];
  monthLabel: string;
  onSelect: (album: HydratedAlbum) => void;
  onHover: (album: HydratedAlbum | null) => void;
}

/**
 * Rango de referencia para mapear la duración real del álbum (en minutos)
 * a la altura visual de su barra sonora (50% a 68% del escenario).
 */
const MIN_ALBUM_MINUTES = 20;
const MAX_ALBUM_MINUTES = 75;
const MIN_BAR_HEIGHT = 0.5;
const MAX_BAR_HEIGHT = 0.68;

function getAlbumDurationMinutes(album: HydratedAlbum): number {
  return resolveAlbumMinutes(album) ?? 42;
}

function getHeightForDuration(minutes: number): number {
  const normalized =
    (minutes - MIN_ALBUM_MINUTES) / (MAX_ALBUM_MINUTES - MIN_ALBUM_MINUTES);
  const clamped = Math.min(1, Math.max(0, normalized));
  return MIN_BAR_HEIGHT + clamped * (MAX_BAR_HEIGHT - MIN_BAR_HEIGHT);
}

/**
 * Dos capas sutiles de eco vertical detrás de la barra principal.
 */
const ECHO_LAYERS = [
  { scaleY: 1.24, opacity: 0.18 },
  { scaleY: 1.1, opacity: 0.34 },
];

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function SonicBarsStage({
  albums,
  monthLabel,
  onSelect,
  onHover,
}: SonicBarsStageProps) {
  const [focusedId, setFocusedId] = useState<string | null>(null);

  const handleEnter = (album: HydratedAlbum) => {
    setFocusedId(album.spotifyAlbumId);
    onHover(album);
  };

  const handleLeave = () => {
    setFocusedId(null);
    onHover(null);
  };

  return (
    <section
      aria-label={`Discos de ${monthLabel} como barras sonoras`}
      className="relative flex min-h-0 w-full flex-1 flex-col justify-between gap-4"
    >
      {/* Escenario principal: carrusel táctil (3 completas + asomo en móvil), ecualizador en escritorio */}
      <div className="no-scrollbar relative flex h-[356px] w-full snap-x snap-mandatory items-center justify-start gap-2.5 overflow-x-auto overflow-y-hidden py-2 sm:h-[432px] sm:justify-center sm:gap-5 sm:overflow-hidden sm:py-3 lg:h-auto lg:min-h-0 lg:flex-1 lg:gap-7">
        {albums.map((album, index) => {
          const isFocused = focusedId === album.spotifyAlbumId;
          const hasAnyFocus = focusedId !== null;
          const durationMinutes = getAlbumDurationMinutes(album);
          const clampedHeight = getHeightForDuration(durationMinutes);
          const displayHeight = isFocused
            ? Math.max(clampedHeight, 0.72)
            : clampedHeight;

          return (
            <m.button
              key={album.spotifyAlbumId}
              type="button"
              onClick={() => onSelect(album)}
              onMouseEnter={() => handleEnter(album)}
              onMouseLeave={handleLeave}
              onFocus={() => handleEnter(album)}
              onBlur={handleLeave}
              aria-label={`${album.title} ${album.releaseYear} — ${album.artist}`}
              initial={{ opacity: 0, scaleY: 0.92 }}
              animate={{
                opacity: hasAnyFocus && !isFocused ? 0.45 : 1,
                scaleY: 1,
                flexGrow: isFocused ? 2.4 : hasAnyFocus ? 0.72 : 1,
              }}
              transition={{
                opacity: { duration: 0.24, ease: EASE_OUT },
                scaleY: {
                  duration: 0.45,
                  delay: index * 0.05,
                  ease: EASE_OUT,
                },
                flexGrow: {
                  duration: 0.32,
                  ease: EASE_OUT,
                },
              }}
              className="group relative flex h-full w-[100px] shrink-0 snap-start cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:w-auto sm:min-w-16 sm:shrink sm:flex-1"
            >
              {/* Contenedor sereno en reposo, se abre a altura cómoda al enfocar */}
              <m.div
                className="relative flex w-full items-center justify-center"
                animate={{
                  height: `${Math.round(displayHeight * 100)}%`,
                }}
                transition={{ duration: 0.32, ease: EASE_OUT }}
              >
                {/* Estelas / ecos verticales detrás de la cápsula principal */}
                {ECHO_LAYERS.map((layer, layerIndex) => (
                  <m.span
                    key={`echo-${layerIndex}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full"
                    animate={{
                      scaleY: isFocused ? layer.scaleY + 0.06 : layer.scaleY,
                      opacity: isFocused
                        ? Math.min(0.6, layer.opacity + 0.1)
                        : layer.opacity,
                    }}
                    transition={{
                      duration: 0.32,
                      ease: EASE_OUT,
                    }}
                    style={{
                      background: `linear-gradient(180deg, ${album.palette.dominant} 0%, ${album.palette.accent} 55%, ${album.palette.muted} 100%)`,
                    }}
                  />
                ))}

                {/* Cápsula central sólida con el color real de la portada */}
                <div
                  className={`relative flex h-full w-full flex-col items-center overflow-hidden rounded-full border px-3 sm:px-5 ${
                    isFocused
                      ? "justify-center gap-4 py-6"
                      : "justify-between gap-3 py-5 sm:py-6"
                  }`}
                  style={{
                    background: `linear-gradient(180deg, ${album.palette.accent} 0%, ${album.palette.dominant} 58%, ${album.palette.muted} 100%)`,
                    borderColor: isFocused
                      ? "rgba(255, 255, 255, 0.24)"
                      : "rgba(255, 255, 255, 0.12)",
                    boxShadow: "0 16px 40px -16px rgba(0, 0, 0, 0.75)",
                  }}
                >
                  {/* Portada real de Spotify integrada con suavidad dentro de la barra */}
                  <div
                    className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                    style={{ opacity: isFocused ? 0.42 : 0.1 }}
                  >
                    <Image
                      src={album.coverUrl}
                      alt=""
                      fill
                      preload={index === 0}
                      fetchPriority={index === 0 ? "high" : undefined}
                      sizes="(max-width: 768px) 160px, 380px"
                      className="object-cover"
                      unoptimized={album.coverUrl.endsWith(".svg")}
                    />
                  </div>

                  {/* Velo oscuro para mantener el texto siempre legible */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                    style={{
                      background: isFocused
                        ? "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.25) 45%, rgba(0,0,0,0.78) 100%)"
                        : "linear-gradient(180deg, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0.08) 55%, rgba(0,0,0,0.48) 100%)",
                    }}
                  />

                  {/* Contenido centrado al expandir la barra */}
                  {isFocused ? (
                    <m.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22, ease: EASE_OUT }}
                      className="relative z-10 flex w-full flex-col items-center justify-center gap-3 px-2 text-center"
                    >
                      {album.featured && (
                        <span className="hidden rounded-full border border-white/25 bg-black/45 px-2.5 py-0.5 font-mono text-[11px] font-medium text-white/95 backdrop-blur-sm sm:inline-block">
                          Pick del mes
                        </span>
                      )}

                      <div className="relative hidden aspect-square w-20 overflow-hidden rounded-xl border border-white/25 shadow-xl sm:block lg:w-24">
                        <Image
                          src={album.coverUrl}
                          alt={`Portada de ${album.title}`}
                          fill
                          sizes="104px"
                          className="object-cover"
                          unoptimized={album.coverUrl.endsWith(".svg")}
                        />
                      </div>

                      <div className="space-y-1">
                        <span className="block font-serif text-xl leading-none tracking-tight text-white sm:text-3xl">
                          {album.title}
                        </span>
                        <p className="text-[11px] font-medium leading-snug tabular-nums text-white/85 sm:text-sm">
                          {album.artist} · {album.releaseYear} · {durationMinutes} min
                        </p>
                      </div>

                      <span className="hidden max-w-full truncate rounded-lg border border-white/20 bg-black/45 px-3 py-1 font-mono text-xs text-white/95 backdrop-blur-sm sm:inline-block">
                        {album.favoriteTrack}
                      </span>

                      <span className="mt-1 whitespace-nowrap rounded-full bg-zinc-100 px-2.5 py-1 font-mono text-[11px] font-medium text-zinc-950 sm:px-3.5 sm:text-xs">
                        Abrir ↗
                      </span>
                    </m.div>
                  ) : (
                    /* Vista compacta vertical centrada cuando la barra está en reposo */
                    <>
                      <div className="relative z-10 flex w-full shrink-0 items-center justify-center">
                        {album.featured ? (
                          <span
                            title="Pick del mes"
                            aria-label="Pick del mes"
                            className="h-2 w-2 rounded-full bg-white/90 shadow-[0_0_8px_rgba(255,255,255,0.65)]"
                          />
                        ) : (
                          <span aria-hidden="true" className="h-2 w-2" />
                        )}
                      </div>

                      <span
                        className="relative z-10 block min-h-0 max-h-full overflow-hidden text-ellipsis whitespace-nowrap font-mono text-[11px] tracking-wide text-white/90 sm:text-xs"
                        style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                      >
                        {album.title}
                      </span>

                      <span className="relative z-10 shrink-0 font-mono text-[11px] tabular-nums text-white/80 sm:text-xs">
                        {album.releaseYear}
                      </span>
                    </>
                  )}
                </div>
              </m.div>
            </m.button>
          );
        })}
      </div>

      {/* Pie informativo compacto para caber en una sola vista */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3 sm:gap-4">
        <h2 className="text-balance font-serif text-2xl font-normal leading-none tracking-tight text-zinc-100 sm:text-4xl">
          Contra la música <span className="text-zinc-400">de fondo</span>
        </h2>

        {/* Lista rápida accesible solo en móvil */}
        <div className="flex flex-wrap gap-1.5 sm:hidden">
          {albums.map((album) => (
            <button
              key={`chip-${album.spotifyAlbumId}`}
              type="button"
              onClick={() => onSelect(album)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-zinc-200 transition-colors hover:border-white/25 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>{album.title}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
