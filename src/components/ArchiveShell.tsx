"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MonthTimeline } from "@/components/MonthTimeline";
import { SonicBarsStage } from "@/components/SonicBarsStage";
import type {
  CatalogSnapshot,
  HydratedAlbum,
  MonthNumber,
} from "@/types/music";

const YearRecapView = dynamic(
  () => import("@/components/YearRecapView").then((m) => m.YearRecapView),
);
const AlbumDetailModal = dynamic(
  () => import("@/components/AlbumDetailModal").then((m) => m.AlbumDetailModal),
);
const InfoModal = dynamic(
  () => import("@/components/InfoModal").then((m) => m.InfoModal),
);

type ActiveView = "timeline" | "recap";

interface ArchiveShellProps {
  catalog: CatalogSnapshot;
}

export function ArchiveShell({ catalog }: ArchiveShellProps) {
  const defaultMonth = catalog.months[catalog.months.length - 1];
  const [activeView, setActiveView] = useState<ActiveView>("timeline");
  const [activeMonthNumber, setActiveMonthNumber] = useState<MonthNumber>(
    defaultMonth.month,
  );
  const [hoveredAlbum, setHoveredAlbum] = useState<HydratedAlbum | null>(null);
  const [selectedState, setSelectedState] = useState<{
    album: HydratedAlbum;
    monthLabel: string;
    albums: HydratedAlbum[];
  } | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const [previewSound, setPreviewSound] = useState(false);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const previewTimerRef = useRef<number | null>(null);

  const activeMonth =
    catalog.months.find((m) => m.month === activeMonthNumber) ?? defaultMonth;

  const totalCatalogAlbums = useMemo(
    () =>
      catalog.months.reduce((sum, month) => sum + month.albums.length, 0),
    [catalog.months],
  );

  const handleSelectMonth = useCallback((month: MonthNumber) => {
    setActiveMonthNumber(month);
    setHoveredAlbum(null);
    setSelectedState(null);
  }, []);

  const handleCloseAlbum = useCallback(() => setSelectedState(null), []);
  const handleCloseInfo = useCallback(() => setInfoOpen(false), []);

  const featuredAlbum =
    activeMonth.albums.find((album) => album.featured) ?? activeMonth.albums[0];

  const paletteSource =
    selectedState?.album ?? hoveredAlbum ?? featuredAlbum;

  // Preview de 30s al hacer hover en una barra (solo si el usuario activó "Preview: ON")
  useEffect(() => {
    const audio = previewAudioRef.current;
    if (previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }

    const url =
      previewSound && activeView === "timeline" && !selectedState && !infoOpen
        ? hoveredAlbum?.previewUrl
        : undefined;

    if (!audio) return;

    if (!url) {
      audio.pause();
      return;
    }

    previewTimerRef.current = window.setTimeout(() => {
      if (audio.src !== url) audio.src = url;
      audio.currentTime = 0;
      audio.volume = 0.32;
      audio.play().catch(() => {});
    }, 150);

    return () => {
      if (previewTimerRef.current !== null) {
        window.clearTimeout(previewTimerRef.current);
        previewTimerRef.current = null;
      }
    };
  }, [previewSound, activeView, selectedState, infoOpen, hoveredAlbum]);

  // Cooldown para que la rueda o trackpad no salte varios meses de golpe
  const lastWheelAtRef = useRef<number>(0);

  const handleWheel = useCallback(
    (event: React.WheelEvent<HTMLDivElement>) => {
      if (activeView !== "timeline" || selectedState || infoOpen) return;
      if (catalog.months.length < 2) return;
      if (Math.abs(event.deltaY) < 20) return;

      const now = Date.now();
      if (now - lastWheelAtRef.current < 550) return;

      const currentIndex = catalog.months.findIndex(
        (m) => m.month === activeMonth.month,
      );
      if (currentIndex === -1) return;

      const direction = event.deltaY > 0 ? 1 : -1;
      const nextIndex = currentIndex + direction;
      if (nextIndex < 0 || nextIndex >= catalog.months.length) return;

      lastWheelAtRef.current = now;
      setActiveMonthNumber(catalog.months[nextIndex].month);
      setHoveredAlbum(null);
    },
    [activeView, selectedState, infoOpen, catalog.months, activeMonth.month],
  );

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
      <div
        onWheel={handleWheel}
        className={
          activeView === "timeline"
            ? "relative min-h-screen px-4 py-4 sm:px-8 sm:py-6 lg:h-dvh lg:min-h-0 lg:overflow-hidden lg:px-12 lg:py-6"
            : "relative min-h-screen px-4 py-4 sm:px-8 sm:py-6 lg:px-12 lg:py-6"
        }
        style={
          {
            "--accent-bg": paletteSource.palette.dominant,
            "--accent-primary": paletteSource.palette.accent,
            "--accent-glow": `${paletteSource.palette.accent}2b`,
          } as React.CSSProperties
        }
      >
        {/* Surcos concéntricos sutiles de vinilo negro mate */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10"
          style={{
            backgroundImage:
              "repeating-radial-gradient(circle at 50% 52%, rgba(255, 255, 255, 0.032) 0px, rgba(255, 255, 255, 0.032) 1px, transparent 1px, transparent 12px)",
            maskImage:
              "radial-gradient(circle at 50% 52%, transparent 0%, transparent 10%, rgba(0, 0, 0, 0.75) 26%, transparent 76%)",
            WebkitMaskImage:
              "radial-gradient(circle at 50% 52%, transparent 0%, transparent 10%, rgba(0, 0, 0, 0.75) 26%, transparent 76%)",
          }}
        />

        <div
          className={
            activeView === "timeline"
              ? "mx-auto flex min-h-[calc(100dvh-3rem)] w-full max-w-7xl flex-col justify-between gap-4 lg:h-full lg:min-h-0"
              : "mx-auto flex min-h-[calc(100dvh-3rem)] w-full max-w-7xl flex-col justify-between gap-6"
          }
        >
          {/* Encabezado minimalista */}
          <header className="flex shrink-0 flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 sm:gap-4">
                <h1
                  translate="no"
                  className="font-mono text-[11px] font-medium tracking-wide text-zinc-100 sm:text-xs"
                >
                  Sound of Muzak · {catalog.year}
                </h1>
                <span className="hidden h-3 w-px bg-white/10 sm:inline-block" />
                <span className="hidden items-center gap-2 font-mono text-xs tabular-nums text-zinc-400 sm:inline-flex">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: paletteSource.palette.accent }}
                  />
                  {activeView === "timeline"
                    ? `${activeMonth.label} · ${activeMonth.albums.length} ${activeMonth.albums.length === 1 ? "disco" : "discos"}`
                    : `${catalog.months.length} ${catalog.months.length === 1 ? "sesión" : "sesiones"} · ${totalCatalogAlbums} ${totalCatalogAlbums === 1 ? "disco" : "discos"}`}
                </span>
              </div>

              {/* Controles: Audio preview + Selector de vista */}
              <div className="flex items-center gap-2 sm:gap-2.5">
                {activeView === "timeline" && (
                  <button
                    type="button"
                    aria-pressed={previewSound}
                    onClick={() => setPreviewSound((prev) => !prev)}
                    title={
                      previewSound
                        ? "Silenciar preview al pasar el ratón"
                        : "Activar preview de 30s al pasar el ratón"
                    }
                    className={
                      previewSound
                        ? "inline-flex cursor-pointer items-center gap-2 rounded-xl border bg-white/[0.08] px-3 py-1.5 font-mono text-[11px] font-medium text-zinc-100 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:py-2 sm:text-xs"
                        : "inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-1.5 font-mono text-[11px] text-zinc-200 transition-colors hover:border-white/30 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:py-2 sm:text-xs"
                    }
                    style={
                      previewSound
                        ? { borderColor: `${paletteSource.palette.accent}99` }
                        : undefined
                    }
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke={previewSound ? paletteSource.palette.accent : "currentColor"}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                      {previewSound ? (
                        <>
                          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                        </>
                      ) : (
                        <>
                          <line x1="22" y1="9" x2="16" y2="15" />
                          <line x1="16" y1="9" x2="22" y2="15" />
                        </>
                      )}
                    </svg>
                    <span>{previewSound ? "Audio ON" : "Activar audio"}</span>
                  </button>
                )}

                <div
                  role="tablist"
                  aria-label="Cambiar vista"
                  className="inline-flex items-center rounded-xl border border-white/10 bg-white/[0.04] p-1 font-mono text-[11px] sm:text-xs"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeView === "timeline"}
                    onClick={() => setActiveView("timeline")}
                    className={
                      activeView === "timeline"
                        ? "cursor-pointer rounded-lg bg-zinc-100 px-2.5 py-1 font-medium text-zinc-950 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-3 sm:py-1.5"
                        : "cursor-pointer rounded-lg px-2.5 py-1 text-zinc-400 transition-colors hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-3 sm:py-1.5"
                    }
                  >
                    Sesión
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeView === "recap"}
                    onClick={() => {
                      setActiveView("recap");
                      setHoveredAlbum(null);
                    }}
                    className={
                      activeView === "recap"
                        ? "cursor-pointer rounded-lg bg-zinc-100 px-2.5 py-1 font-medium text-zinc-950 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-3 sm:py-1.5"
                        : "cursor-pointer rounded-lg px-2.5 py-1 text-zinc-400 transition-colors hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-3 sm:py-1.5"
                    }
                  >
                    Archivo
                  </button>
                </div>
              </div>
            </div>

            {activeView === "timeline" && (
              <MonthTimeline
                year={catalog.year}
                months={catalog.months}
                activeMonthNumber={activeMonth.month}
                onSelectMonth={handleSelectMonth}
              />
            )}
          </header>

          <AnimatePresence mode="wait">
            {activeView === "timeline" ? (
              <m.main
                key={`month-${activeMonth.month}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="flex min-h-0 flex-1 flex-col"
              >
                <SonicBarsStage
                  albums={activeMonth.albums}
                  monthLabel={activeMonth.label}
                  onSelect={(album) =>
                    setSelectedState({
                      album,
                      monthLabel: activeMonth.label,
                      albums: activeMonth.albums,
                    })
                  }
                  onHover={setHoveredAlbum}
                />
              </m.main>
            ) : (
              <main className="py-4">
                <YearRecapView
                  catalog={catalog}
                  onSelectAlbum={(album, monthLabel, monthAlbums) =>
                    setSelectedState({ album, monthLabel, albums: monthAlbums })
                  }
                />
              </main>
            )}
          </AnimatePresence>

          <footer className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-3 font-mono text-[11px] text-zinc-400 sm:text-xs">
            <div className="flex items-center gap-3">
              <span translate="no">Sound of Muzak · Gian Spinali</span>
              <span aria-hidden="true" className="text-zinc-600">
                /
              </span>
              <button
                type="button"
                onClick={() => setInfoOpen(true)}
                className="cursor-pointer text-zinc-200 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                Info
              </button>
            </div>
            {activeView === "timeline" && catalog.months.length > 1 && (
              <span>Rueda del ratón: cambiar de mes</span>
            )}
          </footer>
        </div>

        <AlbumDetailModal
          album={selectedState?.album ?? null}
          albums={selectedState?.albums ?? activeMonth.albums}
          monthLabel={selectedState?.monthLabel ?? activeMonth.label}
          year={catalog.year}
          onClose={handleCloseAlbum}
          onSelectAlbum={(nextAlbum) =>
            setSelectedState((prev) => ({
              album: nextAlbum,
              monthLabel: prev?.monthLabel ?? activeMonth.label,
              albums: prev?.albums ?? activeMonth.albums,
            }))
          }
        />

        <audio ref={previewAudioRef} preload="none" />

        <InfoModal open={infoOpen} onClose={handleCloseInfo} />
      </div>
      </MotionConfig>
    </LazyMotion>
  );
}
