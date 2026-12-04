import { and, desc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { clientScope, isUuid } from "@/lib/access";
import { getSegmentOptions, getTeam } from "@/lib/queries/lookups";
import { ClientProfile } from "./ClientProfile";

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const [client] = await db.select().from(schema.clients).where(and(eq(schema.clients.id, id), clientScope(user)));
  if (!client) notFound();

  const [segment, owner, deliveries, interactions, team, segments] = await Promise.all([
    client.segmentId ? db.select().from(schema.segments).where(eq(schema.segments.id, client.segmentId)).then((r) => r[0] ?? null) : null,
    client.ownerId ? db.select({ name: schema.users.name, avatarUrl: schema.users.avatarUrl, title: schema.users.title }).from(schema.users).where(eq(schema.users.id, client.ownerId)).then((r) => r[0] ?? null) : null,
    db
      .select({
        id: schema.deliveries.id,
        title: schema.deliveries.title,
        status: schema.deliveries.status,
        startDate: schema.deliveries.startDate,
        endDate: schema.deliveries.endDate,
        valueCents: schema.deliveries.valueCents,
        deliveredAt: schema.deliveries.deliveredAt,
        createdAt: schema.deliveries.createdAt,
        categoryName: schema.serviceCategories.name,
        categoryColor: schema.serviceCategories.color,
        ownerName: schema.users.name,
        ownerAvatar: schema.users.avatarUrl,
      })
      .from(schema.deliveries)
      .leftJoin(schema.serviceCategories, eq(schema.serviceCategories.id, schema.deliveries.categoryId))
      .leftJoin(schema.users, eq(schema.users.id, schema.deliveries.ownerId))
      .where(eq(schema.deliveries.clientId, client.id))
      .orderBy(desc(schema.deliveries.createdAt)),
    db
      .select({
        id: schema.clientInteractions.id,
        type: schema.clientInteractions.type,
        content: schema.clientInteractions.content,
        happenedAt: schema.clientInteractions.happenedAt,
        userId: schema.clientInteractions.userId,
        userName: schema.users.name,
        userAvatar: schema.users.avatarUrl,
      })
      .from(schema.clientInteractions)
      .leftJoin(schema.users, eq(schema.users.id, schema.clientInteractions.userId))
      .where(eq(schema.clientInteractions.clientId, client.id))
      .orderBy(desc(schema.clientInteractions.happenedAt)),
    getTeam(),
    getSegmentOptions(),
  ]);

  const iso = (d: Date | null) => (d ? d.toISOString() : null);
  return (
    <ClientProfile
      client={{ ...client, createdAt: client.createdAt.toISOString(), updatedAt: client.updatedAt.toISOString() }}
      segment={segment ? { name: segment.name, icon: segment.icon, slug: segment.slug } : null}
      owner={owner}
      deliveries={deliveries.map((d) => ({ ...d, deliveredAt: iso(d.deliveredAt), createdAt: d.createdAt.toISOString() }))}
      interactions={interactions.map((i) => ({ ...i, happenedAt: i.happenedAt.toISOString() }))}
      team={team}
      segments={segments}
      currentUserId={user.id}
      isAdmin={user.isAdmin}
    />
  );
}
