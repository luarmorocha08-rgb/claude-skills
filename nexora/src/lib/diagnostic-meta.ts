/** Client-safe constants for the Diagnóstico Comercial (no zod). */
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

