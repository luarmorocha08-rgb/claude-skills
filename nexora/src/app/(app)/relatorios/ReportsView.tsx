"use client";
import { motion } from "framer-motion";
import { Download, FileDown, FileSpreadsheet } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { PeriodFilter } from "@/app/(app)/dashboard/PeriodFilter";
import { AnimatedNumber } from "@/components/charts/AnimatedNumber";
import { BarChart } from "@/components/charts/BarChart";
import { DonutChart } from "@/components/charts/DonutChart";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DeliveryStatusBadge } from "@/components/ui/Badge";
import { useFeedback } from "@/components/ui/Feedback";
import { Select } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { DELIVERY_STATUS, type DeliveryStatus } from "@/lib/constants";
import type { Report } from "@/lib/queries/reports";
import { cn, formatBRL, formatDate } from "@/lib/utils";

type PeriodInfo = { key: string; label: string; bucket: "day" | "week" | "month"; from: string; to: string };

export function ReportsView({ report: r, period, filters, team, categories }: { report: Report; period: PeriodInfo; filters: { owner: string; category: string }; team: { id: string; name: string }[]; categories: { id: string; name: string }[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const { toast } = useFeedback();
  const [pending, start] = useTransition();
  const [pdfLoading, setPdfLoading] = useState(false);

  const setFilter = (k: string, v: string) => {
    const next = new URLSearchParams(sp.toString());
    v ? next.set(k, v) : next.delete(k);
    start(() => router.push(`${pathname}?${next}`, { scroll: false }));
  };
  const csvHref = (section: string) => {
    const next = new URLSearchParams(sp.toString());
    next.set("section", section);
    return `/api/reports/csv?${next}`;
  };

  const fmtBucket = (s: string) => {
    const d = new Date(s + "T12:00:00");
    return period.bucket === "month" ? d.toLocaleDateString("pt-BR", { month: "short" }) : d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
  };
  const tipBucket = (s: string) => {
    const d = new Date(s + "T12:00:00");
    if (period.bucket === "week") return `Semana de ${d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}`;
    if (period.bucket === "month") return d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
    return d.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "short" });
  };

  const ownerName = team.find((t) => t.id === filters.owner)?.name;
  const categoryName = categories.find((c) => c.id === filters.category)?.name;
  const rangeLabel = `${formatDate(period.from)} – ${formatDate(period.to)}`;
  const maxCat = Math.max(1, ...r.byCategory.map((c) => c.delivered));

  const exportPdf = async () => {
    setPdfLoading(true);
    try {
      const [{ jsPDF }, { autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      const W = doc.internal.pageSize.getWidth();
      doc.setFillColor(5, 7, 6);
      doc.rect(0, 0, W, 86, "F");
      doc.setTextColor(0, 230, 118);
      doc.setFontSize(20);
      doc.text("Nexora", 40, 42);
      doc.setTextColor(229, 231, 235);
      doc.setFontSize(10);
      doc.text("Ideias em soluções reais · Relatório gerencial", 40, 60);
      doc.text(`${rangeLabel}${ownerName ? ` · ${ownerName}` : ""}${categoryName ? ` · ${categoryName}` : ""}`, 40, 74);
      doc.setTextColor(20, 20, 20);
      let y = 112;
      const kpis: [string, string][] = [
        ["Entregas", String(r.kpis.delivered)],
        ["Clientes conquistados", String(r.kpis.clientsWon)],
        ["Em andamento", String(r.kpis.inProgress)],
        ["Valor entregue", formatBRL(r.kpis.revenueCents)],
      ];
      const colW = (W - 80) / kpis.length;
      kpis.forEach(([l, v], i) => {
        doc.setFontSize(8);
        doc.setTextColor(110);
        doc.text(l.toUpperCase(), 40 + i * colW, y);
        doc.setFontSize(16);
        doc.setTextColor(11, 31, 20);
        doc.text(v, 40 + i * colW, y + 20);
      });
      y += 44;
      const head = { fillColor: [11, 31, 20] as [number, number, number], textColor: [229, 231, 235] as [number, number, number], fontStyle: "bold" as const };
      const table = (title: string, h: string[], body: (string | number)[][]) => {
        const last = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable;
        let top = last ? last.finalY + 28 : y;
        if (top > doc.internal.pageSize.getHeight() - 100) {
          doc.addPage();
          top = 48;
        }
        doc.setFontSize(12);
        doc.setTextColor(11, 31, 20);
        doc.text(title, 40, top);
        autoTable(doc, { startY: top + 8, head: [h], body: body.length ? body : [[{ content: "Sem dados no período", colSpan: h.length } as unknown as string]], headStyles: head, styles: { fontSize: 8, cellPadding: 5 }, alternateRowStyles: { fillColor: [245, 247, 246] }, margin: { left: 40, right: 40 } });
      };
      table("Desempenho por colaborador", ["Colaborador", "Entregas", "Meta", "% meta", "Andamento", "Clientes", "Valor"], r.people.map((p) => [p.name, p.delivered, p.goal, `${p.goalPct}%`, p.inProgress, p.clientsWon, formatBRL(p.revenueCents)]));
      table("Entregas por categoria", ["Categoria", "Entregues", "Registrados", "Valor"], r.byCategory.map((c) => [c.name, c.delivered, c.total, formatBRL(c.revenueCents)]));
      table("Clientes por segmento", ["Segmento", "Total", "Conquistados no período", "Ativos"], r.bySegment.map((s) => [s.name, s.total, s.won, s.active]));
      table("Serviços em andamento", ["Serviço", "Cliente", "Responsável", "Status", "Prazo"], r.inProgress.map((d) => [d.title, d.company, d.owner ?? "—", DELIVERY_STATUS[d.status as DeliveryStatus]?.label ?? d.status, d.endDate ? formatDate(d.endDate) : "—"]));
      table("Histórico de entregas", ["Data", "Serviço", "Cliente", "Responsável", "Valor"], r.history.map((d) => [formatDate(d.deliveredAt), d.title, d.company, d.owner ?? "—", formatBRL(d.valueCents)]));
      const pages = doc.getNumberOfPages();
      for (let i = 1; i <= pages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(140);
        doc.text(`Gerado em ${new Date().toLocaleString("pt-BR")} · Página ${i} de ${pages}`, 40, doc.internal.pageSize.getHeight() - 20);
      }
      doc.save(`nexora-relatorio-${period.from}_${period.to}.pdf`);
      toast({ kind: "success", title: "PDF gerado" });
    } catch (e) {
      console.error(e);
      toast({ kind: "error", title: "Não foi possível gerar o PDF", description: (e as Error).message });
    } finally {
      setPdfLoading(false);
    }
  };

  const Csv = ({ section }: { section: string }) => (
    <a href={csvHref(section)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-fg-subtle transition hover:bg-white/[0.04] hover:text-neon" download>
      <Download className="h-3.5 w-3.5" /> CSV
    </a>
  );
  const Head = ({ title, sub, section }: { title: string; sub?: string; section: string }) => (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        {sub && <p className="text-xs text-fg-subtle">{sub}</p>}
      </div>
      <Csv section={section} />
    </div>
  );

  return (
    <div>
      <PageHeader
        eyebrow="Gestão"
        title="Relatórios"
        description={`${period.label} · ${rangeLabel}`}
        actions={<Button variant="primary" icon={<FileDown className="h-4 w-4" />} loading={pdfLoading} onClick={exportPdf}>Exportar PDF</Button>}
      />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <PeriodFilter current={period.key} from={period.from} to={period.to} />
        <div className="flex gap-2 lg:ml-auto">
          <Select value={filters.owner} onChange={(e) => setFilter("owner", e.target.value)} aria-label="Colaborador" className="min-w-[180px]">
            <option value="">Toda a equipe</option>
            {team.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </Select>
          <Select value={filters.category} onChange={(e) => setFilter("category", e.target.value)} aria-label="Categoria" className="min-w-[170px]">
            <option value="">Todas as categorias</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </div>
      </div>

      <div className={cn("space-y-5 transition-opacity", pending && "opacity-50")}>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          {([
            ["Entregas no período", r.kpis.delivered, undefined],
            ["Serviços registrados", r.kpis.registered, undefined],
            ["Clientes conquistados", r.kpis.clientsWon, undefined],
            ["Em andamento agora", r.kpis.inProgress, undefined],
            ["Valor entregue", r.kpis.revenueCents, (n: number) => formatBRL(n)],
          ] as [string, number, ((n: number) => string) | undefined][]).map(([label, value, fmt], i) => (
            <motion.div key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="h-full p-4">
                <p className="text-[11px] uppercase tracking-wider text-fg-subtle">{label}</p>
                <p className="mt-1 font-display text-2xl tabular-nums"><AnimatedNumber value={value} format={fmt} /></p>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
          <Card className="min-w-0 p-5">
            <Head title="Entregas por período" sub={`Agrupado por ${period.bucket === "day" ? "dia" : period.bucket === "week" ? "semana" : "mês"}`} section="series" />
            <BarChart data={r.series.map((s) => ({ label: s.bucket, value: s.delivered, tip: tipBucket(s.bucket) }))} valueLabel="entregas" formatX={fmtBucket} height={240} />
          </Card>
          <Card className="min-w-0 p-5">
            <Head title="Clientes por segmento" sub="Carteira total" section="segment" />
            {r.bySegment.length === 0 ? <p className="text-sm text-fg-subtle">Sem clientes.</p> : <DonutChart data={r.bySegment.map((s) => ({ name: s.name, value: s.total }))} centerLabel="clientes" />}
          </Card>
        </div>

        <div className="grid gap-5 xl:grid-cols-2">
          <Card className="min-w-0 p-5">
            <Head title="Entregas por categoria" sub="Entregues no período" section="category" />
            {r.byCategory.length === 0 ? <p className="text-sm text-fg-subtle">Sem serviços.</p> : (
              <ul className="space-y-3">
                {r.byCategory.map((c) => (
                  <li key={c.name}>
                    <div className="mb-1 flex items-center gap-2 text-sm">
                      <span className="h-2.5 w-2.5 rounded-sm" style={{ background: c.color }} />
                      <span className="flex-1">{c.name}</span>
                      <span className="tabular-nums text-fg">{c.delivered}</span>
                      <span className="w-24 text-right text-xs tabular-nums text-fg-subtle">{formatBRL(c.revenueCents)}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/[0.04]">
                      <motion.div className="h-full rounded-full" style={{ background: c.color }} initial={{ width: 0 }} animate={{ width: `${(c.delivered / maxCat) * 100}%` }} transition={{ duration: 0.7 }} />
                    </div>
                    <p className="mt-0.5 text-[11px] text-fg-subtle">{c.total} registrado(s) no período</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card className="min-w-0 p-5">
            <Head title="Desempenho por colaborador" sub="Meta proporcional ao período" section="people" />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px] text-sm">
                <thead><tr className="text-left text-[11px] uppercase tracking-wider text-fg-subtle"><th className="pb-2 font-medium">Colaborador</th><th className="pb-2 text-right font-medium">Entregas</th><th className="pb-2 pl-4 font-medium">Meta</th><th className="pb-2 text-right font-medium">Clientes</th><th className="pb-2 text-right font-medium">Valor</th></tr></thead>
                <tbody>
                  {r.people.map((p) => (
                    <tr key={p.id} className="border-t border-line/60">
                      <td className="py-2.5"><Link href={`/equipe/${p.id}`} className="hover:text-neon">{p.name}</Link></td>
                      <td className="py-2.5 text-right tabular-nums">{p.delivered}</td>
                      <td className="py-2.5 pl-4">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/[0.05]"><div className="h-full rounded-full bg-neon" style={{ width: `${Math.min(100, p.goalPct)}%` }} /></div>
                          <span className="text-[11px] tabular-nums text-fg-subtle">{p.goalPct}%</span>
                        </div>
                      </td>
                      <td className="py-2.5 text-right tabular-nums">{p.clientsWon}</td>
                      <td className="py-2.5 text-right tabular-nums text-fg-muted">{formatBRL(p.revenueCents)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <Card className="min-w-0 p-5">
          <Head title={`Serviços em andamento (${r.inProgress.length})`} sub="Situação atual, independente do período" section="progress" />
          <DataTable
            empty="Nenhum serviço em andamento."
            head={["Serviço", "Cliente", "Responsável", "Status", "Prazo"]}
            rows={r.inProgress.map((d) => ({
              id: d.id,
              cells: [
                <Link key="t" href={`/servicos/${d.id}`} className="hover:text-neon">{d.title}</Link>,
                d.company,
                d.owner ?? "—",
                <DeliveryStatusBadge key="s" status={d.status as DeliveryStatus} />,
                <span key="p" className={d.endDate && d.endDate < new Date().toISOString().slice(0, 10) ? "text-danger" : ""}>{d.endDate ? formatDate(d.endDate) : "—"}</span>,
              ],
            }))}
          />
        </Card>

        <Card className="min-w-0 p-5">
          <Head title={`Histórico de entregas (${r.history.length})`} sub="Entregues no período" section="history" />
          <DataTable
            empty="Nenhuma entrega no período."
            head={["Data", "Serviço", "Cliente", "Categoria", "Responsável", "Valor"]}
            rows={r.history.map((d) => ({
              id: d.id,
              cells: [formatDate(d.deliveredAt), <Link key="t" href={`/servicos/${d.id}`} className="hover:text-neon">{d.title}</Link>, d.company, d.category ?? "—", d.owner ?? "—", formatBRL(d.valueCents)],
            }))}
          />
        </Card>

        <p className="flex items-center gap-1.5 text-[11px] text-fg-subtle"><FileSpreadsheet className="h-3.5 w-3.5" /> Os arquivos CSV usam ponto e vírgula e abrem direto no Excel ou Google Planilhas.</p>
      </div>
    </div>
  );
}

function DataTable({ head, rows, empty }: { head: string[]; rows: { id: string; cells: React.ReactNode[] }[]; empty: string }) {
  const [limit, setLimit] = useState(15);
  if (rows.length === 0) return <p className="text-sm text-fg-subtle">{empty}</p>;
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead><tr className="text-left text-[11px] uppercase tracking-wider text-fg-subtle">{head.map((h) => <th key={h} className="pb-2 pr-3 font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {rows.slice(0, limit).map((r) => (
              <tr key={r.id} className="border-t border-line/60">{r.cells.map((c, i) => <td key={i} className="max-w-[280px] truncate py-2.5 pr-3 text-fg-muted first:text-fg">{c}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > limit && <button onClick={() => setLimit((l) => l + 30)} className="mt-3 text-xs text-neon hover:underline">Mostrar mais ({rows.length - limit} restantes)</button>}
    </>
  );
}
