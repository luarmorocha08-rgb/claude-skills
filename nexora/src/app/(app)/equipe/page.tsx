import { asc, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { TeamView } from "./TeamView";

export const metadata = { title: "Equipe" };

export default async function TeamPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const user = await requireUser("team.view");
  const { tab } = await searchParams;
  const manage = can(user.permissions, "team.manage");
  const [members, stats, roles] = await Promise.all([
    db
      .select({
        id: schema.users.id,
        name: schema.users.name,
        email: schema.users.email,
        title: schema.users.title,
        avatarUrl: schema.users.avatarUrl,
        phone: schema.users.phone,
        joinedAt: schema.users.joinedAt,
        monthlyGoal: schema.users.monthlyGoal,
        active: schema.users.active,
        lastSeenAt: schema.users.lastSeenAt,
        roleId: schema.users.roleId,
        roleName: schema.roles.name,
        roleSlug: schema.roles.slug,
      })
      .from(schema.users)
      .innerJoin(schema.roles, eq(schema.roles.id, schema.users.roleId))
      .orderBy(sql`${schema.users.active} desc`, asc(schema.users.name)),
    db.execute<{ user_id: string; delivered_month: number; delivered_total: number; in_progress: number; clients: number }>(sql`
      select u.id as user_id,
        (select count(*)::int from deliveries d where d.owner_id = u.id and d.status = 'entregue' and d.delivered_at >= date_trunc('month', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo') as delivered_month,
        (select count(*)::int from deliveries d where d.owner_id = u.id and d.status = 'entregue') as delivered_total,
        (select count(*)::int from deliveries d where d.owner_id = u.id and d.status in ('em_andamento','em_revisao')) as in_progress,
        (select count(*)::int from clients c where c.owner_id = u.id) as clients
      from users u`),
    manage ? db.select({ id: schema.roles.id, slug: schema.roles.slug, name: schema.roles.name, description: schema.roles.description, permissions: schema.roles.permissions, isSystem: schema.roles.isSystem }).from(schema.roles).orderBy(asc(schema.roles.createdAt)) : Promise.resolve([]),
  ]);
  const byUser = new Map([...stats].map((s) => [s.user_id, s]));
  const visible = manage ? members : members.filter((m) => m.active);
  return (
    <TeamView
      members={visible.map((m) => {
        const s = byUser.get(m.id);
        return { ...m, lastSeenAt: m.lastSeenAt?.toISOString() ?? null, deliveredMonth: s?.delivered_month ?? 0, deliveredTotal: s?.delivered_total ?? 0, inProgress: s?.in_progress ?? 0, clients: s?.clients ?? 0 };
      })}
      roles={roles.map((r) => ({ ...r, userCount: members.filter((m) => m.roleId === r.id).length }))}
      initialTab={tab === "perfis" && manage ? "perfis" : "membros"}
    />
  );
}
