"use client";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Check } from "lucide-react";
import { Media } from "../Media";
import { Reveal } from "../Reveal";
import type { ArtKind } from "@/lib/types";

/** Bloco texto + imagem com parallax, usado nas páginas internas. */
export function Split({
  id, eyebrow, title, text, bullets = [], image, art = "dry40", reverse, children,
}: { id?: string; eyebrow: string; title: React.ReactNode; text: string; bullets?: string[]; image?: string; art?: ArtKind; reverse?: boolean; children?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  return (
    <section id={id} className="py-20 sm:py-28">
      <div className={`container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-20 ${reverse ? "lg:[&>*:first-child]:order-2" : ""}`}>
        <div ref={ref} className="relative overflow-hidden rounded-[2rem] shadow-lift">
          <motion.div style={{ y }} className="scale-[1.18]">
            <Media src={image} art={art} alt="" className="aspect-[5/4] w-full" sizes="(max-width:1024px) 100vw, 50vw" />
          </motion.div>
          <span className="absolute bottom-0 left-0 h-1.5 w-1/3 bg-brand" />
        </div>
        <div>
          <Reveal><span className="eyebrow">{eyebrow}</span></Reveal>
          <Reveal delay={0.08}><h2 className="h-section mt-4 !text-3xl sm:!text-4xl">{title}</h2></Reveal>
          <Reveal delay={0.14}><p className="lead mt-5">{text}</p></Reveal>
          {bullets.length > 0 && (
            <Reveal delay={0.2}>
              <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                {bullets.map((b) => <li key={b} className="flex gap-2.5 text-[15px] text-graphite/80"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand/15 text-brand"><Check size={13} strokeWidth={3} /></span>{b}</li>)}
              </ul>
            </Reveal>
          )}
          {children && <Reveal delay={0.26}><div className="mt-8 flex flex-wrap gap-3">{children}</div></Reveal>}
        </div>
      </div>
    </section>
  );
}
