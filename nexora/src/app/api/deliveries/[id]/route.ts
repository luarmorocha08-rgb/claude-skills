import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth";
import { body, route } from "@/lib/api";
import { loadClient, loadDelivery } from "@/lib/access";
import { afterStatusChange, deliveredAtFor, resolveCategory } from "@/lib/deliveries";
import { logActivity, notify } from "@/lib/events";
import { DeliveryInput } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = route<Ctx>(async (req, { params }) => {
  const user = await apiUser("services.edit");
  const before = await loadDelivery(user, (await params).id);
  const data = await body(req, DeliveryInput);
  const client = await loadClient(user, data.clientId);
  const { value, ...rest } = data;
  const [d] = await db
    .update(schema.deliveries)
    .set({
      ...rest,
      valueCents: value,
      categoryId: await resolveCategory(data.catalogId, data.categoryId),
      ownerId: data.ownerId ?? before.ownerId,
      deliveredAt: deliveredAtFor(data.status, before.status, before.deliveredAt),
      updatedAt: new Date(),
    })
    .where(eq(schema.deliveries.id, before.id))
    .returning();
  if (before.status !== d!.status) await afterStatusChange(user, d!, before.status, d!.status, client.company);
  else await logActivity({ userId: user.id, entityType: "delivery", entityId: d!.id, action: "updated", summary: `atualizou ${d!.title}` });
  if (before.ownerId !== d!.ownerId)
    await notify({ userId: d!.ownerId, actorId: user.id, type: "delivery_assigned", title: "Serviço atribuído a você", body: `${d!.title} — ${client.company}`, link: `/servicos/${d!.id}` });
  return { delivery: d };
});

export const DELETE = route<Ctx>(async (_req, { params }) => {
  const user = await apiUser("services.delete");
  const d = await loadDelivery(user, (await params).id);
  await db.delete(schema.deliveries).where(eq(schema.deliveries.id, d.id));
  await logActivity({ userId: user.id, entityType: "delivery", entityId: null, action: "deleted", summary: `excluiu o serviço ${d.title}` });
  return { ok: true };
});
