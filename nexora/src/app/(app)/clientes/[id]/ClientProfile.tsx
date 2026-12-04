"use client";
import { motion } from "framer-motion";
import { ArrowLeft, Briefcase, Building2, Calendar, CheckCircle2, Clock, Mail, MapPin, MessageCircle, Pencil, Phone, Plus, Send, Sparkles, Trash2, User, Wallet } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ClientForm } from "@/components/forms/ClientForm";
import { useCan } from "@/components/shell/UserContext";
import { Avatar } from "@/components/ui/Avatar";
import { ClientStatusBadge, DeliveryStatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { useFeedback } from "@/components/ui/Feedback";
import { Select, Textarea } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Tabs } from "@/components/ui/Tabs";
import { api } from "@/lib/client";
import { INTERACTION_TYPES, type ClientStatus, type DeliveryStatus, type InteractionType } from "@/lib/constants";
import { cn, formatBRL, formatDate, relativeTime, waLink } from "@/lib/utils";

type Client = {
  id: string;
  company: string;
  contactName: string | null;
  segmentId: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  status: string;
  ownerId: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};
type Delivery = {
  id: string;
  title: string;
  status: string;
  startDate: string | null;
  endDate: string | null;
  valueCents: number | null;
  deliveredAt: string | null;
  createdAt: string;
  categoryName: string | null;
  categoryColor: string | null;
  ownerName: string | null;
  ownerAvatar: string | null;
};
type Interaction = { id: string; type: string; content: string; happenedAt: string; userId: string | null; userName: string | null; userAvatar: string | null };

type TimelineItem =
  | { kind: "interaction"; at: string; data: Interaction }
  | { kind: "delivery_created"; at: string; data: Delivery }
  | { kind: "delivery_done"; at: string; data: Delivery }
  | { kind: "client_created"; at: string };

