"use client";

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

interface MonthTimelineProps {
  year: number;
  months: HydratedMonth[];
  activeMonthNumber: MonthNumber;
  onSelectMonth: (month: MonthNumber) => void;
}

export function MonthTimeline({
  year,
  months,
  activeMonthNumber,
  onSelectMonth,
}: MonthTimelineProps) {
  return (
    <nav
      aria-label={`Línea de tiempo mensual ${year}`}
      className="flex flex-col gap-3"
    >
      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
        <span>Línea de tiempo {year}</span>
        <span>
          {months.length} / 12 meses publicados
        </span>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {ALL_MONTHS.map((slot) => {
          const published = months.find((m) => m.month === slot.number);
          const isActive = slot.number === activeMonthNumber;
          const featured =
            published?.albums.find((a) => a.featured) ?? published?.albums[0];

          if (!published) {
            return (
              <button
                key={slot.number}
                type="button"
                disabled
                title={`${slot.label} ${year} — Próximamente`}
                className="flex shrink-0 cursor-not-allowed items-center gap-2 rounded-full border border-dashed border-white/10 px-3.5 py-2 font-mono text-xs text-zinc-600"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-zinc-700" aria-hidden="true" />
                <span>{slot.short}</span>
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
              className={
                isActive
                  ? "flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 font-mono text-xs font-medium text-white transition"
                  : "flex shrink-0 cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-2 font-mono text-xs text-zinc-300 transition hover:border-white/25 hover:bg-white/10"
              }
              style={
                isActive && featured
                  ? {
                      borderColor: `${featured.palette.accent}99`,
                      backgroundColor: `${featured.palette.dominant}88`,
                    }
                  : undefined
              }
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: featured?.palette.accent ?? "#e4e4e7" }}
                aria-hidden="true"
              />
              <span>{slot.short}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
