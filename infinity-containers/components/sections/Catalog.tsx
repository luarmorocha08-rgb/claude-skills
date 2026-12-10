"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { ProductCard } from "../ProductCard";
import { SectionHeading } from "../Reveal";
import type { Category, Product } from "@/lib/types";

type Mode = "todos" | "venda" | "locacao";

export function Catalog({
  products, categories, initialCategory, limit, showHeading = true,
}: { products: Product[]; categories: Category[]; initialCategory?: string; limit?: number; showHeading?: boolean }) {
  const initGroup = categories.find((c) => c.slug === initialCategory)?.group ?? "todos";
  const [group, setGroup] = useState<"todos" | "tradicional" | "personalizado">(initGroup);
  const [cat, setCat] = useState<string | null>(initialCategory ?? null);
  const [mode, setMode] = useState<Mode>("todos");

  const catMap = useMemo(() => Object.fromEntries(categories.map((c) => [c.slug, c])), [categories]);
  const visibleCats = categories.filter((c) => group === "todos" || c.group === group);

  const list = products.filter((p) => {
    const c = catMap[p.category];
    if (group !== "todos" && c?.group !== group) return false;
    if (cat && p.category !== cat) return false;
    if (mode === "venda" && !p.for_sale) return false;
    if (mode === "locacao" && !p.for_rent) return false;
    return true;
  });
  const shown = limit ? list.slice(0, limit) : list;

  return (
    <section id="catalogo" className="py-24 sm:py-32">
      <div className="container-x">
        {showHeading && (
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeading eyebrow="Catálogo" title={<>Encontre o container <span className="text-brand">ideal</span></>} text="Modelos tradicionais e personalizados. Consulte preços e disponibilidade direto com um consultor." />
          </div>
        )}

        <div className="mt-10 flex flex-col gap-4 rounded-3xl border border-navy/5 bg-cloud p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Tipo de container">
              {([
                ["todos", "Todos"], ["tradicional", "Containers tradicionais"], ["personalizado", "Containers personalizados"],
              ] as const).map(([v, l]) => (
                <button key={v} role="tab" aria-selected={group === v} onClick={() => { setGroup(v); setCat(null); }} className={group === v ? "chip-on" : "chip-off"}>{l}</button>
              ))}
            </div>
            <div className="flex rounded-full border border-navy/10 bg-white p-1" aria-label="Modalidade">
              {([["todos", "Tudo"], ["venda", "Venda"], ["locacao", "Locação"]] as const).map(([v, l]) => (
                <button key={v} onClick={() => setMode(v)} aria-pressed={mode === v} className={`relative min-h-[36px] rounded-full px-4 text-sm font-medium transition ${mode === v ? "text-white" : "text-graphite/70 hover:text-navy"}`}>
                  {mode === v && <motion.span layoutId="mode-pill" className="absolute inset-0 rounded-full bg-brand" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                  <span className="relative">{l}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            <button onClick={() => setCat(null)} className={`${!cat ? "chip-on" : "chip-off"} shrink-0 !min-h-[36px] !text-[13px]`}>Todas as categorias</button>
            {visibleCats.map((c) => (
              <button key={c.slug} onClick={() => setCat(c.slug)} className={`${cat === c.slug ? "chip-on" : "chip-off"} shrink-0 !min-h-[36px] !text-[13px]`}>{c.name}</button>
            ))}
          </div>
        </div>

        <motion.div layout className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {shown.map((p) => <ProductCard key={p.slug} p={p} categoryName={catMap[p.category]?.name} />)}
          </AnimatePresence>
        </motion.div>
        {!shown.length && <p className="mt-10 text-center text-graphite/60">Nenhum modelo encontrado com esses filtros.</p>}
        {limit && list.length > limit && (
          <div className="mt-12 text-center"><Link href="/containers" className="btn-outline">Ver catálogo completo</Link></div>
        )}
      </div>
    </section>
  );
}
