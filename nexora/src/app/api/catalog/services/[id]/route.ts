import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth";
import { body, notFound, route } from "@/lib/api";
import { isUuid } from "@/lib/access";
import { CatalogPatch } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = route<Ctx>(async (req, { params }) => {
  await apiUser("catalog.manage");
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const input = await body(req, CatalogPatch);
  const [service] = await db.update(schema.serviceCatalog).set(input).where(eq(schema.serviceCatalog.id, id)).returning();
  if (!service) notFound();
  return { service };
});

/** Deliveries keep their category; their catalog link is cleared (FK on delete set null). */
export const DELETE = route<Ctx>(async (_req, { params }) => {
  await apiUser("catalog.manage");
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const r = await db.delete(schema.serviceCatalog).where(eq(schema.serviceCatalog.id, id)).returning({ id: schema.serviceCatalog.id });
  if (!r.length) notFound();
  return { ok: true };
});
