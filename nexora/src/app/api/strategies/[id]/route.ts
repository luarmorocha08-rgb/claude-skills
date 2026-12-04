import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth";
import { body, notFound, route } from "@/lib/api";
import { isUuid } from "@/lib/access";
import { StrategyInput } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = route<Ctx>(async (req, { params }) => {
  await apiUser("tools.manage");
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const { title, content, section } = await body(req, StrategyInput.omit({ segmentId: true }));
  const [strategy] = await db.update(schema.strategies).set({ title, content, section }).where(eq(schema.strategies.id, id)).returning();
  if (!strategy) notFound();
  return { strategy };
});

export const DELETE = route<Ctx>(async (_req, { params }) => {
  await apiUser("tools.manage");
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const r = await db.delete(schema.strategies).where(eq(schema.strategies.id, id)).returning({ id: schema.strategies.id });
  if (!r.length) notFound();
  await db.delete(schema.favorites).where(eq(schema.favorites.entityId, id));
  return { ok: true };
});
