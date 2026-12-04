import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth";
import { body, route } from "@/lib/api";
import { ProfileUpdate } from "@/lib/validators";

export const PATCH = route(async (req) => {
  const user = await apiUser();
  const input = await body(req, ProfileUpdate);
  await db.update(schema.users).set(input).where(eq(schema.users.id, user.id));
  return { ok: true };
});
