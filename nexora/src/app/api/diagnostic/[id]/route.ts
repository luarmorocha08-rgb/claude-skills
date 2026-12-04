import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth";
import { notFound, route } from "@/lib/api";
import { isUuid } from "@/lib/access";

type Ctx = { params: Promise<{ id: string }> };

export const DELETE = route<Ctx>(async (_req, { params }) => {
  const user = await apiUser("tools.view");
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const where = user.isAdmin ? eq(schema.diagnostics.id, id) : and(eq(schema.diagnostics.id, id), eq(schema.diagnostics.userId, user.id));
  const r = await db.delete(schema.diagnostics).where(where).returning({ id: schema.diagnostics.id });
  if (!r.length) notFound();
  return { ok: true };
});
