import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import type { SessionUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { previousRange, type Period } from "@/lib/period";

const TZ = "America/Sao_Paulo";

type Row = Record<string, unknown>;
const q = async <T extends Row>(query: ReturnType<typeof sql>) => (await db.execute(query)) as unknown as T[];
const num = (v: unknown) => Number(v ?? 0);

export async function getDashboard(user: SessionUser, period: Period, scope: "team" | "me") {
  const teamView = scope === "team" && can(user.permissions, "dashboard.team");
  const ownerFilter = (col: string) => (teamView ? sql`true` : sql`${sql.raw(col)} = ${user.id}`);
  const prev = previousRange(period);
  const from = period.from.toISOString();
  const to = period.to.toISOString();
  const prevFrom = prev.from.toISOString();
  const prevTo = prev.to.toISOString();

  const [kpi] = await q<Row>(sql`
    select
      (select count(*) from clients where ${ownerFilter("owner_id")}) as total_clients,
      (select count(*) from clients where status = 'ativo' and ${ownerFilter("owner_id")}) as active_clients,
      (select count(*) from clients where created_at between ${from} and ${to} and ${ownerFilter("owner_id")}) as new_clients,
      (select count(*) from clients where created_at between ${prevFrom} and ${prevTo} and ${ownerFilter("owner_id")}) as new_clients_prev,
      (select count(*) from deliveries where status = 'entregue' and delivered_at between ${from} and ${to} and ${ownerFilter("owner_id")}) as delivered,
      (select count(*) from deliveries where status = 'entregue' and delivered_at between ${prevFrom} and ${prevTo} and ${ownerFilter("owner_id")}) as delivered_prev,
      (select count(*) from deliveries where status in ('em_andamento','em_revisao') and ${ownerFilter("owner_id")}) as in_progress,
      (select count(*) from deliveries where status = 'nao_iniciado' and ${ownerFilter("owner_id")}) as pending,
      (select coalesce(sum(value_cents),0) from deliveries where status = 'entregue' and delivered_at between ${from} and ${to} and ${ownerFilter("owner_id")}) as revenue
  `);

  const bucket = sql.raw(`'${period.bucket}'`);
  const step = sql.raw(`'1 ${period.bucket}'`);
  const series = await q<{ bucket: string; delivered: number; clients: number }>(sql`
    with b as (
      select generate_series(date_trunc(${bucket}, (${from}::timestamptz at time zone ${TZ})), date_trunc(${bucket}, (${to}::timestamptz at time zone ${TZ})), ${step}::interval) as bucket
    )
    select to_char(b.bucket, 'YYYY-MM-DD') as bucket,
      (select count(*) from deliveries d where d.status = 'entregue' and date_trunc(${bucket}, d.delivered_at at time zone ${TZ}) = b.bucket and ${ownerFilter("d.owner_id")}) as delivered,
      (select count(*) from clients c where date_trunc(${bucket}, c.created_at at time zone ${TZ}) = b.bucket and ${ownerFilter("c.owner_id")}) as clients
    from b order by b.bucket
  `);

  const [{ base }] = await q<{ base: number }>(sql`select count(*) as base from clients where created_at < ${from} and ${ownerFilter("owner_id")}`);
  let running = num(base);
  const growth = series.map((s) => ({ bucket: s.bucket, total: (running += num(s.clients)), added: num(s.clients) }));

  const byCategory = await q<{ name: string; color: string; total: number }>(sql`
    select coalesce(c.name, 'Sem categoria') as name, coalesce(c.color, '#5f6b66') as color, count(*) as total
    from deliveries d left join service_categories c on c.id = d.category_id
    where d.status <> 'cancelado' and d.created_at between ${from} and ${to} and ${ownerFilter("d.owner_id")}
    group by c.name, c.color, c.sort order by total desc
  `);

  const byStatus = await q<{ status: string; total: number }>(sql`
    select status, count(*) as total from deliveries where ${ownerFilter("owner_id")} group by status
  `);

  const activity = await q<{ id: string; summary: string; created_at: string; entity_type: string; entity_id: string | null; user_name: string | null; avatar_url: string | null }>(sql`
    select a.id, a.summary, a.created_at, a.entity_type, a.entity_id, u.name as user_name, u.avatar_url
    from activities a left join users u on u.id = a.user_id
    where ${teamView ? sql`true` : sql`a.user_id = ${user.id}`}
    order by a.created_at desc limit 9
  `);

  const latestClients = await q<{ id: string; company: string; status: string; created_at: string; segment: string | null; owner: string | null }>(sql`
    select c.id, c.company, c.status, c.created_at, s.name as segment, u.name as owner
    from clients c left join segments s on s.id = c.segment_id left join users u on u.id = c.owner_id
    where ${ownerFilter("c.owner_id")} order by c.created_at desc limit 5
  `);

  const attention = await q<{ id: string; title: string; status: string; end_date: string | null; company: string; owner: string | null; overdue: boolean }>(sql`
    select d.id, d.title, d.status, d.end_date, c.company, u.name as owner, (d.end_date < current_date) as overdue
    from deliveries d join clients c on c.id = d.client_id left join users u on u.id = d.owner_id
    where d.status in ('nao_iniciado','em_andamento','em_revisao') and ${ownerFilter("d.owner_id")}
      and (d.status = 'em_revisao' or (d.end_date is not null and d.end_date <= current_date + 3))
    order by d.end_date asc nulls last limit 6
  `);

  const ranking = await q<{ id: string; name: string; avatar_url: string | null; title: string | null; delivered: number; clients: number; revenue: number }>(sql`
    select u.id, u.name, u.avatar_url, u.title,
      (select count(*) from deliveries d where d.owner_id = u.id and d.status = 'entregue' and d.delivered_at between ${from} and ${to}) as delivered,
      (select count(*) from clients c where c.owner_id = u.id and c.created_at between ${from} and ${to}) as clients,
      (select coalesce(sum(value_cents),0) from deliveries d where d.owner_id = u.id and d.status = 'entregue' and d.delivered_at between ${from} and ${to}) as revenue
    from users u where u.active = true
    order by delivered desc, clients desc, u.name asc limit 6
  `);

  const [goalsRow] = await q<{ value: { monthlyDeliveries: number; monthlyClients: number } }>(sql`select value from settings where key = 'goals'`);
  const [month] = await q<Row>(sql`
    select
      (select count(*) from deliveries where status = 'entregue' and delivered_at >= date_trunc('month', now() at time zone ${TZ}) at time zone ${TZ}) as team_delivered,
      (select count(*) from clients where created_at >= date_trunc('month', now() at time zone ${TZ}) at time zone ${TZ}) as team_clients,
      (select count(*) from deliveries where owner_id = ${user.id} and status = 'entregue' and delivered_at >= date_trunc('month', now() at time zone ${TZ}) at time zone ${TZ}) as my_delivered,
      (select monthly_goal from users where id = ${user.id}) as my_goal,
      (select count(*) from deliveries where owner_id = ${user.id} and status in ('em_andamento','em_revisao','nao_iniciado')) as my_open,
      (select count(*) from clients where owner_id = ${user.id}) as my_clients
  `);

  const pct = (a: number, b: number) => (b === 0 ? (a > 0 ? 100 : 0) : Math.round(((a - b) / b) * 100));

  return {
    teamView,
    kpis: {
      totalClients: num(kpi!.total_clients),
      activeClients: num(kpi!.active_clients),
      newClients: num(kpi!.new_clients),
      newClientsDelta: pct(num(kpi!.new_clients), num(kpi!.new_clients_prev)),
      delivered: num(kpi!.delivered),
      deliveredDelta: pct(num(kpi!.delivered), num(kpi!.delivered_prev)),
      inProgress: num(kpi!.in_progress),
      pending: num(kpi!.pending),
      revenue: num(kpi!.revenue),
    },
    series: series.map((s) => ({ bucket: s.bucket, delivered: num(s.delivered) })),
    growth,
    byCategory: byCategory.map((c) => ({ name: c.name, color: c.color, total: num(c.total) })),
    byStatus: Object.fromEntries(byStatus.map((s) => [s.status, num(s.total)])) as Record<string, number>,
    activity,
    latestClients,
    attention,
    ranking: ranking.map((r) => ({ ...r, delivered: num(r.delivered), clients: num(r.clients), revenue: num(r.revenue), score: num(r.delivered) * 10 + num(r.clients) * 5 })),
    goals: {
      teamDelivered: num(month!.team_delivered),
      teamDeliveredGoal: goalsRow?.value.monthlyDeliveries ?? 20,
      teamClients: num(month!.team_clients),
      teamClientsGoal: goalsRow?.value.monthlyClients ?? 10,
      myDelivered: num(month!.my_delivered),
      myGoal: num(month!.my_goal),
      myOpen: num(month!.my_open),
      myClients: num(month!.my_clients),
    },
  };
}

export type DashboardData = Awaited<ReturnType<typeof getDashboard>>;
