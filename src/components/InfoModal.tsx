"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";

interface InfoModalProps {
  open: boolean;
  onClose: () => void;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const TARGET_VOLUME = 0.42;

const NEEDLE_RINGS = [
  { x: 50, y: 41, w: 20, h: 38, rx: 10, stroke: "#e5cf9c" },
  { x: 46, y: 35, w: 28, h: 50, rx: 14, stroke: "#d9a45f" },
  { x: 42, y: 29, w: 36, h: 62, rx: 18, stroke: "#cb7f44" },
  { x: 38, y: 23, w: 44, h: 74, rx: 22, stroke: "#b35c36" },
  { x: 34, y: 17, w: 52, h: 86, rx: 26, stroke: "#984331" },
  { x: 30, y: 12, w: 60, h: 96, rx: 30, stroke: "#7d352a" },
];

export function InfoModal({ open, onClose }: InfoModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const soundEnabledRef = useRef(true);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const stopFade = useCallback(() => {
    if (fadeTimerRef.current !== null) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  const fadeAudio = useCallback(
    (target: number, durationMs: number, resetOnZero = false) => {
      const audio = audioRef.current;
      if (!audio) return;

      stopFade();

      const steps = 20;
      const start = audio.volume;
      let step = 0;

      if (target > 0 && audio.paused) {
        audio.currentTime = 0;
        audio.volume = 0;
        audio.play().catch(() => {
          // El navegador puede bloquear autoplay si no hubo gesto de usuario.
        });
      }

      fadeTimerRef.current = window.setInterval(() => {
        step += 1;
        const progress = Math.min(1, step / steps);
        audio.volume = Math.max(
          0,
          Math.min(1, start + (target - start) * progress),
        );

        if (progress >= 1) {
          stopFade();
          if (target === 0) {
            audio.pause();
            if (resetOnZero) {
              audio.currentTime = 0;
            }
          }
        }
      }, durationMs / steps);
    },
    [stopFade],
  );

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus({ preventScroll: true });

    if (soundEnabledRef.current) {
      fadeAudio(TARGET_VOLUME, 900);
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      fadeAudio(0, 450, true);
    };
  }, [open, onClose, fadeAudio]);

  useEffect(() => () => stopFade(), [stopFade]);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    fadeAudio(next ? TARGET_VOLUME : 0, next ? 500 : 350, false);
  };

