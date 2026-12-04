import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser, HttpError, type SessionUser } from "@/lib/auth";
import { body, notFound, route } from "@/lib/api";
import { isUuid } from "@/lib/access";
import { can } from "@/lib/permissions";
import { TemplateInput } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

async function editable(user: SessionUser, id: string) {
  if (!isUuid(id)) notFound();
  const [t] = await db.select().from(schema.templates).where(eq(schema.templates.id, id));
  if (!t) notFound();
  const ok = t!.ownerId ? t!.ownerId === user.id || user.isAdmin : can(user.permissions, "tools.manage");
  if (!ok) throw new HttpError(403, t!.ownerId ? "Só o autor pode alterar este modelo." : "Apenas gestores podem alterar modelos oficiais.");
  return t!;
}

export const PATCH = route<Ctx>(async (req, { params }) => {
  const user = await apiUser("tools.view");
  const t = await editable(user, (await params).id);
  const { official: _o, shared, ...input } = await body(req, TemplateInput);
  const [template] = await db.update(schema.templates).set({ ...input, shared: t.ownerId ? shared : true }).where(eq(schema.templates.id, t.id)).returning();
  return { template };
});

export const DELETE = route<Ctx>(async (_req, { params }) => {
  const user = await apiUser("tools.view");
  const t = await editable(user, (await params).id);
  await db.delete(schema.templates).where(eq(schema.templates.id, t.id));
  await db.delete(schema.favorites).where(eq(schema.favorites.entityId, t.id));
  return { ok: true };
});
