import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/data";
import { NAV, SITE } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  return [
    ...NAV.map((n) => ({ url: `${SITE.url}${n.href}`, changeFrequency: "weekly" as const, priority: n.href === "/" ? 1 : 0.8 })),
    ...products.map((p) => ({ url: `${SITE.url}/containers/${p.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
