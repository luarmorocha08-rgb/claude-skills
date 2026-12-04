import { and, eq, ne } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser, hashPassword, HttpError } from "@/lib/auth";
import { body, notFound, route } from "@/lib/api";
import { isUuid } from "@/lib/access";
import { logActivity } from "@/lib/events";
import { UserUpdate } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

async function otherActiveAdmins(exceptId: string) {
  const rows = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .innerJoin(schema.roles, eq(schema.roles.id, schema.users.roleId))
    .where(and(eq(schema.roles.slug, "admin"), eq(schema.users.active, true), ne(schema.users.id, exceptId)));
  return rows.length;
}

export const PATCH = route<Ctx>(async (req, { params }) => {
  const actor = await apiUser("team.manage");
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const [target] = await db.select({ id: schema.users.id, name: schema.users.name, roleSlug: schema.roles.slug }).from(schema.users).innerJoin(schema.roles, eq(schema.roles.id, schema.users.roleId)).where(eq(schema.users.id, id));
  if (!target) notFound();
  const { password, joinedAt, ...input } = await body(req, UserUpdate);

  if (id === actor.id && input.active === false) throw new HttpError(422, "Você não pode desativar a sua própria conta.");
  if (target.roleSlug === "admin") {
    let losingAdmin = input.active === false;
    if (input.roleId) {
      const [r] = await db.select({ slug: schema.roles.slug }).from(schema.roles).where(eq(schema.roles.id, input.roleId));
      if (!r) throw new HttpError(422, "Perfil não encontrado.");
      if (r.slug !== "admin") losingAdmin = true;
    }
    if (losingAdmin && (await otherActiveAdmins(id)) === 0) throw new HttpError(422, "É preciso manter ao menos um administrador ativo.");
  }

  const patch: Partial<typeof schema.users.$inferInsert> = { ...input };
  if (joinedAt) patch.joinedAt = joinedAt;
  if (password) patch.passwordHash = await hashPassword(password);
  const [updated] = await db.update(schema.users).set(patch).where(eq(schema.users.id, id)).returning({ id: schema.users.id, active: schema.users.active });
  if (input.active === false || password) await db.delete(schema.sessions).where(eq(schema.sessions.userId, id));
  if (input.active !== undefined) await logActivity({ userId: actor.id, entityType: "user", entityId: id, action: input.active ? "activated" : "deactivated", summary: `${input.active ? "reativou" : "desativou"} o acesso de ${target.name}` });
  return { user: updated };
});
