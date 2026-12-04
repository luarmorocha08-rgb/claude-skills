import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth";
import { body, route } from "@/lib/api";

const FavInput = z.object({ entityType: z.enum(["strategy", "template", "segment"]), entityId: z.string().uuid() });

/** Toggle a favorite; returns the new state. */
export const POST = route(async (req) => {
  const user = await apiUser("tools.view");
  const { entityType, entityId } = await body(req, FavInput);
  const where = and(eq(schema.favorites.userId, user.id), eq(schema.favorites.entityType, entityType), eq(schema.favorites.entityId, entityId));
  const removed = await db.delete(schema.favorites).where(where).returning();
  if (removed.length) return { favorite: false };
  await db.insert(schema.favorites).values({ userId: user.id, entityType, entityId }).onConflictDoNothing();
  return { favorite: true };
});
