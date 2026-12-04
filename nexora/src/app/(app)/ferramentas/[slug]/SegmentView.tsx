"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, Copy, Pencil, Plus, Radar, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { SegmentForm } from "@/components/forms/SegmentForm";
import { useCan, useUser } from "@/components/shell/UserContext";
import { ClientStatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { useFeedback } from "@/components/ui/Feedback";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { Tabs } from "@/components/ui/Tabs";
import { api, fillTemplate, type ApiError } from "@/lib/client";
import { STRATEGY_SECTIONS, TEMPLATE_CHANNELS, type StrategySection, type TemplateChannel } from "@/lib/constants";
import { cn } from "@/lib/utils";

type Strategy = { id: string; section: StrategySection; title: string; content: string; favorite: boolean };
type Seg = { id: string; slug: string; name: string; icon: string; tagline: string | null; overview: string | null; marketSize: string | null };
type Tab = "visao" | StrategySection;

const SHORT: Record<StrategySection, string> = {
  dificuldades: "Dificuldades",
  oportunidades: "Oportunidades",
  servicos: "Serviços",
  abordagem: "Abordagem",
  primeiro_contato: "Primeiro contato",
  reuniao: "Reunião",
  argumentos: "Argumentos",
  perguntas: "Perguntas",
  objecoes: "Objeções",
  fechamento: "Fechamento",
  followup: "Follow-up",
};
const SECTIONS = Object.keys(STRATEGY_SECTIONS) as StrategySection[];
const SCRIPT_SECTIONS: StrategySection[] = ["primeiro_contato", "reuniao", "followup", "fechamento", "objecoes"];

export function SegmentView({ segment, strategies, clients, templates, initialTab }: { segment: Seg; strategies: Strategy[]; clients: { id: string; company: string; status: string }[]; templates: { id: string; title: string; channel: string }[]; initialTab?: string }) {
  const can = useCan();
  const user = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const { toast, confirm } = useFeedback();
  const manage = can("tools.manage");
  const [tab, setTab] = useState<Tab>(initialTab && (initialTab === "visao" || initialTab in STRATEGY_SECTIONS) ? (initialTab as Tab) : "visao");
  const [favs, setFavs] = useState(() => new Set(strategies.filter((s) => s.favorite).map((s) => s.id)));
  const [copied, setCopied] = useState<string | null>(null);
  const [editSeg, setEditSeg] = useState(false);
  const [form, setForm] = useState<{ open: boolean; id?: string; section: StrategySection; title: string; content: string }>({ open: false, section: "dificuldades", title: "", content: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const changeTab = (t: Tab) => {
    setTab(t);
    window.history.replaceState(null, "", `${pathname}${t === "visao" ? "" : `?tab=${t}`}`);
  };
  const items = (s: StrategySection) => strategies.filter((x) => x.section === s);
  const firstName = user.name.split(" ")[0];

  const copy = async (s: Strategy) => {
    const text = fillTemplate(s.content, { colaborador: firstName });
    try {
      await navigator.clipboard.writeText(text);
      setCopied(s.id);
      setTimeout(() => setCopied((c) => (c === s.id ? null : c)), 1600);
      toast({ kind: "success", title: "Copiado!", description: text.includes("{{") ? "Substitua os campos entre {{ }} antes de enviar." : undefined });
    } catch {
      toast({ kind: "error", title: "Não foi possível copiar", description: "Seu navegador bloqueou o acesso à área de transferência." });
    }
  };

  const toggleFav = async (id: string) => {
    const prev = favs;
    const next = new Set(favs);
    next.has(id) ? next.delete(id) : next.add(id);
    setFavs(next);
    try {
      await api("/api/favorites", { method: "POST", body: { entityType: "strategy", entityId: id } });
    } catch (e) {
      setFavs(prev);
      toast({ kind: "error", title: "Erro ao favoritar", description: (e as Error).message });
    }
  };

  const save = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const payload = { segmentId: segment.id, section: form.section, title: form.title, content: form.content };
      await api(form.id ? `/api/strategies/${form.id}` : "/api/strategies", { method: form.id ? "PATCH" : "POST", body: payload });
      toast({ kind: "success", title: form.id ? "Conteúdo atualizado" : "Conteúdo adicionado" });
      setForm((f) => ({ ...f, open: false }));
      if (form.section !== tab) changeTab(form.section);
      router.refresh();
    } catch (err) {
      const issues = (err as ApiError).issues;
      if (issues) setErrors(Object.fromEntries(issues.map((i) => [i.path, i.message])));
      toast({ kind: "error", title: "Não foi possível salvar", description: (err as Error).message });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (s: Strategy) => {
    if (!(await confirm({ title: "Excluir conteúdo?", description: s.title, confirmLabel: "Excluir", danger: true }))) return;
    try {
      await api(`/api/strategies/${s.id}`, { method: "DELETE" });
      toast({ kind: "success", title: "Conteúdo excluído" });
      router.refresh();
    } catch (e) {
      toast({ kind: "error", title: "Erro ao excluir", description: (e as Error).message });
    }
  };

  const removeSegment = async () => {
    if (!(await confirm({ title: `Excluir o segmento ${segment.name}?`, description: "Todos os conteúdos deste segmento serão removidos. Clientes vinculados ficarão sem segmento.", confirmLabel: "Excluir segmento", danger: true }))) return;
    try {
      await api(`/api/segments/${segment.id}`, { method: "DELETE" });
      toast({ kind: "success", title: "Segmento excluído" });
      router.push("/ferramentas");
      router.refresh();
    } catch (e) {
      toast({ kind: "error", title: "Erro ao excluir", description: (e as Error).message });
    }
  };

  const openNew = (section: StrategySection) => {
    setErrors({});
    setForm({ open: true, section, title: "", content: "" });
  };

  return (
    <div>
      <Link href="/ferramentas" className="mb-4 inline-flex items-center gap-1.5 text-sm text-fg-subtle transition hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> Ferramentas
      </Link>

      <Card className="relative mb-5 overflow-hidden p-6">
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-40" />
        <div className="pointer-events-none absolute -left-10 -top-24 h-64 w-64 rounded-full bg-neon/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-center">
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-neon/30 bg-neon/10 text-neon shadow-[0_0_40px_-10px_rgba(0,230,118,0.7)]">
            <Icon name={segment.icon} className="h-8 w-8" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-neon">Segmento</p>
            <h1 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">{segment.name}</h1>
            {segment.tagline && <p className="mt-1 text-sm text-fg-muted">{segment.tagline}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button icon={<Radar className="h-4 w-4" />} onClick={() => router.push(`/ferramentas/diagnostico?segmento=${segment.id}`)}>Diagnosticar empresa</Button>
            {manage && <Button variant="ghost" size="icon" onClick={() => setEditSeg(true)} aria-label="Editar segmento"><Pencil className="h-4 w-4" /></Button>}
            {manage && <Button variant="ghost" size="icon" onClick={removeSegment} aria-label="Excluir segmento"><Trash2 className="h-4 w-4" /></Button>}
          </div>
        </div>
      </Card>

      <Tabs
        className="mb-5"
        value={tab}
        onChange={changeTab}
        tabs={[{ value: "visao" as Tab, label: "Visão geral" }, ...SECTIONS.map((s) => ({ value: s as Tab, label: SHORT[s], count: items(s).length }))]}
      />

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
          {tab === "visao" ? (
            <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
              <div className="space-y-5">
                <Card className="p-6">
                  <h2 className="mb-3 font-display text-lg font-semibold">Visão geral do segmento</h2>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-fg-muted">{segment.overview || "Ainda não há uma visão geral cadastrada."}</p>
                  {segment.marketSize && <p className="mt-4 rounded-xl border border-neon/20 bg-neon/[0.05] px-4 py-3 text-sm text-fg"><span className="text-neon">Mercado · </span>{segment.marketSize}</p>}
                </Card>
                <div className="grid gap-3 sm:grid-cols-2">
                  {SECTIONS.map((s) => (
                    <button key={s} onClick={() => changeTab(s)} className="glass group flex items-center gap-3 rounded-xl p-4 text-left transition hover:-translate-y-0.5 hover:border-neon/30">
                      <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/[0.04] font-display text-sm tabular-nums text-neon">{items(s).length}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium">{STRATEGY_SECTIONS[s]}</span>
                        <span className="block truncate text-xs text-fg-subtle">{items(s)[0]?.title ?? "Nenhum conteúdo"}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-5">
                <Card className="p-5">
                  <h3 className="mb-3 text-sm font-semibold">Clientes deste segmento</h3>
                  {clients.length === 0 ? (
                    <p className="text-sm text-fg-subtle">Nenhum cliente vinculado ainda.</p>
                  ) : (
                    <ul className="space-y-2">
                      {clients.map((c) => (
                        <li key={c.id}>
                          <Link href={`/clientes/${c.id}`} className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-white/[0.03]">
                            <span className="truncate">{c.company}</span>
                            <ClientStatusBadge status={c.status as never} />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
                <Card className="p-5">
                  <h3 className="mb-3 text-sm font-semibold">Modelos de mensagem do segmento</h3>
                  {templates.length === 0 ? (
                    <p className="text-sm text-fg-subtle">Nenhum modelo específico. <Link href="/estrategias" className="text-neon hover:underline">Ver biblioteca</Link></p>
                  ) : (
                    <ul className="space-y-1">
                      {templates.map((t) => (
                        <li key={t.id}>
                          <Link href={`/estrategias?canal=${t.channel}#t-${t.id}`} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-white/[0.03]">
                            <Icon name={TEMPLATE_CHANNELS[t.channel as TemplateChannel]?.icon ?? "FileText"} className="h-4 w-4 text-neon" />
                            <span className="truncate">{t.title}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="font-display text-lg font-semibold">{STRATEGY_SECTIONS[tab]}</h2>
                {manage && <Button size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => openNew(tab)}>Adicionar</Button>}
              </div>
              {items(tab).length === 0 ? (
                <Card><EmptyState title="Nada por aqui ainda" description={manage ? "Adicione o primeiro conteúdo desta seção." : "Peça a um gestor para cadastrar conteúdos nesta seção."} /></Card>
              ) : (
                <div className={cn("grid gap-4", SCRIPT_SECTIONS.includes(tab) ? "lg:grid-cols-2" : "md:grid-cols-2 xl:grid-cols-3")}>
                  {items(tab).map((s, i) => (
                    <motion.div key={s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.04, 0.25) }}>
                      <Card className="group flex h-full flex-col p-5">
                        <div className="mb-2 flex items-start gap-2">
                          <h3 className="flex-1 font-medium leading-snug">{s.title}</h3>
                          <button onClick={() => toggleFav(s.id)} className={cn("rounded-md p-1 transition", favs.has(s.id) ? "text-warning" : "text-fg-subtle hover:text-warning")} aria-label="Favoritar">
                            <Star className="h-4 w-4" fill={favs.has(s.id) ? "currentColor" : "none"} />
                          </button>
                        </div>
                        <p className={cn("flex-1 whitespace-pre-wrap text-sm leading-relaxed text-fg-muted", SCRIPT_SECTIONS.includes(tab) && "rounded-xl border border-line bg-black/20 p-3 font-[450]")}>
                          {s.content.split(/(\{\{\w+\}\})/g).map((part, j) => (/^\{\{\w+\}\}$/.test(part) ? <mark key={j} className="rounded bg-neon/15 px-1 text-neon">{part}</mark> : part))}
                        </p>
                        <div className="mt-4 flex items-center gap-1">
                          <Button size="sm" variant={copied === s.id ? "primary" : "secondary"} icon={copied === s.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} onClick={() => copy(s)}>
                            {copied === s.id ? "Copiado" : "Copiar"}
                          </Button>
                          {manage && (
                            <div className="ml-auto flex opacity-60 transition group-hover:opacity-100">
                              <Button size="icon" variant="ghost" aria-label="Editar" onClick={() => { setErrors({}); setForm({ open: true, id: s.id, section: s.section, title: s.title, content: s.content }); }}><Pencil className="h-4 w-4" /></Button>
                              <Button size="icon" variant="ghost" aria-label="Excluir" onClick={() => remove(s)}><Trash2 className="h-4 w-4" /></Button>
                            </div>
                          )}
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <Modal
        open={form.open}
        onClose={() => setForm((f) => ({ ...f, open: false }))}
        size="lg"
        title={form.id ? "Editar conteúdo" : "Novo conteúdo"}
        description={`Segmento: ${segment.name}. Use {{nome}}, {{empresa}} e {{colaborador}} como campos variáveis nos roteiros.`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setForm((f) => ({ ...f, open: false }))}>Cancelar</Button>
            <Button variant="primary" loading={saving} onClick={() => save()}>Salvar</Button>
          </>
        }
      >
        <form onSubmit={save} className="space-y-4">
          <Field label="Seção">
            <Select value={form.section} onChange={(e) => setForm((f) => ({ ...f, section: e.target.value as StrategySection }))}>
              {SECTIONS.map((s) => <option key={s} value={s}>{STRATEGY_SECTIONS[s]}</option>)}
            </Select>
          </Field>
          <Field label="Título" required error={errors.title}>
            <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} autoFocus />
          </Field>
          <Field label="Conteúdo" required error={errors.content}>
            <Textarea value={form.content} onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))} rows={8} />
          </Field>
          <button type="submit" className="hidden" />
        </form>
      </Modal>

      <SegmentForm open={editSeg} onClose={() => setEditSeg(false)} initial={segment} />
    </div>
  );
}
