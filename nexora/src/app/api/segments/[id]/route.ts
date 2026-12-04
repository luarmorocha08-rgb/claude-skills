import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth";
import { body, notFound, route } from "@/lib/api";
import { isUuid } from "@/lib/access";
import { SegmentInput } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = route<Ctx>(async (req, { params }) => {
  await apiUser("tools.manage");
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const input = await body(req, SegmentInput);
  const [segment] = await db.update(schema.segments).set(input).where(eq(schema.segments.id, id)).returning();
  if (!segment) notFound();
  return { segment };
});

export const DELETE = route<Ctx>(async (_req, { params }) => {
  await apiUser("tools.manage");
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const r = await db.delete(schema.segments).where(eq(schema.segments.id, id)).returning({ id: schema.segments.id });
  if (!r.length) notFound();
  return { ok: true };
});
