"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useEffect } from "react";
import { Media } from "./Media";
import type { ArtKind } from "@/lib/types";

export type Slide = { src?: string | null; art?: ArtKind | null; title: string; caption?: string };

/** Visualização em tela cheia com navegação por teclado e gestos. */
export function Lightbox({ slides, index, onClose, onIndex, children }: {
  slides: Slide[]; index: number | null; onClose: () => void; onIndex: (i: number) => void; children?: React.ReactNode;
}) {
  const go = useCallback((d: number) => index !== null && onIndex((index + d + slides.length) % slides.length), [index, onIndex, slides.length]);
  useEffect(() => {
    if (index === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [index, go, onClose]);

  const s = index !== null ? slides[index] : null;
  return (
    <AnimatePresence>
      {s && (
        <motion.div className="fixed inset-0 z-[80] flex flex-col bg-navy-950/95 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label={s.title}>
          <div className="flex items-center justify-between px-5 py-4 text-white">
            <p className="font-display text-sm font-semibold">{s.title} <span className="ml-2 text-white/40">{index! + 1}/{slides.length}</span></p>
            <button onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full border border-white/20 hover:border-brand" aria-label="Fechar"><X size={20} /></button>
          </div>
          <div className="relative flex flex-1 items-center justify-center px-4 pb-4 lg:px-20">
            <AnimatePresence mode="wait">
              <motion.div
                key={index}
                className="relative w-full max-w-5xl"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.35 }}
                drag={slides.length > 1 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                onDragEnd={(_, i) => { if (i.offset.x < -80) go(1); if (i.offset.x > 80) go(-1); }}
              >
                <Media src={s.src} art={s.art} alt={s.title} className="aspect-[16/10] w-full rounded-2xl" sizes="90vw" />
                {(s.caption || children) && (
                  <div className="mt-4 text-white/80">
                    {s.caption && <p className="max-w-3xl text-[15px] leading-relaxed">{s.caption}</p>}
                    {children}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
            {slides.length > 1 && (
              <>
                <button onClick={() => go(-1)} className="absolute left-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-brand lg:left-6" aria-label="Anterior"><ChevronLeft /></button>
                <button onClick={() => go(1)} className="absolute right-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-brand lg:right-6" aria-label="Próxima"><ChevronRight /></button>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
