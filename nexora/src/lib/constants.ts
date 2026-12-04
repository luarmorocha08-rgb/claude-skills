export const DELIVERY_STATUS = {
  nao_iniciado: { label: "Não iniciado", color: "#8b9590", icon: "Circle" },
  em_andamento: { label: "Em andamento", color: "#338ced", icon: "Loader" },
  em_revisao: { label: "Em revisão", color: "#d28e05", icon: "Eye" },
  entregue: { label: "Entregue", color: "#00E676", icon: "CheckCircle2" },
  cancelado: { label: "Cancelado", color: "#eb6263", icon: "XCircle" },
} as const;
export type DeliveryStatus = keyof typeof DELIVERY_STATUS;
export const DELIVERY_STATUS_ORDER = Object.keys(DELIVERY_STATUS) as DeliveryStatus[];

export const CLIENT_STATUS = {
  lead: { label: "Lead", color: "#8b9590" },
  negociacao: { label: "Em negociação", color: "#d28e05" },
  ativo: { label: "Ativo", color: "#00E676" },
  inativo: { label: "Inativo", color: "#5f6b66" },
  perdido: { label: "Perdido", color: "#eb6263" },
} as const;
export type ClientStatus = keyof typeof CLIENT_STATUS;
export const CLIENT_STATUS_ORDER = Object.keys(CLIENT_STATUS) as ClientStatus[];

export const INTERACTION_TYPES = {
  nota: { label: "Nota", icon: "StickyNote" },
  ligacao: { label: "Ligação", icon: "Phone" },
  whatsapp: { label: "WhatsApp", icon: "MessageCircle" },
  email: { label: "E-mail", icon: "Mail" },
  reuniao: { label: "Reunião", icon: "Users" },
  visita: { label: "Visita", icon: "MapPin" },
} as const;
export type InteractionType = keyof typeof INTERACTION_TYPES;

export const STRATEGY_SECTIONS = {
  dificuldades: "Principais dificuldades",
  oportunidades: "Oportunidades de digitalização",
  servicos: "Serviços recomendados",
  abordagem: "Estratégias de abordagem",
  primeiro_contato: "Roteiros de primeiro contato",
  reuniao: "Roteiros de reunião",
  argumentos: "Argumentos comerciais",
  perguntas: "Perguntas de diagnóstico",
  objecoes: "Objeções e respostas",
  fechamento: "Estratégias de fechamento",
  followup: "Sugestões de follow-up",
} as const;
export type StrategySection = keyof typeof STRATEGY_SECTIONS;

export const TEMPLATE_CHANNELS = {
  whatsapp: { label: "Primeiro contato · WhatsApp", short: "WhatsApp", icon: "MessageCircle" },
  instagram: { label: "Primeiro contato · Instagram", short: "Instagram", icon: "AtSign" },
  presencial: { label: "Abordagem presencial", short: "Presencial", icon: "Footprints" },
  telefone: { label: "Abordagem por telefone", short: "Telefone", icon: "Phone" },
  proposta: { label: "Apresentação de proposta", short: "Proposta", icon: "FileText" },
  followup: { label: "Follow-up", short: "Follow-up", icon: "RefreshCw" },
  recuperacao: { label: "Recuperação de contato", short: "Recuperação", icon: "Undo2" },
  fechamento: { label: "Fechamento de negócio", short: "Fechamento", icon: "Handshake" },
} as const;
export type TemplateChannel = keyof typeof TEMPLATE_CHANNELS;

/** Categorical palette validated for CVD on the dark surface (see README). */
export const CATEGORICAL = ["#14b84a", "#338ced", "#e76624", "#9887ef", "#d28e05"] as const;
export const OTHER_COLOR = "#5f6b66";
