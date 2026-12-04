import { and, eq, ne } from "drizzle-orm";
import { cookies } from "next/headers";
import { createHash } from "node:crypto";
import { db, schema } from "@/db";
import { apiUser, hashPassword, HttpError, verifyPassword } from "@/lib/auth";
import { body, route } from "@/lib/api";
import { PasswordChange } from "@/lib/validators";

export const POST = route(async (req) => {
  const user = await apiUser();
  const { current, next } = await body(req, PasswordChange);
  const [u] = await db.select({ hash: schema.users.passwordHash }).from(schema.users).where(eq(schema.users.id, user.id));
  if (!u || !(await verifyPassword(current, u.hash))) throw new HttpError(422, "Senha atual incorreta.");
  await db.update(schema.users).set({ passwordHash: await hashPassword(next) }).where(eq(schema.users.id, user.id));
  // End every other session of this user; keep the current one.
  const token = (await cookies()).get("nx_session")?.value;
  const keep = token ? createHash("sha256").update(token).digest("hex") : "";
  await db.delete(schema.sessions).where(and(eq(schema.sessions.userId, user.id), ne(schema.sessions.tokenHash, keep)));
  return { ok: true };
});
