import { Hero } from "@/components/sections/Hero";
import { Solutions } from "@/components/sections/Solutions";
import { Catalog } from "@/components/sections/Catalog";
import { Projects } from "@/components/sections/Projects";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { WhyUs } from "@/components/sections/WhyUs";
import { Gallery } from "@/components/sections/Gallery";
import { ServiceArea } from "@/components/sections/ServiceArea";
import { QuoteSection } from "@/components/sections/QuoteSection";
import { getCategories, getCities, getGallery, getProducts, getProjects, getStats } from "@/lib/data";

export const revalidate = 60;

export default async function Home() {
  const [products, categories, projects, gallery, cities, stats] = await Promise.all([
    getProducts(), getCategories(), getProjects(), getGallery(), getCities(), getStats(),
  ]);
  return (
    <>
      <Hero />
      <Solutions />
      <Catalog products={products} categories={categories} limit={6} />
      <Projects projects={projects} />
      <HowItWorks />
      <WhyUs stats={stats} />
      <Gallery items={gallery} />
      <ServiceArea cities={cities} />
      <QuoteSection models={products.map((p) => p.name)} />
    </>
  );
}
