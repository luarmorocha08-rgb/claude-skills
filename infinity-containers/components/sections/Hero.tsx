"use client";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowDown, Boxes, KeyRound, PencilRuler, Truck } from "lucide-react";
import { InfinityMark } from "../InfinityMark";
import { QUOTE_HREF } from "@/lib/site";

const ease = [0.22, 1, 0.36, 1] as const;
const SERVICES = [
  { icon: Boxes, label: "Venda" },
  { icon: KeyRound, label: "Locação" },
  { icon: PencilRuler, label: "Projetos personalizados" },
  { icon: Truck, label: "Transporte" },
];

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.18]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const line1 = ["Soluções", "em", "containers."];
  const line2 = ["Possibilidades", "sem", "limites."];

  return (
    <section ref={ref} className="relative isolate min-h-[100svh] overflow-hidden bg-navy-950 text-white">
      {/* fundo cinematográfico */}
      <motion.div style={{ y: imgY, scale: imgScale }} className="absolute inset-0 -z-20 lg:left-auto lg:w-[62%] lg:[mask-image:linear-gradient(90deg,transparent,#000_40%)]">
        <Image src="/img/hero-truck.jpg" alt="" fill priority sizes="100vw" className="object-cover object-[62%_30%] opacity-90" />
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950 via-navy-950/85 to-navy-950/10 lg:via-navy-950/70 lg:to-transparent" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950 via-transparent to-navy-950/60" />
      <div className="grid-lines absolute inset-0 -z-10 opacity-70 [mask-image:linear-gradient(90deg,#000_30%,transparent_80%)]" />
      <motion.div
        className="absolute -left-40 top-1/3 -z-10 h-[520px] w-[520px] rounded-full bg-brand/20 blur-[120px]"
        animate={{ opacity: [0.35, 0.6, 0.35], scale: [1, 1.1, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      />
      <InfinityMark className="pointer-events-none absolute -right-24 bottom-20 -z-10 hidden w-[720px] text-white opacity-40 lg:block" loop duration={7} strokeWidth={0.8} />

      <motion.div style={{ y: textY, opacity: fade }} className="container-x flex min-h-[100svh] flex-col justify-center pb-40 pt-32 sm:pb-36">
        <motion.span className="eyebrow" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5, duration: 0.8, ease }}>
          Infinity Containers
        </motion.span>
        <h1 className="mt-6 max-w-4xl font-display text-[2.35rem] font-extrabold uppercase leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-7xl">
          <span className="block">
            {line1.map((w, i) => (
              <span key={w} className="inline-block overflow-hidden pb-1 align-bottom">
                <motion.span className="inline-block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ delay: 0.6 + i * 0.08, duration: 0.9, ease }}>
                  {w}&nbsp;
                </motion.span>
              </span>
            ))}
          </span>
          <span className="block text-brand">
            {line2.map((w, i) => (
              <span key={w} className="inline-block overflow-hidden pb-1 align-bottom">
                <motion.span className="inline-block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ delay: 0.85 + i * 0.08, duration: 0.9, ease }}>
                  {w}&nbsp;
                </motion.span>
              </span>
            ))}
          </span>
        </h1>
        <motion.p className="mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.15, duration: 0.8, ease }}>
          Venda, locação, transporte e projetos personalizados para transformar espaços e impulsionar negócios.
        </motion.p>
        <motion.div className="mt-9 flex flex-col gap-3 sm:flex-row" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3, duration: 0.8, ease }}>
          <Link href="/containers" className="btn-primary">Conheça nossos containers</Link>
          <Link href={QUOTE_HREF} className="btn-ghost">Solicitar orçamento</Link>
        </motion.div>
      </motion.div>

      {/* indicadores de serviços */}
      <div className="absolute inset-x-0 bottom-0">
        <div className="container-x">
          <motion.ul
            className="glass grid grid-cols-2 overflow-hidden rounded-t-3xl md:grid-cols-4"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5, duration: 0.9, ease }}
          >
            {SERVICES.map(({ icon: Icon, label }, i) => (
              <li key={label} className={`group flex items-center gap-3 px-4 py-5 sm:px-6 ${i ? "md:border-l" : ""} ${i % 2 ? "border-l" : ""} ${i > 1 ? "border-t md:border-t-0" : ""} border-white/10`}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand/15 text-brand transition group-hover:bg-brand group-hover:text-white">
                  <Icon size={19} />
                </span>
                <span className="font-display text-[11px] font-semibold uppercase leading-tight tracking-[0.14em] text-white/90 sm:text-xs">{label}</span>
              </li>
            ))}
          </motion.ul>
        </div>
      </div>

      <motion.a
        href="#solucoes"
        aria-label="Rolar para as soluções"
        className="absolute bottom-28 right-8 hidden h-12 w-12 place-items-center rounded-full border border-white/20 text-white/70 transition hover:border-brand hover:text-brand lg:grid"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <ArrowDown size={18} />
      </motion.a>
    </section>
  );
}
