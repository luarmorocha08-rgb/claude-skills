import { and, asc, eq, isNull, or } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { getSegmentOptions } from "@/lib/queries/lookups";
import { TemplatesView } from "./TemplatesView";

export const metadata = { title: "Estratégias" };

export default async function StrategiesPage({ searchParams }: { searchParams: Promise<{ canal?: string }> }) {
  const user = await requireUser("tools.view");
  const { canal } = await searchParams;
  const [rows, favs, segments] = await Promise.all([
    db
      .select({
        id: schema.templates.id,
        channel: schema.templates.channel,
        segmentId: schema.templates.segmentId,
        title: schema.templates.title,
        content: schema.templates.content,
        ownerId: schema.templates.ownerId,
        shared: schema.templates.shared,
        ownerName: schema.users.name,
        segmentName: schema.segments.name,
      })
      .from(schema.templates)
      .leftJoin(schema.users, eq(schema.users.id, schema.templates.ownerId))
      .leftJoin(schema.segments, eq(schema.segments.id, schema.templates.segmentId))
      .where(or(isNull(schema.templates.ownerId), eq(schema.templates.ownerId, user.id), eq(schema.templates.shared, true)))
      .orderBy(asc(schema.templates.channel), asc(schema.templates.createdAt)),
    db.select({ entityId: schema.favorites.entityId }).from(schema.favorites).where(and(eq(schema.favorites.userId, user.id), eq(schema.favorites.entityType, "template"))),
    getSegmentOptions(),
  ]);
  const fav = new Set(favs.map((f) => f.entityId));
  return <TemplatesView templates={rows.map((r) => ({ ...r, favorite: fav.has(r.id) }))} segments={segments} initialChannel={canal} />;
}
