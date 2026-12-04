/**
 * Diagnóstico Comercial — motor de regras determinístico.
 * Pure module (no DB, no network): recebe os sinais marcados pelo colaborador e o
 * conteúdo estratégico do segmento, e devolve um diagnóstico estruturado.
 * Quando ANTHROPIC_API_KEY estiver configurada, a rota pode usar IA no lugar deste motor
 * (ver src/lib/ai.ts); o formato de saída é o mesmo.
 */
import { z } from "zod";

export const SIGNALS = {
  sem_site: { label: "Não possui site ou o site está desatualizado", group: "Presença digital" },
  instagram_fraco: { label: "Instagram pouco ativo ou sem estratégia", group: "Presença digital" },
  poucas_avaliacoes: { label: "Poucas avaliações no Google / Maps", group: "Presença digital" },
  sem_trafego: { label: "Não investe em anúncios ou não mede resultados", group: "Presença digital" },
  whatsapp_manual: { label: "Atendimento no WhatsApp 100% manual", group: "Atendimento" },
  demora_resposta: { label: "Demora para responder clientes", group: "Atendimento" },
  alto_volume: { label: "Alto volume de mensagens repetitivas", group: "Atendimento" },
  sem_agendamento: { label: "Sem agendamento, pedido ou orçamento online", group: "Atendimento" },
  sem_crm: { label: "Não controla leads e clientes em um sistema", group: "Gestão" },
  planilhas: { label: "Processos em papel ou planilhas soltas", group: "Gestão" },
  sem_indicadores: { label: "Não acompanha indicadores de vendas", group: "Gestão" },
  equipe_sobrecarregada: { label: "Equipe sobrecarregada com tarefas operacionais", group: "Gestão" },
  sem_recorrencia: { label: "Pouca recompra ou retorno de clientes", group: "Vendas" },
  sem_followup: { label: "Não faz follow-up de orçamentos", group: "Vendas" },
  depende_indicacao: { label: "Depende quase só de indicação", group: "Vendas" },
  sistemas_desconectados: { label: "Usa ferramentas que não conversam entre si", group: "Gestão" },
} as const;
export type SignalKey = keyof typeof SIGNALS;
export const SIGNAL_KEYS = Object.keys(SIGNALS) as SignalKey[];

export const SIZES = { pequena: "Pequena (até 10 pessoas)", media: "Média (11–50 pessoas)", grande: "Grande (50+ pessoas)" } as const;
export const GOALS = {
  vender_mais: "Vender mais",
  atender_melhor: "Atender melhor",
  economizar_tempo: "Economizar tempo da equipe",
  organizar: "Organizar a gestão",
  presenca: "Fortalecer a presença digital",
} as const;

export const DiagnosticInput = z.object({
  segmentId: z.string().uuid("Selecione o segmento."),
  companyName: z.string().trim().min(2, "Informe o nome da empresa.").max(160),
  size: z.enum(["pequena", "media", "grande"]).default("pequena"),
  goal: z.enum(["vender_mais", "atender_melhor", "economizar_tempo", "organizar", "presenca"]).default("vender_mais"),
  signals: z.array(z.enum(SIGNAL_KEYS as [SignalKey, ...SignalKey[]])).max(SIGNAL_KEYS.length).default([]),
  notes: z.string().trim().max(2000).optional().default(""),
  mode: z.enum(["regras", "ia"]).default("regras"),
});
export type DiagnosticInputT = z.infer<typeof DiagnosticInput>;

export const DiagnosticResult = z.object({
  maturity: z.number().int().min(0).max(100),
  level: z.string(),
  summary: z.string(),
  problems: z.array(z.object({ title: z.string(), detail: z.string() })),
  opportunities: z.array(z.object({ title: z.string(), detail: z.string() })),
  services: z.array(z.object({ name: z.string(), reason: z.string(), priority: z.enum(["alta", "media", "baixa"]) })),
  approach: z.array(z.string()),
  arguments: z.array(z.string()),
  nextSteps: z.array(z.string()),
});
export type DiagnosticResultT = z.infer<typeof DiagnosticResult>;

type Rule = { weight: number; problem: [string, string]; opportunity: [string, string]; services: string[]; argument: string };

