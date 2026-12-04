import "server-only";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import type { SessionUser } from "./auth";
import { DELIVERY_STATUS, type DeliveryStatus } from "./constants";
import { logActivity, notify } from "./events";

export async function resolveCategory(catalogId: string | null, categoryId: string | null) {
  if (!catalogId) return categoryId;
  const [c] = await db.select({ categoryId: schema.serviceCatalog.categoryId }).from(schema.serviceCatalog).where(eq(schema.serviceCatalog.id, catalogId));
  return c?.categoryId ?? categoryId;
}

export function deliveredAtFor(next: DeliveryStatus, prevStatus: DeliveryStatus | null, prevDeliveredAt: Date | null) {
  if (next === "entregue") return prevStatus === "entregue" && prevDeliveredAt ? prevDeliveredAt : new Date();
  return null;
}

export async function afterStatusChange(user: SessionUser, d: { id: string; title: string; ownerId: string | null; createdBy: string | null }, from: DeliveryStatus, to: DeliveryStatus, company: string) {
  if (from === to) return;
  await logActivity({
    userId: user.id,
    entityType: "delivery",
    entityId: d.id,
    action: to === "entregue" ? "delivered" : "status",
    summary: to === "entregue" ? `entregou ${d.title.split(" — ")[0]} para ${company}` : `moveu ${d.title.split(" — ")[0]} (${company}) para ${DELIVERY_STATUS[to].label}`,
    meta: { from, to },
  });
  const title = to === "entregue" ? `Serviço entregue: ${d.title}` : `Status atualizado: ${d.title}`;
  const body = `${user.name} alterou de ${DELIVERY_STATUS[from].label} para ${DELIVERY_STATUS[to].label}.`;
  await notify({ userId: d.ownerId, actorId: user.id, type: "delivery_status", title, body, link: `/servicos/${d.id}` });
  if (d.createdBy !== d.ownerId) await notify({ userId: d.createdBy, actorId: user.id, type: "delivery_status", title, body, link: `/servicos/${d.id}` });
}
