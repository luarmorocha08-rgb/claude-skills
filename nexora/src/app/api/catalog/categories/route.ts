import { sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth";
import { body, route } from "@/lib/api";
import { slugify } from "@/lib/utils";
import { CategoryInput } from "@/lib/validators";

export const POST = route(async (req) => {
  await apiUser("catalog.manage");
  const input = await body(req, CategoryInput);
  const [{ max }] = await db.select({ max: sql<number>`coalesce(max(${schema.serviceCategories.sort}), 0)` }).from(schema.serviceCategories);
  const [category] = await db.insert(schema.serviceCategories).values({ ...input, slug: `${slugify(input.name) || "categoria"}-${Date.now().toString(36)}`, sort: Number(max) + 1 }).returning();
  return { category };
});
