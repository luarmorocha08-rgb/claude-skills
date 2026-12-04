import "server-only";
import { and, eq, or, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";
import { HttpError, type SessionUser } from "./auth";
import { can } from "./permissions";

export function clientScope(user: SessionUser): SQL | undefined {
  if (can(user.permissions, "clients.view_all")) return undefined;
  return or(eq(schema.clients.ownerId, user.id), eq(schema.clients.createdBy, user.id));
}

export function deliveryScope(user: SessionUser): SQL | undefined {
  if (can(user.permissions, "services.view_all")) return undefined;
  return or(eq(schema.deliveries.ownerId, user.id), eq(schema.deliveries.createdBy, user.id));
}

export async function loadClient(user: SessionUser, id: string) {
  const [c] = await db.select().from(schema.clients).where(and(eq(schema.clients.id, id), clientScope(user))).limit(1);
  if (!c) throw new HttpError(404, "Cliente não encontrado.");
  return c;
}

export async function loadDelivery(user: SessionUser, id: string) {
  const [d] = await db.select().from(schema.deliveries).where(and(eq(schema.deliveries.id, id), deliveryScope(user))).limit(1);
  if (!d) throw new HttpError(404, "Serviço não encontrado.");
  return d;
}

export const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
