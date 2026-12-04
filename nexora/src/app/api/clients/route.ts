import { and, asc, eq, ilike, or } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth";
import { body, route } from "@/lib/api";
import { clientScope } from "@/lib/access";
import { logActivity, notify } from "@/lib/events";
import { ClientInput } from "@/lib/validators";

/** Lightweight list used by pickers. */
export const GET = route(async (req) => {
  const user = await apiUser();
  const q = new URL(req.url).searchParams.get("q")?.trim();
  const rows = await db
    .select({ id: schema.clients.id, company: schema.clients.company, contactName: schema.clients.contactName })
    .from(schema.clients)
    .where(and(clientScope(user), q ? or(ilike(schema.clients.company, `%${q}%`), ilike(schema.clients.contactName, `%${q}%`)) : undefined))
    .orderBy(asc(schema.clients.company))
    .limit(200);
  return { items: rows };
});

export const POST = route(async (req) => {
  const user = await apiUser("clients.edit");
  const data = await body(req, ClientInput);
  const [c] = await db
    .insert(schema.clients)
    .values({ ...data, ownerId: data.ownerId ?? user.id, createdBy: user.id })
    .returning();
  await logActivity({ userId: user.id, entityType: "client", entityId: c!.id, action: "created", summary: `cadastrou o cliente ${c!.company}` });
  await notify({ userId: c!.ownerId, actorId: user.id, type: "client_assigned", title: `Novo cliente atribuído: ${c!.company}`, body: `${user.name} definiu você como responsável.`, link: `/clientes/${c!.id}` });
  return { client: c };
});
