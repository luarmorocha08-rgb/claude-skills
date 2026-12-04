"use client";
import { motion } from "framer-motion";
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Activity, Briefcase, CheckCircle2, Clock, Crown, Flag, Hourglass, PieChart, Sparkles, Target, TrendingUp, UserPlus, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Mascot } from "@/components/brand/Mascot";
import { AnimatedNumber } from "@/components/charts/AnimatedNumber";
import { AreaChart } from "@/components/charts/AreaChart";
import { BarChart } from "@/components/charts/BarChart";
import { DonutChart } from "@/components/charts/DonutChart";
import { ProgressRing } from "@/components/charts/ProgressRing";
import { Avatar } from "@/components/ui/Avatar";
import { ClientStatusBadge, DeliveryStatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { useFeedback } from "@/components/ui/Feedback";
import { Tabs } from "@/components/ui/Tabs";
import { useCan } from "@/components/shell/UserContext";
import type { ClientStatus, DeliveryStatus } from "@/lib/constants";
import type { DashboardData } from "@/lib/queries/dashboard";
import { cn, formatBRL, formatDate, relativeTime } from "@/lib/utils";
import { PeriodFilter } from "./PeriodFilter";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } } };

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}

function Kpi({ label, value, icon, delta, hint, accent }: { label: string; value: number; icon: ReactNode; delta?: number; hint?: string; accent?: boolean }) {
  return (
    <motion.div variants={item}>
      <Card interactive className={cn("group relative h-full overflow-hidden p-4", accent && "energy-border")}>
        <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-neon/[0.06] blur-2xl transition-opacity group-hover:opacity-100" />
        <div className="flex items-center justify-between">
          <span className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-white/[0.03] text-neon">{icon}</span>
          {delta !== undefined && (
            <span className={cn("flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-medium tabular-nums", delta >= 0 ? "bg-neon/10 text-neon" : "bg-danger/10 text-danger")} title="Comparado ao período anterior">
              {delta >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
              {Math.abs(delta)}%
            </span>
          )}
        </div>
        <p className="mt-4 font-display text-[1.7rem] font-semibold leading-none text-white">
          <AnimatedNumber value={value} />
        </p>
        <p className="mt-1.5 text-xs text-fg-muted">{label}</p>
        {hint && <p className="mt-0.5 text-[11px] text-fg-subtle">{hint}</p>}
      </Card>
    </motion.div>
  );
}

function GoalRow({ label, value, goal, icon }: { label: string; value: number; goal: number; icon: ReactNode }) {
  const done = goal > 0 && value >= goal;
  return (
    <div className="flex items-center gap-4">
      <ProgressRing value={value} max={goal} size={62} label={label} />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-xs text-fg-muted">
          {icon} {label}
        </p>
        <p className="mt-0.5 font-display text-lg font-semibold tabular-nums">
          {value} <span className="text-sm font-normal text-fg-subtle">/ {goal}</span>
        </p>
        <p className={cn("text-[11px]", done ? "text-neon" : "text-fg-subtle")}>{done ? "Meta atingida 🎉" : `Faltam ${Math.max(0, goal - value)}`}</p>
      </div>
    </div>
  );
}

export function DashboardView({ data, period, scope, firstName, denied }: { data: DashboardData; period: { key: string; label: string; bucket: string; from: string; to: string }; scope: "team" | "me"; firstName: string; denied: boolean }) {
  const { kpis, goals } = data;
  const can = useCan();
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const { toast } = useFeedback();

  useEffect(() => {
    if (denied) toast({ kind: "warning", title: "Acesso restrito", description: "Seu perfil não tem permissão para acessar aquela área." });
  }, [denied, toast]);

  const fmtBucket = (s: string) => {
    const d = new Date(s + "T12:00:00");
    if (period.bucket === "month") return d.toLocaleDateString("pt-BR", { month: "short" });
    return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
  };
  const tipBucket = (s: string) => {
    const d = new Date(s + "T12:00:00");
    if (period.bucket === "week") return `Semana de ${d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}`;
    if (period.bucket === "month") return d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
    return d.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "short" });
  };
  const ranking = [...data.ranking].sort((a, b) => b.score - a.score);
  const totalDeliveredStatus = data.byStatus.entregue ?? 0;
  const summary =
    kpis.delivered > 0
      ? `${kpis.delivered} ${kpis.delivered === 1 ? "serviço entregue" : "serviços entregues"} e ${kpis.newClients} ${kpis.newClients === 1 ? "novo cliente" : "novos clientes"} — ${period.label.toLowerCase()}.`
      : kpis.totalClients === 0
        ? "Comece cadastrando seu primeiro cliente para ver a operação ganhar vida."
        : `Nenhuma entrega concluída ${period.key === "today" ? "hoje" : "no período"}. ${kpis.inProgress} serviços seguem em andamento.`;

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-neon">
            <span className="h-1.5 w-1.5 rounded-full bg-neon shadow-[0_0_8px_#00e676] animate-breathe" />
            Visão geral · {period.label}
          </p>
          <h1 className="font-display text-[1.9rem] font-semibold leading-tight tracking-tight md:text-[2.2rem]">
            <span className="text-gradient">{greeting()}, </span>
            <span className="text-neon-gradient">{firstName}.</span>
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {can("dashboard.team") && (
            <Tabs
              size="sm"
              tabs={[
                { value: "team", label: "Equipe" },
                { value: "me", label: "Minha operação" },
              ]}
              value={scope}
              onChange={(v) => {
                const next = new URLSearchParams(sp.toString());
                next.set("scope", v);
                router.push(`${pathname}?${next}`, { scroll: false });
              }}
            />
          )}
          <PeriodFilter current={period.key} from={period.from} to={period.to} />
        </div>
      </motion.div>

      {/* Hero + metas */}
      <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
        <motion.div variants={item}>
          <Card className="relative h-full overflow-hidden p-6 md:p-7">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_30%,rgba(0,230,118,0.16),transparent_55%)]" />
            <div className="absolute -right-10 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full border border-neon/10" />
            <div className="absolute -right-2 top-1/2 h-44 w-44 -translate-y-1/2 rounded-full border border-neon/15 animate-spin-slow [border-style:dashed]" />
            <div className="relative flex items-center gap-6">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-fg-subtle">Resumo da operação</p>
                <p className="mt-3 max-w-md font-display text-xl font-medium leading-snug text-white md:text-2xl">{summary}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {can("services.edit") && (
                    <Link href="/servicos?novo=1">
                      <Button variant="primary" size="sm" icon={<Briefcase className="h-3.5 w-3.5" />}>
                        Registrar serviço
                      </Button>
                    </Link>
                  )}
                  {can("clients.edit") && (
                    <Link href="/clientes?novo=1">
                      <Button size="sm" icon={<UserPlus className="h-3.5 w-3.5" />}>
                        Novo cliente
                      </Button>
                    </Link>
                  )}
                  {can("tools.view") && (
                    <Link href="/ferramentas/diagnostico">
                      <Button variant="ghost" size="sm" icon={<Sparkles className="h-3.5 w-3.5" />}>
                        Diagnóstico comercial
                      </Button>
                    </Link>
                  )}
                </div>
                {kpis.revenue > 0 && (
                  <p className="mt-5 text-xs text-fg-subtle">
                    Valor entregue no período: <span className="font-medium text-fg">{formatBRL(kpis.revenue)}</span>
                  </p>
                )}
              </div>
              <div className="hidden shrink-0 sm:block">
                <Mascot mood={kpis.delivered > 0 ? "happy" : "wave"} size={150} />
              </div>
            </div>
          </Card>
        </motion.div>
        <motion.div variants={item}>
          <Card className="h-full p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <Target className="h-4 w-4 text-neon" /> Metas do mês
              </h3>
              <span className="text-[11px] text-fg-subtle">{new Date().toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</span>
            </div>
            <div className="space-y-4">
              <GoalRow label="Minhas entregas" value={goals.myDelivered} goal={goals.myGoal} icon={<Flag className="h-3 w-3" />} />
              <GoalRow label="Entregas da equipe" value={goals.teamDelivered} goal={goals.teamDeliveredGoal} icon={<CheckCircle2 className="h-3 w-3" />} />
              <GoalRow label="Novos clientes da equipe" value={goals.teamClients} goal={goals.teamClientsGoal} icon={<UserPlus className="h-3 w-3" />} />
            </div>
          </Card>
        </motion.div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Kpi label="Clientes cadastrados" value={kpis.totalClients} icon={<Users className="h-4 w-4" />} />
        <Kpi label="Clientes ativos" value={kpis.activeClients} icon={<Activity className="h-4 w-4" />} />
        <Kpi label="Novos clientes" value={kpis.newClients} icon={<UserPlus className="h-4 w-4" />} delta={kpis.newClientsDelta} />
        <Kpi label="Serviços entregues" value={kpis.delivered} icon={<CheckCircle2 className="h-4 w-4" />} delta={kpis.deliveredDelta} accent />
        <Kpi label="Em andamento" value={kpis.inProgress} icon={<Clock className="h-4 w-4" />} hint="inclui em revisão" />
        <Kpi label="Pendentes" value={kpis.pending} icon={<Hourglass className="h-4 w-4" />} hint="não iniciados" />
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <motion.div variants={item} className="lg:col-span-2">
          <Card className="h-full pb-4">
            <CardHeader title="Serviços entregues" subtitle={`Por ${period.bucket === "day" ? "dia" : period.bucket === "week" ? "semana" : "mês"} · ${period.label.toLowerCase()}`} icon={<TrendingUp className="h-4 w-4" />} />
            <div className="px-3 pt-4">
              {data.series.some((s) => s.delivered > 0) ? (
                <BarChart data={data.series.map((s) => ({ label: s.bucket, value: s.delivered, tip: tipBucket(s.bucket) }))} valueLabel="entregues" formatX={fmtBucket} height={240} />
              ) : (
                <EmptyState compact title="Sem entregas no período" description="Quando um serviço for marcado como entregue, ele aparece aqui." mood="sleepy" />
              )}
            </div>
          </Card>
        </motion.div>
        <motion.div variants={item}>
          <Card className="h-full pb-5">
            <CardHeader title="Serviços por categoria" subtitle="Registrados no período" icon={<PieChart className="h-4 w-4" />} />
            <div className="px-5 pt-5">
              {data.byCategory.length ? (
                <DonutChart data={data.byCategory.map((c) => ({ name: c.name, value: c.total, color: c.color }))} centerLabel="serviços" />
              ) : (
                <EmptyState compact title="Nenhum serviço registrado" mood="thinking" />
              )}
            </div>
          </Card>
        </motion.div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <motion.div variants={item}>
          <Card className="h-full pb-4">
            <CardHeader title="Crescimento de clientes" subtitle="Total acumulado de clientes cadastrados" icon={<Users className="h-4 w-4" />} action={<span className="font-display text-lg font-semibold tabular-nums">{data.growth.at(-1)?.total ?? 0}</span>} />
            <div className="px-3 pt-4">
              <AreaChart data={data.growth.map((g) => ({ label: g.bucket, value: g.total, tip: `${tipBucket(g.bucket)} · +${g.added} novos` }))} valueLabel="clientes" formatX={fmtBucket} height={220} />
            </div>
          </Card>
        </motion.div>
        <motion.div variants={item}>
          <Card className="h-full">
            <CardHeader title="Ranking da equipe" subtitle="10 pts por entrega · 5 pts por novo cliente" icon={<Crown className="h-4 w-4" />} />
            <ul className="space-y-1 p-3">
              {ranking.map((r, i) => (
                <li key={r.id}>
                  <Link href={`/equipe/${r.id}`} className="group flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-white/[0.03]">
                    <span className={cn("grid h-6 w-6 place-items-center rounded-md text-xs font-bold", i === 0 ? "bg-neon text-ink shadow-[0_0_14px_rgba(0,230,118,0.7)]" : i < 3 ? "bg-neon/15 text-neon" : "bg-white/5 text-fg-subtle")}>{i + 1}</span>
                    <Avatar name={r.name} src={r.avatar_url} size={32} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{r.name}</p>
                      <p className="truncate text-[11px] text-fg-subtle">
                        {r.delivered} {r.delivered === 1 ? "entrega" : "entregas"} · {r.clients} {r.clients === 1 ? "cliente" : "clientes"}
                      </p>
                    </div>
                    <div className="hidden w-24 sm:block">
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
                        <motion.div className="h-full rounded-full bg-neon" initial={{ width: 0 }} animate={{ width: `${ranking[0]!.score ? (r.score / ranking[0]!.score) * 100 : 0}%` }} transition={{ duration: 1, delay: 0.2 + i * 0.08 }} />
                      </div>
                    </div>
                    <span className="w-14 text-right font-display text-sm font-semibold tabular-nums">{r.score} pts</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </motion.div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <motion.div variants={item}>
          <Card className="h-full">
            <CardHeader title="Precisam de atenção" subtitle="Atrasados, vencendo em 3 dias ou em revisão" icon={<AlertTriangle className="h-4 w-4" />} />
            <div className="p-3">
              {data.attention.length === 0 ? (
                <EmptyState compact title="Tudo sob controle" description="Nenhum serviço atrasado ou aguardando revisão." mood="happy" />
              ) : (
                data.attention.map((a) => (
                  <Link key={a.id} href={`/servicos/${a.id}`} className="flex items-start gap-3 rounded-xl px-2 py-2.5 transition hover:bg-white/[0.03]">
                    <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", a.overdue ? "bg-danger shadow-[0_0_8px_#eb6263]" : "bg-warning")} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm">{a.title}</p>
                      <p className="truncate text-[11px] text-fg-subtle">
                        {a.company} · {a.owner ?? "Sem responsável"}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <DeliveryStatusBadge status={a.status as DeliveryStatus} />
                      {a.end_date && <span className={cn("text-[11px]", a.overdue ? "text-danger" : "text-fg-subtle")}>{a.overdue ? "Atrasado · " : "Prazo · "}{formatDate(a.end_date, { day: "2-digit", month: "short" })}</span>}
                    </div>
                  </Link>
                ))
              )}
            </div>
          </Card>
        </motion.div>
        <motion.div variants={item}>
          <Card className="h-full">
            <CardHeader title="Atividades recentes" icon={<Activity className="h-4 w-4" />} />
            <div className="relative p-4">
              {data.activity.length === 0 ? (
                <EmptyState compact title="Nenhuma atividade ainda" mood="sleepy" />
              ) : (
                <ol className="relative space-y-4 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-gradient-to-b before:from-neon/40 before:to-transparent">
                  {data.activity.map((a) => (
                    <li key={a.id} className="relative flex gap-3">
                      <Avatar name={a.user_name ?? "Sistema"} src={a.avatar_url} size={30} className="ring-4 ring-ink-2" />
                      <div className="min-w-0 pt-0.5">
                        <p className="text-sm leading-snug">
                          <span className="font-medium text-fg">{a.user_name ?? "Sistema"}</span> <span className="text-fg-muted">{a.summary}</span>
                        </p>
                        <p className="mt-0.5 text-[11px] text-fg-subtle">{relativeTime(a.created_at)}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </Card>
        </motion.div>
        <motion.div variants={item}>
          <Card className="h-full">
            <CardHeader title="Últimos clientes" icon={<UserPlus className="h-4 w-4" />} action={<Link href="/clientes" className="text-xs text-neon hover:underline">Ver todos</Link>} />
            <div className="p-3">
              {data.latestClients.length === 0 ? (
                <EmptyState compact title="Nenhum cliente cadastrado" action={<Link href="/clientes?novo=1"><Button size="sm" variant="primary">Cadastrar cliente</Button></Link>} />
              ) : (
                data.latestClients.map((c) => (
                  <Link key={c.id} href={`/clientes/${c.id}`} className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-white/[0.03]">
                    <Avatar name={c.company} size={34} className="rounded-xl" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{c.company}</p>
                      <p className="truncate text-[11px] text-fg-subtle">
                        {c.segment ?? "Sem segmento"} · {relativeTime(c.created_at)}
                      </p>
                    </div>
                    <ClientStatusBadge status={c.status as ClientStatus} />
                  </Link>
                ))
              )}
            </div>
          </Card>
        </motion.div>
      </div>

      {totalDeliveredStatus > 0 && (
        <motion.p variants={item} className="text-center text-[11px] text-fg-subtle">
          {totalDeliveredStatus} serviços entregues no histórico {data.teamView ? "da equipe" : "seus"} · dados atualizados em tempo real
        </motion.p>
      )}
    </motion.div>
  );
}