const RULES: Record<SignalKey, Rule> = {
  sem_site: {
    weight: 8,
    problem: ["Baixa credibilidade online", "Sem um site atualizado, quem pesquisa a empresa no Google não encontra informações confiáveis e acaba indo para a concorrência."],
    opportunity: ["Site que converte", "Um site rápido, com prova social e botão de WhatsApp transforma buscas em contatos qualificados."],
    services: ["Site profissional", "Landing page"],
    argument: "Mais de 80% dos clientes pesquisam a empresa na internet antes de entrar em contato — sem site, essa venda nem começa.",
  },
  instagram_fraco: {
    weight: 5,
    problem: ["Vitrine digital fraca", "O Instagram não mostra resultados nem gera desejo; a audiência não vira cliente."],
    opportunity: ["Instagram como canal de vendas", "Linha editorial, destaques organizados e link direto para atendimento ou agendamento."],
    services: ["Estratégia de aquisição"],
    argument: "Perfil organizado com provas reais funciona como vendedor 24h para quem chega por indicação.",
  },
  poucas_avaliacoes: {
    weight: 4,
    problem: ["Pouca prova social", "Poucas avaliações reduzem a confiança e o ranqueamento no Google Maps."],
    opportunity: ["Rotina automática de avaliações", "Pedir avaliação no momento certo, de forma automática, após cada atendimento."],
    services: ["Automação de atendimento"],
    argument: "Empresas com mais avaliações aparecem antes no Maps e recebem mais ligações sem gastar com anúncios.",
  },
  sem_trafego: {
    weight: 5,
    problem: ["Aquisição imprevisível", "Sem campanhas mensuráveis, o volume de clientes oscila e não há como escalar."],
    opportunity: ["Aquisição previsível", "Campanhas com página dedicada e rastreamento para saber o custo de cada cliente."],
    services: ["Estratégia de aquisição", "Landing page"],
    argument: "Com rastreamento, cada real investido é medido: dá para saber exatamente quanto custa conquistar um cliente.",
  },
  whatsapp_manual: {
    weight: 8,
    problem: ["Atendimento dependente de pessoas", "Todo contato depende de alguém disponível; fora do horário, o cliente fica sem resposta."],
    opportunity: ["Atendimento 24h com IA", "Respostas imediatas, triagem e transbordo para humano só quando necessário."],
    services: ["Atendimento automatizado", "Chatbot inteligente"],
    argument: "Quem responde primeiro tem muito mais chance de fechar — a IA responde em segundos, inclusive à noite e no fim de semana.",
  },
  demora_resposta: {
    weight: 7,
    problem: ["Leads esfriando", "A demora na resposta faz o cliente procurar outra empresa antes do retorno."],
    opportunity: ["Resposta imediata", "Primeira resposta automática com as informações que o cliente mais pede."],
    services: ["Atendimento automatizado", "Automação de atendimento"],
    argument: "Responder em até 5 minutos multiplica as chances de conversão em relação a responder em uma hora.",
  },
  alto_volume: {
    weight: 6,
    problem: ["Equipe presa em perguntas repetidas", "Preço, horário e endereço consomem horas que poderiam ir para vendas."],
    opportunity: ["IA treinada no negócio", "Um chatbot que responde as dúvidas frequentes com as regras e o tom da empresa."],
    services: ["Chatbot inteligente", "Agente de IA"],
    argument: "Se 70% das perguntas são sempre as mesmas, a IA libera a equipe para o que realmente gera receita.",
  },
  sem_agendamento: {
    weight: 7,
    problem: ["Fricção para comprar", "Agendar, pedir ou solicitar orçamento exige troca de mensagens e gera desistência."],
    opportunity: ["Autoatendimento", "Agendamento/pedido online integrado ao WhatsApp, com confirmação e lembrete automáticos."],
    services: ["Sistema web", "Automação de atendimento", "Aplicativo"],
    argument: "Lembretes automáticos reduzem faltas e o cliente agenda na hora que quiser, sem depender da recepção.",
  },
  sem_crm: {
    weight: 7,
    problem: ["Clientes e leads se perdem", "Sem histórico centralizado, oportunidades são esquecidas e não há visão do funil."],
    opportunity: ["Funil organizado", "Cada contato registrado, com etapa, responsável e próximo passo."],
    services: ["Estruturação comercial", "Sistema web"],
    argument: "O que não é registrado não é acompanhado — um funil simples já recupera vendas que hoje passam despercebidas.",
  },
  planilhas: {
    weight: 6,
    problem: ["Operação frágil", "Papel e planilhas soltas geram erros, retrabalho e dependência de quem 'sabe onde está'."],
    opportunity: ["Sistema sob medida", "Processos digitais com permissões, histórico e relatórios automáticos."],
    services: ["Sistema web", "Otimização de processos"],
    argument: "Digitalizar o processo reduz erros e permite crescer sem contratar na mesma proporção.",
  },
  sem_indicadores: {
    weight: 5,
    problem: ["Decisões no escuro", "Sem números de vendas e atendimento, não dá para saber o que funciona."],
    opportunity: ["Painel de indicadores", "Relatórios automáticos com os números que importam para o dono."],
    services: ["Fluxo operacional", "Consultoria digital"],
    argument: "Com indicadores semanais, o gestor enxerga gargalos antes que virem prejuízo.",
  },
  equipe_sobrecarregada: {
    weight: 6,
    problem: ["Equipe sem tempo para crescer", "Tarefas manuais repetitivas consomem o tempo da equipe."],
    opportunity: ["Automação de rotinas", "Robôs que executam tarefas repetitivas, relatórios e lembretes."],
    services: ["Fluxo operacional", "Assistente virtual", "Agente de IA"],
    argument: "Cada hora economizada em tarefa manual é uma hora a mais atendendo e vendendo.",
  },
  sem_recorrencia: {
    weight: 6,
    problem: ["Baixo retorno de clientes", "Clientes compram uma vez e não voltam por falta de relacionamento."],
    opportunity: ["Relacionamento automático", "Mensagens de pós-venda, aniversário e reativação no momento certo."],
    services: ["Automação comercial", "Automação de atendimento"],
    argument: "Vender para quem já é cliente custa até 5 vezes menos do que conquistar um novo.",
  },
  sem_followup: {
    weight: 7,
    problem: ["Orçamentos esquecidos", "Sem follow-up, orçamentos enviados morrem sem resposta."],
    opportunity: ["Follow-up automático", "Sequência de mensagens após o orçamento, com aviso para o vendedor intervir."],
    services: ["Automação comercial", "Estruturação comercial"],
    argument: "A maior parte das vendas acontece depois do segundo contato — e a maioria das empresas para no primeiro.",
  },
  depende_indicacao: {
    weight: 5,
    problem: ["Crescimento limitado", "Depender só de indicação deixa o faturamento instável e difícil de prever."],
    opportunity: ["Novo canal de aquisição", "Combinar presença digital e campanhas para gerar demanda própria."],
    services: ["Estratégia de aquisição", "Site profissional"],
    argument: "Indicação é ótima, mas não escala; um canal digital previsível dá controle sobre o crescimento.",
  },
  sistemas_desconectados: {
    weight: 5,
    problem: ["Retrabalho entre ferramentas", "Dados digitados mais de uma vez em sistemas que não se comunicam."],
    opportunity: ["Integração entre plataformas", "Conectar as ferramentas atuais para os dados fluírem sozinhos."],
    services: ["Integração entre plataformas", "Integração com IA"],
    argument: "Integrar o que já existe costuma ser mais barato do que trocar de sistema — e elimina erros de digitação.",
  },
};

