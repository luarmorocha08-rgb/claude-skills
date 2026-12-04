/**
 * Dados de demonstração (opcional). Cria colaboradores, clientes e serviços fictícios
 * para explorar a plataforma. Não rode em produção com dados reais.
 * Remover: npm run db:seed:demo -- --remove
 */
import bcrypt from "bcryptjs";
import { eq, like, inArray } from "drizzle-orm";
import { connect } from "./db";

const { sql, db, schema } = connect();
const DOMAIN = "@demo.nexora.local";

if (process.argv.includes("--remove")) {
  const demoUsers = await db.select({ id: schema.users.id }).from(schema.users).where(like(schema.users.email, `%${DOMAIN}`));
  const ids = demoUsers.map((u) => u.id);
  if (ids.length) {
    await db.delete(schema.clients).where(inArray(schema.clients.createdBy, ids));
    await db.delete(schema.activities).where(inArray(schema.activities.userId, ids));
    await db.delete(schema.users).where(inArray(schema.users.id, ids));
  }
  console.log(`✓ Dados de demonstração removidos (${ids.length} usuários)`);
  await sql.end();
  process.exit(0);
}

let seed = 42;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const pick = <T,>(a: readonly T[]) => a[Math.floor(rand() * a.length)]!;
const daysAgo = (n: number) => new Date(Date.now() - n * 864e5);
const iso = (d: Date) => d.toISOString().slice(0, 10);

const [colabRole] = await db.select().from(schema.roles).where(eq(schema.roles.slug, "colaborador"));
const [admin] = await db.select().from(schema.users).where(eq(schema.users.email, (process.env.ADMIN_EMAIL ?? "").toLowerCase()));
if (!colabRole) throw new Error("Rode `npm run db:seed` primeiro.");

const people = [
  ["Marina Costa", "Executiva de Contas"],
  ["Rafael Lima", "Consultor Comercial"],
  ["Beatriz Rocha", "Desenvolvedora Full Stack"],
  ["Lucas Andrade", "Especialista em Automação"],
] as const;
const hash = await bcrypt.hash("demo12345", 10);
const team: string[] = admin ? [admin.id] : [];
for (const [i, [name, title]] of people.entries()) {
  const email = name.toLowerCase().split(" ")[0] + DOMAIN;
  const [ex] = await db.select().from(schema.users).where(eq(schema.users.email, email));
  if (ex) { team.push(ex.id); continue; }
  const [u] = await db.insert(schema.users).values({
    name, email, title, passwordHash: hash, roleId: colabRole.id, onboardedAt: new Date(),
    joinedAt: iso(daysAgo(400 - i * 70)), monthlyGoal: 6 + i,
  }).returning();
  team.push(u!.id);
}
const demoCreator = team[1] ?? team[0]!;

const segs = await db.select().from(schema.segments);
const catalog = await db.select().from(schema.serviceCatalog);

const companies = [
  "Cantina Bella Nonna", "Burger Station", "Sabor da Vila", "Clínica Vida Plena", "OdontoSmile",
  "Estética Lumière", "Barbearia Navalha de Ouro", "Studio Hair Glam", "Espaço Unhas & Cia",
  "Academia Força Total", "Box CrossPower", "Personal Ana Fit", "Imobiliária Horizonte",
  "Corretora Casa Nova", "Lar Imóveis", "Moda Bella Boutique", "Casa das Ferramentas",
  "Mercadinho Bom Preço", "Auto Center Turbo", "Oficina do Zé", "Lava-Rápido Brilho",
  "Pizzaria Forno a Lenha", "Café Aroma", "Pet Shop Amigo Fiel", "Doceria Doce Encanto",
  "Clínica Sorriso Kids", "Barber Club 1987", "Ótica Visão Clara",
];
const segFor = (c: string) =>
  segs.find((s) =>
    /Cantina|Burger|Sabor|Pizzaria|Café|Doceria/.test(c) ? s.slug === "restaurantes" :
    /Clínica|Odonto|Estética/.test(c) ? s.slug === "clinicas" :
    /Barb|Hair|Unhas/.test(c) ? s.slug === "saloes-barbearias" :
    /Academia|Box|Personal/.test(c) ? s.slug === "academias" :
    /Imob|Corretora|Lar/.test(c) ? s.slug === "imobiliarias" :
    /Auto|Oficina|Lava/.test(c) ? s.slug === "oficinas" : s.slug === "varejo") ?? null;
