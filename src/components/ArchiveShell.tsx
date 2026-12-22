"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useCallback, useRef, useState } from "react";
import { AlbumDetailModal } from "@/components/AlbumDetailModal";
import { MonthTimeline } from "@/components/MonthTimeline";
import { SonicBarsStage } from "@/components/SonicBarsStage";
import { YearRecapView } from "@/components/YearRecapView";
import type {
  CatalogSnapshot,
  HydratedAlbum,
  MonthNumber,
} from "@/types/music";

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
  } | null>(null);

  const activeMonth =
    catalog.months.find((m) => m.month === activeMonthNumber) ?? defaultMonth;

  const featuredAlbum =
    activeMonth.albums.find((album) => album.featured) ?? activeMonth.albums[0];

  const paletteSource =
    selectedState?.album ?? hoveredAlbum ?? featuredAlbum;

  // Cooldown para que la rueda o trackpad no salte varios meses de golpe
  const lastWheelAtRef = useRef<number>(0);

  const handleWheel = useCallback(
    (event: React.WheelEvent<HTMLDivElement>) => {
      if (activeView !== "timeline" || selectedState) return;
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
    [activeView, selectedState, catalog.months, activeMonth.month],
  );

  return (
    <MotionConfig reducedMotion="user">
      <div
        onWheel={handleWheel}
        className={
          activeView === "timeline"
            ? "relative min-h-screen px-5 py-5 sm:px-8 lg:h-dvh lg:min-h-0 lg:overflow-hidden lg:px-12 lg:py-6"
            : "relative min-h-screen px-5 py-5 sm:px-8 lg:px-12 lg:py-6"
        }
        style={
          {
            "--accent-bg": paletteSource.palette.dominant,
            "--accent-primary": paletteSource.palette.accent,
            "--accent-glow": `${paletteSource.palette.accent}2b`,
          } as React.CSSProperties
        }
      >
        {/* Halo ambiental sutil sobre negro puro */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 transition-all duration-700 ease-out"
          style={{
            background: `radial-gradient(55% 42% at 50% 50%, ${paletteSource.palette.accent}1f 0%, ${paletteSource.palette.dominant}12 45%, transparent 78%)`,
          }}
        />

        <div
          className={
            activeView === "timeline"
              ? "mx-auto flex min-h-[calc(100dvh-2.5rem)] w-full max-w-7xl flex-col justify-between gap-4 lg:h-full lg:min-h-0"
              : "mx-auto flex min-h-[calc(100dvh-2.5rem)] w-full max-w-7xl flex-col justify-between gap-6"
          }
        >
          {/* HUD superior minimalista inspirado en consola/grabadora */}
          <header className="flex shrink-0 flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <h1 className="font-mono text-xs uppercase tracking-[0.26em] text-zinc-200">
                  DISCOS {catalog.year}
                </h1>
                <span className="hidden h-3 w-px bg-white/15 sm:inline-block" />
                <span className="hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400 sm:inline-flex">
                  <motion.span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full"
                    animate={{ opacity: [1, 0.25, 1] }}
                    transition={{
                      duration: 1.6,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    style={{ backgroundColor: paletteSource.palette.accent }}
                  />
                  {activeMonth.label} · {String(activeMonth.albums.length).padStart(2, "0")} discos
                </span>
              </div>

              {/* Selector de vista */}
              <div
                role="tablist"
                aria-label="Cambiar vista"
                className="inline-flex items-center rounded-full border border-white/10 bg-white/5 p-1 font-mono text-[11px] uppercase tracking-[0.14em]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeView === "timeline"}
                  onClick={() => setActiveView("timeline")}
                  className={
                    activeView === "timeline"
                      ? "cursor-pointer rounded-full bg-white text-black px-3.5 py-1.5 font-semibold transition"
                      : "cursor-pointer rounded-full px-3.5 py-1.5 text-zinc-400 transition hover:text-white"
                  }
                >
                  Barras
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
                      ? "cursor-pointer rounded-full bg-white text-black px-3.5 py-1.5 font-semibold transition"
                      : "cursor-pointer rounded-full px-3.5 py-1.5 text-zinc-400 transition hover:text-white"
                  }
                >
                  Mi {catalog.year}
                </button>
              </div>
            </div>

            {activeView === "timeline" && (
              <MonthTimeline
                year={catalog.year}
                months={catalog.months}
                activeMonthNumber={activeMonth.month}
                onSelectMonth={(month) => {
                  setActiveMonthNumber(month);
                  setHoveredAlbum(null);
                  setSelectedState(null);
                }}
              />
            )}
          </header>

          <AnimatePresence mode="wait">
            {activeView === "timeline" ? (
              <motion.main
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
                    setSelectedState({ album, monthLabel: activeMonth.label })
                  }
                  onHover={setHoveredAlbum}
                />
              </motion.main>
            ) : (
              <main className="py-4">
                <YearRecapView
                  catalog={catalog}
                  onSelectAlbum={(album, monthLabel) =>
                    setSelectedState({ album, monthLabel })
                  }
                />
              </main>
            )}
          </AnimatePresence>

          <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-600">
            <span>Archivo sonoro · {catalog.year}</span>
            <span>
              {activeView === "timeline" && catalog.months.length > 1
                ? "Rueda del ratón: cambiar de mes"
                : "Spotify API + Framer Motion"}
            </span>
          </footer>
        </div>

        <AlbumDetailModal
          album={selectedState?.album ?? null}
          monthLabel={selectedState?.monthLabel ?? activeMonth.label}
          onClose={() => setSelectedState(null)}
        />
      </div>
    </MotionConfig>
  );
}
