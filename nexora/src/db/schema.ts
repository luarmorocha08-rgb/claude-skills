import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  integer,
  jsonb,
  date,
  pgEnum,
  primaryKey,
  index,
  uniqueIndex,
  customType,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
});

const ts = (name: string) => timestamp(name, { withTimezone: true });

/* ───────────────────────── Enums ───────────────────────── */

export const clientStatus = pgEnum("client_status", ["lead", "negociacao", "ativo", "inativo", "perdido"]);
export const deliveryStatus = pgEnum("delivery_status", [
  "nao_iniciado",
  "em_andamento",
  "em_revisao",
  "entregue",
  "cancelado",
]);
export const interactionType = pgEnum("interaction_type", [
  "nota",
  "ligacao",
  "whatsapp",
  "email",
  "reuniao",
  "visita",
]);
export const strategySection = pgEnum("strategy_section", [
  "dificuldades",
  "oportunidades",
  "servicos",
  "abordagem",
  "primeiro_contato",
  "reuniao",
  "argumentos",
  "perguntas",
  "objecoes",
  "fechamento",
  "followup",
]);
export const templateChannel = pgEnum("template_channel", [
  "whatsapp",
  "instagram",
  "presencial",
  "telefone",
  "proposta",
  "followup",
  "recuperacao",
  "fechamento",
]);

/* ───────────────────────── Access ───────────────────────── */

export const roles = pgTable("roles", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  permissions: text("permissions").array().notNull().default([]),
  isSystem: boolean("is_system").notNull().default(false),
  createdAt: ts("created_at").notNull().defaultNow(),
});

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    roleId: uuid("role_id")
      .notNull()
      .references(() => roles.id),
    title: text("title"),
    avatarUrl: text("avatar_url"),
    phone: text("phone"),
    joinedAt: date("joined_at").notNull().defaultNow(),
    monthlyGoal: integer("monthly_goal").notNull().default(8),
    active: boolean("active").notNull().default(true),
    onboardedAt: ts("onboarded_at"),
    lastSeenAt: ts("last_seen_at"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("users_email_idx").on(t.email)],
);

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    userAgent: text("user_agent"),
    expiresAt: ts("expires_at").notNull(),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("sessions_token_idx").on(t.tokenHash)],
);

/* ───────────────────────── Commercial intelligence ───────────────────────── */

export const segments = pgTable("segments", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  icon: text("icon").notNull().default("Store"),
  tagline: text("tagline"),
  overview: text("overview"),
  marketSize: text("market_size"),
  sort: integer("sort").notNull().default(0),
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: ts("created_at").notNull().defaultNow(),
});

export const strategies = pgTable(
  "strategies",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    segmentId: uuid("segment_id")
      .notNull()
      .references(() => segments.id, { onDelete: "cascade" }),
    section: strategySection("section").notNull(),
    title: text("title").notNull(),
    content: text("content").notNull(),
    sort: integer("sort").notNull().default(0),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("strategies_segment_idx").on(t.segmentId, t.section)],
);

export const templates = pgTable("templates", {
  id: uuid("id").primaryKey().defaultRandom(),
  channel: templateChannel("channel").notNull(),
  segmentId: uuid("segment_id").references(() => segments.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  content: text("content").notNull(),
  /** null owner = biblioteca oficial; owner set = modelo pessoal */
  ownerId: uuid("owner_id").references(() => users.id, { onDelete: "cascade" }),
  shared: boolean("shared").notNull().default(false),
  createdAt: ts("created_at").notNull().defaultNow(),
});

export const favorites = pgTable(
  "favorites",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    entityType: text("entity_type").notNull(), // strategy | template | segment
    entityId: uuid("entity_id").notNull(),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.entityType, t.entityId] })],
);

export const diagnostics = pgTable("diagnostics", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  segmentId: uuid("segment_id").references(() => segments.id, { onDelete: "set null" }),
  companyName: text("company_name").notNull(),
  inputs: jsonb("inputs").notNull(),
  result: jsonb("result").notNull(),
  source: text("source").notNull().default("regras"),
  createdAt: ts("created_at").notNull().defaultNow(),
});

/* ───────────────────────── Clients ───────────────────────── */

export const clients = pgTable(
  "clients",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    company: text("company").notNull(),
    contactName: text("contact_name"),
    segmentId: uuid("segment_id").references(() => segments.id, { onDelete: "set null" }),
    phone: text("phone"),
    whatsapp: text("whatsapp"),
    email: text("email"),
    address: text("address"),
    city: text("city"),
    status: clientStatus("status").notNull().default("lead"),
    ownerId: uuid("owner_id").references(() => users.id, { onDelete: "set null" }),
    notes: text("notes"),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: ts("created_at").notNull().defaultNow(),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [index("clients_owner_idx").on(t.ownerId), index("clients_created_idx").on(t.createdAt)],
);

export const clientInteractions = pgTable(
  "client_interactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    type: interactionType("type").notNull().default("nota"),
    content: text("content").notNull(),
    happenedAt: ts("happened_at").notNull().defaultNow(),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("interactions_client_idx").on(t.clientId)],
);

/* ───────────────────────── Services ───────────────────────── */

export const serviceCategories = pgTable("service_categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  icon: text("icon").notNull().default("Layers"),
  color: text("color").notNull().default("#14b84a"),
  sort: integer("sort").notNull().default(0),
  createdAt: ts("created_at").notNull().defaultNow(),
});

