"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useCallback, useMemo, useRef, useState } from "react";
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
  } | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);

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
        {/* Surcos concéntricos sutiles de vinilo negro mate a contraluz */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10"
          style={{
            backgroundImage: [
              "repeating-radial-gradient(circle at 50% 52%, rgba(255, 255, 255, 0.045) 0px, rgba(255, 255, 255, 0.045) 1px, transparent 1px, transparent 10px)",
              "conic-gradient(from 35deg at 50% 52%, transparent 0deg, rgba(255, 255, 255, 0.03) 42deg, transparent 90deg, transparent 180deg, rgba(255, 255, 255, 0.025) 222deg, transparent 270deg)",
            ].join(", "),
            maskImage:
              "radial-gradient(circle at 50% 52%, transparent 0%, transparent 7%, rgba(0, 0, 0, 0.9) 18%, rgba(0, 0, 0, 0.6) 52%, transparent 80%)",
            WebkitMaskImage:
              "radial-gradient(circle at 50% 52%, transparent 0%, transparent 7%, rgba(0, 0, 0, 0.9) 18%, rgba(0, 0, 0, 0.6) 52%, transparent 80%)",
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
                    ? `${activeMonth.label} · ${activeMonth.albums.length} discos`
                    : `${catalog.months.length} sesiones · ${totalCatalogAlbums} discos`}
                </span>
              </div>

              {/* Selector de vista */}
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

          <footer className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-3 font-mono text-[11px] text-zinc-500 sm:text-xs">
            <div className="flex items-center gap-3">
              <span translate="no">Sound of Muzak · Gian Spinali</span>
              <span aria-hidden="true" className="text-zinc-700">
                /
              </span>
              <button
                type="button"
                onClick={() => setInfoOpen(true)}
                className="cursor-pointer text-zinc-300 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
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
          monthLabel={selectedState?.monthLabel ?? activeMonth.label}
          year={catalog.year}
          onClose={handleCloseAlbum}
        />

        <InfoModal open={infoOpen} onClose={handleCloseInfo} />
      </div>
    </MotionConfig>
  );
}
