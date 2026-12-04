import "server-only";
import { and, asc, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import type { SegmentContext } from "@/lib/diagnostic";

export async function getSegmentContext(segmentId: string): Promise<(SegmentContext & { id: string }) | null> {
  const [seg] = await db.select({ id: schema.segments.id, name: schema.segments.name }).from(schema.segments).where(eq(schema.segments.id, segmentId));
  if (!seg) return null;
  const rows = await db
    .select({ section: schema.strategies.section, title: schema.strategies.title, content: schema.strategies.content })
    .from(schema.strategies)
    .where(and(eq(schema.strategies.segmentId, segmentId), inArray(schema.strategies.section, ["abordagem", "argumentos", "servicos"])))
    .orderBy(asc(schema.strategies.sort));
  const pick = (s: string, f: (r: (typeof rows)[number]) => string) => rows.filter((r) => r.section === s).map(f);
  return {
    id: seg.id,
    name: seg.name,
    approach: pick("abordagem", (r) => `${r.title}: ${r.content}`),
    arguments: pick("argumentos", (r) => r.content),
    services: pick("servicos", (r) => r.title),
  };
}

export async function getCatalogNames() {
  const rows = await db.select({ name: schema.serviceCatalog.name }).from(schema.serviceCatalog).where(eq(schema.serviceCatalog.active, true));
  return rows.map((r) => r.name);
}
