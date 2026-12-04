import { apiUser, HttpError } from "@/lib/auth";
import { route } from "@/lib/api";
import { isUuid } from "@/lib/access";
import { toCSV } from "@/lib/csv";
import { DELIVERY_STATUS, type DeliveryStatus } from "@/lib/constants";
import { resolvePeriod, toISODate } from "@/lib/period";
import { getReport } from "@/lib/queries/reports";

const money = (c: number | null) => (c == null ? "" : (c / 100).toFixed(2).replace(".", ","));
const date = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "");

export const GET = route(async (req) => {
  await apiUser("reports.view");
  const sp = new URL(req.url).searchParams;
  const period = resolvePeriod(sp.get("p") ?? undefined, sp.get("from") ?? undefined, sp.get("to") ?? undefined);
  const owner = sp.get("owner");
  const category = sp.get("category");
  const r = await getReport(period, { ownerId: owner && isUuid(owner) ? owner : undefined, categoryId: category && isUuid(category) ? category : undefined });
  const section = sp.get("section") ?? "history";

  const tables: Record<string, [string, string[], (string | number | null)[][]]> = {
    history: ["historico-entregas", ["Data de entrega", "Serviço", "Cliente", "Categoria", "Responsável", "Valor (R$)"], r.history.map((d) => [date(d.deliveredAt), d.title, d.company, d.category, d.owner, money(d.valueCents)])],
    people: ["desempenho-colaboradores", ["Colaborador", "Entregas", "Meta no período", "% da meta", "Em andamento", "Clientes conquistados", "Valor entregue (R$)"], r.people.map((p) => [p.name, p.delivered, p.goal, p.goalPct, p.inProgress, p.clientsWon, money(p.revenueCents)])],
    category: ["entregas-por-categoria", ["Categoria", "Entregues no período", "Registrados no período", "Valor entregue (R$)"], r.byCategory.map((c) => [c.name, c.delivered, c.total, money(c.revenueCents)])],
    segment: ["clientes-por-segmento", ["Segmento", "Total de clientes", "Conquistados no período", "Ativos"], r.bySegment.map((s) => [s.name, s.total, s.won, s.active])],
    progress: ["servicos-em-andamento", ["Serviço", "Cliente", "Categoria", "Responsável", "Status", "Início", "Prazo"], r.inProgress.map((d) => [d.title, d.company, d.category, d.owner, DELIVERY_STATUS[d.status as DeliveryStatus]?.label ?? d.status, date(d.startDate && `${d.startDate}T12:00:00`), date(d.endDate && `${d.endDate}T12:00:00`)])],
    series: ["entregas-por-periodo", ["Período", "Entregas", "Novos clientes"], r.series.map((s) => [s.bucket, s.delivered, s.clients])],
  };
  const t = tables[section];
  if (!t) throw new HttpError(400, "Seção de relatório inválida.");
  const [name, headers, rows] = t;
  return new Response(toCSV(headers, rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="nexora-${name}-${toISODate(period.from)}_${toISODate(period.to)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
});
