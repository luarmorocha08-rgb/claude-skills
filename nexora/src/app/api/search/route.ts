import { sql } from "drizzle-orm";
import { db } from "@/db";
import { apiUser } from "@/lib/auth";
import { route } from "@/lib/api";
import { can } from "@/lib/permissions";
import { STRATEGY_SECTIONS, TEMPLATE_CHANNELS, type StrategySection, type TemplateChannel } from "@/lib/constants";

type R = { type: string; id: string; title: string; subtitle?: string; href: string };

export const GET = route(async (req) => {
  const user = await apiUser();
  const term = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 80);
  if (term.length < 2) return { results: [] };
  const like = `%${term.replace(/[%_\\]/g, (m) => "\\" + m)}%`;
  const allClients = can(user.permissions, "clients.view_all");
  const allServices = can(user.permissions, "services.view_all");
  const tools = can(user.permissions, "tools.view");

  const exec = async <T,>(q: ReturnType<typeof sql>) => (await db.execute(q)) as unknown as T[];

  const [clients, deliveries, segments, strategies, templates] = await Promise.all([
    exec<{ id: string; company: string; contact_name: string | null; city: string | null }>(sql`
      select id, company, contact_name, city from clients
      where (company ilike ${like} or contact_name ilike ${like} or email ilike ${like}) ${allClients ? sql`` : sql`and owner_id = ${user.id}`}
      order by company limit 6`),
    exec<{ id: string; title: string; company: string }>(sql`
      select d.id, d.title, c.company from deliveries d join clients c on c.id = d.client_id
      where (d.title ilike ${like} or c.company ilike ${like}) ${allServices ? sql`` : sql`and d.owner_id = ${user.id}`}
      order by d.updated_at desc limit 6`),
    tools ? exec<{ id: string; slug: string; name: string; tagline: string | null }>(sql`select id, slug, name, tagline from segments where name ilike ${like} or tagline ilike ${like} limit 4`) : [],
    tools
      ? exec<{ id: string; title: string; section: string; slug: string; segment: string }>(sql`
          select st.id, st.title, st.section, s.slug, s.name as segment from strategies st join segments s on s.id = st.segment_id
          where st.title ilike ${like} or st.content ilike ${like} limit 6`)
      : [],
    tools
      ? exec<{ id: string; title: string; channel: string }>(sql`
          select id, title, channel from templates where (owner_id is null or owner_id = ${user.id} or shared) and (title ilike ${like} or content ilike ${like}) limit 5`)
      : [],
  ]);

  const results: R[] = [
    ...clients.map((c) => ({ type: "client", id: c.id, title: c.company, subtitle: [c.contact_name, c.city].filter(Boolean).join(" · "), href: `/clientes/${c.id}` })),
    ...deliveries.map((d) => ({ type: "delivery", id: d.id, title: d.title, subtitle: d.company, href: `/servicos/${d.id}` })),
    ...segments.map((s) => ({ type: "segment", id: s.id, title: s.name, subtitle: s.tagline ?? undefined, href: `/ferramentas/${s.slug}` })),
    ...strategies.map((s) => ({ type: "strategy", id: s.id, title: s.title, subtitle: `${s.segment} · ${STRATEGY_SECTIONS[s.section as StrategySection]}`, href: `/ferramentas/${s.slug}?tab=${s.section}` })),
    ...templates.map((t) => ({ type: "template", id: t.id, title: t.title, subtitle: TEMPLATE_CHANNELS[t.channel as TemplateChannel]?.label, href: `/estrategias?canal=${t.channel}#t-${t.id}` })),
  ];
  return { results };
});
