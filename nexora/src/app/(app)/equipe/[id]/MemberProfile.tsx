"use client";
import { ArrowLeft, Briefcase, CalendarDays, Lock, Mail, Phone, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { BarChart } from "@/components/charts/BarChart";
import { ProgressRing } from "@/components/charts/ProgressRing";
import { AnimatedNumber } from "@/components/charts/AnimatedNumber";
import { Avatar } from "@/components/ui/Avatar";
import { ClientStatusBadge, DeliveryStatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { ClientStatus, DeliveryStatus } from "@/lib/constants";
import { formatBRL, formatDate, relativeTime } from "@/lib/utils";

type Props = {
  member: { id: string; name: string; email: string; title: string | null; avatarUrl: string | null; phone: string | null; joinedAt: string; monthlyGoal: number; active: boolean; roleName: string };
  stats: { deliveredMonth: number; deliveredTotal: number; inProgress: number; clients: number; wonMonth: number; revenueCents: number };
  monthly: { month: string; n: number }[];
  deliveries: { id: string; title: string; status: string; company: string; updatedAt: string }[];
  clients: { id: string; company: string; status: string }[];
  activity: { id: string; summary: string; createdAt: string }[];
  canSee: { deliveries: boolean; clients: boolean };
  self: boolean;
};

const monthLabel = (m: string) => new Date(`${m}-15T12:00:00`).toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");

export function MemberProfile({ member: m, stats, monthly, deliveries, clients, activity, canSee, self }: Props) {
  const Hidden = ({ what }: { what: string }) => <p className="flex items-center gap-2 text-sm text-fg-subtle"><Lock className="h-4 w-4" /> Seu perfil não tem acesso aos {what} de outros colaboradores.</p>;
  return (
    <div>
      <Link href="/equipe" className="mb-4 inline-flex items-center gap-1.5 text-sm text-fg-subtle transition hover:text-fg"><ArrowLeft className="h-4 w-4" /> Equipe</Link>
      <Card className="relative mb-5 overflow-hidden p-6">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-neon/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center">
          <Avatar name={m.name} src={m.avatarUrl} size={88} ring />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-semibold">{m.name}</h1>
              {!m.active && <span className="rounded-full border border-danger/40 px-2 py-0.5 text-[11px] text-danger">Acesso desativado</span>}
            </div>
            <p className="text-sm text-fg-muted">{m.title ?? "—"}</p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-fg-subtle">
              <span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" />{m.roleName}</span>
              <a href={`mailto:${m.email}`} className="flex items-center gap-1.5 hover:text-neon"><Mail className="h-3.5 w-3.5" />{m.email}</a>
              {m.phone && <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" />{m.phone}</span>}
              <span className="flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" />Na Nexora desde {formatDate(m.joinedAt)}</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <ProgressRing value={stats.deliveredMonth} max={m.monthlyGoal} size={96} label="meta do mês" />
            <div className="text-sm"><p className="font-display text-2xl tabular-nums">{stats.deliveredMonth}<span className="text-fg-subtle">/{m.monthlyGoal}</span></p><p className="text-xs text-fg-subtle">entregas no mês</p></div>
          </div>
          {self && <Link href="/configuracoes"><Button size="sm" variant="secondary">Editar meu perfil</Button></Link>}
        </div>
      </Card>

      <div className="mb-5 grid grid-cols-2 gap-4 md:grid-cols-5">
        {[
          ["Entregas totais", stats.deliveredTotal, undefined],
          ["Em andamento", stats.inProgress, undefined],
          ["Clientes", stats.clients, undefined],
          ["Novos no mês", stats.wonMonth, undefined],
          ["Valor entregue", stats.revenueCents, (n: number) => formatBRL(n)],
        ].map(([label, value, fmt]) => (
          <Card key={label as string} className="p-4">
            <p className="text-[11px] uppercase tracking-wider text-fg-subtle">{label as string}</p>
            <p className="mt-1 font-display text-2xl tabular-nums"><AnimatedNumber value={value as number} format={fmt as ((n: number) => string) | undefined} /></p>
          </Card>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <Card className="p-5">
            <h3 className="mb-3 text-sm font-semibold">Entregas nos últimos 6 meses</h3>
            <BarChart data={monthly.map((x) => ({ label: x.month, value: x.n, tip: monthLabel(x.month) }))} valueLabel="entregas" formatX={monthLabel} height={220} />
          </Card>
          <Card className="p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Briefcase className="h-4 w-4 text-neon" /> Serviços recentes</h3>
            {!canSee.deliveries ? <Hidden what="serviços" /> : deliveries.length === 0 ? <p className="text-sm text-fg-subtle">Nenhum serviço atribuído.</p> : (
              <ul className="divide-y divide-line">
                {deliveries.map((d) => (
                  <li key={d.id}>
                    <Link href={`/servicos/${d.id}`} className="flex items-center gap-3 py-2.5 transition hover:text-neon">
                      <div className="min-w-0 flex-1"><p className="truncate text-sm">{d.title}</p><p className="text-[11px] text-fg-subtle">{d.company} · {relativeTime(d.updatedAt)}</p></div>
                      <DeliveryStatusBadge status={d.status as DeliveryStatus} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
        <div className="space-y-5">
          <Card className="p-5">
            <h3 className="mb-3 text-sm font-semibold">Carteira de clientes</h3>
            {!canSee.clients ? <Hidden what="clientes" /> : clients.length === 0 ? <p className="text-sm text-fg-subtle">Nenhum cliente sob responsabilidade.</p> : (
              <ul className="space-y-1">
                {clients.map((c) => (
                  <li key={c.id}><Link href={`/clientes/${c.id}`} className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-white/[0.03]"><span className="truncate">{c.company}</span><ClientStatusBadge status={c.status as ClientStatus} /></Link></li>
                ))}
              </ul>
            )}
          </Card>
          <Card className="p-5">
            <h3 className="mb-3 text-sm font-semibold">Atividade recente</h3>
            {activity.length === 0 ? <p className="text-sm text-fg-subtle">Sem atividade registrada.</p> : (
              <ol className="relative space-y-3 border-l border-line pl-4">
                {activity.map((a) => (
                  <li key={a.id} className="relative">
                    <span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-neon/80" />
                    <p className="text-sm text-fg-muted">{a.summary}</p>
                    <p className="text-[11px] text-fg-subtle">{relativeTime(a.createdAt)}</p>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
