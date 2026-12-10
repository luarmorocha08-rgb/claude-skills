import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { QuoteSection } from "@/components/sections/QuoteSection";
import { ServiceArea } from "@/components/sections/ServiceArea";
import { getCities, getProducts } from "@/lib/data";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Contato e orçamento",
  description: "Solicite seu orçamento de container: venda, locação, transporte ou projeto personalizado.",
  alternates: { canonical: "/contato" },
};

export default async function Page() {
  const [products, cities] = await Promise.all([getProducts(), getCities()]);
  return (
    <>
      <PageHero eyebrow="Contato" title={<>Vamos <span className="text-brand">conversar</span></>} text="Solicite seu orçamento ou fale direto com um consultor pelo WhatsApp." />
      <QuoteSection models={products.map((p) => p.name)} />
      <ServiceArea cities={cities} />
    </>
  );
}
