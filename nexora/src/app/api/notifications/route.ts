import { and, count, desc, eq, inArray, isNull } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth";
import { body, route } from "@/lib/api";

export const GET = route(async (req) => {
  const user = await apiUser();
  const unreadQ = db.select({ n: count() }).from(schema.notifications).where(and(eq(schema.notifications.userId, user.id), isNull(schema.notifications.readAt)));
  if (new URL(req.url).searchParams.get("count")) {
    const [{ n }] = await unreadQ;
    return { unread: n };
  }
  const [items, [{ n }]] = await Promise.all([
    db.select().from(schema.notifications).where(eq(schema.notifications.userId, user.id)).orderBy(desc(schema.notifications.createdAt)).limit(30),
    unreadQ,
  ]);
  return { items, unread: n };
});

const Patch = z.object({ all: z.boolean().optional(), ids: z.array(z.string().uuid()).optional() });

export const PATCH = route(async (req) => {
  const user = await apiUser();
  const { all, ids } = await body(req, Patch);
  const where = all
    ? and(eq(schema.notifications.userId, user.id), isNull(schema.notifications.readAt))
    : and(eq(schema.notifications.userId, user.id), inArray(schema.notifications.id, ids?.length ? ids : ["00000000-0000-0000-0000-000000000000"]));
  await db.update(schema.notifications).set({ readAt: new Date() }).where(where);
  return { ok: true };
});