export const serviceCatalog = pgTable("service_catalog", {
  id: uuid("id").primaryKey().defaultRandom(),
  categoryId: uuid("category_id")
    .notNull()
    .references(() => serviceCategories.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  active: boolean("active").notNull().default(true),
  sort: integer("sort").notNull().default(0),
  createdAt: ts("created_at").notNull().defaultNow(),
});

export const deliveries = pgTable(
  "deliveries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    catalogId: uuid("catalog_id").references(() => serviceCatalog.id, { onDelete: "set null" }),
    categoryId: uuid("category_id").references(() => serviceCategories.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    description: text("description"),
    startDate: date("start_date"),
    endDate: date("end_date"),
    ownerId: uuid("owner_id").references(() => users.id, { onDelete: "set null" }),
    valueCents: integer("value_cents"),
    status: deliveryStatus("status").notNull().default("nao_iniciado"),
    links: text("links").array().notNull().default([]),
    internalNotes: text("internal_notes"),
    position: integer("position").notNull().default(0),
    deliveredAt: ts("delivered_at"),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: ts("created_at").notNull().defaultNow(),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("deliveries_client_idx").on(t.clientId),
    index("deliveries_owner_idx").on(t.ownerId),
    index("deliveries_status_idx").on(t.status),
  ],
);

export const deliveryComments = pgTable("delivery_comments", {
  id: uuid("id").primaryKey().defaultRandom(),
  deliveryId: uuid("delivery_id")
    .notNull()
    .references(() => deliveries.id, { onDelete: "cascade" }),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  content: text("content").notNull(),
  createdAt: ts("created_at").notNull().defaultNow(),
});

export const attachments = pgTable("attachments", {
  id: uuid("id").primaryKey().defaultRandom(),
  deliveryId: uuid("delivery_id")
    .notNull()
    .references(() => deliveries.id, { onDelete: "cascade" }),
  uploadedBy: uuid("uploaded_by").references(() => users.id, { onDelete: "set null" }),
  filename: text("filename").notNull(),
  mime: text("mime").notNull(),
  size: integer("size").notNull(),
  data: bytea("data").notNull(),
  createdAt: ts("created_at").notNull().defaultNow(),
});

/* ───────────────────────── Activity & notifications ───────────────────────── */

export const activities = pgTable(
  "activities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    entityType: text("entity_type").notNull(), // client | delivery | user | segment | template
    entityId: uuid("entity_id"),
    action: text("action").notNull(),
    summary: text("summary").notNull(),
    meta: jsonb("meta"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("activities_created_idx").on(t.createdAt), index("activities_entity_idx").on(t.entityType, t.entityId)],
);

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    title: text("title").notNull(),
    body: text("body"),
    link: text("link"),
    readAt: ts("read_at"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("notifications_user_idx").on(t.userId, t.readAt)],
);

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: ts("updated_at").notNull().defaultNow(),
});

/* ───────────────────────── Relations ───────────────────────── */

export const usersRelations = relations(users, ({ one }) => ({
  role: one(roles, { fields: [users.roleId], references: [roles.id] }),
}));

export const clientsRelations = relations(clients, ({ one, many }) => ({
  owner: one(users, { fields: [clients.ownerId], references: [users.id] }),
  segment: one(segments, { fields: [clients.segmentId], references: [segments.id] }),
  deliveries: many(deliveries),
  interactions: many(clientInteractions),
}));

export const deliveriesRelations = relations(deliveries, ({ one, many }) => ({
  client: one(clients, { fields: [deliveries.clientId], references: [clients.id] }),
  owner: one(users, { fields: [deliveries.ownerId], references: [users.id] }),
  category: one(serviceCategories, { fields: [deliveries.categoryId], references: [serviceCategories.id] }),
  catalog: one(serviceCatalog, { fields: [deliveries.catalogId], references: [serviceCatalog.id] }),
  comments: many(deliveryComments),
  attachments: many(attachments),
}));

export const serviceCategoriesRelations = relations(serviceCategories, ({ many }) => ({
  services: many(serviceCatalog),
}));

export const serviceCatalogRelations = relations(serviceCatalog, ({ one }) => ({
  category: one(serviceCategories, { fields: [serviceCatalog.categoryId], references: [serviceCategories.id] }),
}));

export const segmentsRelations = relations(segments, ({ many }) => ({
  strategies: many(strategies),
}));

export const strategiesRelations = relations(strategies, ({ one }) => ({
  segment: one(segments, { fields: [strategies.segmentId], references: [segments.id] }),
}));

export const deliveryCommentsRelations = relations(deliveryComments, ({ one }) => ({
  delivery: one(deliveries, { fields: [deliveryComments.deliveryId], references: [deliveries.id] }),
  user: one(users, { fields: [deliveryComments.userId], references: [users.id] }),
}));

export const attachmentsRelations = relations(attachments, ({ one }) => ({
  delivery: one(deliveries, { fields: [attachments.deliveryId], references: [deliveries.id] }),
}));

export const clientInteractionsRelations = relations(clientInteractions, ({ one }) => ({
  client: one(clients, { fields: [clientInteractions.clientId], references: [clients.id] }),
  user: one(users, { fields: [clientInteractions.userId], references: [users.id] }),
}));
