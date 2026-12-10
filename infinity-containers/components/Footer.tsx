"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Phone } from "lucide-react";
import { Logo } from "./Logo";
import { NAV, QUOTE_HREF, SITE } from "@/lib/site";
import { seedCategories } from "@/lib/seed";
import { InstagramIcon, WhatsAppIcon } from "./Icons";
import { InfinityMark } from "./InfinityMark";

export function Footer() {
  const path = usePathname();
  if (path?.startsWith("/admin")) return null;
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-navy text-white">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-60" />
      <InfinityMark className="pointer-events-none absolute -right-40 -top-20 w-[640px] text-white opacity-30" strokeWidth={1} duration={4} />
      <div className="container-x relative">
        <div className="flex flex-col items-start justify-between gap-8 border-b border-white/10 py-14 md:flex-row md:items-center">
          <div>
            <p className="eyebrow">Vamos conversar</p>
            <p className="mt-3 max-w-xl font-display text-2xl font-bold uppercase leading-tight sm:text-3xl">
              Tem um projeto em mente? <span className="text-brand">Nós temos a estrutura.</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={QUOTE_HREF} className="btn-primary">Solicitar orçamento</Link>
            <a href={SITE.whatsappLink} target="_blank" rel="noopener" className="btn-whats"><WhatsAppIcon className="h-5 w-5" />WhatsApp</a>
          </div>
        </div>

        <div className="grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo className="h-20 w-auto" />
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/60">
              Venda, locação, transporte e projetos personalizados em containers. Estruturas que se adaptam ao seu negócio — {SITE.slogan.toLowerCase()}
            </p>
            <div className="mt-6 flex gap-3">
              <a href={SITE.instagram} target="_blank" rel="noopener" aria-label="Instagram" className="grid h-11 w-11 place-items-center rounded-full border border-white/15 transition hover:border-brand hover:text-brand"><InstagramIcon className="h-5 w-5" /></a>
              <a href={SITE.whatsappLink} target="_blank" rel="noopener" aria-label="WhatsApp" className="grid h-11 w-11 place-items-center rounded-full border border-white/15 transition hover:border-whatsapp hover:text-whatsapp"><WhatsAppIcon className="h-5 w-5" /></a>
            </div>
          </div>
          <FooterCol title="Navegação" className="lg:col-span-2">
            {NAV.map((n) => <FooterLink key={n.href} href={n.href}>{n.label}</FooterLink>)}
          </FooterCol>
          <FooterCol title="Containers" className="lg:col-span-3">
            <div className="grid grid-cols-2 gap-x-4">
              {seedCategories.map((c) => <FooterLink key={c.slug} href={`/containers?categoria=${c.slug}`}>{c.name.replace("Container ", "")}</FooterLink>)}
            </div>
          </FooterCol>
          <FooterCol title="Contato" className="lg:col-span-3">
            <a href={SITE.whatsappLink} target="_blank" rel="noopener" className="flex items-center gap-3 py-1.5 text-sm text-white/70 hover:text-white"><Phone size={16} className="text-brand" />{SITE.whatsappDisplay}</a>
            <a href={SITE.instagram} target="_blank" rel="noopener" className="flex items-center gap-3 py-1.5 text-sm text-white/70 hover:text-white"><InstagramIcon className="h-4 w-4 text-brand" />{SITE.instagramHandle}</a>
            <Link href={QUOTE_HREF} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:text-brand-light">Formulário de orçamento <ArrowUpRight size={16} /></Link>
          </FooterCol>
        </div>

        <div className="border-t border-white/10 py-8 text-center">
          <p className="font-display text-xs font-semibold uppercase tracking-brand text-white/80 sm:text-sm">
            Infinity Containers <span className="text-brand">—</span> Sempre ao seu lado.
          </p>
          <p className="mt-3 text-xs text-white/40">© {year} Infinity Containers. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <p className="mb-4 font-display text-xs font-bold uppercase tracking-[0.2em] text-white">{title}</p>
      {children}
    </div>
  );
}
function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="block py-1.5 text-sm text-white/60 transition hover:translate-x-1 hover:text-white">{children}</Link>;
}
