"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Media } from "./Media";
import { WhatsAppIcon } from "./Icons";
import { WA } from "@/lib/site";
import type { Product } from "@/lib/types";

export function Badges({ p }: { p: Pick<Product, "for_sale" | "for_rent"> }) {
  return (
    <div className="flex gap-1.5">
      {p.for_sale && <span className="rounded-full bg-navy px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">Venda</span>}
      {p.for_rent && <span className="rounded-full bg-brand px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">Locação</span>}
    </div>
  );
}

export function ProductCard({ p, categoryName }: { p: Product; categoryName?: string }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col overflow-hidden rounded-3xl border border-navy/5 bg-white shadow-card transition-shadow duration-500 hover:shadow-lift"
    >
      <Link href={`/containers/${p.slug}`} className="relative block aspect-[16/11] overflow-hidden" aria-label={`Ver detalhes: ${p.name}`}>
        <Media src={p.images[0]} art={p.art} alt={p.name} className="h-full w-full transition-transform duration-700 group-hover:scale-105" sizes="(max-width:768px) 100vw, 33vw" />
        <div className="absolute left-4 top-4"><Badges p={p} /></div>
        <span className="absolute bottom-4 right-4 grid h-10 w-10 translate-y-3 place-items-center rounded-full bg-white text-navy opacity-0 shadow-card transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight size={18} />
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-6">
        {categoryName && <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">{categoryName}</p>}
        <h3 className="mt-1.5 font-display text-lg font-bold">
          <Link href={`/containers/${p.slug}`} className="hover:text-brand">{p.name}</Link>
        </h3>
        <p className="mt-2 flex-1 text-[14.5px] leading-relaxed text-graphite/70">{p.summary}</p>
        {p.dimensions && <p className="mt-3 text-xs text-graphite/60"><strong className="text-navy">Dimensões:</strong> {p.dimensions}</p>}
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Link href={`/containers/${p.slug}`} className="btn-outline !min-h-[44px] !px-3 !text-[11px]">Detalhes</Link>
          <a href={WA.produto(p.name)} target="_blank" rel="noopener" className="btn-whats !min-h-[44px] !px-3 !text-[11px]"><WhatsAppIcon className="h-4 w-4" />Consultar</a>
        </div>
      </div>
    </motion.article>
  );
}
