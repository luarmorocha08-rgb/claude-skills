import { and, asc, desc, eq, gte, ilike, lte, or } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { clientScope, deliveryScope, isUuid } from "@/lib/access";
import { getCatalog, getTeam } from "@/lib/queries/lookups";
import { ServicesView } from "./ServicesView";

export const metadata = { title: "Serviços" };

export default async function ServicesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const q = sp.q?.trim();
  const statuses = ["nao_iniciado", "em_andamento", "em_revisao", "entregue", "cancelado"] as const;
  const status = statuses.find((s) => s === sp.status);
  const validDate = (s?: string) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : undefined);
  const from = validDate(sp.from);
  const to = validDate(sp.to);

  const where = and(
    deliveryScope(user),
    q ? or(ilike(schema.deliveries.title, `%${q}%`), ilike(schema.clients.company, `%${q}%`)) : undefined,
    sp.client && isUuid(sp.client) ? eq(schema.deliveries.clientId, sp.client) : undefined,
    sp.category && isUuid(sp.category) ? eq(schema.deliveries.categoryId, sp.category) : undefined,
    sp.owner && isUuid(sp.owner) ? eq(schema.deliveries.ownerId, sp.owner) : undefined,
    status ? eq(schema.deliveries.status, status) : undefined,
    from ? gte(schema.deliveries.createdAt, new Date(from + "T00:00:00")) : undefined,
    to ? lte(schema.deliveries.createdAt, new Date(to + "T23:59:59")) : undefined,
  );

  const [rows, clients, catalog, team] = await Promise.all([
    db
      .select({
        id: schema.deliveries.id,
        clientId: schema.deliveries.clientId,
        catalogId: schema.deliveries.catalogId,
        categoryId: schema.deliveries.categoryId,
        title: schema.deliveries.title,
        description: schema.deliveries.description,
        startDate: schema.deliveries.startDate,
        endDate: schema.deliveries.endDate,
        ownerId: schema.deliveries.ownerId,
        valueCents: schema.deliveries.valueCents,
        status: schema.deliveries.status,
        links: schema.deliveries.links,
        internalNotes: schema.deliveries.internalNotes,
        position: schema.deliveries.position,
        updatedAt: schema.deliveries.updatedAt,
        company: schema.clients.company,
        categoryName: schema.serviceCategories.name,
        categoryColor: schema.serviceCategories.color,
        ownerName: schema.users.name,
        ownerAvatar: schema.users.avatarUrl,
      })
      .from(schema.deliveries)
      .innerJoin(schema.clients, eq(schema.clients.id, schema.deliveries.clientId))
      .leftJoin(schema.serviceCategories, eq(schema.serviceCategories.id, schema.deliveries.categoryId))
      .leftJoin(schema.users, eq(schema.users.id, schema.deliveries.ownerId))
      .where(where)
      .orderBy(asc(schema.deliveries.position), desc(schema.deliveries.updatedAt))
      .limit(800),
    db.select({ id: schema.clients.id, company: schema.clients.company }).from(schema.clients).where(clientScope(user)).orderBy(asc(schema.clients.company)),
    getCatalog(),
    getTeam(),
  ]);

  return (
    <ServicesView
      rows={rows.map((r) => ({ ...r, updatedAt: r.updatedAt.toISOString() }))}
      clients={clients}
      catalog={catalog.map((c) => ({ id: c.id, name: c.name, color: c.color, services: c.services.map((s) => ({ id: s.id, name: s.name, active: s.active })) }))}
      team={team}
      filters={{ q: q ?? "", client: sp.client ?? "", category: sp.category ?? "", owner: sp.owner ?? "", status: status ?? "", from: from ?? "", to: to ?? "" }}
      openNew={sp.novo === "1"}
      defaultClientId={sp.cliente}
      initialView={sp.view === "lista" ? "list" : "board"}
    />
  );
}
