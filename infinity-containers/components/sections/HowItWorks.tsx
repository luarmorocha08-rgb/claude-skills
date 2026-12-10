"use client";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ClipboardCheck, FileText, MessageSquareText, PackageCheck } from "lucide-react";
import { SectionHeading } from "../Reveal";

const STEPS = [
  { n: "01", icon: MessageSquareText, title: "Conte sua necessidade", text: "O cliente informa qual container procura e como pretende utilizá-lo." },
  { n: "02", icon: FileText, title: "Receba uma proposta", text: "A equipe apresenta as opções, condições comerciais e orçamento." },
  { n: "03", icon: ClipboardCheck, title: "Defina os detalhes", text: "São alinhados os requisitos do projeto, disponibilidade e logística." },
  { n: "04", icon: PackageCheck, title: "Receba sua solução", text: "O container é preparado e entregue conforme o combinado." },
];

export function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 55%"] });
  const progress = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section className="py-24 sm:py-32">
      <div className="container-x">
        <SectionHeading align="center" eyebrow="Como funciona" title={<>Do primeiro contato <span className="text-brand">à entrega</span></>} text="Um processo simples, transparente e acompanhado de perto pela nossa equipe." />
        <div ref={ref} className="relative mt-16">
          {/* linha do tempo */}
          <div className="absolute left-7 top-0 h-full w-0.5 bg-mist lg:left-0 lg:top-7 lg:h-0.5 lg:w-full" />
          <motion.div style={{ scaleY: progress }} className="absolute left-7 top-0 h-full w-0.5 origin-top bg-brand lg:hidden" />
          <motion.div style={{ scaleX: progress }} className="absolute left-0 top-7 hidden h-0.5 w-full origin-left bg-brand lg:block" />
          <ol className="relative grid gap-10 lg:grid-cols-4 lg:gap-8">
            {STEPS.map((s, i) => (
              <motion.li
                key={s.n}
                className="relative flex gap-6 lg:block"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.7, delay: i * 0.15 }}
              >
                <div className="relative z-10 grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-navy text-brand shadow-lift ring-8 ring-white">
                  <s.icon size={22} />
                </div>
                <div className="lg:mt-8">
                  <span className="font-display text-5xl font-extrabold text-mist">{s.n}</span>
                  <h3 className="mt-1 font-display text-lg font-bold">{s.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-graphite/70">{s.text}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
