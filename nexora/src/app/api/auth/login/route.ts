import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { createSession, HttpError, verifyPassword } from "@/lib/auth";
import { body, route } from "@/lib/api";

const Schema = z.object({ email: z.string().trim().toLowerCase().email("Informe um e-mail válido."), password: z.string().min(1, "Informe a senha.") });

// Simple in-memory throttle per email (per instance). Slows down brute force.
const attempts = new Map<string, { n: number; until: number }>();

export const POST = route(async (req) => {
  const { email, password } = await body(req, Schema);
  const a = attempts.get(email);
  if (a && a.until > Date.now()) throw new HttpError(429, "Muitas tentativas. Aguarde um minuto e tente novamente.");

  const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
  const ok = user ? await verifyPassword(password, user.passwordHash) : await verifyPassword(password, "$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinv");
  if (!user || !ok) {
    const n = (a?.n ?? 0) + 1;
    attempts.set(email, { n, until: n >= 5 ? Date.now() + 60_000 : 0 });
    throw new HttpError(401, "E-mail ou senha incorretos.");
  }
  if (!user.active) throw new HttpError(403, "Seu acesso está desativado. Fale com um administrador.");
  attempts.delete(email);
  await createSession(user.id);
  await db.update(schema.users).set({ lastSeenAt: new Date() }).where(eq(schema.users.id, user.id));
  (await cookies()).set("nx_boot", "1", { path: "/", sameSite: "lax" });
  return { ok: true, onboarding: !user.onboardedAt };
});
