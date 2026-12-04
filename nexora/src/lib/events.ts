import "server-only";
import { db, schema } from "@/db";

export async function logActivity(a: {
  userId: string | null;
  entityType: string;
  entityId?: string | null;
  action: string;
  summary: string;
  meta?: Record<string, unknown>;
}) {
  await db.insert(schema.activities).values({ ...a, entityId: a.entityId ?? null, meta: a.meta ?? null });
}

export async function notify(n: {
  userId: string | null | undefined;
  actorId?: string;
  type: string;
  title: string;
  body?: string;
  link?: string;
}) {
  if (!n.userId || n.userId === n.actorId) return;
  await db.insert(schema.notifications).values({
    userId: n.userId,
    type: n.type,
    title: n.title,
    body: n.body ?? null,
    link: n.link ?? null,
  });
}
