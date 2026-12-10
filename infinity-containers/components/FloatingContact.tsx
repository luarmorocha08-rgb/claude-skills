"use client";
import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { SITE } from "@/lib/site";
import { InstagramIcon, WhatsAppIcon } from "./Icons";

export function FloatingContact() {
  const path = usePathname();
  if (path?.startsWith("/admin")) return null;
  return (
    <motion.div
      className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 sm:bottom-7 sm:right-7"
      initial={{ opacity: 0, y: 30, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 1.4, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <a
        href={SITE.instagram}
        target="_blank"
        rel="noopener"
        aria-label="Acompanhe nosso Instagram"
        className="group relative grid h-12 w-12 place-items-center rounded-full bg-[radial-gradient(circle_at_30%_110%,#fdf497_0%,#fd5949_45%,#d6249f_60%,#285AEB_90%)] text-white shadow-lift transition hover:-translate-y-0.5"
      >
        <InstagramIcon className="h-6 w-6" />
        <Tip>Acompanhe nosso Instagram</Tip>
      </a>
      <a
        href={SITE.whatsappLink}
        target="_blank"
        rel="noopener"
        aria-label="Fale com um consultor pelo WhatsApp"
        className="group relative grid h-16 w-16 place-items-center rounded-full bg-whatsapp text-white shadow-lift transition hover:-translate-y-0.5"
      >
        <span className="absolute inset-0 animate-pulseRing rounded-full bg-whatsapp" aria-hidden />
        <WhatsAppIcon className="relative h-8 w-8" />
        <Tip>Fale com um consultor</Tip>
      </a>
    </motion.div>
  );
}

function Tip({ children }: { children: React.ReactNode }) {
  return (
    <span className="pointer-events-none absolute right-full mr-3 hidden translate-x-2 whitespace-nowrap rounded-lg bg-navy px-3 py-2 text-xs font-semibold text-white opacity-0 shadow-lift transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 md:block">
      {children}
    </span>
  );
}
