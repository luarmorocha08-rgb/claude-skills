"use client";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ArrowLeft, Bot, Check, ClipboardCopy, Cpu, Lightbulb, ListChecks, MessageSquareQuote, Radar, RotateCcw, Route, Trash2, Wrench } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Mascot } from "@/components/brand/Mascot";
import { ProgressRing } from "@/components/charts/ProgressRing";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useFeedback } from "@/components/ui/Feedback";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { api, type ApiError } from "@/lib/client";
import { GOALS, SIGNALS, SIZES, type SignalKey } from "@/lib/diagnostic-meta";
import type { DiagnosticResultT } from "@/lib/diagnostic";
import { cn, relativeTime } from "@/lib/utils";

type Size = keyof typeof SIZES;
type Goal = keyof typeof GOALS;
type Saved = { id: string; segmentId: string | null; companyName: string; source: string; inputs: { size: Size; goal: Goal; signals: string[]; notes?: string }; result: DiagnosticResultT; createdAt: string };

const GROUPS = [...new Set(Object.values(SIGNALS).map((s) => s.group))];
const PRIORITY = { alta: { label: "Prioridade alta", cls: "border-neon/40 bg-neon/10 text-neon" }, media: { label: "Prioridade média", cls: "border-info/40 bg-info/10 text-info" }, baixa: { label: "Complementar", cls: "border-line text-fg-subtle" } } as const;

