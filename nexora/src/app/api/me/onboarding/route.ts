import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth";
import { route } from "@/lib/api";
import { logActivity } from "@/lib/events";

export const POST = route(async () => {
  const user = await apiUser();
  if (!user.onboardedAt) {
    await db.update(schema.users).set({ onboardedAt: new Date() }).where(eq(schema.users.id, user.id));
    await logActivity({ userId: user.id, entityType: "user", entityId: user.id, action: "onboarded", summary: "entrou na plataforma pela primeira vez" });
  }
  return { ok: true };
});
