"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";

interface InfoModalProps {
  open: boolean;
  onClose: () => void;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function InfoModal({ open, onClose }: InfoModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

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
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="info-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: EASE_OUT }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-5 backdrop-blur-md"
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
            transition={{ duration: 0.24, ease: EASE_OUT }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="info-modal-title"
            onClick={(event) => event.stopPropagation()}
            className="relative max-h-[85vh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-2xl border border-white/10 bg-[#0c0c0e] p-6 text-zinc-200 shadow-2xl outline-none sm:p-8"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar información"
              className="absolute top-5 right-5 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] font-mono text-xs text-zinc-300 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              ✕
            </button>

            <div className="flex flex-col gap-5">
              <div className="space-y-1.5 pr-10">
                <p className="font-mono text-xs text-zinc-500">2027</p>
                <h2
                  id="info-modal-title"
                  translate="no"
                  className="font-serif text-4xl leading-none tracking-tight text-zinc-100"
                >
                  Sound of Muzak
                </h2>
              </div>

              <p className="text-pretty text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
                Primero fue un blog en WordPress donde subía discos. Luego unos
                años de selector. Ahora es simplemente el sitio donde dejo los
                álbumes que más me gustaron cada mes.
              </p>

              <div className="border-t border-white/10 pt-4 font-mono text-xs text-zinc-400">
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
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
