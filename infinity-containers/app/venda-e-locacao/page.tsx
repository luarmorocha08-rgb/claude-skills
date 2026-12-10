import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/sections/PageHero";
import { Split } from "@/components/sections/Split";
import { CtaBand } from "@/components/sections/CtaBand";
import { WhatsAppIcon } from "@/components/Icons";
import { SITE, WA } from "@/lib/site";

export const metadata: Metadata = {
  title: "Venda e locação de containers",
  description: "Compre ou alugue containers Dry, High Cube, Reefer e modelos personalizados para empresas, obras e comércio.",
  alternates: { canonical: "/venda-e-locacao" },
};

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Venda e locação" title={<>Compre ou alugue: <span className="text-brand">você escolhe</span></>} text="Modalidades flexíveis para quem precisa de estrutura definitiva ou temporária." />
      <Split id="venda" eyebrow="Venda" art="dry40" title={<>Container <span className="text-brand">para chamar de seu</span></>}
        text="Containers para diferentes necessidades, com opções de tamanhos e condições comerciais. Ideal para quem busca uma estrutura permanente ou a base para um projeto personalizado."
        bullets={["Modelos Dry, High Cube e Reefer", "Base para projetos personalizados", "Condições comerciais sob consulta", "Entrega no seu endereço"]}>
        <a href={WA.venda} target="_blank" rel="noopener" className="btn-whats"><WhatsAppIcon className="h-5 w-5" />Quero comprar</a>
        <Link href="/containers" className="btn-outline">Ver catálogo</Link>
      </Split>
      <Split id="locacao" reverse eyebrow="Locação" art="escritorio" title={<>Estrutura <span className="text-brand">quando você precisa</span></>}
        text="Alternativas para empresas, obras, estabelecimentos comerciais e necessidades temporárias — sem imobilizar capital."
        bullets={["Canteiros de obras", "Escritórios e almoxarifados", "Eventos e operações temporárias", "Banheiros e apoio"]}>
        <a href={WA.locacao} target="_blank" rel="noopener" className="btn-whats"><WhatsAppIcon className="h-5 w-5" />Quero alugar</a>
        <Link href="/containers" className="btn-outline">Ver modelos</Link>
      </Split>
      <CtaBand title="Ainda em dúvida entre comprar ou alugar?" text="Nossos consultores ajudam você a escolher a melhor opção para o seu caso." wa={SITE.whatsappLink} />
    </>
  );
}
