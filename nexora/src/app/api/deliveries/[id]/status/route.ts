import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth";
import { body, route } from "@/lib/api";
import { loadDelivery } from "@/lib/access";
import { afterStatusChange, deliveredAtFor } from "@/lib/deliveries";
import { DeliveryPatch } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

/** Quick status / position update used by the Kanban board. */
export const PATCH = route<Ctx>(async (req, { params }) => {
  const user = await apiUser("services.edit");
  const before = await loadDelivery(user, (await params).id);
  const { status, position } = await body(req, DeliveryPatch);
  const next = status ?? before.status;
  const [d] = await db
    .update(schema.deliveries)
    .set({ status: next, position: position ?? before.position, deliveredAt: deliveredAtFor(next, before.status, before.deliveredAt), updatedAt: new Date() })
    .where(eq(schema.deliveries.id, before.id))
    .returning();
  if (before.status !== next) {
    const [c] = await db.select({ company: schema.clients.company }).from(schema.clients).where(eq(schema.clients.id, d!.clientId));
    await afterStatusChange(user, d!, before.status, next, c?.company ?? "");
  }
  return { delivery: d };
});
