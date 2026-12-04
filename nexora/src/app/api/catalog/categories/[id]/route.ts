import { count, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser, HttpError } from "@/lib/auth";
import { body, notFound, route } from "@/lib/api";
import { isUuid } from "@/lib/access";
import { CategoryInput } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = route<Ctx>(async (req, { params }) => {
  await apiUser("catalog.manage");
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const input = await body(req, CategoryInput);
  const [category] = await db.update(schema.serviceCategories).set(input).where(eq(schema.serviceCategories.id, id)).returning();
  if (!category) notFound();
  return { category };
});

export const DELETE = route<Ctx>(async (_req, { params }) => {
  await apiUser("catalog.manage");
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const [{ n }] = await db.select({ n: count() }).from(schema.deliveries).where(eq(schema.deliveries.categoryId, id));
  if (n > 0) throw new HttpError(422, `Esta categoria tem ${n} serviço(s) registrado(s). Mova-os para outra categoria antes de excluir.`);
  await db.delete(schema.serviceCatalog).where(eq(schema.serviceCatalog.categoryId, id));
  const r = await db.delete(schema.serviceCategories).where(eq(schema.serviceCategories.id, id)).returning({ id: schema.serviceCategories.id });
  if (!r.length) notFound();
  return { ok: true };
});
