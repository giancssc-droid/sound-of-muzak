"use client";

import { motion } from "framer-motion";
import { memo, useMemo } from "react";
import type { HydratedMonth, MonthNumber } from "@/types/music";

const ALL_MONTHS: { number: MonthNumber; short: string; label: string }[] = [
  { number: 1, short: "Ene", label: "Enero" },
  { number: 2, short: "Feb", label: "Febrero" },
  { number: 3, short: "Mar", label: "Marzo" },
  { number: 4, short: "Abr", label: "Abril" },
  { number: 5, short: "May", label: "Mayo" },
  { number: 6, short: "Jun", label: "Junio" },
  { number: 7, short: "Jul", label: "Julio" },
  { number: 8, short: "Ago", label: "Agosto" },
  { number: 9, short: "Sep", label: "Septiembre" },
  { number: 10, short: "Oct", label: "Octubre" },
  { number: 11, short: "Nov", label: "Noviembre" },
  { number: 12, short: "Dic", label: "Diciembre" },
];

/**
 * Amplitudes deterministas (0.16 a 1.0) para dibujar una forma de onda .wav
 * orgánica a lo largo de los 12 meses sin Math.random() (seguro en SSR).
 *
 * Usamos 11 intervalos × 8 barras + 1 barra final = 89 barras para que cada
 * punto de mes (Ene..Dic) caiga exactamente sobre una barra (índices 0, 8, 16…88).
 */
const BARS_PER_MONTH = 8;
const WAV_BAR_COUNT = BARS_PER_MONTH * (ALL_MONTHS.length - 1) + 1;
const WAV_BARS = Array.from({ length: WAV_BAR_COUNT }, (_, i) => {
  const t = i / (WAV_BAR_COUNT - 1);
  const envelope =
    0.45 +
    0.35 * Math.sin(t * Math.PI * 5.2 + 0.4) +
    0.2 * Math.cos(t * Math.PI * 13.7);
  const micro = 0.5 + 0.5 * Math.sin(i * 1.93 + 0.7);
  const isMonthTick = i % BARS_PER_MONTH === 0;
  const amp = Math.max(0.16, Math.min(1, envelope * (0.55 + 0.45 * micro)));
  return {
    x: Number((t * 1000).toFixed(2)),
    height: Number(((isMonthTick ? Math.max(amp, 0.58) : amp) * 22).toFixed(2)),
    isMonthTick,
  };
});

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Onda .wav base estática (hoisted fuera del componente para evitar recrear 88 nodos) */
const STATIC_BG_WAVEFORM = (
  <svg
    viewBox="0 0 1000 28"
    preserveAspectRatio="none"
    className="h-full w-full"
  >
    {WAV_BARS.map((bar, idx) => (
      <line
        key={`bg-${idx}`}
        x1={bar.x}
        x2={bar.x}
        y1={14 - bar.height * 0.28}
        y2={14 + bar.height * 0.28}
        stroke={
          bar.isMonthTick
            ? "rgba(255,255,255,0.28)"
            : "rgba(255,255,255,0.14)"
        }
        strokeWidth={bar.isMonthTick ? "2.6" : "2.2"}
        strokeLinecap="round"
      />
    ))}
  </svg>
);

interface MonthTimelineProps {
  year: number;
  months: HydratedMonth[];
  activeMonthNumber: MonthNumber;
  onSelectMonth: (month: MonthNumber) => void;
}