const firstNames = ["Carlos", "Fernanda", "João", "Patrícia", "Ricardo", "Juliana", "André", "Camila", "Paulo", "Renata"];
const statuses = ["ativo", "ativo", "ativo", "negociacao", "lead", "inativo", "perdido"] as const;
const dStatuses = ["entregue", "entregue", "entregue", "em_andamento", "em_revisao", "nao_iniciado", "cancelado"] as const;

let nClients = 0, nDeliveries = 0;
for (const [i, company] of companies.entries()) {
  const [ex] = await db.select().from(schema.clients).where(eq(schema.clients.company, company));
  if (ex) continue;
  const owner = pick(team);
  const created = daysAgo(Math.floor(5 + rand() * 175));
  const contact = `${pick(firstNames)} ${pick(["Souza", "Oliveira", "Santos", "Pereira", "Almeida"])}`;
  const phone = `(11) 9${Math.floor(1000 + rand() * 8999)}-${Math.floor(1000 + rand() * 8999)}`;
  const seg = segFor(company);
  const [client] = await db.insert(schema.clients).values({
    company, contactName: contact, segmentId: seg?.id ?? null, phone, whatsapp: phone,
    email: `contato@${company.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "")}.com.br`,
    city: pick(["São Paulo, SP", "Campinas, SP", "Santo André, SP", "Guarulhos, SP"]),
    status: i < 3 ? "ativo" : pick(statuses), ownerId: owner, createdBy: demoCreator,
    notes: "Cliente de demonstração.", createdAt: created, updatedAt: created,
  }).returning();
  nClients++;
  await db.insert(schema.activities).values({ userId: owner, entityType: "client", entityId: client!.id, action: "created", summary: `cadastrou o cliente ${company}`, createdAt: created });
  await db.insert(schema.clientInteractions).values([
    { clientId: client!.id, userId: owner, type: "whatsapp", content: "Primeiro contato realizado. Cliente demonstrou interesse.", happenedAt: created, createdAt: created },
    { clientId: client!.id, userId: owner, type: "reuniao", content: "Reunião de diagnóstico: mapeadas as principais dores do atendimento.", happenedAt: new Date(created.getTime() + 3 * 864e5), createdAt: new Date(created.getTime() + 3 * 864e5) },
  ]);
  const n = 1 + Math.floor(rand() * 3);
  for (let k = 0; k < n; k++) {
    const svc = pick(catalog);
    const status = pick(dStatuses);
    const start = new Date(created.getTime() + (k * 12 + 4) * 864e5);
    if (start > new Date()) continue;
    const end = new Date(start.getTime() + (7 + Math.floor(rand() * 25)) * 864e5);
    const delivered = status === "entregue" ? (end > new Date() ? new Date() : end) : null;
    const [d] = await db.insert(schema.deliveries).values({
      clientId: client!.id, catalogId: svc.id, categoryId: svc.categoryId, title: `${svc.name} — ${company}`,
      description: svc.description, startDate: iso(start), endDate: iso(end), ownerId: pick(team),
      valueCents: Math.round((1500 + rand() * 13500)) * 100, status, deliveredAt: delivered,
      links: status === "entregue" ? [`https://${company.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "")}.com.br`] : [],
      createdBy: demoCreator, createdAt: start, updatedAt: delivered ?? start,
    }).returning();
    nDeliveries++;
    await db.insert(schema.activities).values({ userId: d!.ownerId, entityType: "delivery", entityId: d!.id, action: status === "entregue" ? "delivered" : "created", summary: status === "entregue" ? `entregou ${svc.name} para ${company}` : `registrou ${svc.name} para ${company}`, createdAt: delivered ?? start });
  }
}
console.log(`✓ Demonstração: ${team.length} colaboradores, ${nClients} clientes, ${nDeliveries} serviços (senha dos colaboradores demo: demo12345)`);
await sql.end();
