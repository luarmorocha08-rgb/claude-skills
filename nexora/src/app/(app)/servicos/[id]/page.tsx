import { and, asc, desc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { clientScope, deliveryScope, isUuid } from "@/lib/access";
import { getCatalog, getTeam } from "@/lib/queries/lookups";
import { DeliveryDetail } from "./DeliveryDetail";

export const metadata = { title: "Serviço" };

export default async function DeliveryPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const [d] = await db
    .select({
      delivery: schema.deliveries,
      company: schema.clients.company,
      categoryName: schema.serviceCategories.name,
      categoryColor: schema.serviceCategories.color,
      catalogName: schema.serviceCatalog.name,
    })
    .from(schema.deliveries)
    .innerJoin(schema.clients, eq(schema.clients.id, schema.deliveries.clientId))
    .leftJoin(schema.serviceCategories, eq(schema.serviceCategories.id, schema.deliveries.categoryId))
    .leftJoin(schema.serviceCatalog, eq(schema.serviceCatalog.id, schema.deliveries.catalogId))
    .where(and(eq(schema.deliveries.id, id), deliveryScope(user)));
  if (!d) notFound();

  const [comments, attachments, history, team, clients, catalog] = await Promise.all([
    db
      .select({ id: schema.deliveryComments.id, content: schema.deliveryComments.content, createdAt: schema.deliveryComments.createdAt, userId: schema.deliveryComments.userId, userName: schema.users.name, userAvatar: schema.users.avatarUrl })
      .from(schema.deliveryComments)
      .leftJoin(schema.users, eq(schema.users.id, schema.deliveryComments.userId))
      .where(eq(schema.deliveryComments.deliveryId, id))
      .orderBy(asc(schema.deliveryComments.createdAt)),
    db
      .select({ id: schema.attachments.id, filename: schema.attachments.filename, mime: schema.attachments.mime, size: schema.attachments.size, createdAt: schema.attachments.createdAt, uploadedBy: schema.attachments.uploadedBy, userName: schema.users.name })
      .from(schema.attachments)
      .leftJoin(schema.users, eq(schema.users.id, schema.attachments.uploadedBy))
      .where(eq(schema.attachments.deliveryId, id))
      .orderBy(desc(schema.attachments.createdAt)),
    db
      .select({ id: schema.activities.id, action: schema.activities.action, summary: schema.activities.summary, createdAt: schema.activities.createdAt, userName: schema.users.name, userAvatar: schema.users.avatarUrl })
      .from(schema.activities)
      .leftJoin(schema.users, eq(schema.users.id, schema.activities.userId))
      .where(and(eq(schema.activities.entityType, "delivery"), eq(schema.activities.entityId, id)))
      .orderBy(desc(schema.activities.createdAt))
      .limit(50),
    getTeam(),
    db.select({ id: schema.clients.id, company: schema.clients.company }).from(schema.clients).where(clientScope(user)).orderBy(asc(schema.clients.company)),
    getCatalog(),
  ]);

  const owner = team.find((t) => t.id === d.delivery.ownerId) ?? null;
  const { deliveredAt, createdAt, updatedAt, ...rest } = d.delivery;
  return (
    <DeliveryDetail
      delivery={{ ...rest, deliveredAt: deliveredAt?.toISOString() ?? null, createdAt: createdAt.toISOString(), updatedAt: updatedAt.toISOString(), company: d.company, categoryName: d.categoryName, categoryColor: d.categoryColor, catalogName: d.catalogName }}
      owner={owner ? { name: owner.name, avatarUrl: owner.avatarUrl ?? null } : null}
      comments={comments.map((c) => ({ ...c, createdAt: c.createdAt.toISOString() }))}
      attachments={attachments.map((a) => ({ ...a, createdAt: a.createdAt.toISOString() }))}
      history={history.map((h) => ({ ...h, createdAt: h.createdAt.toISOString() }))}
      team={team}
      clients={clients}
      catalog={catalog.map((c) => ({ id: c.id, name: c.name, color: c.color, services: c.services.map((s) => ({ id: s.id, name: s.name, active: s.active })) }))}
      currentUserId={user.id}
      isAdmin={user.isAdmin}
    />
  );
}
