import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { Split } from "@/components/sections/Split";
import { ServiceArea } from "@/components/sections/ServiceArea";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { WhatsAppIcon } from "@/components/Icons";
import { getCities } from "@/lib/data";
import { WA } from "@/lib/site";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Transporte e entrega de containers",
  description: "Logística e transporte para entrega de containers no seu endereço, com planejamento e segurança.",
  alternates: { canonical: "/transporte" },
};

export default async function Page() {
  const cities = await getCities();
  return (
    <>
      <PageHero eyebrow="Transporte" title={<>Do pátio <span className="text-brand">ao seu endereço</span></>} text="Soluções de logística e transporte para entrega dos containers com planejamento e segurança." />
      <Split eyebrow="Logística" image="/img/hero-truck.jpg" title={<>Entrega <span className="text-brand">planejada</span></>}
        text="Cuidamos do transporte do seu container: avaliamos o local de entrega, alinhamos datas e acompanhamos cada etapa até a instalação no ponto combinado."
        bullets={["Avaliação do local de entrega", "Agendamento combinado", "Acompanhamento da equipe", "Entrega rápida e segura"]}>
        <a href={WA.transporte} target="_blank" rel="noopener" className="btn-whats"><WhatsAppIcon className="h-5 w-5" />Consultar transporte</a>
      </Split>
      <ServiceArea cities={cities} />
      <HowItWorks />
    </>
  );
}
