"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useState } from "react";
import type { HydratedAlbum } from "@/types/music";

interface SonicBarsStageProps {
  albums: HydratedAlbum[];
  monthLabel: string;
  onSelect: (album: HydratedAlbum) => void;
  onHover: (album: HydratedAlbum | null) => void;
}

/**
 * Alturas base escalonadas para dar ritmo de ecualizador
 * incluso cuando el mes tiene 3, 4 o 5 discos.
 */
const BAR_HEIGHT_PRESETS = [0.76, 0.96, 0.84, 0.68, 0.88, 0.72];

/**
 * Capas "fantasma" (eco vertical) que se desplazan detrás de la barra
 * central para recrear la estela sonora de la referencia.
 */
const ECHO_LAYERS = [
  { scaleY: 1.46, opacity: 0.14 },
  { scaleY: 1.32, opacity: 0.24 },
  { scaleY: 1.19, opacity: 0.36 },
  { scaleY: 1.09, opacity: 0.52 },
];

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
      {/* Escenario principal: ocupa toda la altura libre de la pantalla */}
      <div className="relative flex h-[430px] w-full items-center justify-center gap-3 overflow-hidden py-3 sm:gap-5 lg:h-auto lg:min-h-0 lg:flex-1 lg:gap-7">
        {albums.map((album, index) => {
          const isFocused = focusedId === album.spotifyAlbumId;
          const hasAnyFocus = focusedId !== null;
          const baseHeightPct =
            (BAR_HEIGHT_PRESETS[index % BAR_HEIGHT_PRESETS.length] ?? 0.8) *
            (album.featured ? 1.04 : 0.96);
          const clampedHeight = Math.min(0.68, Math.max(0.5, baseHeightPct * 0.69));
          const waveDuration = 3.2 + (index % 3) * 0.65;

          return (
            <motion.button
              key={album.spotifyAlbumId}
              type="button"
              onClick={() => onSelect(album)}
              onMouseEnter={() => handleEnter(album)}
              onMouseLeave={handleLeave}
              onFocus={() => handleEnter(album)}
              onBlur={handleLeave}
              aria-label={`Abrir ${album.title} de ${album.artist}`}
              initial={{ opacity: 0, scaleY: 0.2 }}
              animate={{
                opacity: hasAnyFocus && !isFocused ? 0.45 : 1,
                scaleY: 1,
                flexGrow: isFocused ? 2.5 : hasAnyFocus ? 0.72 : 1,
              }}
              transition={{
                opacity: { duration: 0.32 },
                scaleY: {
                  duration: 0.75,
                  delay: index * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                },
                flexGrow: {
                  type: "spring",
                  stiffness: 260,
                  damping: 26,
                },
              }}
              className="group relative flex h-full min-w-[62px] flex-1 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              {/* Contenedor que respira suavemente simulando una onda viva */}
              <motion.div
                className="relative flex w-full items-center justify-center"
                style={{ height: `${Math.round(clampedHeight * 100)}%` }}
                animate={
                  isFocused
                    ? { scaleY: 1.08, y: 0 }
                    : {
                        y: [0, index % 2 === 0 ? -10 : 10, 0],
                        scaleY: [1, index % 2 === 0 ? 1.04 : 0.96, 1],
                      }
                }
                transition={
                  isFocused
                    ? { type: "spring", stiffness: 260, damping: 24 }
                    : {
                        duration: waveDuration,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: index * 0.25,
                      }
                }
              >
                {/* Estelas / ecos verticales detrás de la cápsula principal */}
                {ECHO_LAYERS.map((layer, layerIndex) => (
                  <motion.span
                    key={`echo-${layerIndex}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full"
                    animate={{
                      scaleY: isFocused ? layer.scaleY + 0.08 : layer.scaleY,
                      opacity: isFocused
                        ? Math.min(0.65, layer.opacity + 0.12)
                        : layer.opacity,
                    }}
                    transition={{
                      duration: 0.4,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{
                      background: `linear-gradient(180deg, ${album.palette.dominant} 0%, ${album.palette.accent} 55%, ${album.palette.muted} 100%)`,
                    }}
                  />
                ))}

                {/* Cápsula central sólida con el color real de la portada */}
                <div
                  className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-full border border-white/15 px-3 py-5 shadow-2xl sm:px-5 sm:py-7"
                  style={{
                    background: `linear-gradient(180deg, ${album.palette.accent} 0%, ${album.palette.dominant} 58%, ${album.palette.muted} 100%)`,
                    boxShadow: isFocused
                      ? `0 0 80px -10px ${album.palette.accent}bb, inset 0 0 0 1px rgba(255,255,255,0.28)`
                      : `0 20px 60px -24px ${album.palette.accent}80`,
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

                  {/* Número y badge superior */}
                  <div className="relative z-10 flex w-full items-center justify-center gap-2 font-mono text-[11px] font-medium tracking-[0.18em] text-white/90">
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    {album.featured && isFocused && (
                      <span className="hidden rounded-full border border-white/30 bg-black/40 px-2 py-0.5 text-[10px] uppercase sm:inline">
                        Pick del mes
                      </span>
                    )}
                  </div>

                  {/* Contenido que se revela al expandir la barra */}
                  {isFocused ? (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, delay: 0.08 }}
                      className="relative z-10 flex w-full flex-col items-center gap-3 px-2 text-center"
                    >
                      <div className="relative hidden aspect-square w-24 overflow-hidden rounded-2xl border border-white/30 shadow-2xl sm:block lg:w-28">
                        <Image
                          src={album.coverUrl}
                          alt={`Portada de ${album.title}`}
                          fill
                          sizes="120px"
                          className="object-cover"
                          unoptimized={album.coverUrl.endsWith(".svg")}
                        />
                      </div>

                      <div className="space-y-1">
                        <h3 className="font-serif text-2xl leading-none tracking-tight text-white drop-shadow sm:text-4xl">
                          {album.title}
                        </h3>
                        <p className="text-xs font-medium text-white/85 sm:text-sm">
                          {album.artist} · {album.releaseYear}
                        </p>
                      </div>

                      <span className="hidden max-w-full truncate rounded-full border border-white/25 bg-black/45 px-3 py-1 font-mono text-[11px] text-white/95 backdrop-blur-sm sm:inline-block">
                        ♪ {album.favoriteTrack}
                      </span>
                    </motion.div>
                  ) : (
                    /* Vista compacta vertical cuando la barra está en reposo */
                    <span
                      className="relative z-10 hidden truncate font-mono text-[11px] uppercase tracking-[0.22em] text-white/85 sm:block"
                      style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                    >
                      {album.title}
                    </span>
                  )}

                  {/* Pie de la barra */}
                  <div className="relative z-10 font-mono text-[10px] uppercase tracking-[0.18em] text-white/80">
                    {isFocused ? (
                      <span className="rounded-full bg-white px-3 py-1 font-semibold text-black">
                        Abrir ↗
                      </span>
                    ) : (
                      <span>{album.releaseYear}</span>
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.button>
          );
        })}
      </div>

      {/* Pie informativo compacto para caber en una sola vista */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
        <div className="flex flex-wrap items-baseline gap-3">
          <h2 className="font-serif text-3xl font-normal italic leading-none tracking-tight text-white sm:text-4xl">
            Haciendo la música <span className="not-italic text-zinc-400">visible.</span>
          </h2>
          <p className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500 xl:block">
            Pasa el cursor o haz clic
          </p>
        </div>

        {/* Lista rápida accesible */}
        <div className="flex flex-wrap gap-1.5">
          {albums.map((album, index) => (
            <button
              key={`chip-${album.spotifyAlbumId}`}
              type="button"
              onClick={() => onSelect(album)}
              onMouseEnter={() => handleEnter(album)}
              onMouseLeave={handleLeave}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[10px] text-zinc-200 transition hover:border-white/30 hover:bg-white/10"
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: album.palette.accent }}
                aria-hidden="true"
              />
              <span>
                {String(index + 1).padStart(2, "0")} · {album.title}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
