"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Expand } from "lucide-react";
import { Media } from "../Media";
import { SectionHeading } from "../Reveal";
import { Lightbox } from "../Lightbox";
import { InstagramIcon } from "../Icons";
import { SITE } from "@/lib/site";
import type { GalleryItem } from "@/lib/types";

const RATIOS = ["aspect-[4/5]", "aspect-[4/3]", "aspect-square", "aspect-[3/4]", "aspect-[16/11]"];

export function Gallery({ items }: { items: GalleryItem[] }) {
  const cats = ["Todos", ...Array.from(new Set(items.map((i) => i.category)))];
  const [cat, setCat] = useState("Todos");
  const [idx, setIdx] = useState<number | null>(null);
  const list = items.filter((i) => cat === "Todos" || i.category === cat);

  return (
    <section id="galeria" className="py-24 sm:py-32">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading eyebrow="Galeria" title={<>Projetos e <span className="text-brand">entregas</span></>} text="Um pouco do trabalho da Infinity Containers. Acompanhe as novidades também no Instagram." />
          <a href={SITE.instagram} target="_blank" rel="noopener" className="btn-outline shrink-0"><InstagramIcon className="h-4 w-4" />{SITE.instagramHandle}</a>
        </div>
        <div className="mt-10 flex flex-wrap gap-2">
          {cats.map((c) => <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c} className={cat === c ? "chip-on" : "chip-off"}>{c}</button>)}
        </div>
        <motion.div layout className="mt-8 columns-1 gap-5 sm:columns-2 lg:columns-3">
          <AnimatePresence mode="popLayout">
            {list.map((it, i) => (
              <motion.button
                layout
                key={it.id ?? it.title}
                onClick={() => setIdx(i)}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: (i % 3) * 0.08 }}
                className="group relative mb-5 block w-full break-inside-avoid overflow-hidden rounded-3xl"
                aria-label={`Ampliar: ${it.title}`}
              >
                <Media src={it.image} art={it.art} alt={it.title} className={`${it.image ? RATIOS[i % RATIOS.length] : "aspect-[4/3]"} w-full transition-transform duration-700 group-hover:scale-105`} sizes="(max-width:768px) 100vw, 33vw" />
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-navy-950/80 via-transparent to-transparent p-5 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                  <div className="flex w-full items-center justify-between text-left text-white">
                    <div><p className="text-[11px] uppercase tracking-[0.2em] text-brand">{it.category}</p><p className="font-display font-bold">{it.title}</p></div>
                    <Expand size={18} />
                  </div>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
      <Lightbox slides={list.map((i) => ({ src: i.image, art: i.art, title: i.title }))} index={idx} onIndex={setIdx} onClose={() => setIdx(null)} />
    </section>
  );
}
