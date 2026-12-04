import { db, schema } from "@/db";
import { apiUser, hashPassword } from "@/lib/auth";
import { body, route } from "@/lib/api";
import { logActivity } from "@/lib/events";
import { UserCreate } from "@/lib/validators";

export const POST = route(async (req) => {
  const user = await apiUser("team.manage");
  const { password, joinedAt, ...input } = await body(req, UserCreate);
  const [created] = await db
    .insert(schema.users)
    .values({ ...input, ...(joinedAt ? { joinedAt } : {}), passwordHash: await hashPassword(password) })
    .returning({ id: schema.users.id, name: schema.users.name, email: schema.users.email });
  await logActivity({ userId: user.id, entityType: "user", entityId: created!.id, action: "created", summary: `adicionou ${created!.name} à equipe` });
  return { user: created };
});
