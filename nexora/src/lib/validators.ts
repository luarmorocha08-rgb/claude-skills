import { z } from "zod";

const optText = (max = 500) =>
  z
    .string()
    .trim()
    .max(max, `Máximo de ${max} caracteres.`)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null));

/** Like optText, but a missing field stays undefined (for partial updates). */
const patchText = (max = 500) =>
  z
    .string()
    .trim()
    .max(max, `Máximo de ${max} caracteres.`)
    .nullable()
    .optional()
    .transform((v) => (v === undefined ? undefined : v ? v : null));

const optUuid = z
  .string()
  .uuid()
  .optional()
  .nullable()
  .or(z.literal(""))
  .transform((v) => (v ? v : null));

const optDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida.")
  .optional()
  .nullable()
  .or(z.literal(""))
  .transform((v) => (v ? v : null));

export const ClientInput = z.object({
  company: z.string().trim().min(2, "Informe o nome da empresa.").max(160),
  contactName: optText(120),
  segmentId: optUuid,
  phone: optText(40),
  whatsapp: optText(40),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("E-mail inválido.")
    .max(160)
    .optional()
    .nullable()
    .or(z.literal(""))
    .transform((v) => (v ? v : null)),
  address: optText(240),
  city: optText(120),
  status: z.enum(["lead", "negociacao", "ativo", "inativo", "perdido"]).default("lead"),
  ownerId: optUuid,
  notes: optText(5000),
});
export type ClientInputT = z.infer<typeof ClientInput>;

export const InteractionInput = z.object({
  type: z.enum(["nota", "ligacao", "whatsapp", "email", "reuniao", "visita"]),
  content: z.string().trim().min(2, "Descreva a interação.").max(4000),
  happenedAt: z
    .string()
    .optional()
    .transform((v) => (v ? new Date(v) : new Date()))
    .refine((d) => !isNaN(+d), "Data inválida."),
});

export const DeliveryInput = z
  .object({
    clientId: z.string().uuid("Selecione o cliente."),
    catalogId: optUuid,
    categoryId: optUuid,
    title: z.string().trim().min(2, "Informe o serviço realizado.").max(200),
    description: optText(8000),
    startDate: optDate,
    endDate: optDate,
    ownerId: optUuid,
    value: z
      .union([z.number(), z.string()])
      .optional()
      .nullable()
      .transform((v, ctx) => {
        if (v === null || v === undefined || v === "") return null;
        const n = typeof v === "number" ? v : Number(String(v).replace(/\./g, "").replace(",", "."));
        if (!isFinite(n) || n < 0) {
          ctx.addIssue({ code: "custom", message: "Valor inválido." });
          return z.NEVER;
        }
        return Math.round(n * 100);
      }),
    status: z.enum(["nao_iniciado", "em_andamento", "em_revisao", "entregue", "cancelado"]).default("nao_iniciado"),
    links: z
      .array(z.string().trim().url("Link inválido (use https://…)").max(500))
      .max(20)
      .default([]),
    internalNotes: optText(8000),
  })
  .refine((d) => !d.startDate || !d.endDate || d.startDate <= d.endDate, { message: "A conclusão não pode ser antes do início.", path: ["endDate"] });
export type DeliveryInputT = z.infer<typeof DeliveryInput>;

export const DeliveryPatch = z.object({
  status: z.enum(["nao_iniciado", "em_andamento", "em_revisao", "entregue", "cancelado"]).optional(),
  position: z.number().int().optional(),
});

export const CommentInput = z.object({ content: z.string().trim().min(1, "Escreva um comentário.").max(4000) });

export const CategoryInput = z.object({
  name: z.string().trim().min(2, "Informe o nome.").max(80),
  icon: z.string().trim().max(40).default("Layers"),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Cor inválida.").default("#14b84a"),
});

export const CatalogInput = z.object({
  categoryId: z.string().uuid("Selecione a categoria."),
  name: z.string().trim().min(2, "Informe o nome.").max(120),
  description: optText(500),
  active: z.boolean().default(true),
});

export const SegmentInput = z.object({
  name: z.string().trim().min(2, "Informe o nome do segmento.").max(100),
  icon: z.string().trim().max(40).default("Store"),
  tagline: optText(160),
  overview: optText(6000),
  marketSize: optText(200),
});

export const StrategyInput = z.object({
  segmentId: z.string().uuid(),
  section: z.enum(["dificuldades", "oportunidades", "servicos", "abordagem", "primeiro_contato", "reuniao", "argumentos", "perguntas", "objecoes", "fechamento", "followup"]),
  title: z.string().trim().min(2, "Informe o título.").max(200),
  content: z.string().trim().min(2, "Informe o conteúdo.").max(6000),
});

export const TemplateInput = z.object({
  channel: z.enum(["whatsapp", "instagram", "presencial", "telefone", "proposta", "followup", "recuperacao", "fechamento"]),
  segmentId: optUuid,
  title: z.string().trim().min(2, "Informe o título.").max(160),
  content: z.string().trim().min(5, "Escreva a mensagem.").max(6000),
  official: z.boolean().default(false),
  shared: z.boolean().default(false),
});

export const UserCreate = z.object({
  name: z.string().trim().min(2, "Informe o nome.").max(120),
  email: z.string().trim().toLowerCase().email("E-mail inválido."),
  password: z.string().min(8, "A senha precisa ter ao menos 8 caracteres.").max(128),
  roleId: z.string().uuid("Selecione o perfil."),
  title: optText(120),
  joinedAt: optDate,
  monthlyGoal: z.coerce.number().int().min(0).max(500).default(8),
});

export const UserUpdate = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  title: patchText(120),
  roleId: z.string().uuid().optional(),
  active: z.boolean().optional(),
  joinedAt: optDate,
  monthlyGoal: z.coerce.number().int().min(0).max(500).optional(),
  password: z.string().min(8, "A senha precisa ter ao menos 8 caracteres.").max(128).optional(),
});

export const ProfileUpdate = z.object({
  name: z.string().trim().min(2, "Informe seu nome.").max(120),
  title: optText(120),
  phone: optText(40),
  avatarUrl: z
    .string()
    .max(400_000, "Imagem muito grande (máx. ~300 KB).")
    .refine((v) => v === "" || v.startsWith("data:image/") || v.startsWith("https://"), "Imagem inválida.")
    .optional()
    .nullable()
    .transform((v) => (v ? v : null)),
});

export const PasswordChange = z.object({
  current: z.string().min(1, "Informe a senha atual."),
  next: z.string().min(8, "A nova senha precisa ter ao menos 8 caracteres.").max(128),
});

export const RoleInput = z.object({
  name: z.string().trim().min(2).max(60),
  description: optText(200),
  permissions: z.array(z.string()).max(50),
});

export const GoalsInput = z.object({
  monthlyDeliveries: z.coerce.number().int().min(0).max(10000),
  monthlyClients: z.coerce.number().int().min(0).max(10000),
});

export const CatalogPatch = z.object({
  categoryId: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Informe o nome.").max(120).optional(),
  description: patchText(500),
  active: z.boolean().optional(),
});
