import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth";
import { body, route } from "@/lib/api";
import { loadClient } from "@/lib/access";
import { logActivity, notify } from "@/lib/events";
import { CLIENT_STATUS } from "@/lib/constants";
import { ClientInput } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

export const GET = route<Ctx>(async (_req, { params }) => {
  const user = await apiUser();
  return { client: await loadClient(user, (await params).id) };
});

export const PATCH = route<Ctx>(async (req, { params }) => {
  const user = await apiUser("clients.edit");
  const before = await loadClient(user, (await params).id);
  const data = await body(req, ClientInput);
  const [c] = await db
    .update(schema.clients)
    .set({ ...data, ownerId: data.ownerId ?? before.ownerId, updatedAt: new Date() })
    .where(eq(schema.clients.id, before.id))
    .returning();
  const changes: string[] = [];
  if (before.status !== c!.status) changes.push(`status: ${CLIENT_STATUS[before.status].label} → ${CLIENT_STATUS[c!.status].label}`);
  await logActivity({
    userId: user.id,
    entityType: "client",
    entityId: c!.id,
    action: "updated",
    summary: `atualizou o cliente ${c!.company}${changes.length ? ` (${changes.join(", ")})` : ""}`,
  });
  if (before.ownerId !== c!.ownerId)
    await notify({ userId: c!.ownerId, actorId: user.id, type: "client_assigned", title: `Cliente atribuído a você: ${c!.company}`, link: `/clientes/${c!.id}` });
  return { client: c };
});

export const DELETE = route<Ctx>(async (_req, { params }) => {
  const user = await apiUser("clients.delete");
  const c = await loadClient(user, (await params).id);
  await db.delete(schema.clients).where(eq(schema.clients.id, c.id));
  await logActivity({ userId: user.id, entityType: "client", entityId: null, action: "deleted", summary: `excluiu o cliente ${c.company}` });
  return { ok: true };
});
