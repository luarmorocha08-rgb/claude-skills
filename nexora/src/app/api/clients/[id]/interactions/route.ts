import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth";
import { body, route } from "@/lib/api";
import { loadClient } from "@/lib/access";
import { logActivity } from "@/lib/events";
import { INTERACTION_TYPES } from "@/lib/constants";
import { InteractionInput } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

export const POST = route<Ctx>(async (req, { params }) => {
  const user = await apiUser("clients.edit");
  const client = await loadClient(user, (await params).id);
  const data = await body(req, InteractionInput);
  const [i] = await db.insert(schema.clientInteractions).values({ clientId: client.id, userId: user.id, ...data }).returning();
  await db.update(schema.clients).set({ updatedAt: new Date() }).where(eq(schema.clients.id, client.id));
  await logActivity({
    userId: user.id,
    entityType: "client",
    entityId: client.id,
    action: "interaction",
    summary: `registrou ${INTERACTION_TYPES[data.type].label.toLowerCase()} com ${client.company}`,
  });
  return { interaction: i };
});
