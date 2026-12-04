import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth";
import { body, route } from "@/lib/api";
import { loadClient } from "@/lib/access";
import { deliveredAtFor, resolveCategory } from "@/lib/deliveries";
import { logActivity, notify } from "@/lib/events";
import { DeliveryInput } from "@/lib/validators";

export const POST = route(async (req) => {
  const user = await apiUser("services.edit");
  const data = await body(req, DeliveryInput);
  const client = await loadClient(user, data.clientId);
  const { value, ...rest } = data;
  const [d] = await db
    .insert(schema.deliveries)
    .values({
      ...rest,
      valueCents: value,
      categoryId: await resolveCategory(data.catalogId, data.categoryId),
      ownerId: data.ownerId ?? user.id,
      deliveredAt: deliveredAtFor(data.status, null, null),
      createdBy: user.id,
    })
    .returning();
  await db.update(schema.clients).set({ updatedAt: new Date() }).where(eq(schema.clients.id, client.id));
  await logActivity({
    userId: user.id,
    entityType: "delivery",
    entityId: d!.id,
    action: d!.status === "entregue" ? "delivered" : "created",
    summary: d!.status === "entregue" ? `registrou a entrega de ${d!.title} para ${client.company}` : `registrou ${d!.title} para ${client.company}`,
  });
  await notify({ userId: d!.ownerId, actorId: user.id, type: "delivery_assigned", title: `Novo serviço sob sua responsabilidade`, body: `${d!.title} — ${client.company}`, link: `/servicos/${d!.id}` });
  return { delivery: d };
});
