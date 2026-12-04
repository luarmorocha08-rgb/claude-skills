import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db, schema } from "@/db";
import { can, type Permission } from "./permissions";

export const SESSION_COOKIE = "nx_session";
const SESSION_DAYS = 14;

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  title: string | null;
  avatarUrl: string | null;
  roleId: string;
  roleSlug: string;
  roleName: string;
  permissions: Permission[];
  onboardedAt: Date | null;
  isAdmin: boolean;
};

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function hashPassword(pw: string) {
  return bcrypt.hash(pw, 12);
}

export async function verifyPassword(pw: string, hash: string) {
  return bcrypt.compare(pw, hash);
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 864e5);
  const ua = (await headers()).get("user-agent")?.slice(0, 250) ?? null;
  await db.insert(schema.sessions).values({ userId, tokenHash: hashToken(token), expiresAt, userAgent: ua });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db.delete(schema.sessions).where(eq(schema.sessions.tokenHash, hashToken(token)));
  jar.delete(SESSION_COOKIE);
}

/** Resolves the logged-in user once per request. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const rows = await db
    .select({
      id: schema.users.id,
      name: schema.users.name,
      email: schema.users.email,
      title: schema.users.title,
      avatarUrl: schema.users.avatarUrl,
      active: schema.users.active,
      onboardedAt: schema.users.onboardedAt,
      lastSeenAt: schema.users.lastSeenAt,
      roleId: schema.roles.id,
      roleSlug: schema.roles.slug,
      roleName: schema.roles.name,
      permissions: schema.roles.permissions,
    })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.users.id, schema.sessions.userId))
    .innerJoin(schema.roles, eq(schema.roles.id, schema.users.roleId))
    .where(and(eq(schema.sessions.tokenHash, hashToken(token)), gt(schema.sessions.expiresAt, new Date())))
    .limit(1);
  const u = rows[0];
  if (!u || !u.active) return null;
  if (!u.lastSeenAt || Date.now() - u.lastSeenAt.getTime() > 120_000) {
    await db.update(schema.users).set({ lastSeenAt: new Date() }).where(eq(schema.users.id, u.id)).catch(() => {});
  }
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    title: u.title,
    avatarUrl: u.avatarUrl,
    roleId: u.roleId,
    roleSlug: u.roleSlug,
    roleName: u.roleName,
    permissions: u.permissions as Permission[],
    onboardedAt: u.onboardedAt,
    isAdmin: u.roleSlug === "admin",
  };
});

/** For server components / pages. */
export async function requireUser(permission?: Permission) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (permission && !can(user.permissions, permission)) redirect("/dashboard?denied=1");
  return user;
}

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** For route handlers. Throws HttpError, handled by `route()`. */
export async function apiUser(permission?: Permission) {
  const user = await getSessionUser();
  if (!user) throw new HttpError(401, "Sessão expirada. Entre novamente.");
  if (permission && !can(user.permissions, permission))
    throw new HttpError(403, "Você não tem permissão para esta ação.");
  return user;
}
