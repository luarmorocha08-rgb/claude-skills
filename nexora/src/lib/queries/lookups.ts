import "server-only";
import { asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";

export async function getTeam(includeInactive = false) {
  return db
    .select({ id: schema.users.id, name: schema.users.name, avatarUrl: schema.users.avatarUrl, title: schema.users.title })
    .from(schema.users)
    .where(includeInactive ? undefined : eq(schema.users.active, true))
    .orderBy(asc(schema.users.name));
}

export async function getSegmentOptions() {
  return db.select({ id: schema.segments.id, name: schema.segments.name, icon: schema.segments.icon }).from(schema.segments).orderBy(asc(schema.segments.sort), asc(schema.segments.name));
}

export async function getCatalog() {
  const cats = await db.select().from(schema.serviceCategories).orderBy(asc(schema.serviceCategories.sort), asc(schema.serviceCategories.name));
  const items = await db.select().from(schema.serviceCatalog).orderBy(asc(schema.serviceCatalog.sort), asc(schema.serviceCatalog.name));
  return cats.map((c) => ({ ...c, services: items.filter((i) => i.categoryId === c.id) }));
}

export type TeamMember = Awaited<ReturnType<typeof getTeam>>[number];
export type SegmentOption = Awaited<ReturnType<typeof getSegmentOptions>>[number];
export type CatalogCategory = Awaited<ReturnType<typeof getCatalog>>[number];