export function ClientProfile({
  client,
  segment,
  owner,
  deliveries,
  interactions,
  team,
  segments,
  currentUserId,
  isAdmin,
}: {
  client: Client;
  segment: { name: string; icon: string; slug: string } | null;
  owner: { name: string; avatarUrl: string | null; title: string | null } | null;
  deliveries: Delivery[];
  interactions: Interaction[];
  team: { id: string; name: string }[];
  segments: { id: string; name: string }[];
  currentUserId: string;
  isAdmin: boolean;
}) {
  const router = useRouter();
  const can = useCan();
  const { toast, confirm } = useFeedback();
  const [tab, setTab] = useState<"timeline" | "services" | "info">("timeline");
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState({ type: "nota" as InteractionType, content: "", happenedAt: "" });
  const [sending, setSending] = useState(false);

  const delivered = deliveries.filter((d) => d.status === "entregue");
  const active = deliveries.filter((d) => ["em_andamento", "em_revisao", "nao_iniciado"].includes(d.status));
  const value = delivered.reduce((a, d) => a + (d.valueCents ?? 0), 0);

  const timeline = useMemo<TimelineItem[]>(() => {
    const items: TimelineItem[] = [
      ...interactions.map((i) => ({ kind: "interaction" as const, at: i.happenedAt, data: i })),
      ...deliveries.map((d) => ({ kind: "delivery_created" as const, at: d.createdAt, data: d })),
      ...deliveries.filter((d) => d.deliveredAt).map((d) => ({ kind: "delivery_done" as const, at: d.deliveredAt!, data: d })),
      { kind: "client_created", at: client.createdAt },
    ];
    return items.sort((a, b) => +new Date(b.at) - +new Date(a.at));
  }, [interactions, deliveries, client.createdAt]);

  const addInteraction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (note.content.trim().length < 2) return;
    setSending(true);
    try {
      await api(`/api/clients/${client.id}/interactions`, { body: { ...note, happenedAt: note.happenedAt || undefined } });
      setNote({ type: note.type, content: "", happenedAt: "" });
      toast({ kind: "success", title: "Interação registrada" });
      router.refresh();
    } catch (err) {
      toast({ kind: "error", title: "Erro ao registrar", description: (err as Error).message });
    } finally {
      setSending(false);
    }
  };

  const removeInteraction = async (i: Interaction) => {
    if (!(await confirm({ title: "Excluir registro?", confirmLabel: "Excluir", danger: true }))) return;
    try {
      await api(`/api/clients/${client.id}/interactions/${i.id}`, { method: "DELETE" });
      router.refresh();
    } catch (err) {
      toast({ kind: "error", title: "Erro", description: (err as Error).message });
    }
  };

  const removeClient = async () => {
    const ok = await confirm({ title: `Excluir ${client.company}?`, description: `Serão removidos ${deliveries.length} serviço(s), interações e anexos vinculados.`, confirmLabel: "Excluir cliente", danger: true });
    if (!ok) return;
    try {
      await api(`/api/clients/${client.id}`, { method: "DELETE" });
      toast({ kind: "success", title: "Cliente excluído" });
      router.push("/clientes");
      router.refresh();
    } catch (err) {
      toast({ kind: "error", title: "Erro ao excluir", description: (err as Error).message });
    }
  };

  const wa = waLink(client.whatsapp, client.contactName ? `Olá, ${client.contactName.split(" ")[0]}!` : undefined);

  return (
    <div className="space-y-5">
      <Link href="/clientes" className="inline-flex items-center gap-1.5 text-sm text-fg-subtle transition hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> Clientes
      </Link>

      <Card className="relative overflow-hidden p-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_90%_0%,rgba(0,230,118,0.12),transparent_50%)]" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <Avatar name={client.company} size={64} className="rounded-2xl text-xl shadow-[0_0_40px_-10px_rgba(0,230,118,0.6)]" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate font-display text-2xl font-semibold md:text-[1.75rem]">{client.company}</h1>
                <ClientStatusBadge status={client.status as ClientStatus} />
              </div>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-fg-muted">
                {client.contactName && (
                  <span className="flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5" /> {client.contactName}
                  </span>
                )}
                {segment && (
                  <Link href={`/ferramentas/${segment.slug}`} className="flex items-center gap-1.5 hover:text-neon">
                    <Icon name={segment.icon} className="h-3.5 w-3.5" /> {segment.name}
                  </Link>
                )}
                {client.city && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" /> {client.city}
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {wa && (
              <a href={wa} target="_blank" rel="noreferrer">
                <Button variant="outline" size="sm" icon={<MessageCircle className="h-4 w-4" />}>
                  WhatsApp
                </Button>
              </a>
            )}
            {client.phone && (
              <a href={`tel:${client.phone}`}>
                <Button size="sm" icon={<Phone className="h-4 w-4" />}>
                  Ligar
                </Button>
              </a>
            )}
            {client.email && (
              <a href={`mailto:${client.email}`}>
                <Button size="sm" icon={<Mail className="h-4 w-4" />}>
                  E-mail
                </Button>
              </a>
            )}
            {can("services.edit") && (
              <Link href={`/servicos?novo=1&cliente=${client.id}`}>
                <Button variant="primary" size="sm" icon={<Briefcase className="h-4 w-4" />}>
                  Registrar serviço
                </Button>
              </Link>
            )}
            {can("clients.edit") && (
              <Button size="icon" onClick={() => setEditing(true)} aria-label="Editar cliente" title="Editar">
                <Pencil className="h-4 w-4" />
              </Button>
            )}
            {can("clients.delete") && (
              <Button size="icon" variant="danger" onClick={removeClient} aria-label="Excluir cliente" title="Excluir">
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
        <div className="relative mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { icon: Briefcase, label: "Serviços contratados", value: deliveries.length },
            { icon: CheckCircle2, label: "Entregues", value: delivered.length },
            { icon: Clock, label: "Em aberto", value: active.length },
            { icon: Wallet, label: "Valor entregue", value: formatBRL(value) },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-line bg-white/[0.02] p-3">
              <p className="flex items-center gap-1.5 text-[11px] text-fg-subtle">
                <s.icon className="h-3.5 w-3.5 text-neon" /> {s.label}
              </p>
              <p className="mt-1 font-display text-lg font-semibold tabular-nums">{s.value}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: "timeline", label: "Linha do tempo", count: timeline.length },
              { value: "services", label: "Serviços", count: deliveries.length },
              { value: "info", label: "Observações" },
            ]}
            className="w-fit max-w-full"
          />

          {tab === "timeline" && (
            <Card className="p-5">
              {can("clients.edit") && (
                <form onSubmit={addInteraction} className="mb-6 rounded-2xl border border-line bg-white/[0.02] p-3">
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {(Object.keys(INTERACTION_TYPES) as InteractionType[]).map((t) => (
                      <button
                        type="button"
                        key={t}
                        onClick={() => setNote((n) => ({ ...n, type: t }))}
                        className={cn(
                          "flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition",
                          note.type === t ? "border-neon/50 bg-neon/10 text-neon" : "border-line text-fg-muted hover:text-fg",
                        )}
                      >
                        <Icon name={INTERACTION_TYPES[t].icon} className="h-3.5 w-3.5" /> {INTERACTION_TYPES[t].label}
                      </button>
                    ))}
                  </div>
                  <Textarea value={note.content} onChange={(e) => setNote((n) => ({ ...n, content: e.target.value }))} placeholder="Registre um contato, uma atualização ou uma observação…" rows={3} className="border-0 bg-transparent focus:ring-0" />
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-1.5 text-xs text-fg-subtle">
                      <Calendar className="h-3.5 w-3.5" />
                      <input type="datetime-local" value={note.happenedAt} onChange={(e) => setNote((n) => ({ ...n, happenedAt: e.target.value }))} className="bg-transparent text-fg-muted focus:outline-none" aria-label="Data da interação" />
                    </label>
                    <Button type="submit" variant="primary" size="sm" loading={sending} disabled={note.content.trim().length < 2} icon={<Send className="h-3.5 w-3.5" />}>
                      Registrar
                    </Button>
                  </div>
                </form>
              )}
              <ol className="relative space-y-5 before:absolute before:bottom-0 before:left-[17px] before:top-1 before:w-px before:bg-gradient-to-b before:from-neon/40 before:via-line before:to-transparent">
                {timeline.map((t, idx) => (
                  <motion.li key={t.kind + ("data" in t ? t.data.id : "") + idx} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(idx, 10) * 0.03 }} className="relative flex gap-3">
                    {t.kind === "interaction" ? (
                      <>
                        <span className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-ink-3 text-neon">
                          <Icon name={INTERACTION_TYPES[t.data.type as InteractionType]?.icon ?? "StickyNote"} className="h-4 w-4" />
                        </span>
                        <div className="group min-w-0 flex-1 rounded-xl border border-line bg-white/[0.02] p-3">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-medium text-fg">{INTERACTION_TYPES[t.data.type as InteractionType]?.label}</span>
                            <span className="text-fg-subtle">· {t.data.userName ?? "—"} · {relativeTime(t.at)}</span>
                            {(t.data.userId === currentUserId || isAdmin) && can("clients.edit") && (
                              <button onClick={() => removeInteraction(t.data)} className="ml-auto text-fg-subtle opacity-0 transition hover:text-danger group-hover:opacity-100" aria-label="Excluir registro">
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                          <p className="mt-1.5 whitespace-pre-wrap text-sm text-fg-muted">{t.data.content}</p>
                        </div>
                      </>
                    ) : t.kind === "client_created" ? (
                      <>
                        <span className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-neon/30 bg-neon/10 text-neon">
                          <Sparkles className="h-4 w-4" />
                        </span>
                        <div className="pt-2 text-sm text-fg-muted">
                          Cliente cadastrado na Nexora <span className="text-fg-subtle">· {formatDate(t.at)}</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <span className={cn("relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border", t.kind === "delivery_done" ? "border-neon/40 bg-neon/15 text-neon shadow-[0_0_14px_-2px_rgba(0,230,118,0.6)]" : "border-line bg-ink-3 text-fg-muted")}>
                          {t.kind === "delivery_done" ? <CheckCircle2 className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                        </span>
                        <Link href={`/servicos/${t.data.id}`} className="min-w-0 flex-1 pt-1.5 text-sm hover:text-neon">
                          <span className="text-fg-muted">{t.kind === "delivery_done" ? "Serviço entregue:" : "Serviço registrado:"}</span> <span className="font-medium text-fg">{t.data.title}</span>
                          <span className="block text-xs text-fg-subtle">
                            {t.data.ownerName ?? "—"} · {relativeTime(t.at)}
                          </span>
                        </Link>
                      </>
                    )}
                  </motion.li>
                ))}
              </ol>
            </Card>
          )}

          {tab === "services" && (
            <Card>
              {deliveries.length === 0 ? (
                <EmptyState
                  title="Nenhum serviço registrado"
                  description="Registre o primeiro serviço entregue para este cliente."
                  action={
                    can("services.edit") && (
                      <Link href={`/servicos?novo=1&cliente=${client.id}`}>
                        <Button variant="primary" icon={<Plus className="h-4 w-4" />}>
                          Registrar serviço
                        </Button>
                      </Link>
                    )
                  }
                />
              ) : (
                <ul className="divide-y divide-line">
                  {deliveries.map((d) => (
                    <li key={d.id}>
                      <Link href={`/servicos/${d.id}`} className="flex flex-col gap-2 p-4 transition hover:bg-white/[0.02] sm:flex-row sm:items-center">
                        <span className="hidden h-9 w-1 rounded-full sm:block" style={{ background: d.categoryColor ?? "#5f6b66" }} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">{d.title}</p>
                          <p className="text-xs text-fg-subtle">
                            {d.categoryName ?? "Sem categoria"} · {d.ownerName ?? "Sem responsável"} · {d.endDate ? `prazo ${formatDate(d.endDate, { day: "2-digit", month: "short" })}` : "sem prazo"}
                          </p>
                        </div>
                        <span className="text-sm tabular-nums text-fg-muted">{formatBRL(d.valueCents)}</span>
                        <DeliveryStatusBadge status={d.status as DeliveryStatus} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}

          {tab === "info" && (
            <Card className="p-5">
              {client.notes ? <p className="whitespace-pre-wrap text-sm leading-relaxed text-fg-muted">{client.notes}</p> : <EmptyState compact title="Sem observações" description="Edite o cliente para adicionar contexto e preferências." />}
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Dados de contato" icon={<Building2 className="h-4 w-4" />} />
            <dl className="space-y-3 p-5 text-sm">
              {[
                { icon: User, label: "Responsável", value: client.contactName },
                { icon: Phone, label: "Telefone", value: client.phone, href: client.phone ? `tel:${client.phone}` : undefined },
                { icon: MessageCircle, label: "WhatsApp", value: client.whatsapp, href: wa ?? undefined },
                { icon: Mail, label: "E-mail", value: client.email, href: client.email ? `mailto:${client.email}` : undefined },
                { icon: MapPin, label: "Endereço", value: [client.address, client.city].filter(Boolean).join(" — ") || null },
                { icon: Calendar, label: "Cadastro", value: formatDate(client.createdAt) },
              ].map((r) => (
                <div key={r.label} className="flex items-start gap-3">
                  <r.icon className="mt-0.5 h-4 w-4 shrink-0 text-fg-subtle" />
                  <div className="min-w-0">
                    <dt className="text-[11px] text-fg-subtle">{r.label}</dt>
                    <dd className="break-words text-fg">
                      {r.value ? (
                        r.href ? (
                          <a href={r.href} target={r.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="hover:text-neon">
                            {r.value}
                          </a>
                        ) : (
                          r.value
                        )
                      ) : (
                        <span className="text-fg-subtle">—</span>
                      )}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
          </Card>
          <Card className="p-5">
            <p className="text-[11px] uppercase tracking-wider text-fg-subtle">Colaborador responsável</p>
            {owner ? (
              <div className="mt-3 flex items-center gap-3">
                <Avatar name={owner.name} src={owner.avatarUrl} size={40} />
                <div>
                  <p className="font-medium">{owner.name}</p>
                  <p className="text-xs text-fg-subtle">{owner.title}</p>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-sm text-fg-subtle">Sem responsável definido.</p>
            )}
          </Card>
          {segment && can("tools.view") && (
            <Link href={`/ferramentas/${segment.slug}`}>
              <Card interactive className="energy-border mt-4 p-5">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <Sparkles className="h-4 w-4 text-neon" /> Estratégias para {segment.name}
                </p>
                <p className="mt-1 text-xs text-fg-muted">Roteiros, argumentos e objeções para avançar com este cliente.</p>
              </Card>
            </Link>
          )}
        </div>
      </div>

      <ClientForm open={editing} onClose={() => setEditing(false)} initial={client} team={team} segments={segments} />
    </div>
  );
}
