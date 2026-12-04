import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { DiagnosticResult, GOALS, SIGNALS, SIZES, type DiagnosticInputT, type DiagnosticResultT, type SegmentContext } from "./diagnostic";

/**
 * Integração opcional com IA (Claude). Só fica ativa quando ANTHROPIC_API_KEY está
 * configurada no servidor — sem a chave, a aplicação usa o motor de regras e informa
 * isso na interface. Nada aqui é simulado.
 */
export const AI_MODEL = "claude-opus-5-5";
export const aiConfigured = () => !!process.env.ANTHROPIC_API_KEY;

export class AiError extends Error {}

export async function aiDiagnostic(input: DiagnosticInputT, seg: SegmentContext, catalog: string[]): Promise<DiagnosticResultT> {
  if (!aiConfigured()) throw new AiError("A integração com IA não está configurada (ANTHROPIC_API_KEY ausente).");
  const client = new Anthropic();
  const signals = input.signals.map((k) => `- ${SIGNALS[k].label}`).join("\n") || "- Nenhum gargalo marcado";
  const prompt = `Você é consultor comercial da Nexora, empresa de tecnologia (sites, sistemas, IA e automação) que atende pequenas e médias empresas no Brasil.
Faça um diagnóstico comercial da empresa abaixo para orientar o colaborador que vai abordá-la. Escreva em português do Brasil, de forma objetiva e prática.

Empresa: ${input.companyName}
Segmento: ${seg.name}
Porte: ${SIZES[input.size]}
Objetivo principal do cliente: ${GOALS[input.goal]}
Sinais observados pelo colaborador:
${signals}
Observações do colaborador: ${input.notes || "(nenhuma)"}

Abordagens que a Nexora já usa neste segmento:
${seg.approach.map((a) => `- ${a}`).join("\n")}

Recomende serviços apenas desta lista do catálogo da Nexora: ${catalog.join(", ")}.
"maturity" é a maturidade digital de 0 a 100; "level" é uma palavra como Inicial, Intermediária ou Avançada. Liste problemas e oportunidades concretos, de 3 a 5 serviços priorizados, passos de abordagem, argumentos comerciais e próximos passos.`;

  const res = await client.messages.parse({
    model: AI_MODEL,
    max_tokens: 4096,
    messages: [{ role: "user", content: prompt }],
    output_config: { format: zodOutputFormat(DiagnosticResult) },
  });
  if (res.stop_reason === "refusal") throw new AiError("A IA recusou gerar este diagnóstico.");
  if (!res.parsed_output) throw new AiError("A IA não retornou um diagnóstico válido.");
  const allowed = new Set(catalog);
  return { ...res.parsed_output, services: res.parsed_output.services.filter((s) => allowed.has(s.name)) };
}
