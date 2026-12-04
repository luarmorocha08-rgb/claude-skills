import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { connect } from "./db";
import { ALL_PERMISSIONS, DEFAULT_COLLABORATOR_PERMISSIONS } from "../src/lib/permissions";
import { SEGMENTS, SERVICE_CATEGORIES, TEMPLATES } from "../src/db/seed-data";

const { sql, db, schema } = connect();

async function upsertRole(slug: string, name: string, description: string, permissions: string[]) {
  const [existing] = await db.select().from(schema.roles).where(eq(schema.roles.slug, slug));
  if (existing) {
    if (slug === "admin") await db.update(schema.roles).set({ permissions }).where(eq(schema.roles.id, existing.id));
    return existing.id;
  }
  const [r] = await db.insert(schema.roles).values({ slug, name, description, permissions, isSystem: true }).returning();
  return r!.id;
}

const adminRole = await upsertRole("admin", "Administrador", "Acesso completo à plataforma.", ALL_PERMISSIONS);
await upsertRole("colaborador", "Colaborador", "Operação comercial: clientes, serviços e ferramentas.", DEFAULT_COLLABORATOR_PERMISSIONS);
console.log("✓ Perfis de acesso");

const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD ?? "";
if (!email || password.length < 8) {
  console.warn("! ADMIN_EMAIL/ADMIN_PASSWORD (mín. 8 caracteres) não definidos — administrador não criado.");
} else {
  const [u] = await db.select().from(schema.users).where(eq(schema.users.email, email));
  if (!u) {
    await db.insert(schema.users).values({
      name: process.env.ADMIN_NAME || "Administrador",
      email,
      passwordHash: await bcrypt.hash(password, 12),
      roleId: adminRole,
      title: "Administrador",
    });
    console.log(`✓ Administrador criado: ${email}`);
  } else console.log(`· Administrador já existe: ${email}`);
}

for (const [ci, c] of SERVICE_CATEGORIES.entries()) {
  let [cat] = await db.select().from(schema.serviceCategories).where(eq(schema.serviceCategories.slug, c.slug));
  if (!cat) {
    [cat] = await db
      .insert(schema.serviceCategories)
      .values({ slug: c.slug, name: c.name, icon: c.icon, color: c.color, sort: ci })
      .returning();
    await db.insert(schema.serviceCatalog).values(
      c.services.map(([name, description], i) => ({ categoryId: cat!.id, name, description, sort: i })),
    );
  }
}
console.log("✓ Catálogo de serviços");

for (const [si, s] of SEGMENTS.entries()) {
  const [exists] = await db.select().from(schema.segments).where(eq(schema.segments.slug, s.slug));
  if (exists) continue;
  const [seg] = await db
    .insert(schema.segments)
    .values({ slug: s.slug, name: s.name, icon: s.icon, tagline: s.tagline, overview: s.overview, marketSize: s.marketSize, sort: si })
    .returning();
  const rows = Object.entries(s.sections).flatMap(([section, items]) =>
    items!.map(([title, content], i) => ({ segmentId: seg!.id, section: section as never, title, content, sort: i })),
  );
  if (rows.length) await db.insert(schema.strategies).values(rows);
}
console.log("✓ Segmentos e estratégias");

const [{ count }] = await sql`select count(*)::int as count from templates where owner_id is null`;
if (count === 0) {
  await db.insert(schema.templates).values(TEMPLATES.map((t) => ({ ...t, channel: t.channel as never })));
}
console.log("✓ Biblioteca de abordagens");

await db
  .insert(schema.settings)
  .values({ key: "goals", value: { monthlyDeliveries: 20, monthlyClients: 10 } })
  .onConflictDoNothing();
console.log("✓ Configurações");

await sql.end();
