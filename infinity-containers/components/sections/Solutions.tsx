"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Media } from "../Media";
import { SectionHeading, rise, stagger } from "../Reveal";
import type { ArtKind } from "@/lib/types";

const ITEMS: { title: string; text: string; href: string; art: ArtKind; image?: string; tag: string }[] = [
  { tag: "01", title: "Venda de containers", text: "Containers para diferentes necessidades, com opções de tamanhos e condições comerciais.", href: "/venda-e-locacao#venda", art: "dry40" },
  { tag: "02", title: "Locação de containers", text: "Alternativas para empresas, obras, estabelecimentos comerciais e necessidades temporárias.", href: "/venda-e-locacao#locacao", art: "escritorio" },
  { tag: "03", title: "Projetos personalizados", text: "Transformação de containers em estruturas funcionais e comerciais.", href: "/projetos-personalizados", art: "lanchonete" },
  { tag: "04", title: "Transporte e entrega", text: "Soluções de logística e transporte para entrega dos containers.", href: "/transporte", art: "dry20", image: "/img/hero-truck.jpg" },
];

export function Solutions() {
  return (
    <section id="solucoes" className="relative bg-cloud py-24 sm:py-32">
      <div className="ribs pointer-events-none absolute inset-0" />
      <div className="container-x relative">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading eyebrow="Nossas soluções" title={<>Tudo o que o seu projeto <span className="text-brand">precisa</span></>} />
          <p className="lead max-w-md">Do container padrão ao projeto sob medida, com entrega até o seu endereço. Uma única parceira para todas as etapas.</p>
        </div>
        <motion.div className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-4" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}>
          {ITEMS.map((it) => (
            <motion.article key={it.title} variants={rise} className="group relative flex flex-col overflow-hidden rounded-3xl bg-white shadow-card transition-all duration-500 hover:-translate-y-2 hover:shadow-lift">
              <div className="relative aspect-[4/3] overflow-hidden">
                <Media src={it.image} art={it.art} alt={it.title} className="h-full w-full transition-transform duration-700 group-hover:scale-110" sizes="(max-width:768px) 100vw, 25vw" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/50 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <span className="absolute left-4 top-4 rounded-full bg-navy/85 px-3 py-1 font-display text-[11px] font-bold tracking-widest text-brand backdrop-blur">{it.tag}</span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-display text-lg font-bold">{it.title}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-graphite/70">{it.text}</p>
                <Link href={it.href} className="mt-6 inline-flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.15em] text-navy transition group-hover:text-brand">
                  Saiba mais
                  <span className="grid h-8 w-8 place-items-center rounded-full border border-navy/10 transition-all duration-300 group-hover:rotate-45 group-hover:border-brand group-hover:bg-brand group-hover:text-white"><ArrowUpRight size={15} /></span>
                </Link>
              </div>
              <span className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-brand transition-transform duration-500 group-hover:scale-x-100" />
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
