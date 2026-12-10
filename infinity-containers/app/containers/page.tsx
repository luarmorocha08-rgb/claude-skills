import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { Catalog } from "@/components/sections/Catalog";
import { CtaBand } from "@/components/sections/CtaBand";
import { getCategories, getProducts } from "@/lib/data";
import { SITE } from "@/lib/site";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Containers à venda e para locação",
  description: "Catálogo de containers Dry 20 e 40, High Cube, Reefer e containers personalizados: lanchonete, mercadinho, kitnet, banheiro, almoxarifado, barbearia e escritório.",
  alternates: { canonical: "/containers" },
};

export default async function ContainersPage({ searchParams }: { searchParams: Promise<{ categoria?: string }> }) {
  const { categoria } = await searchParams;
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  return (
    <>
      <PageHero eyebrow="Catálogo" title={<>Nossos <span className="text-brand">containers</span></>} text="Modelos tradicionais e personalizados para venda e locação. Escolha o seu e fale com um consultor." />
      <Catalog key={categoria ?? "all"} products={products} categories={categories} initialCategory={categoria} showHeading={false} />
      <CtaBand title="Não encontrou o que procura?" text="Fale com a nossa equipe — desenvolvemos a solução ideal para a sua necessidade." wa={SITE.whatsappLink} />
    </>
  );
}
