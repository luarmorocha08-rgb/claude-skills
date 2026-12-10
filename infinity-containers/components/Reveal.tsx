"use client";
import { motion, type Variants } from "framer-motion";
import type { ReactNode } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

export function Reveal({
  children, delay = 0, y = 28, className, as = "div",
}: { children: ReactNode; delay?: number; y?: number; className?: string; as?: "div" | "li" | "section" | "span" }) {
  const M = motion[as] as typeof motion.div;
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay, ease }}
    >
      {children}
    </M>
  );
}

export const stagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.09 } } };
export const rise: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease } },
};

export function SectionHeading({
  eyebrow, title, text, align = "left", dark = false,
}: { eyebrow: string; title: ReactNode; text?: ReactNode; align?: "left" | "center"; dark?: boolean }) {
  return (
    <div className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-2xl"}>
      <Reveal><span className="eyebrow">{eyebrow}</span></Reveal>
      <Reveal delay={0.08}>
        <h2 className={`h-section mt-4 ${dark ? "text-white" : ""}`}>{title}</h2>
      </Reveal>
      {text && (
        <Reveal delay={0.16}>
          <p className={`lead mt-5 ${dark ? "!text-white/70" : ""} ${align === "center" ? "mx-auto" : ""}`}>{text}</p>
        </Reveal>
      )}
    </div>
  );
}
