import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { Split } from "@/components/sections/Split";
import { WhyUs } from "@/components/sections/WhyUs";
import { Gallery } from "@/components/sections/Gallery";
import { CtaBand } from "@/components/sections/CtaBand";
import { getGallery, getStats } from "@/lib/data";
import { SITE } from "@/lib/site";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Sobre nós",
  description: "Conheça a Infinity Containers: soluções em venda, locação, transporte e projetos personalizados com containers.",
  alternates: { canonical: "/sobre-nos" },
};

export default async function Page() {
  const [stats, gallery] = await Promise.all([getStats(), getGallery()]);
  return (
    <>
      <PageHero eyebrow="Sobre nós" title={<>Soluções <span className="text-brand">sem limites</span></>} text="Containers que viram negócios, moradias e estruturas para quem precisa de agilidade e qualidade." />
      <Split eyebrow="Quem somos" art="comercial" title={<>A Infinity <span className="text-brand">Containers</span></>}
        text="Somos especialistas em venda, locação, transporte e desenvolvimento de projetos personalizados com containers. Acreditamos que cada container é o ponto de partida para algo maior: um negócio, uma moradia, uma operação mais eficiente."
        bullets={["Qualidade", "Agilidade", "Confiança", "Parceria de longo prazo"]} />
      <WhyUs stats={stats} />
      <Gallery items={gallery} />
      <CtaBand title={<>Infinity Containers — <span className="text-navy">sempre ao seu lado.</span></>} text="Fale com a nossa equipe e descubra a solução ideal para você." wa={SITE.whatsappLink} />
    </>
  );
}
