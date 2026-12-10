"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Expand } from "lucide-react";
import { Media } from "../Media";
import { Reveal } from "../Reveal";
import { Lightbox, type Slide } from "../Lightbox";
import { InfinityMark } from "../InfinityMark";
import { WA } from "@/lib/site";
import { WhatsAppIcon } from "../Icons";
import type { Project } from "@/lib/types";

export function Projects({ projects }: { projects: Project[] }) {
  const types = ["Todos", ...Array.from(new Set(projects.map((p) => p.type)))];
  const [filter, setFilter] = useState("Todos");
  const [open, setOpen] = useState<Project | null>(null);
  const [idx, setIdx] = useState<number | null>(null);
  const list = projects.filter((p) => filter === "Todos" || p.type === filter);

  const slides: Slide[] = open
    ? (open.images.length ? open.images : [null]).map((src) => ({ src, art: open.art, title: open.title, caption: open.description }))
    : [];

  return (
    <section id="projetos" className="relative overflow-hidden bg-navy py-24 text-white sm:py-32">
      <div className="grid-lines pointer-events-none absolute inset-0" />
      <InfinityMark className="pointer-events-none absolute -left-40 top-10 w-[700px] text-white opacity-25" loop duration={9} strokeWidth={0.8} />
      <div className="container-x relative">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-end">
          <div>
            <Reveal><span className="eyebrow">Projetos personalizados</span></Reveal>
            <Reveal delay={0.08}><h2 className="h-section mt-4 text-white">Seu projeto.<br /><span className="text-brand">Nossa estrutura.</span></h2></Reveal>
          </div>
          <Reveal delay={0.16}>
            <p className="lead !text-white/70">Desenvolvemos soluções personalizadas que transformam containers em espaços funcionais, comerciais e preparados para diferentes necessidades.</p>
            <a href={WA.projeto} target="_blank" rel="noopener" className="btn-primary mt-7">Quero desenvolver meu projeto</a>
          </Reveal>
        </div>

        <div className="mt-12 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
          {types.map((t) => (
            <button key={t} onClick={() => setFilter(t)} aria-pressed={filter === t}
              className={`chip shrink-0 ${filter === t ? "border-brand bg-brand text-white" : "border-white/15 text-white/70 hover:border-white/40 hover:text-white"}`}>{t}</button>
          ))}
        </div>

        <motion.div layout className="mt-8 grid auto-rows-[260px] gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => {
              const big = filter === "Todos" && (i === 0 || i === 5);
              return (
                <motion.button
                  layout
                  key={p.slug}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.5, delay: i * 0.04 }}
                  onClick={() => { setOpen(p); setIdx(0); }}
                  className={`group relative overflow-hidden rounded-3xl text-left ${big ? "sm:col-span-2 sm:row-span-2" : ""}`}
                  aria-label={`Ampliar projeto: ${p.title}`}
                >
                  <Media src={p.images[0]} art={p.art} alt={p.title} className="absolute inset-0 h-full w-full transition-transform duration-[900ms] group-hover:scale-110" sizes="(max-width:768px) 100vw, 50vw" />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-950/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand">{p.type}</p>
                    <h3 className={`mt-1 font-display font-bold text-white ${big ? "text-2xl" : "text-lg"}`}>{p.title}</h3>
                    <p className="mt-2 max-h-0 overflow-hidden text-sm text-white/70 opacity-0 transition-all duration-500 group-hover:max-h-24 group-hover:opacity-100">{p.summary}</p>
                  </div>
                  <span className="absolute right-4 top-4 grid h-10 w-10 scale-75 place-items-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur transition-all duration-500 group-hover:scale-100 group-hover:opacity-100"><Expand size={16} /></span>
                </motion.button>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      <Lightbox slides={slides} index={open ? idx : null} onIndex={setIdx} onClose={() => { setOpen(null); setIdx(null); }}>
        <div className="mt-5 flex flex-wrap gap-3">
          <a href={WA.projeto} target="_blank" rel="noopener" className="btn-whats"><WhatsAppIcon className="h-5 w-5" />Conversar sobre este projeto</a>
          <Link href="/contato#orcamento" onClick={() => setOpen(null)} className="btn-ghost">Solicitar orçamento</Link>
        </div>
      </Lightbox>
    </section>
  );
}
