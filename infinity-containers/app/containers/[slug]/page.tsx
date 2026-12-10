import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Ruler, Tag } from "lucide-react";
import { getCategories, getProduct, getProducts } from "@/lib/data";
import { ProductGallery } from "@/components/ProductGallery";
import { Badges, ProductCard } from "@/components/ProductCard";
import { QuoteForm } from "@/components/QuoteForm";
import { Reveal } from "@/components/Reveal";
import { WhatsAppIcon } from "@/components/Icons";
import { SITE, WA } from "@/lib/site";

export const revalidate = 60;
type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  return {
    title: p.name,
    description: p.summary,
    alternates: { canonical: `/containers/${p.slug}` },
    openGraph: { title: `${p.name} | ${SITE.name}`, description: p.summary, images: p.images[0] ? [p.images[0]] : undefined },
  };
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const [p, products, categories] = await Promise.all([getProduct(slug), getProducts(), getCategories()]);
  if (!p) notFound();
  const cat = categories.find((c) => c.slug === p.category);
  const related = products.filter((x) => x.slug !== p.slug && categories.find((c) => c.slug === x.category)?.group === cat?.group).slice(0, 3);
  const modality = [p.for_sale && "Venda", p.for_rent && "Locação"].filter(Boolean).join(" e ") || "Sob consulta";

  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description,
    image: p.images.length ? p.images : undefined, brand: { "@type": "Brand", name: SITE.name }, category: cat?.name,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="bg-navy pb-10 pt-32 text-white">
        <div className="container-x">
          <nav aria-label="Trilha" className="flex flex-wrap items-center gap-2 text-sm text-white/60">
            <Link href="/" className="hover:text-white">Início</Link><span>/</span>
            <Link href="/containers" className="hover:text-white">Containers</Link><span>/</span>
            <span className="text-white">{p.name}</span>
          </nav>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-7"><ProductGallery images={p.images} art={p.art} name={p.name} /></Reveal>
          <div className="lg:col-span-5">
            <Reveal>
              <div className="flex items-center gap-3"><Badges p={p} />{cat && <span className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">{cat.name}</span>}</div>
              <h1 className="mt-4 font-display text-3xl font-extrabold uppercase leading-tight sm:text-4xl">{p.name}</h1>
              <p className="lead mt-4">{p.description}</p>
            </Reveal>
            <Reveal delay={0.1}>
              <dl className="mt-8 divide-y divide-navy/5 rounded-2xl border border-navy/5 bg-cloud">
                <div className="flex items-start gap-3 p-4"><Ruler size={18} className="mt-0.5 text-brand" /><dt className="w-28 shrink-0 text-sm font-semibold text-navy">Dimensões</dt><dd className="text-sm text-graphite/75">{p.dimensions || "Sob consulta"}</dd></div>
                <div className="flex items-start gap-3 p-4"><Tag size={18} className="mt-0.5 text-brand" /><dt className="w-28 shrink-0 text-sm font-semibold text-navy">Modalidade</dt><dd className="text-sm text-graphite/75">{modality}</dd></div>
                <div className="flex items-start gap-3 p-4"><span className="mt-0.5 font-display text-sm font-bold text-brand">R$</span><dt className="w-28 shrink-0 text-sm font-semibold text-navy">Preço</dt><dd className="text-sm text-graphite/75">{p.price || "Consulte valores e condições"}</dd></div>
              </dl>
            </Reveal>
            {p.features.length > 0 && (
              <Reveal delay={0.15}>
                <h2 className="mt-8 font-display text-sm font-bold uppercase tracking-[0.16em]">Características</h2>
                <ul className="mt-3 space-y-2">{p.features.map((f) => <li key={f} className="flex gap-2 text-[15px] text-graphite/80"><Check size={18} className="mt-0.5 shrink-0 text-brand" />{f}</li>)}</ul>
              </Reveal>
            )}
            {p.applications.length > 0 && (
              <Reveal delay={0.2}>
                <h2 className="mt-8 font-display text-sm font-bold uppercase tracking-[0.16em]">Aplicações recomendadas</h2>
                <ul className="mt-3 flex flex-wrap gap-2">{p.applications.map((a) => <li key={a} className="rounded-full border border-navy/10 px-3 py-1.5 text-sm text-graphite/80">{a}</li>)}</ul>
              </Reveal>
            )}
            <Reveal delay={0.25}>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                <a href={WA.produto(p.name)} target="_blank" rel="noopener" className="btn-whats flex-1"><WhatsAppIcon className="h-5 w-5" />Consultar pelo WhatsApp</a>
                <a href="#interesse" className="btn-outline flex-1">Formulário de interesse</a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="interesse" className="bg-cloud py-20">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <span className="eyebrow">Tenho interesse</span>
            <h2 className="h-section mt-4 !text-3xl">Consulte o <span className="text-brand">{p.name}</span></h2>
            <p className="lead mt-4">Preencha o formulário e receba preços, disponibilidade e condições.</p>
            <Link href="/containers" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-navy hover:text-brand"><ArrowLeft size={16} />Voltar ao catálogo</Link>
          </div>
          <div className="rounded-[2rem] bg-white p-6 shadow-lift sm:p-10 lg:col-span-8">
            <QuoteForm models={products.map((x) => x.name)} defaultModel={p.name} defaultService={cat?.group === "personalizado" ? "Projeto personalizado" : undefined} compact />
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="py-20">
          <div className="container-x">
            <h2 className="h-section !text-3xl">Modelos <span className="text-brand">relacionados</span></h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => <ProductCard key={r.slug} p={r} categoryName={categories.find((c) => c.slug === r.category)?.name} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
