import { and, count, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { aiConfigured } from "@/lib/ai";
import { ToolsHub } from "./ToolsHub";

export const metadata = { title: "Ferramentas" };

export default async function ToolsPage() {
  const user = await requireUser("tools.view");
  const [segments, clientCounts, favs, recent, tpl, stratCounts] = await Promise.all([
    db
      .select({
        id: schema.segments.id,
        slug: schema.segments.slug,
        name: schema.segments.name,
        icon: schema.segments.icon,
        tagline: schema.segments.tagline,
        marketSize: schema.segments.marketSize,
      })
      .from(schema.segments)
      .orderBy(schema.segments.sort, schema.segments.name),
    db.select({ segmentId: schema.clients.segmentId, n: count() }).from(schema.clients).groupBy(schema.clients.segmentId),
    db.select({ entityId: schema.favorites.entityId }).from(schema.favorites).where(and(eq(schema.favorites.userId, user.id), eq(schema.favorites.entityType, "segment"))),
    db
      .select({ id: schema.diagnostics.id, companyName: schema.diagnostics.companyName, createdAt: schema.diagnostics.createdAt, source: schema.diagnostics.source, segmentName: schema.segments.name })
      .from(schema.diagnostics)
      .leftJoin(schema.segments, eq(schema.segments.id, schema.diagnostics.segmentId))
      .where(eq(schema.diagnostics.userId, user.id))
      .orderBy(desc(schema.diagnostics.createdAt))
      .limit(4),
    db.select({ n: count() }).from(schema.templates),
    db.select({ segmentId: schema.strategies.segmentId, n: count() }).from(schema.strategies).groupBy(schema.strategies.segmentId),
  ]);
  const sc = new Map(stratCounts.map((c) => [c.segmentId, c.n]));
  const cc = new Map(clientCounts.map((c) => [c.segmentId, c.n]));
  const fav = new Set(favs.map((f) => f.entityId));
  return (
    <ToolsHub
      segments={segments.map((s) => ({ ...s, clients: cc.get(s.id) ?? 0, strategies: sc.get(s.id) ?? 0, favorite: fav.has(s.id) }))}
      recent={recent.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }))}
      templateCount={tpl[0]?.n ?? 0}
      aiReady={aiConfigured()}
    />
  );
}
