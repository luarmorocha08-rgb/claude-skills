import { and, asc, desc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { clientScope } from "@/lib/access";
import { SegmentView } from "./SegmentView";

export default async function SegmentPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ tab?: string }> }) {
  const user = await requireUser("tools.view");
  const { slug } = await params;
  const { tab } = await searchParams;
  if (slug === "diagnostico") notFound();
  const [segment] = await db.select().from(schema.segments).where(eq(schema.segments.slug, slug));
  if (!segment) notFound();
  const [strategies, favs, clients, templates] = await Promise.all([
    db.select({ id: schema.strategies.id, section: schema.strategies.section, title: schema.strategies.title, content: schema.strategies.content }).from(schema.strategies).where(eq(schema.strategies.segmentId, segment.id)).orderBy(asc(schema.strategies.sort), asc(schema.strategies.createdAt)),
    db.select({ entityId: schema.favorites.entityId }).from(schema.favorites).where(eq(schema.favorites.userId, user.id)),
    db.select({ id: schema.clients.id, company: schema.clients.company, status: schema.clients.status }).from(schema.clients).where(and(eq(schema.clients.segmentId, segment.id), clientScope(user))).orderBy(desc(schema.clients.updatedAt)).limit(6),
    db.select({ id: schema.templates.id, title: schema.templates.title, channel: schema.templates.channel }).from(schema.templates).where(eq(schema.templates.segmentId, segment.id)).limit(6),
  ]);
  const fav = new Set(favs.map((f) => f.entityId));
  return (
    <SegmentView
      segment={{ id: segment.id, slug: segment.slug, name: segment.name, icon: segment.icon, tagline: segment.tagline, overview: segment.overview, marketSize: segment.marketSize }}
      strategies={strategies.map((s) => ({ ...s, favorite: fav.has(s.id) }))}
      clients={clients}
      templates={templates}
      initialTab={tab}
    />
  );
}
