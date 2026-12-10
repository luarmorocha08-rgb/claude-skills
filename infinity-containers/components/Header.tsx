"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { Logo } from "./Logo";
import { NAV, QUOTE_HREF, SITE } from "@/lib/site";
import { InstagramIcon, WhatsAppIcon } from "./Icons";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const path = usePathname();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  if (path?.startsWith("/admin")) return null;

  const active = (href: string) => (href === "/" ? path === "/" : path?.startsWith(href));

  return (
    <>
      <motion.header
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled ? "border-b border-white/10 bg-navy/80 py-2 shadow-lift backdrop-blur-xl" : "bg-transparent py-4"
        }`}
      >
        <div className="container-x flex items-center justify-between gap-6">
          <Logo className={`w-auto transition-all duration-500 ${scrolled ? "h-12" : "h-[68px]"}`} />
          <nav aria-label="Principal" className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    className={`group relative rounded-full px-3 py-2 text-[13.5px] font-medium transition-colors ${
                      active(n.href) ? "text-white" : "text-white/70 hover:text-white"
                    }`}
                  >
                    {n.label}
                    <span
                      className={`absolute inset-x-3 -bottom-0.5 h-0.5 origin-left rounded-full bg-brand transition-transform duration-300 ${
                        active(n.href) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                      }`}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-3">
            <Link href={QUOTE_HREF} className="btn-primary hidden !min-h-[44px] !px-5 sm:inline-flex">
              Solicitar orçamento
            </Link>
            <button
              onClick={() => setOpen(true)}
              className="grid h-11 w-11 place-items-center rounded-full border border-white/20 text-white transition hover:border-brand xl:hidden"
              aria-label="Abrir menu"
              aria-expanded={open}
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[60] flex flex-col bg-navy xl:hidden"
            initial={{ clipPath: "circle(0% at 100% 0%)" }}
            animate={{ clipPath: "circle(150% at 100% 0%)" }}
            exit={{ clipPath: "circle(0% at 100% 0%)" }}
            transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div className="grid-lines pointer-events-none absolute inset-0" />
            <div className="container-x relative flex items-center justify-between py-4">
              <Logo className="h-12 w-auto" />
              <button onClick={() => setOpen(false)} className="grid h-11 w-11 place-items-center rounded-full border border-white/20 text-white" aria-label="Fechar menu">
                <X size={20} />
              </button>
            </div>
            <nav className="container-x relative mt-6 flex-1 overflow-y-auto">
              <ul className="space-y-1">
                {NAV.map((n, i) => (
                  <motion.li key={n.href} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.05 }}>
                    <Link href={n.href} className={`flex items-center justify-between border-b border-white/10 py-4 font-display text-xl font-semibold ${active(n.href) ? "text-brand" : "text-white"}`}>
                      {n.label}
                      <ArrowUpRight size={18} className="opacity-40" />
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <motion.div className="container-x relative space-y-3 pb-8 pt-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
              <Link href={QUOTE_HREF} className="btn-primary w-full">Solicitar orçamento</Link>
              <div className="grid grid-cols-2 gap-3">
                <a href={SITE.whatsappLink} target="_blank" rel="noopener" className="btn-whats !text-[12px]"><WhatsAppIcon className="h-4 w-4" />WhatsApp</a>
                <a href={SITE.instagram} target="_blank" rel="noopener" className="btn-ghost !text-[12px]"><InstagramIcon className="h-4 w-4" />Instagram</a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
