import { getSupabase } from "./supabase";
import { seedCategories, seedGallery, seedProducts, seedProjects } from "./seed";
import type { Category, City, GalleryItem, Product, Project, Stat } from "./types";

async function fromTable<T>(table: string, fallback: T[], filter?: (q: any) => any): Promise<T[]> {
  const sb = getSupabase();
  if (!sb) return fallback;
  try {
    let q = sb.from(table).select("*").order("sort", { ascending: true });
    if (filter) q = filter(q);
    const { data, error } = await q;
    if (error) throw error;
    return (data as T[])?.length ? (data as T[]) : fallback;
  } catch (e) {
    console.error(`[data] ${table}:`, e);
    return fallback;
  }
}

export const getCategories = () => fromTable<Category>("categories", seedCategories);
export const getProducts = () => fromTable<Product>("products", seedProducts, (q) => q.eq("published", true));
export const getProjects = () => fromTable<Project>("projects", seedProjects, (q) => q.eq("published", true));
export const getGallery = () => fromTable<GalleryItem>("gallery", seedGallery);
export const getStats = () => fromTable<Stat>("stats", []);

export async function getCities(): Promise<City[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data, error } = await sb.from("cities").select("*").order("name");
  if (error) {
    console.error("[data] cities:", error);
    return [];
  }
  return (data as City[]) ?? [];
}

export async function getProduct(slug: string) {
  const products = await getProducts();
  return products.find((p) => p.slug === slug) ?? null;
}
