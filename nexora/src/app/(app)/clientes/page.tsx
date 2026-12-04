import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { clientScope } from "@/lib/access";
import { getSegmentOptions, getTeam } from "@/lib/queries/lookups";
import { ClientsView } from "./ClientsView";

export const metadata = { title: "Clientes" };

export default async function ClientsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const q = sp.q?.trim();
  const statuses = ["lead", "negociacao", "ativo", "inativo", "perdido"] as const;
  const status = statuses.find((s) => s === sp.status);
  const where = and(
    clientScope(user),
    q ? or(ilike(schema.clients.company, `%${q}%`), ilike(schema.clients.contactName, `%${q}%`), ilike(schema.clients.email, `%${q}%`)) : undefined,
    sp.segment ? eq(schema.clients.segmentId, sp.segment) : undefined,
    sp.owner ? eq(schema.clients.ownerId, sp.owner) : undefined,
    status ? eq(schema.clients.status, status) : undefined,
  );
  const [rows, team, segments, counts] = await Promise.all([
    db
      .select({
        id: schema.clients.id,
        company: schema.clients.company,
        contactName: schema.clients.contactName,
        phone: schema.clients.phone,
        whatsapp: schema.clients.whatsapp,
        email: schema.clients.email,
        address: schema.clients.address,
        city: schema.clients.city,
        status: schema.clients.status,
        notes: schema.clients.notes,
        segmentId: schema.clients.segmentId,
        ownerId: schema.clients.ownerId,
        createdAt: schema.clients.createdAt,
        segmentName: schema.segments.name,
        segmentIcon: schema.segments.icon,
        ownerName: schema.users.name,
        ownerAvatar: schema.users.avatarUrl,
        services: sql<number>`(select count(*)::int from deliveries d where d.client_id = "clients"."id")`,
        delivered: sql<number>`(select count(*)::int from deliveries d where d.client_id = "clients"."id" and d.status = 'entregue')`,
      })
      .from(schema.clients)
      .leftJoin(schema.segments, eq(schema.segments.id, schema.clients.segmentId))
      .leftJoin(schema.users, eq(schema.users.id, schema.clients.ownerId))
      .where(where)
      .orderBy(desc(schema.clients.createdAt))
      .limit(500),
    getTeam(),
    getSegmentOptions(),
    db.select({ status: schema.clients.status, n: sql<number>`count(*)::int` }).from(schema.clients).where(clientScope(user)).groupBy(schema.clients.status),
  ]);
  return (
    <ClientsView
      rows={rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }))}
      team={team}
      segments={segments}
      counts={Object.fromEntries(counts.map((c) => [c.status, c.n]))}
      filters={{ q: q ?? "", segment: sp.segment ?? "", owner: sp.owner ?? "", status: status ?? "" }}
      openNew={sp.novo === "1"}
      prefill={sp.novo === "1" ? { company: sp.empresa?.slice(0, 160), segmentId: sp.segmento && /^[0-9a-f-]{36}$/i.test(sp.segmento) ? sp.segmento : undefined } : undefined}
    />
  );
}