const GOAL_BOOST: Record<keyof typeof GOALS, string[]> = {
  vender_mais: ["Automação comercial", "Estratégia de aquisição", "Landing page", "Estruturação comercial"],
  atender_melhor: ["Atendimento automatizado", "Chatbot inteligente", "Automação de atendimento"],
  economizar_tempo: ["Fluxo operacional", "Agente de IA", "Integração entre plataformas", "Assistente virtual"],
  organizar: ["Sistema web", "Otimização de processos", "Estruturação comercial"],
  presenca: ["Site profissional", "Estratégia de aquisição", "Landing page"],
};

export type SegmentContext = {
  name: string;
  approach: string[];
  arguments: string[];
  services: string[];
};

const MAX_WEIGHT = SIGNAL_KEYS.reduce((s, k) => s + RULES[k].weight, 0);

export function runDiagnostic(input: Pick<DiagnosticInputT, "companyName" | "size" | "goal" | "signals">, seg: SegmentContext): DiagnosticResultT {
  const signals = [...new Set(input.signals)];
  const gap = signals.reduce((s, k) => s + RULES[k].weight, 0);
  const maturity = Math.max(5, Math.round(100 - (gap / MAX_WEIGHT) * 95));
  const level = maturity >= 75 ? "Avançada" : maturity >= 50 ? "Intermediária" : maturity >= 30 ? "Inicial" : "Muito inicial";

  // Score each service: signal hits (weighted) + goal fit + segment recommendation.
  const scores = new Map<string, { score: number; reasons: string[] }>();
  const bump = (name: string, by: number, reason?: string) => {
    const cur = scores.get(name) ?? { score: 0, reasons: [] };
    cur.score += by;
    if (reason && !cur.reasons.includes(reason)) cur.reasons.push(reason);
    scores.set(name, cur);
  };
  for (const k of signals) RULES[k].services.forEach((s, i) => bump(s, RULES[k].weight - i * 2, RULES[k].problem[0].toLowerCase()));
  for (const s of GOAL_BOOST[input.goal]) if (scores.has(s)) bump(s, 4);
  for (const s of seg.services) if (scores.has(s)) bump(s, 2);
  if (signals.length === 0) {
    GOAL_BOOST[input.goal].slice(0, 2).forEach((s) => bump(s, 5, `objetivo: ${GOALS[input.goal].toLowerCase()}`));
    bump("Consultoria digital", 4, "mapear oportunidades de ganho");
  }

  const ranked = [...scores.entries()].sort((a, b) => b[1].score - a[1].score).slice(0, input.size === "pequena" ? 4 : 5);
  const top = ranked[0]?.[1].score ?? 1;
  const services = ranked.map(([name, v]) => ({
    name,
    reason: `Resolve ${v.reasons.slice(0, 2).join(" e ") || "gargalos identificados"}.`,
    priority: (v.score >= top * 0.75 ? "alta" : v.score >= top * 0.45 ? "media" : "baixa") as "alta" | "media" | "baixa",
  }));

  const ordered = [...signals].sort((a, b) => RULES[b].weight - RULES[a].weight);
  const problems = ordered.map((k) => ({ title: RULES[k].problem[0], detail: RULES[k].problem[1] }));
  const opportunities = ordered.slice(0, 5).map((k) => ({ title: RULES[k].opportunity[0], detail: RULES[k].opportunity[1] }));
  const args = [...ordered.slice(0, 3).map((k) => RULES[k].argument), ...seg.arguments.slice(0, 2)];

  const first = services[0]?.name;
  const approach = [
    `Abra a conversa pelo objetivo do cliente — ${GOALS[input.goal].toLowerCase()} — e não pela tecnologia.`,
    problems[0] ? `Valide a dor principal: "${problems[0].title}". Peça um exemplo real da última semana.` : "Faça perguntas abertas para descobrir onde a empresa perde tempo ou clientes.",
    ...seg.approach.slice(0, 2),
    first ? `Proponha começar por ${first} como projeto de entrada, com resultado mensurável em poucas semanas.` : "Proponha um diagnóstico aprofundado como primeiro passo.",
  ];

  const nextSteps = [
    "Agendar reunião de 30 minutos para validar o diagnóstico com o decisor.",
    first ? `Montar proposta de ${first}${services[1] ? ` com opção de incluir ${services[1].name}` : ""}.` : "Montar proposta de consultoria digital.",
    "Registrar o cliente e as interações na Nexora para acompanhar o funil.",
    "Enviar follow-up em até 48h após a reunião.",
  ];

  const summary =
    signals.length === 0
      ? `${input.companyName} não apresentou gargalos marcados. Maturidade digital ${level.toLowerCase()} — o foco é potencializar o que já funciona em ${seg.name.toLowerCase()}.`
      : `${input.companyName} tem maturidade digital ${level.toLowerCase()} (${maturity}/100). Foram identificados ${signals.length} ponto(s) de melhoria, com destaque para ${problems
          .slice(0, 2)
          .map((p) => p.title.toLowerCase())
          .join(" e ")}. Recomenda-se começar por ${first ?? "um diagnóstico aprofundado"}.`;

  return { maturity, level, summary, problems, opportunities, services, approach, arguments: args, nextSteps };
}
