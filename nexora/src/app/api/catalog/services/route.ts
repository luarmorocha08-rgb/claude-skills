import { eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth";
import { body, route } from "@/lib/api";
import { CatalogInput } from "@/lib/validators";

export const POST = route(async (req) => {
  await apiUser("catalog.manage");
  const input = await body(req, CatalogInput);
  const [{ max }] = await db.select({ max: sql<number>`coalesce(max(${schema.serviceCatalog.sort}), 0)` }).from(schema.serviceCatalog).where(eq(schema.serviceCatalog.categoryId, input.categoryId));
  const [service] = await db.insert(schema.serviceCatalog).values({ ...input, sort: Number(max) + 1 }).returning();
  return { service };
});
