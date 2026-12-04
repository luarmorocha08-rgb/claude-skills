import { desc, eq, sql } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { isUuid } from "@/lib/access";
import { can } from "@/lib/permissions";
import { MemberProfile } from "./MemberProfile";

export default async function MemberPage({ params }: { params: Promise<{ id: string }> }) {
  const viewer = await requireUser("team.view");
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const [m] = await db
    .select({ id: schema.users.id, name: schema.users.name, email: schema.users.email, title: schema.users.title, avatarUrl: schema.users.avatarUrl, phone: schema.users.phone, joinedAt: schema.users.joinedAt, monthlyGoal: schema.users.monthlyGoal, active: schema.users.active, roleName: schema.roles.name })
    .from(schema.users)
    .innerJoin(schema.roles, eq(schema.roles.id, schema.users.roleId))
    .where(eq(schema.users.id, id));
  if (!m) notFound();
  const self = viewer.id === id;
  const seeDeliveries = self || can(viewer.permissions, "services.view_all");
  const seeClients = self || can(viewer.permissions, "clients.view_all");

  const [stats, monthly, deliveries, clients, activity] = await Promise.all([
    db.execute<{ delivered_month: number; delivered_total: number; in_progress: number; clients: number; won_month: number; revenue: number }>(sql`
      select
        (select count(*)::int from deliveries where owner_id = ${id} and status = 'entregue' and delivered_at >= date_trunc('month', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo') as delivered_month,
        (select count(*)::int from deliveries where owner_id = ${id} and status = 'entregue') as delivered_total,
        (select count(*)::int from deliveries where owner_id = ${id} and status in ('em_andamento','em_revisao')) as in_progress,
        (select count(*)::int from clients where owner_id = ${id}) as clients,
        (select count(*)::int from clients where owner_id = ${id} and created_at >= date_trunc('month', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo') as won_month,
        (select coalesce(sum(value_cents), 0)::bigint from deliveries where owner_id = ${id} and status = 'entregue') as revenue`),
    db.execute<{ month: string; n: number }>(sql`
      select to_char(m, 'YYYY-MM') as month, (select count(*)::int from deliveries d where d.owner_id = ${id} and d.status = 'entregue'
        and (d.delivered_at at time zone 'America/Sao_Paulo') >= m and (d.delivered_at at time zone 'America/Sao_Paulo') < m + interval '1 month') as n
      from generate_series(date_trunc('month', now() at time zone 'America/Sao_Paulo') - interval '5 months', date_trunc('month', now() at time zone 'America/Sao_Paulo'), interval '1 month') m`),
    seeDeliveries
      ? db.select({ id: schema.deliveries.id, title: schema.deliveries.title, status: schema.deliveries.status, company: schema.clients.company, updatedAt: schema.deliveries.updatedAt }).from(schema.deliveries).innerJoin(schema.clients, eq(schema.clients.id, schema.deliveries.clientId)).where(eq(schema.deliveries.ownerId, id)).orderBy(desc(schema.deliveries.updatedAt)).limit(8)
      : Promise.resolve([]),
    seeClients ? db.select({ id: schema.clients.id, company: schema.clients.company, status: schema.clients.status }).from(schema.clients).where(eq(schema.clients.ownerId, id)).orderBy(desc(schema.clients.updatedAt)).limit(8) : Promise.resolve([]),
    db.select({ id: schema.activities.id, summary: schema.activities.summary, createdAt: schema.activities.createdAt }).from(schema.activities).where(eq(schema.activities.userId, id)).orderBy(desc(schema.activities.createdAt)).limit(10),
  ]);
  const s = [...stats][0]!;
  return (
    <MemberProfile
      member={m}
      stats={{ deliveredMonth: s.delivered_month, deliveredTotal: s.delivered_total, inProgress: s.in_progress, clients: s.clients, wonMonth: s.won_month, revenueCents: Number(s.revenue) }}
      monthly={[...monthly].map((r) => ({ month: r.month, n: r.n }))}
      deliveries={deliveries.map((d) => ({ ...d, updatedAt: d.updatedAt.toISOString() }))}
      clients={clients}
      activity={activity.map((a) => ({ ...a, createdAt: a.createdAt.toISOString() }))}
      canSee={{ deliveries: seeDeliveries, clients: seeClients }}
      self={self}
    />
  );
}
