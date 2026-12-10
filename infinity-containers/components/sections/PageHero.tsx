"use client";
import Image from "next/image";
import { motion } from "framer-motion";
import { InfinityMark } from "../InfinityMark";

/** Banner escuro de abertura das páginas internas. */
export function PageHero({ eyebrow, title, text, image = "/img/hero-truck.jpg" }: { eyebrow: string; title: React.ReactNode; text?: string; image?: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-navy-950 pb-20 pt-40 text-white sm:pb-24 sm:pt-44">
      <Image src={image} alt="" fill sizes="100vw" className="-z-20 object-cover object-[70%_center] opacity-40" priority />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950 via-navy-950/90 to-navy-950/40" />
      <div className="grid-lines absolute inset-0 -z-10" />
      <InfinityMark className="pointer-events-none absolute -right-20 top-10 -z-10 w-[520px] text-white opacity-40" loop duration={8} strokeWidth={0.8} />
      <div className="container-x">
        <motion.span className="eyebrow" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>{eyebrow}</motion.span>
        <motion.h1
          className="mt-5 max-w-4xl font-display text-4xl font-extrabold uppercase leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          {title}
        </motion.h1>
        {text && (
          <motion.p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.8 }}>
            {text}
          </motion.p>
        )}
      </div>
    </section>
  );
}
