"use client";
import { motion } from "framer-motion";
import { Gauge, Headset, LayoutGrid, Repeat, Sparkles, Store } from "lucide-react";
import { SectionHeading, rise, stagger } from "../Reveal";
import { Counter } from "../Counter";
import type { Stat } from "@/lib/types";

const ITEMS = [
  { icon: Sparkles, title: "Soluções personalizadas", text: "Cada projeto é pensado a partir do uso real que você precisa." },
  { icon: LayoutGrid, title: "Variedade de modelos", text: "Dry, High Cube, Reefer e projetos prontos para diferentes usos." },
  { icon: Headset, title: "Atendimento especializado", text: "Consultores que entendem de containers e do seu negócio." },
  { icon: Gauge, title: "Agilidade no atendimento", text: "Respostas rápidas e propostas objetivas." },
  { icon: Repeat, title: "Venda e locação", text: "Compre ou alugue: a modalidade que fizer mais sentido." },
  { icon: Store, title: "Para diferentes segmentos", text: "Comércio, obras, indústria, eventos e moradia." },
];

export function WhyUs({ stats }: { stats: Stat[] }) {
  return (
    <section className="relative bg-cloud py-24 sm:py-32">
      <div className="ribs pointer-events-none absolute inset-0" />
      <div className="container-x relative grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <SectionHeading eyebrow="Por que a Infinity?" title={<>Estrutura sólida. <span className="text-brand">Parceria contínua.</span></>} text="Mais do que vender ou alugar containers, entregamos soluções completas — do planejamento à entrega." />
            {stats.length > 0 && (
              <dl className="mt-10 grid grid-cols-2 gap-6">
                {stats.map((s) => (
                  <div key={s.label} className="border-l-2 border-brand pl-4">
                    <dt className="sr-only">{s.label}</dt>
                    <dd className="font-display text-4xl font-extrabold text-navy"><Counter value={s.value} suffix={s.suffix} /></dd>
                    <dd className="mt-1 text-sm text-graphite/70">{s.label}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
        <motion.ul className="grid gap-5 sm:grid-cols-2 lg:col-span-8" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}>
          {ITEMS.map((it) => (
            <motion.li key={it.title} variants={rise} className="group relative overflow-hidden rounded-3xl border border-navy/5 bg-white p-7 shadow-card transition-all duration-500 hover:-translate-y-1 hover:shadow-lift">
              <span className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-brand/10 transition-transform duration-700 group-hover:scale-[3]" />
              <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-navy text-brand transition-colors duration-500 group-hover:bg-brand group-hover:text-white"><it.icon size={22} /></span>
              <h3 className="relative mt-5 font-display text-lg font-bold">{it.title}</h3>
              <p className="relative mt-2 text-[15px] leading-relaxed text-graphite/70">{it.text}</p>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
