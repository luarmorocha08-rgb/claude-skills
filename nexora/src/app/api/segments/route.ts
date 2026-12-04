import { sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth";
import { body, route } from "@/lib/api";
import { logActivity } from "@/lib/events";
import { slugify } from "@/lib/utils";
import { SegmentInput } from "@/lib/validators";

export const POST = route(async (req) => {
  const user = await apiUser("tools.manage");
  const input = await body(req, SegmentInput);
  const base = slugify(input.name) || "segmento";
  const taken = await db.select({ slug: schema.segments.slug }).from(schema.segments).where(sql`${schema.segments.slug} like ${base + "%"}`);
  let slug = base;
  for (let i = 2; taken.some((t) => t.slug === slug); i++) slug = `${base}-${i}`;
  const [{ max }] = await db.select({ max: sql<number>`coalesce(max(${schema.segments.sort}), 0)` }).from(schema.segments);
  const [segment] = await db.insert(schema.segments).values({ ...input, slug, sort: Number(max) + 1, createdBy: user.id }).returning();
  await logActivity({ userId: user.id, entityType: "segment", entityId: segment!.id, action: "created", summary: `adicionou o segmento ${segment!.name}` });
  return { segment };
});
