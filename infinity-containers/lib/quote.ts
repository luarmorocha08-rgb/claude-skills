import { z } from "zod";

export const SERVICES = ["Venda", "Locação", "Projeto personalizado", "Transporte"] as const;
export const MODES = ["Venda", "Locação", "Ainda não sei"] as const;
export const UFS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"] as const;

export const quoteSchema = z.object({
  name: z.string().trim().min(3, "Informe seu nome completo").max(120),
  phone: z.string().trim().refine((v) => v.replace(/\D/g, "").length >= 10, "Informe um telefone válido com DDD"),
  email: z.string().trim().email("Informe um e-mail válido").max(160),
  city: z.string().trim().min(2, "Informe sua cidade").max(120),
  state: z.enum(UFS, { errorMap: () => ({ message: "Selecione o estado" }) }),
  service: z.enum(SERVICES, { errorMap: () => ({ message: "Selecione o serviço" }) }),
  model: z.string().trim().max(120).optional().default(""),
  mode: z.enum(MODES, { errorMap: () => ({ message: "Selecione uma opção" }) }),
  message: z.string().trim().min(10, "Descreva brevemente sua necessidade").max(2000),
  website: z.string().max(0).optional(), // honeypot anti-spam
});

export type QuoteInput = z.infer<typeof quoteSchema>;

export function quoteToWhatsApp(q: Partial<QuoteInput>) {
  return [
    "Olá, Infinity Containers! Gostaria de solicitar um orçamento (enviado pelo site):",
    `• Nome: ${q.name ?? ""}`,
    `• Cidade: ${q.city ?? ""}${q.state ? `/${q.state}` : ""}`,
    `• Serviço: ${q.service ?? ""}`,
    q.model ? `• Modelo: ${q.model}` : "",
    `• Modalidade: ${q.mode ?? ""}`,
    `• Necessidade: ${q.message ?? ""}`,
  ].filter(Boolean).join("\n");
}