export function DiagnosticView({ segments, aiReady, defaultSegmentId, history, saved }: { segments: { id: string; name: string; icon: string }[]; aiReady: boolean; defaultSegmentId?: string; history: { id: string; companyName: string; createdAt: string; source: string; segmentName: string | null; maturity: number }[]; saved: Saved | null }) {
  const router = useRouter();
  const { toast, confirm } = useFeedback();
  const [company, setCompany] = useState(saved?.companyName ?? "");
  const [segmentId, setSegmentId] = useState(saved?.segmentId ?? defaultSegmentId ?? "");
  const [size, setSize] = useState<Size>(saved?.inputs.size ?? "pequena");
  const [goal, setGoal] = useState<Goal>(saved?.inputs.goal ?? "vender_mais");
  const [signals, setSignals] = useState<Set<SignalKey>>(new Set((saved?.inputs.signals ?? []) as SignalKey[]));
  const [notes, setNotes] = useState(saved?.inputs.notes ?? "");
  const [mode, setMode] = useState<"regras" | "ia">(aiReady && saved?.source === "ia" ? "ia" : "regras");
  const [result, setResult] = useState<{ data: DiagnosticResultT; source: string; id: string } | null>(saved ? { data: saved.result, source: saved.source, id: saved.id } : null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [lastSaved, setLastSaved] = useState(saved?.id);
  if (saved?.id !== lastSaved) {
    setLastSaved(saved?.id);
    if (saved) {
      setCompany(saved.companyName);
      setSegmentId(saved.segmentId ?? "");
      setSize(saved.inputs.size);
      setGoal(saved.inputs.goal);
      setSignals(new Set(saved.inputs.signals as SignalKey[]));
      setNotes(saved.inputs.notes ?? "");
      setResult({ data: saved.result, source: saved.source, id: saved.id });
    }
  }

  const toggle = (k: SignalKey) => setSignals((s) => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n; });

  const run = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    setErrors({});
    try {
      const r = await api<{ id: string; source: string; result: DiagnosticResultT }>("/api/diagnostic", { method: "POST", body: { companyName: company, segmentId, size, goal, signals: [...signals], notes, mode } });
      setResult({ data: r.result, source: r.source, id: r.id });
      window.history.replaceState(null, "", `/ferramentas/diagnostico?id=${r.id}`);
      setLastSaved(r.id);
      toast({ kind: "success", title: "Diagnóstico gerado", description: "Salvo no seu histórico.", mascot: true });
      router.refresh();
      setTimeout(() => document.getElementById("resultado")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    } catch (err) {
      const issues = (err as ApiError).issues;
      if (issues) setErrors(Object.fromEntries(issues.map((i) => [i.path, i.message])));
      toast({ kind: "error", title: "Não foi possível gerar", description: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setCompany("");
    setSignals(new Set());
    setNotes("");
    setResult(null);
    setErrors({});
    window.history.replaceState(null, "", "/ferramentas/diagnostico");
  };

  const asText = (d: DiagnosticResultT) =>
    [
      `DIAGNÓSTICO COMERCIAL — ${company}`,
      `Maturidade digital: ${d.maturity}/100 (${d.level})`,
      "",
      d.summary,
      "",
      "PROBLEMAS IDENTIFICADOS",
      ...d.problems.map((p) => `• ${p.title}: ${p.detail}`),
      "",
      "OPORTUNIDADES",
      ...d.opportunities.map((p) => `• ${p.title}: ${p.detail}`),
      "",
      "SERVIÇOS RECOMENDADOS",
      ...d.services.map((s) => `• ${s.name} (${s.priority}) — ${s.reason}`),
      "",
      "ABORDAGEM SUGERIDA",
      ...d.approach.map((a, i) => `${i + 1}. ${a}`),
      "",
      "ARGUMENTOS",
      ...d.arguments.map((a) => `• ${a}`),
      "",
      "PRÓXIMOS PASSOS",
      ...d.nextSteps.map((a, i) => `${i + 1}. ${a}`),
    ].join("\n");

  const copyAll = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(asText(result.data));
      toast({ kind: "success", title: "Diagnóstico copiado" });
    } catch {
      toast({ kind: "error", title: "Não foi possível copiar" });
    }
  };

  const removeSaved = async (id: string) => {
    if (!(await confirm({ title: "Excluir diagnóstico do histórico?", confirmLabel: "Excluir", danger: true }))) return;
    try {
      await api(`/api/diagnostic/${id}`, { method: "DELETE" });
      if (result?.id === id) reset();
      router.refresh();
    } catch (e) {
      toast({ kind: "error", title: "Erro ao excluir", description: (e as Error).message });
    }
  };

  return (
    <div>
      <Link href="/ferramentas" className="mb-4 inline-flex items-center gap-1.5 text-sm text-fg-subtle transition hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> Ferramentas
      </Link>
      <PageHeader eyebrow="Inteligência comercial" title="Diagnóstico Comercial" description="Descreva a empresa e receba um plano de abordagem com problemas, oportunidades e serviços recomendados." />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,460px)_1fr]">
        <div className="space-y-5">
          <Card className="p-5">
            <form onSubmit={run} className="space-y-5">
              <Field label="Empresa" required error={errors.companyName}>
                <Input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Nome da empresa analisada" />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Segmento" required error={errors.segmentId}>
                  <Select value={segmentId} onChange={(e) => setSegmentId(e.target.value)}>
                    <option value="">Selecione…</option>
                    {segments.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </Select>
                </Field>
                <Field label="Porte">
                  <Select value={size} onChange={(e) => setSize(e.target.value as Size)}>
                    {Object.entries(SIZES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </Select>
                </Field>
              </div>
              <Field label="Objetivo principal do cliente">
                <div className="flex flex-wrap gap-2">
                  {Object.entries(GOALS).map(([k, v]) => (
                    <button key={k} type="button" onClick={() => setGoal(k as Goal)} aria-pressed={goal === k}
                      className={cn("rounded-full border px-3 py-1.5 text-xs transition", goal === k ? "border-neon/50 bg-neon/10 text-neon" : "border-line text-fg-muted hover:text-fg")}>
                      {v}
                    </button>
                  ))}
                </div>
              </Field>
              <div>
                <p className="mb-2 text-sm font-medium text-fg">Características observadas <span className="font-normal text-fg-subtle">({signals.size} marcada{signals.size === 1 ? "" : "s"})</span></p>
                <div className="space-y-4">
                  {GROUPS.map((g) => (
                    <div key={g}>
                      <p className="mb-1.5 text-[11px] uppercase tracking-wider text-fg-subtle">{g}</p>
                      <div className="grid gap-1.5">
                        {(Object.entries(SIGNALS) as [SignalKey, (typeof SIGNALS)[SignalKey]][]).filter(([, s]) => s.group === g).map(([k, s]) => {
                          const on = signals.has(k);
                          return (
                            <button key={k} type="button" onClick={() => toggle(k)} role="checkbox" aria-checked={on}
                              className={cn("flex items-center gap-3 rounded-xl border px-3 py-2 text-left text-sm transition", on ? "border-neon/40 bg-neon/[0.06] text-fg" : "border-line text-fg-muted hover:border-line-strong")}>
                              <span className={cn("grid h-4 w-4 shrink-0 place-items-center rounded border transition", on ? "border-neon bg-neon text-ink" : "border-line-strong")}>{on && <Check className="h-3 w-3" strokeWidth={3} />}</span>
                              {s.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <Field label="Observações" hint="Contexto extra (usado pelo modo IA).">
                <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="Ex.: dono decide tudo, já teve site e não deu certo…" />
              </Field>

              <div>
                <p className="mb-2 text-sm font-medium text-fg">Mecanismo</p>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setMode("regras")} aria-pressed={mode === "regras"}
                    className={cn("flex items-center gap-2 rounded-xl border p-3 text-left text-sm transition", mode === "regras" ? "border-neon/50 bg-neon/[0.06]" : "border-line text-fg-muted")}>
                    <Cpu className="h-4 w-4 text-neon" />
                    <span><span className="block font-medium">Regras Nexora</span><span className="block text-[11px] text-fg-subtle">Instantâneo</span></span>
                  </button>
                  <button type="button" disabled={!aiReady} onClick={() => setMode("ia")} aria-pressed={mode === "ia"}
                    className={cn("flex items-center gap-2 rounded-xl border p-3 text-left text-sm transition disabled:cursor-not-allowed disabled:opacity-50", mode === "ia" ? "border-neon/50 bg-neon/[0.06]" : "border-line text-fg-muted")}>
                    <Bot className="h-4 w-4 text-neon" />
                    <span><span className="block font-medium">Inteligência artificial</span><span className="block text-[11px] text-fg-subtle">{aiReady ? "Claude · ~20s" : "Não configurada"}</span></span>
                  </button>
                </div>
                {!aiReady && <p className="mt-2 text-[11px] leading-relaxed text-fg-subtle">A IA fica disponível quando o administrador configura a variável <code className="text-fg-muted">ANTHROPIC_API_KEY</code> no servidor. Até lá, o diagnóstico usa o motor de regras.</p>}
              </div>

              <div className="flex gap-2">
                <Button type="submit" variant="primary" size="lg" className="flex-1" loading={loading} icon={<Radar className="h-4 w-4" />}>Gerar diagnóstico</Button>
                {result && <Button type="button" size="lg" variant="ghost" onClick={reset} icon={<RotateCcw className="h-4 w-4" />}>Novo</Button>}
              </div>
            </form>
          </Card>

          {history.length > 0 && (
            <Card className="p-5">
              <h3 className="mb-3 text-sm font-semibold">Histórico</h3>
              <ul className="space-y-1">
                {history.map((h) => (
                  <li key={h.id} className={cn("group flex items-center gap-3 rounded-lg px-2 py-1.5 transition hover:bg-white/[0.03]", result?.id === h.id && "bg-neon/[0.06]")}>
                    <Link href={`/ferramentas/diagnostico?id=${h.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/[0.04] text-xs tabular-nums text-neon">{h.maturity}</span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm">{h.companyName}</span>
                        <span className="block text-[11px] text-fg-subtle">{h.segmentName ?? "—"} · {h.source === "ia" ? "IA" : "Regras"} · {relativeTime(h.createdAt)}</span>
                      </span>
                    </Link>
                    <button onClick={() => removeSaved(h.id)} className="text-fg-subtle opacity-0 transition hover:text-danger group-hover:opacity-100" aria-label="Excluir"><Trash2 className="h-4 w-4" /></button>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>

        <div id="resultado" className="min-w-0 scroll-mt-20">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Card className="grid min-h-[420px] place-items-center p-8 text-center">
                  <div>
                    <Mascot mood="thinking" size={130} />
                    <p className="mt-3 font-display text-lg">Analisando {company || "a empresa"}…</p>
                    <p className="text-sm text-fg-subtle">{mode === "ia" ? "Consultando a IA. Isso pode levar alguns segundos." : "Cruzando sinais com a base do segmento."}</p>
                    <div className="scan-line mx-auto mt-5 h-1 w-48 overflow-hidden rounded-full bg-white/[0.05]" />
                  </div>
                </Card>
              </motion.div>
            ) : result ? (
              <motion.div key={result.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
                <Card className="energy-border relative overflow-hidden p-6">
                  <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-neon/10 blur-3xl" />
                  <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
                    <ProgressRing value={result.data.maturity} max={100} size={104} label="maturidade" />
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-neon/30 bg-neon/10 px-2.5 py-0.5 text-[11px] text-neon">Maturidade {result.data.level}</span>
                        <span className="flex items-center gap-1 rounded-full border border-line px-2.5 py-0.5 text-[11px] text-fg-subtle">{result.source === "ia" ? <Bot className="h-3 w-3" /> : <Cpu className="h-3 w-3" />}{result.source === "ia" ? "Gerado por IA" : "Motor de regras"}</span>
                      </div>
                      <h2 className="font-display text-xl font-semibold">{company}</h2>
                      <p className="mt-2 text-sm leading-relaxed text-fg-muted">{result.data.summary}</p>
                    </div>
                  </div>
                  <div className="relative mt-5 flex flex-wrap gap-2">
                    <Button size="sm" icon={<ClipboardCopy className="h-3.5 w-3.5" />} onClick={copyAll}>Copiar diagnóstico</Button>
                    <Button size="sm" variant="ghost" onClick={() => router.push(`/clientes?novo=1&empresa=${encodeURIComponent(company)}${segmentId ? `&segmento=${segmentId}` : ""}`)}>Cadastrar como cliente</Button>
                  </div>
                </Card>

                <div className="grid gap-5 lg:grid-cols-2">
                  <Section icon={<AlertTriangle className="h-4 w-4" />} title="Problemas identificados" tone="text-warning">
                    {result.data.problems.length === 0 ? <p className="text-sm text-fg-subtle">Nenhum gargalo marcado.</p> : result.data.problems.map((p) => <Item key={p.title} title={p.title} detail={p.detail} />)}
                  </Section>
                  <Section icon={<Lightbulb className="h-4 w-4" />} title="Oportunidades">
                    {result.data.opportunities.length === 0 ? <p className="text-sm text-fg-subtle">Marque características para ver oportunidades.</p> : result.data.opportunities.map((p) => <Item key={p.title} title={p.title} detail={p.detail} />)}
                  </Section>
                </div>

                <Section icon={<Wrench className="h-4 w-4" />} title="Serviços recomendados">
                  <div className="grid gap-3 md:grid-cols-2">
                    {result.data.services.map((s, i) => (
                      <motion.div key={s.name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="rounded-xl border border-line bg-white/[0.02] p-4">
                        <div className="mb-1 flex items-center gap-2">
                          <span className="font-display text-sm tabular-nums text-fg-subtle">{String(i + 1).padStart(2, "0")}</span>
                          <span className="flex-1 font-medium">{s.name}</span>
                        </div>
                        <p className="text-sm text-fg-muted">{s.reason}</p>
                        <span className={cn("mt-2 inline-block rounded-full border px-2 py-0.5 text-[10px]", PRIORITY[s.priority].cls)}>{PRIORITY[s.priority].label}</span>
                      </motion.div>
                    ))}
                  </div>
                </Section>

                <div className="grid gap-5 lg:grid-cols-2">
                  <Section icon={<Route className="h-4 w-4" />} title="Abordagem sugerida">
                    <ol className="space-y-3">
                      {result.data.approach.map((a, i) => (
                        <li key={i} className="flex gap-3 text-sm text-fg-muted">
                          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-neon/30 text-[11px] text-neon">{i + 1}</span>
                          <span className="pt-0.5">{a}</span>
                        </li>
                      ))}
                    </ol>
                  </Section>
                  <Section icon={<MessageSquareQuote className="h-4 w-4" />} title="Argumentos comerciais">
                    <ul className="space-y-2">
                      {result.data.arguments.map((a, i) => <li key={i} className="rounded-xl border-l-2 border-neon/50 bg-white/[0.02] px-3 py-2 text-sm text-fg-muted">{a}</li>)}
                    </ul>
                  </Section>
                </div>

                <Section icon={<ListChecks className="h-4 w-4" />} title="Próximos passos">
                  <ul className="grid gap-2 md:grid-cols-2">
                    {result.data.nextSteps.map((a, i) => <li key={i} className="flex gap-2 text-sm text-fg-muted"><Check className="mt-0.5 h-4 w-4 shrink-0 text-neon" />{a}</li>)}
                  </ul>
                </Section>
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Card className="grid min-h-[420px] place-items-center p-8 text-center">
                  <div className="max-w-sm">
                    <Mascot mood="idle" size={130} />
                    <p className="mt-3 font-display text-lg">Pronto para analisar</p>
                    <p className="text-sm text-fg-subtle">Preencha a empresa, escolha o segmento e marque o que você observou. O resultado aparece aqui e fica salvo no seu histórico.</p>
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function Section({ icon, title, children, tone = "text-neon" }: { icon: React.ReactNode; title: string; children: React.ReactNode; tone?: string }) {
  return (
    <Card className="p-5">
      <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold">
        <span className={cn("grid h-7 w-7 place-items-center rounded-lg border border-line bg-white/[0.03]", tone)}>{icon}</span>
        {title}
      </h3>
      <div className="space-y-3">{children}</div>
    </Card>
  );
}

function Item({ title, detail }: { title: string; detail: string }) {
  return (
    <div>
      <p className="text-sm font-medium text-fg">{title}</p>
      <p className="text-sm text-fg-muted">{detail}</p>
    </div>
  );
}