export const MonthTimeline = memo(function MonthTimeline({
  year,
  months,
  activeMonthNumber,
  onSelectMonth,
}: MonthTimelineProps) {
  const monthsByNumber = useMemo(
    () => new Map(months.map((m) => [m.month, m])),
    [months],
  );
  const activeMonth = monthsByNumber.get(activeMonthNumber);
  const activeFeatured =
    activeMonth?.albums.find((a) => a.featured) ?? activeMonth?.albums[0];
  const activeAccent = activeFeatured?.palette.accent ?? "#e4e4e7";

  const activeProgress = (activeMonthNumber - 1) / (ALL_MONTHS.length - 1);
  const maxPublishedMonth = useMemo(
    () => months.reduce((max, m) => (m.month > max ? m.month : max), 1),
    [months],
  );
  const publishedProgress = (maxPublishedMonth - 1) / (ALL_MONTHS.length - 1);

  return (
    <nav
      aria-label={`Selección mensual ${year}`}
      className="flex flex-col gap-2"
    >
      <div className="flex items-center justify-between font-mono text-[11px] text-zinc-500 sm:text-xs">
        <span>Selección mensual</span>
        <span className="tabular-nums">{months.length} / 12 sesiones</span>
      </div>

      {/* Pista horizontal con forma de onda .wav y playhead */}
      <div className="relative pt-1">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1 right-[4.1667%] left-[4.1667%] h-7"
        >
          {/* Línea central base */}
          <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/10" />

          {/* Forma de onda .wav en reposo (toda la pista) */}
          {STATIC_BG_WAVEFORM}

          {/* Tramo publicado (tenue, recortado por clip-path) */}
          {publishedProgress > 0 && (
            <div
              className="absolute inset-0"
              style={{
                clipPath: `inset(0 ${((1 - publishedProgress) * 100).toFixed(4)}% 0 0)`,
              }}
            >
              <svg
                viewBox="0 0 1000 28"
                preserveAspectRatio="none"
                className="h-full w-full"
              >
                {WAV_BARS.map((bar, idx) => (
                  <line
                    key={`pub-${idx}`}
                    x1={bar.x}
                    x2={bar.x}
                    y1={14 - bar.height * 0.45}
                    y2={14 + bar.height * 0.45}
                    stroke={activeAccent}
                    strokeOpacity="0.3"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                ))}
              </svg>
            </div>
          )}

          {/* Tramo activo hasta el playhead (clip-path animado, sin reflow) */}
          <motion.div
            className="absolute inset-0"
            initial={false}
            animate={{
              clipPath: `inset(0 ${((1 - Math.max(activeProgress, 0.005)) * 100).toFixed(4)}% 0 0)`,
            }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
          >
            <svg
              viewBox="0 0 1000 28"
              preserveAspectRatio="none"
              className="h-full w-full"
            >
              {WAV_BARS.map((bar, idx) => (
                <line
                  key={`act-${idx}`}
                  x1={bar.x}
                  x2={bar.x}
                  y1={14 - bar.height * 0.5}
                  y2={14 + bar.height * 0.5}
                  stroke={activeAccent}
                  strokeOpacity="0.9"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
              ))}
            </svg>
          </motion.div>

          {/* Cabezal / Playhead desplazado por transform (GPU) */}
          <motion.div
            className="absolute inset-0"
            initial={false}
            animate={{ x: `${activeProgress * 100}%` }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
          >
            <div className="absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2">
              <span
                className="absolute top-1/2 left-1/2 h-6 w-px -translate-x-1/2 -translate-y-1/2 opacity-65"
                style={{ backgroundColor: activeAccent }}
              />
              <span
                className="relative block h-2.5 w-2.5 rounded-full ring-2 ring-black"
                style={{ backgroundColor: activeAccent }}
              />
            </div>
          </motion.div>
        </div>

        {/* 12 nodos de mes alineados sobre la pista */}
        <div className="relative z-10 grid grid-cols-12 items-start">
          {ALL_MONTHS.map((slot) => {
            const published = monthsByNumber.get(slot.number);
            const isActive = slot.number === activeMonthNumber;
            const featured =
              published?.albums.find((a) => a.featured) ??
              published?.albums[0];

            if (!published) {
              return (
                <button
                  key={slot.number}
                  type="button"
                  disabled
                  title={`${slot.label} ${year} — Próximamente`}
                  className="flex cursor-not-allowed flex-col items-center gap-1"
                >
                  <span className="flex h-7 items-center justify-center">
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-zinc-700/80"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="font-mono text-[9px] text-zinc-600 sm:text-xs">
                    {slot.short}
                  </span>
                </button>
              );
            }

            return (
              <button
                key={slot.number}
                type="button"
                onClick={() => onSelectMonth(slot.number)}
                aria-pressed={isActive}
                title={`${slot.label} ${year} (${published.albums.length} discos)`}
                className="group flex cursor-pointer flex-col items-center gap-1 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span className="flex h-7 items-center justify-center">
                  <span
                    className={
                      isActive
                        ? "h-2 w-2 rounded-full opacity-0"
                        : "h-2 w-2 rounded-full ring-2 ring-black transition-opacity group-hover:opacity-100"
                    }
                    style={{
                      backgroundColor: featured?.palette.accent ?? "#e4e4e7",
                    }}
                    aria-hidden="true"
                  />
                </span>
                <span
                  className={
                    isActive
                      ? "font-mono text-[9px] font-medium text-zinc-100 transition-colors sm:text-xs"
                      : "font-mono text-[9px] text-zinc-400 transition-colors group-hover:text-zinc-100 sm:text-xs"
                  }
                >
                  {slot.short}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
});
