import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import type { Period } from "@/lib/period";

const TZ = "America/Sao_Paulo";
type Row = Record<string, unknown>;
const q = async <T extends Row>(query: ReturnType<typeof sql>) => (await db.execute(query)) as unknown as T[];
const num = (v: unknown) => Number(v ?? 0);

export type ReportFilters = { ownerId?: string; categoryId?: string };

export async function getReport(period: Period, f: ReportFilters = {}) {
  const from = period.from.toISOString();
  const to = period.to.toISOString();
  const own = (col: string) => (f.ownerId ? sql`${sql.raw(col)} = ${f.ownerId}` : sql`true`);
  const cat = (col: string) => (f.categoryId ? sql`${sql.raw(col)} = ${f.categoryId}` : sql`true`);
  const bucket = sql.raw(`'${period.bucket}'`);
  const step = sql.raw(`'1 ${period.bucket}'`);

  const [[k], series, byCategory, bySegment, people, inProgress, history] = await Promise.all([
    q<Row>(sql`
      select
        (select count(*) from deliveries where status = 'entregue' and delivered_at between ${from} and ${to} and ${own("owner_id")} and ${cat("category_id")}) as delivered,
        (select count(*) from deliveries where created_at between ${from} and ${to} and ${own("owner_id")} and ${cat("category_id")}) as registered,
        (select count(*) from clients where created_at between ${from} and ${to} and ${own("owner_id")}) as clients_won,
        (select count(*) from deliveries where status in ('em_andamento','em_revisao') and ${own("owner_id")} and ${cat("category_id")}) as in_progress,
        (select coalesce(sum(value_cents),0) from deliveries where status = 'entregue' and delivered_at between ${from} and ${to} and ${own("owner_id")} and ${cat("category_id")}) as revenue,
        (select count(*) from deliveries where status = 'cancelado' and updated_at between ${from} and ${to} and ${own("owner_id")} and ${cat("category_id")}) as cancelled`),
    q<{ bucket: string; delivered: number; clients: number }>(sql`
      with b as (select generate_series(date_trunc(${bucket}, (${from}::timestamptz at time zone ${TZ})), date_trunc(${bucket}, (${to}::timestamptz at time zone ${TZ})), ${step}::interval) as bucket)
      select to_char(b.bucket, 'YYYY-MM-DD') as bucket,
        (select count(*) from deliveries d where d.status = 'entregue' and date_trunc(${bucket}, d.delivered_at at time zone ${TZ}) = b.bucket and ${own("d.owner_id")} and ${cat("d.category_id")}) as delivered,
        (select count(*) from clients c where date_trunc(${bucket}, c.created_at at time zone ${TZ}) = b.bucket and ${own("c.owner_id")}) as clients
      from b order by b.bucket`),
    q<{ name: string; color: string; delivered: number; total: number; revenue: number }>(sql`
      select coalesce(c.name, 'Sem categoria') as name, coalesce(c.color, '#5f6b66') as color,
        count(*) filter (where d.status = 'entregue' and d.delivered_at between ${from} and ${to}) as delivered,
        count(*) filter (where d.created_at between ${from} and ${to}) as total,
        coalesce(sum(d.value_cents) filter (where d.status = 'entregue' and d.delivered_at between ${from} and ${to}), 0) as revenue
      from deliveries d left join service_categories c on c.id = d.category_id
      where ${own("d.owner_id")} and ${cat("d.category_id")}
      group by c.name, c.color, c.sort order by delivered desc, total desc`),
    q<{ name: string; total: number; won: number; active: number }>(sql`
      select coalesce(s.name, 'Sem segmento') as name, count(*) as total,
        count(*) filter (where c.created_at between ${from} and ${to}) as won,
        count(*) filter (where c.status = 'ativo') as active
      from clients c left join segments s on s.id = c.segment_id
      where ${own("c.owner_id")}
      group by s.name order by total desc`),
    q<{ id: string; name: string; goal: number; delivered: number; in_progress: number; clients_won: number; revenue: number }>(sql`
      select u.id, u.name, u.monthly_goal as goal,
        (select count(*) from deliveries d where d.owner_id = u.id and d.status = 'entregue' and d.delivered_at between ${from} and ${to} and ${cat("d.category_id")}) as delivered,
        (select count(*) from deliveries d where d.owner_id = u.id and d.status in ('em_andamento','em_revisao') and ${cat("d.category_id")}) as in_progress,
        (select count(*) from clients c where c.owner_id = u.id and c.created_at between ${from} and ${to}) as clients_won,
        (select coalesce(sum(value_cents),0) from deliveries d where d.owner_id = u.id and d.status = 'entregue' and d.delivered_at between ${from} and ${to} and ${cat("d.category_id")}) as revenue
      from users u where u.active and ${own("u.id")}
      order by delivered desc, revenue desc, u.name`),
    q<{ id: string; title: string; company: string; owner: string | null; status: string; start_date: string | null; end_date: string | null; category: string | null }>(sql`
      select d.id, d.title, cl.company, u.name as owner, d.status, d.start_date::text, d.end_date::text, c.name as category
      from deliveries d join clients cl on cl.id = d.client_id left join users u on u.id = d.owner_id left join service_categories c on c.id = d.category_id
      where d.status in ('em_andamento','em_revisao') and ${own("d.owner_id")} and ${cat("d.category_id")}
      order by d.end_date nulls last limit 200`),
    q<{ id: string; title: string; company: string; owner: string | null; category: string | null; delivered_at: string; value_cents: number | null }>(sql`
      select d.id, d.title, cl.company, u.name as owner, c.name as category, d.delivered_at, d.value_cents
      from deliveries d join clients cl on cl.id = d.client_id left join users u on u.id = d.owner_id left join service_categories c on c.id = d.category_id
      where d.status = 'entregue' and d.delivered_at between ${from} and ${to} and ${own("d.owner_id")} and ${cat("d.category_id")}
      order by d.delivered_at desc limit 500`),
  ]);

  const days = Math.max(1, (+period.to - +period.from) / 864e5);
  return {
    kpis: { delivered: num(k!.delivered), registered: num(k!.registered), clientsWon: num(k!.clients_won), inProgress: num(k!.in_progress), revenueCents: num(k!.revenue), cancelled: num(k!.cancelled) },
    series: series.map((s) => ({ bucket: s.bucket, delivered: num(s.delivered), clients: num(s.clients) })),
    byCategory: byCategory.map((c) => ({ name: c.name, color: c.color, delivered: num(c.delivered), total: num(c.total), revenueCents: num(c.revenue) })),
    bySegment: bySegment.map((s) => ({ name: s.name, total: num(s.total), won: num(s.won), active: num(s.active) })),
    people: people.map((p) => {
      const goalForPeriod = Math.max(1, Math.round((num(p.goal) * days) / 30));
      return { id: p.id, name: p.name, delivered: num(p.delivered), inProgress: num(p.in_progress), clientsWon: num(p.clients_won), revenueCents: num(p.revenue), goal: goalForPeriod, goalPct: Math.round((num(p.delivered) / goalForPeriod) * 100) };
    }),
    inProgress: inProgress.map((d) => ({ id: d.id, title: d.title, company: d.company, owner: d.owner, status: d.status, startDate: d.start_date, endDate: d.end_date, category: d.category })),
    history: history.map((d) => ({ id: d.id, title: d.title, company: d.company, owner: d.owner, category: d.category, deliveredAt: new Date(d.delivered_at).toISOString(), valueCents: d.value_cents == null ? null : num(d.value_cents) })),
  };
}
export type Report = Awaited<ReturnType<typeof getReport>>;

