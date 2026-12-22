"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";

interface InfoModalProps {
  open: boolean;
  onClose: () => void;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const TARGET_VOLUME = 0.42;
const SMOOTH_SPLINE = "0.45 0 0.55 1;0.45 0 0.55 1";

// Orden de adentro hacia afuera para el pulso de vinilo (stagger 0.22s)
const NEEDLE_RINGS = [
  { x: 50, y: 41, w: 20, h: 38, rx: 10, stroke: "#e5cf9c", begin: "0s" },
  { x: 46, y: 35, w: 28, h: 50, rx: 14, stroke: "#d9a45f", begin: "0.22s" },
  { x: 42, y: 29, w: 36, h: 62, rx: 18, stroke: "#cb7f44", begin: "0.44s" },
  { x: 38, y: 23, w: 44, h: 74, rx: 22, stroke: "#b35c36", begin: "0.66s" },
  { x: 34, y: 17, w: 52, h: 86, rx: 26, stroke: "#984331", begin: "0.88s" },
  { x: 30, y: 12, w: 60, h: 96, rx: 30, stroke: "#7d352a", begin: "1.1s" },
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

      const steps = 24;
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
    if (open) {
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
    }

    return undefined;
  }, [open, onClose, fadeAudio]);

  useEffect(() => {
    return () => {
      stopFade();
    };
  }, [stopFade]);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);

    if (next) {
      fadeAudio(TARGET_VOLUME, 500);
    } else {
      fadeAudio(0, 350, false);
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src="/audio/muzak-info.mp3"
        preload="none"
        onEnded={() => {
          const audio = audioRef.current;
          if (audio) {
            audio.currentTime = 0;
          }
        }}
      />

      <AnimatePresence>
        {open && (
          <motion.div
            key="info-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE_OUT }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/86 p-5 backdrop-blur-lg"
            onClick={onClose}
            role="presentation"
          >
            <motion.div
              ref={panelRef}
              tabIndex={-1}
              key="info-modal-panel"
              initial={{ opacity: 0, scale: 0.96, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 12 }}
              transition={{ duration: 0.34, ease: EASE_OUT }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="info-modal-title"
              onClick={(event) => event.stopPropagation()}
              className="relative max-h-[88vh] w-full max-w-[540px] overflow-y-auto overscroll-contain rounded-2xl border border-white/10 bg-[#0e0e0f]/95 p-6 text-zinc-200 shadow-2xl outline-none sm:p-8"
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

                {/* Los 3 íconos de marca personal con coreografía en cascada (SMIL + glow orgánico) */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.42, delay: 0.1, ease: EASE_OUT }}
                  aria-hidden="true"
                  className="grid grid-cols-3 place-items-center gap-4 border-t border-white/[0.06] pt-6 pb-1"
                >
                  {/* 1. M translúcida en capas — ciclo 4.5s, stagger afuera -> adentro (0s, 0.25s, 0.5s, 0.75s) */}
                  <svg
                    className="h-auto w-[clamp(72px,18vw,108px)] overflow-visible"
                    viewBox="0 0 120 120"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <defs>
                      <filter
                        id="muzakWarmGlow"
                        x="-30%"
                        y="-30%"
                        width="160%"
                        height="160%"
                      >
                        <feGaussianBlur stdDeviation="1.6" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>

                    <g
                      filter="url(#muzakWarmGlow)"
                      style={{ mixBlendMode: "screen" }}
                    >
                      {/* Capa 1 (exterior) — 0s */}
                      <g transform="translate(60 60)">
                        <g>
                          <animateTransform
                            attributeName="transform"
                            type="scale"
                            values="0.98;1.05;0.98"
                            keyTimes="0;0.5;1"
                            calcMode="spline"
                            keySplines={SMOOTH_SPLINE}
                            dur="4.5s"
                            begin="0s"
                            repeatCount="indefinite"
                          />
                          <animate
                            attributeName="opacity"
                            values="0.35;1;0.35"
                            keyTimes="0;0.5;1"
                            calcMode="spline"
                            keySplines={SMOOTH_SPLINE}
                            dur="4.5s"
                            begin="0s"
                            repeatCount="indefinite"
                          />
                          <g transform="translate(-60 -60)">
                            <rect
                              x="20"
                              y="22"
                              width="40"
                              height="76"
                              rx="20"
                              fill="#8b4528"
                              fillOpacity="0.42"
                            />
                            <rect
                              x="40"
                              y="22"
                              width="40"
                              height="76"
                              rx="20"
                              fill="#8b4528"
                              fillOpacity="0.42"
                            />
                            <rect
                              x="60"
                              y="22"
                              width="40"
                              height="76"
                              rx="20"
                              fill="#8b4528"
                              fillOpacity="0.42"
                            />
                          </g>
                        </g>
                      </g>

                      {/* Capa 2 — 0.25s */}
                      <g transform="translate(60 60)">
                        <g>
                          <animateTransform
                            attributeName="transform"
                            type="scale"
                            values="0.98;1.05;0.98"
                            keyTimes="0;0.5;1"
                            calcMode="spline"
                            keySplines={SMOOTH_SPLINE}
                            dur="4.5s"
                            begin="0.25s"
                            repeatCount="indefinite"
                          />
                          <animate
                            attributeName="opacity"
                            values="0.35;1;0.35"
                            keyTimes="0;0.5;1"
                            calcMode="spline"
                            keySplines={SMOOTH_SPLINE}
                            dur="4.5s"
                            begin="0.25s"
                            repeatCount="indefinite"
                          />
                          <g transform="translate(-60 -60)">
                            <path
                              d="M36 80 V50 C36 37 51 37 56 50 L60 60 L64 50 C69 37 84 37 84 50 V80"
                              stroke="#bf6634"
                              strokeOpacity="0.56"
                              strokeWidth="26"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </g>
                        </g>
                      </g>

                      {/* Capa 3 — 0.5s */}
                      <g transform="translate(60 60)">
                        <g>
                          <animateTransform
                            attributeName="transform"
                            type="scale"
                            values="0.98;1.05;0.98"
                            keyTimes="0;0.5;1"
                            calcMode="spline"
                            keySplines={SMOOTH_SPLINE}
                            dur="4.5s"
                            begin="0.5s"
                            repeatCount="indefinite"
                          />
                          <animate
                            attributeName="opacity"
                            values="0.35;1;0.35"
                            keyTimes="0;0.5;1"
                            calcMode="spline"
                            keySplines={SMOOTH_SPLINE}
                            dur="4.5s"
                            begin="0.5s"
                            repeatCount="indefinite"
                          />
                          <g transform="translate(-60 -60)">
                            <path
                              d="M36 80 V50 C36 37 51 37 56 50 L60 60 L64 50 C69 37 84 37 84 50 V80"
                              stroke="#de8a3f"
                              strokeOpacity="0.64"
                              strokeWidth="18"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </g>
                        </g>
                      </g>

                      {/* Capa 4 (interior) — 0.75s */}
                      <g transform="translate(60 60)">
                        <g>
                          <animateTransform
                            attributeName="transform"
                            type="scale"
                            values="0.98;1.05;0.98"
                            keyTimes="0;0.5;1"
                            calcMode="spline"
                            keySplines={SMOOTH_SPLINE}
                            dur="4.5s"
                            begin="0.75s"
                            repeatCount="indefinite"
                          />
                          <animate
                            attributeName="opacity"
                            values="0.35;1;0.35"
                            keyTimes="0;0.5;1"
                            calcMode="spline"
                            keySplines={SMOOTH_SPLINE}
                            dur="4.5s"
                            begin="0.75s"
                            repeatCount="indefinite"
                          />
                          <g transform="translate(-60 -60)">
                            <path
                              d="M36 80 V50 C36 37 51 37 56 50 L60 60 L64 50 C69 37 84 37 84 50 V80"
                              stroke="#f2b259"
                              strokeOpacity="0.76"
                              strokeWidth="10"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </g>
                        </g>
                      </g>
                    </g>
                  </svg>

                  {/* 2. Óvalos concéntricos con aguja vertical — ciclo 4.8s, pulso de adentro hacia afuera */}
                  <svg
                    className="h-auto w-[clamp(72px,18vw,108px)] overflow-visible"
                    viewBox="0 0 120 120"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <defs>
                      <linearGradient
                        id="needleGrad"
                        x1="60"
                        y1="12"
                        x2="60"
                        y2="60"
                        gradientUnits="userSpaceOnUse"
                      >
                        <stop
                          offset="0%"
                          stopColor="#a84935"
                          stopOpacity="0.85"
                        />
                        <stop
                          offset="70%"
                          stopColor="#e3ad68"
                          stopOpacity="0.95"
                        />
                        <stop
                          offset="100%"
                          stopColor="#ebd6a7"
                          stopOpacity="1"
                        />
                      </linearGradient>
                      <radialGradient
                        id="needleGlow"
                        cx="50%"
                        cy="50%"
                        r="50%"
                      >
                        <stop
                          offset="0%"
                          stopColor="#d99455"
                          stopOpacity="0.32"
                        />
                        <stop
                          offset="100%"
                          stopColor="#000000"
                          stopOpacity="0"
                        />
                      </radialGradient>
                      <filter
                        id="needleSoftGlow"
                        x="-40%"
                        y="-40%"
                        width="180%"
                        height="180%"
                      >
                        <feGaussianBlur stdDeviation="1.5" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>

                    <ellipse
                      cx="60"
                      cy="60"
                      rx="28"
                      ry="44"
                      fill="url(#needleGlow)"
                    />

                    {/* Anillos irradiando de adentro hacia afuera (stagger 0.22s) */}
                    <g style={{ mixBlendMode: "screen" }}>
                      {NEEDLE_RINGS.map((ring) => (
                        <rect
                          key={ring.rx}
                          x={ring.x}
                          y={ring.y}
                          width={ring.w}
                          height={ring.h}
                          rx={ring.rx}
                          stroke={ring.stroke}
                          strokeWidth="1.2"
                        >
                          <animate
                            attributeName="opacity"
                            values="0.25;1;0.25"
                            keyTimes="0;0.5;1"
                            calcMode="spline"
                            keySplines={SMOOTH_SPLINE}
                            dur="4.8s"
                            begin={ring.begin}
                            repeatCount="indefinite"
                          />
                          <animate
                            attributeName="stroke-width"
                            values="1;1.8;1"
                            keyTimes="0;0.5;1"
                            calcMode="spline"
                            keySplines={SMOOTH_SPLINE}
                            dur="4.8s"
                            begin={ring.begin}
                            repeatCount="indefinite"
                          />
                        </rect>
                      ))}
                    </g>

                    {/* Aguja vertical con pivote en top center (60, 12) que se estira hacia el punto */}
                    <g transform="translate(60 12)">
                      <g>
                        <animateTransform
                          attributeName="transform"
                          type="scale"
                          values="1 0.86;1 1.05;1 0.86"
                          keyTimes="0;0.5;1"
                          calcMode="spline"
                          keySplines={SMOOTH_SPLINE}
                          dur="4.8s"
                          repeatCount="indefinite"
                        />
                        <g transform="translate(-60 -12)">
                          <polygon
                            points="58.2,12 61.8,12 60.4,57 59.6,57"
                            fill="url(#needleGrad)"
                            filter="url(#needleSoftGlow)"
                          >
                            <animate
                              attributeName="opacity"
                              values="0.62;1;0.62"
                              keyTimes="0;0.5;1"
                              calcMode="spline"
                              keySplines={SMOOTH_SPLINE}
                              dur="4.8s"
                              repeatCount="indefinite"
                            />
                          </polygon>
                        </g>
                      </g>
                    </g>

                    {/* Halo y punto central que se intensifican justo cuando llega la aguja */}
                    <circle
                      cx="60"
                      cy="60"
                      r="6"
                      fill="#ebd6a7"
                      fillOpacity="0.18"
                      filter="url(#needleSoftGlow)"
                    >
                      <animate
                        attributeName="r"
                        values="4.5;11;4.5"
                        keyTimes="0;0.5;1"
                        calcMode="spline"
                        keySplines={SMOOTH_SPLINE}
                        dur="4.8s"
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="fill-opacity"
                        values="0.06;0.44;0.06"
                        keyTimes="0;0.5;1"
                        calcMode="spline"
                        keySplines={SMOOTH_SPLINE}
                        dur="4.8s"
                        repeatCount="indefinite"
                      />
                    </circle>
                    <circle cx="60" cy="60" r="2.3" fill="#ebd6a7">
                      <animate
                        attributeName="r"
                        values="2;3.6;2"
                        keyTimes="0;0.5;1"
                        calcMode="spline"
                        keySplines={SMOOTH_SPLINE}
                        dur="4.8s"
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="opacity"
                        values="0.5;1;0.5"
                        keyTimes="0;0.5;1"
                        calcMode="spline"
                        keySplines={SMOOTH_SPLINE}
                        dur="4.8s"
                        repeatCount="indefinite"
                      />
                    </circle>
                  </svg>

                  {/* 3. Cruce azul/naranja (Sound of Muzak) — ciclo 5.5s, desfasados 180° */}
                  <svg
                    className="h-auto w-[clamp(72px,18vw,108px)] overflow-visible"
                    viewBox="0 0 120 120"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <defs>
                      <filter
                        id="crossSoftGlow"
                        x="-35%"
                        y="-35%"
                        width="170%"
                        height="170%"
                      >
                        <feGaussianBlur stdDeviation="1.8" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>

                    <g style={{ mixBlendMode: "screen" }}>
                      {/* Grupo horizontal ámbar-naranja (opuesto 180° al azul) */}
                      <g transform="translate(60 60)">
                        <g>
                          <animateTransform
                            attributeName="transform"
                            type="scale"
                            values="1.05 0.96;0.96 1.05;1.05 0.96"
                            keyTimes="0;0.5;1"
                            calcMode="spline"
                            keySplines={SMOOTH_SPLINE}
                            dur="5.5s"
                            repeatCount="indefinite"
                          />
                          <animate
                            attributeName="opacity"
                            values="1;0.55;1"
                            keyTimes="0;0.5;1"
                            calcMode="spline"
                            keySplines={SMOOTH_SPLINE}
                            dur="5.5s"
                            repeatCount="indefinite"
                          />
                          <g transform="translate(-60 -60)">
                            <ellipse
                              cx="60"
                              cy="60"
                              rx="46"
                              ry="26"
                              fill="#c96f24"
                              fillOpacity="0.18"
                              stroke="#b86a2a"
                              strokeOpacity="0.38"
                              strokeWidth="0.85"
                            />
                            <ellipse
                              cx="60"
                              cy="60"
                              rx="37"
                              ry="22"
                              fill="#d97d2b"
                              fillOpacity="0.22"
                              stroke="#d9893e"
                              strokeOpacity="0.42"
                              strokeWidth="0.85"
                            />
                            <ellipse
                              cx="60"
                              cy="60"
                              rx="28"
                              ry="18"
                              fill="#e5913c"
                              fillOpacity="0.26"
                            />
                            <ellipse
                              cx="60"
                              cy="60"
                              rx="19"
                              ry="14"
                              fill="#f0a852"
                              fillOpacity="0.3"
                            />
                          </g>
                        </g>
                      </g>

                      {/* Grupo vertical azul-cian */}
                      <g transform="translate(60 60)">
                        <g filter="url(#crossSoftGlow)">
                          <animateTransform
                            attributeName="transform"
                            type="scale"
                            values="0.96 1.05;1.05 0.96;0.96 1.05"
                            keyTimes="0;0.5;1"
                            calcMode="spline"
                            keySplines={SMOOTH_SPLINE}
                            dur="5.5s"
                            repeatCount="indefinite"
                          />
                          <animate
                            attributeName="opacity"
                            values="0.55;1;0.55"
                            keyTimes="0;0.5;1"
                            calcMode="spline"
                            keySplines={SMOOTH_SPLINE}
                            dur="5.5s"
                            repeatCount="indefinite"
                          />
                          <g transform="translate(-60 -60)">
                            <rect
                              x="38"
                              y="16"
                              width="44"
                              height="88"
                              rx="22"
                              fill="#4da3c4"
                              fillOpacity="0.14"
                              stroke="#5eb2d4"
                              strokeOpacity="0.5"
                              strokeWidth="1"
                            />
                            <rect
                              x="43"
                              y="23"
                              width="34"
                              height="74"
                              rx="17"
                              fill="#5fb4d4"
                              fillOpacity="0.16"
                              stroke="#7acae3"
                              strokeOpacity="0.64"
                              strokeWidth="1"
                            />
                            <rect
                              x="48"
                              y="30"
                              width="24"
                              height="60"
                              rx="12"
                              fill="#7ec9e2"
                              fillOpacity="0.16"
                              stroke="#a3ddee"
                              strokeOpacity="0.78"
                              strokeWidth="1"
                            />
                            <rect
                              x="53"
                              y="38"
                              width="14"
                              height="44"
                              rx="7"
                              fill="none"
                              stroke="#e6b87c"
                              strokeOpacity="0.88"
                              strokeWidth="1.2"
                            />
                          </g>
                        </g>
                      </g>
                    </g>

                    {/* Pulso delicado y más rápido (~3s) del punto central pálido + halo */}
                    <circle
                      cx="60"
                      cy="60"
                      r="8"
                      fill="#88c9d8"
                      fillOpacity="0.24"
                      filter="url(#crossSoftGlow)"
                    >
                      <animate
                        attributeName="r"
                        values="6.5;12;6.5"
                        keyTimes="0;0.5;1"
                        calcMode="spline"
                        keySplines={SMOOTH_SPLINE}
                        dur="3s"
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="fill-opacity"
                        values="0.14;0.42;0.14"
                        keyTimes="0;0.5;1"
                        calcMode="spline"
                        keySplines={SMOOTH_SPLINE}
                        dur="3s"
                        repeatCount="indefinite"
                      />
                    </circle>
                    <circle cx="60" cy="60" r="3.2" fill="#cdeef5">
                      <animate
                        attributeName="r"
                        values="2.6;4.2;2.6"
                        keyTimes="0;0.5;1"
                        calcMode="spline"
                        keySplines={SMOOTH_SPLINE}
                        dur="3s"
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="opacity"
                        values="0.58;1;0.58"
                        keyTimes="0;0.5;1"
                        calcMode="spline"
                        keySplines={SMOOTH_SPLINE}
                        dur="3s"
                        repeatCount="indefinite"
                      />
                    </circle>
                  </svg>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