  return (
    <>
      <audio
        ref={audioRef}
        src="/audio/muzak-info.mp3"
        preload="none"
        onEnded={() => {
          if (audioRef.current) audioRef.current.currentTime = 0;
        }}
      />

      <AnimatePresence>
        {open && (
          <motion.div
            key="info-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-5 backdrop-blur-sm"
            onClick={onClose}
            role="presentation"
          >
            <motion.div
              ref={panelRef}
              tabIndex={-1}
              key="info-modal-panel"
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 8 }}
              transition={{ duration: 0.26, ease: EASE_OUT }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="info-modal-title"
              onClick={(event) => event.stopPropagation()}
              className="relative max-h-[88vh] w-full max-w-[540px] overflow-y-auto overscroll-contain rounded-2xl border border-white/10 bg-[#0e0e0f] p-6 text-zinc-200 shadow-2xl outline-none sm:p-8"
            >
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar información"
                className="absolute top-5 right-5 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/14 bg-white/[0.03] font-mono text-xs text-zinc-300 transition-colors hover:border-white/35 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                ✕
              </button>

              <div className="flex flex-col gap-5">
                <div className="space-y-1.5 pr-10">
                  <p className="font-mono text-xs tracking-wide text-zinc-500">
                    2027
                  </p>
                  <h2
                    id="info-modal-title"
                    translate="no"
                    className="font-serif text-4xl leading-none tracking-tight text-zinc-100"
                  >
                    Sound of Muzak
                  </h2>
                </div>

                <p className="text-pretty text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
                  Primero fue un blog en WordPress donde subía discos. Luego
                  unos años de selector. Ahora es simplemente el sitio donde
                  dejo los álbumes que más me gustaron cada mes.
                </p>

                <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-4 font-mono text-xs text-zinc-400">
                  <span>
                    Por{" "}
                    <a
                      href="https://gianspinali.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline-offset-4 transition-colors hover:text-zinc-100 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                    >
                      Gian Spinali
                    </a>
                    .
                  </span>
                  <button
                    type="button"
                    onClick={handleToggleSound}
                    className="cursor-pointer tracking-wider text-zinc-400 transition-colors hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                  >
                    {soundEnabled ? "SONIDO · ON" : "SONIDO · OFF"}
                  </button>
                </div>

                {/* 3 marcas conectadas con animación GPU ligera en CSS puro */}
                <div
                  aria-hidden="true"
                  className="grid grid-cols-3 place-items-center gap-4 border-t border-white/[0.06] pt-6 pb-1"
                >
                  <svg className="h-auto w-[clamp(64px,16vw,88px)] overflow-visible" viewBox="0 0 120 120" fill="none">
                    <g className="brand-breath">
                      <rect x="20" y="22" width="40" height="76" rx="20" fill="#8b4528" fillOpacity="0.38" />
                      <rect x="40" y="22" width="40" height="76" rx="20" fill="#8b4528" fillOpacity="0.38" />
                      <rect x="60" y="22" width="40" height="76" rx="20" fill="#8b4528" fillOpacity="0.38" />
                    </g>
                    <g className="brand-breath" style={{ animationDelay: "0.4s" }}>
                      <path d="M36 80 V50 C36 37 51 37 56 50 L60 60 L64 50 C69 37 84 37 84 50 V80" stroke="#bf6634" strokeOpacity="0.56" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M36 80 V50 C36 37 51 37 56 50 L60 60 L64 50 C69 37 84 37 84 50 V80" stroke="#de8a3f" strokeOpacity="0.68" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M36 80 V50 C36 37 51 37 56 50 L60 60 L64 50 C69 37 84 37 84 50 V80" stroke="#f2b259" strokeOpacity="0.82" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                  </svg>

                  <svg className="h-auto w-[clamp(64px,16vw,88px)] overflow-visible" viewBox="0 0 120 120" fill="none">
                    {NEEDLE_RINGS.map((ring, idx) => (
                      <rect
                        key={ring.rx}
                        x={ring.x}
                        y={ring.y}
                        width={ring.w}
                        height={ring.h}
                        rx={ring.rx}
                        stroke={ring.stroke}
                        strokeWidth="1.25"
                        className="brand-ring"
                        style={{ animationDelay: `${(idx * 0.22).toFixed(2)}s` }}
                      />
                    ))}
                    <polygon points="58.2,12 61.8,12 60.4,57 59.6,57" fill="#e3ad68" fillOpacity="0.95" />
                    <circle cx="60" cy="60" r="2.6" fill="#ebd6a7" className="brand-breath" />
                  </svg>

                  <svg className="h-auto w-[clamp(64px,16vw,88px)] overflow-visible" viewBox="0 0 120 120" fill="none">
                    <g className="brand-cross">
                      <ellipse cx="60" cy="60" rx="46" ry="26" fill="#c96f24" fillOpacity="0.16" stroke="#b86a2a" strokeOpacity="0.4" strokeWidth="0.9" />
                      <ellipse cx="60" cy="60" rx="34" ry="20" fill="#d97d2b" fillOpacity="0.22" stroke="#d9893e" strokeOpacity="0.48" strokeWidth="0.9" />
                      <ellipse cx="60" cy="60" rx="22" ry="14" fill="#f0a852" fillOpacity="0.3" />
                    </g>
                    <g className="brand-cross" style={{ animationDelay: "-2.6s" }}>
                      <rect x="38" y="16" width="44" height="88" rx="22" fill="#4da3c4" fillOpacity="0.14" stroke="#5eb2d4" strokeOpacity="0.52" strokeWidth="1" />
                      <rect x="46" y="27" width="28" height="66" rx="14" fill="#7ec9e2" fillOpacity="0.16" stroke="#a3ddee" strokeOpacity="0.72" strokeWidth="1" />
                      <rect x="53" y="38" width="14" height="44" rx="7" stroke="#e6b87c" strokeOpacity="0.88" strokeWidth="1.2" />
                    </g>
                    <circle cx="60" cy="60" r="3" fill="#cdeef5" className="brand-breath" />
                  </svg>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
