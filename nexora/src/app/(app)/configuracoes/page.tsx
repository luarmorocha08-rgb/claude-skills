import { eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { AI_MODEL, aiConfigured } from "@/lib/ai";
import { getCatalog } from "@/lib/queries/lookups";
import { SettingsView } from "./SettingsView";

export const metadata = { title: "Configurações" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const user = await requireUser();
  const { tab } = await searchParams;
  const [[me], goalsRow, catalog, usage] = await Promise.all([
    db.select({ name: schema.users.name, email: schema.users.email, title: schema.users.title, phone: schema.users.phone, avatarUrl: schema.users.avatarUrl }).from(schema.users).where(eq(schema.users.id, user.id)),
    db.select({ value: schema.settings.value }).from(schema.settings).where(eq(schema.settings.key, "goals")),
    getCatalog(),
    db.execute<{ files: number; bytes: number; services: number }>(sql`select (select count(*)::int from attachments) as files, (select coalesce(sum(size),0)::bigint from attachments) as bytes, (select count(*)::int from deliveries where category_id is not null) as services`),
  ]);
  const goals = (goalsRow[0]?.value as { monthlyDeliveries: number; monthlyClients: number } | undefined) ?? { monthlyDeliveries: 20, monthlyClients: 10 };
  const u = [...usage][0]!;
  const usedByCategory = await db.execute<{ category_id: string; n: number }>(sql`select category_id, count(*)::int as n from deliveries where category_id is not null group by category_id`);
  const used = new Map([...usedByCategory].map((r) => [r.category_id, r.n]));
  return (
    <SettingsView
      me={me!}
      goals={goals}
      catalog={catalog.map((c) => ({ id: c.id, name: c.name, icon: c.icon, color: c.color, used: used.get(c.id) ?? 0, services: c.services.map((s) => ({ id: s.id, name: s.name, description: s.description, active: s.active })) }))}
      integrations={{ ai: aiConfigured(), aiModel: AI_MODEL, files: u.files, bytes: Number(u.bytes), dbProvider: /neon\.tech/.test(process.env.DATABASE_URL ?? "") ? "Neon PostgreSQL" : "PostgreSQL" }}
      initialTab={tab}
    />
  );
}
