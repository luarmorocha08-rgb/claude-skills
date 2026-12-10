import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { Projects } from "@/components/sections/Projects";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { CtaBand } from "@/components/sections/CtaBand";
import { getProjects } from "@/lib/data";
import { WA } from "@/lib/site";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Projetos personalizados em container",
  description: "Lanchonetes, mercadinhos, kitnets, escritórios, barbearias, banheiros e estruturas sob medida em containers.",
  alternates: { canonical: "/projetos-personalizados" },
};

export default async function Page() {
  const projects = await getProjects();
  return (
    <>
      <PageHero eyebrow="Projetos personalizados" title={<>Seu projeto. <span className="text-brand">Nossa estrutura.</span></>} text="Transformamos containers em espaços funcionais, comerciais e preparados para diferentes necessidades." />
      <Projects projects={projects} />
      <HowItWorks />
      <CtaBand title="Vamos tirar sua ideia do papel?" text="Conte o que você imagina. Nós desenvolvemos o projeto com você." wa={WA.projeto} />
    </>
  );
}
