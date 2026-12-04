import { count, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser, HttpError } from "@/lib/auth";
import { body, notFound, route } from "@/lib/api";
import { isUuid } from "@/lib/access";
import { ALL_PERMISSIONS, type Permission } from "@/lib/permissions";
import { RoleInput } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

async function load(id: string) {
  if (!isUuid(id)) notFound();
  const [r] = await db.select().from(schema.roles).where(eq(schema.roles.id, id));
  if (!r) notFound();
  return r!;
}

export const PATCH = route<Ctx>(async (req, { params }) => {
  await apiUser("team.manage");
  const role = await load((await params).id);
  const input = await body(req, RoleInput);
  // The administrator profile always keeps every permission, so nobody can lock the platform.
  const permissions = role.slug === "admin" ? ALL_PERMISSIONS : input.permissions.filter((p): p is Permission => ALL_PERMISSIONS.includes(p as Permission));
  const [updated] = await db.update(schema.roles).set({ name: input.name, description: input.description, permissions }).where(eq(schema.roles.id, role.id)).returning();
  return { role: updated };
});

export const DELETE = route<Ctx>(async (_req, { params }) => {
  await apiUser("team.manage");
  const role = await load((await params).id);
  if (role.isSystem) throw new HttpError(422, "Perfis padrão do sistema não podem ser excluídos.");
  const [{ n }] = await db.select({ n: count() }).from(schema.users).where(eq(schema.users.roleId, role.id));
  if (n > 0) throw new HttpError(422, `Este perfil está em uso por ${n} usuário(s). Altere o perfil deles antes de excluir.`);
  await db.delete(schema.roles).where(eq(schema.roles.id, role.id));
  return { ok: true };
});
