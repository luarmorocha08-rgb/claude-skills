import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth";
import { body, route } from "@/lib/api";
import { ALL_PERMISSIONS, type Permission } from "@/lib/permissions";
import { slugify } from "@/lib/utils";
import { RoleInput } from "@/lib/validators";

export const POST = route(async (req) => {
  await apiUser("team.manage");
  const input = await body(req, RoleInput);
  const permissions = input.permissions.filter((p): p is Permission => ALL_PERMISSIONS.includes(p as Permission));
  const [role] = await db.insert(schema.roles).values({ ...input, permissions, slug: `${slugify(input.name) || "perfil"}-${Date.now().toString(36)}` }).returning();
  return { role };
});
