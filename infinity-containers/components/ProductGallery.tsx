"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Expand } from "lucide-react";
import { Media } from "./Media";
import { Lightbox } from "./Lightbox";
import type { ArtKind } from "@/lib/types";

export function ProductGallery({ images, art, name }: { images: string[]; art: ArtKind; name: string }) {
  const list = images.length ? images : [null];
  const [i, setI] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div>
      <button onClick={() => setOpen(i)} className="group relative block w-full overflow-hidden rounded-3xl shadow-lift" aria-label="Ampliar imagem">
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
            <Media src={list[i]} art={art} alt={`${name} — imagem ${i + 1}`} className="aspect-[16/11] w-full" sizes="(max-width:1024px) 100vw, 55vw" priority />
          </motion.div>
        </AnimatePresence>
        <span className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/90 text-navy opacity-0 shadow-card transition group-hover:opacity-100"><Expand size={18} /></span>
      </button>
      {list.length > 1 && (
        <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
          {list.map((src, k) => (
            <button key={k} onClick={() => setI(k)} aria-label={`Imagem ${k + 1}`} aria-current={i === k}
              className={`overflow-hidden rounded-xl ring-2 ring-offset-2 transition ${i === k ? "ring-brand" : "ring-transparent opacity-70 hover:opacity-100"}`}>
              <Media src={src} art={art} alt="" className="aspect-square w-full" sizes="120px" />
            </button>
          ))}
        </div>
      )}
      {!images.length && <p className="mt-3 text-xs text-graphite/50">Imagem ilustrativa. Fotografias reais disponíveis sob consulta.</p>}
      <Lightbox slides={list.map((src) => ({ src, art, title: name }))} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
    </div>
  );
}
