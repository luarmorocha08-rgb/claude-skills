"use client";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, Check, Copy, MessageCircle, Pencil, Plus, Search, Star, Trash2, UserRound, Users, Wand2 } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useCan, useUser } from "@/components/shell/UserContext";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { useFeedback } from "@/components/ui/Feedback";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { PageHeader } from "@/components/ui/PageHeader";
import { api, fillTemplate, type ApiError } from "@/lib/client";
import { TEMPLATE_CHANNELS, type TemplateChannel } from "@/lib/constants";
import { cn } from "@/lib/utils";

type Template = { id: string; channel: TemplateChannel; segmentId: string | null; title: string; content: string; ownerId: string | null; shared: boolean; ownerName: string | null; segmentName: string | null; favorite: boolean };
type Filter = "todos" | "favoritos" | "meus" | TemplateChannel;
const CHANNELS = Object.keys(TEMPLATE_CHANNELS) as TemplateChannel[];

type FormState = { open: boolean; id?: string; channel: TemplateChannel; segmentId: string; title: string; content: string; shared: boolean; official: boolean };

export function TemplatesView({ templates, segments, initialChannel }: { templates: Template[]; segments: { id: string; name: string }[]; initialChannel?: string }) {
  const user = useUser();
  const can = useCan();
  const router = useRouter();
  const pathname = usePathname();
  const { toast, confirm } = useFeedback();
  const manage = can("tools.manage");
  const [filter, setFilter] = useState<Filter>(initialChannel && (initialChannel in TEMPLATE_CHANNELS || ["favoritos", "meus"].includes(initialChannel)) ? (initialChannel as Filter) : "todos");
  const [segment, setSegment] = useState("");
  const [q, setQ] = useState("");
  const [vars, setVars] = useState({ nome: "", empresa: "" });
  const [favs, setFavs] = useState(() => new Set(templates.filter((t) => t.favorite).map((t) => t.id)));
  const [copied, setCopied] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>({ open: false, channel: "whatsapp", segmentId: "", title: "", content: "", shared: false, official: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith("#t-")) setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: "smooth", block: "center" }), 300);
  }, []);

  const changeFilter = (f: Filter) => {
    setFilter(f);
    window.history.replaceState(null, "", `${pathname}${f === "todos" ? "" : `?canal=${f}`}`);
  };

  const fill = (t: string) => fillTemplate(t, { nome: vars.nome.trim(), empresa: vars.empresa.trim(), colaborador: user.name.split(" ")[0] });

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return templates.filter(
      (t) =>
        (filter === "todos" || (filter === "favoritos" ? favs.has(t.id) : filter === "meus" ? t.ownerId === user.id : t.channel === filter)) &&
        (!segment || t.segmentId === segment || (segment === "geral" && !t.segmentId)) &&
        (!term || t.title.toLowerCase().includes(term) || t.content.toLowerCase().includes(term)),
    );
  }, [templates, filter, favs, segment, q, user.id]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { todos: templates.length, favoritos: favs.size, meus: templates.filter((t) => t.ownerId === user.id).length };
    for (const ch of CHANNELS) c[ch] = templates.filter((t) => t.channel === ch).length;
    return c;
  }, [templates, favs, user.id]);

  const copy = async (t: Template) => {
    const text = fill(t.content);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(t.id);
      setTimeout(() => setCopied((c) => (c === t.id ? null : c)), 1600);
      toast({ kind: "success", title: "Mensagem copiada", description: /\{\{\w+\}\}/.test(text) ? "Ainda há campos {{ }} para preencher." : undefined });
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
      await api("/api/favorites", { method: "POST", body: { entityType: "template", entityId: id } });
    } catch (e) {
      setFavs(prev);
      toast({ kind: "error", title: "Erro ao favoritar", description: (e as Error).message });
    }
  };

  const canEdit = (t: Template) => (t.ownerId ? t.ownerId === user.id || user.isAdmin : manage);

  const openNew = () => {
    setErrors({});
    setForm({ open: true, channel: CHANNELS.includes(filter as TemplateChannel) ? (filter as TemplateChannel) : "whatsapp", segmentId: segment && segment !== "geral" ? segment : "", title: "", content: "", shared: false, official: false });
  };

  const save = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const { open: _o, id, ...payload } = form;
      await api(id ? `/api/templates/${id}` : "/api/templates", { method: id ? "PATCH" : "POST", body: payload });
      toast({ kind: "success", title: id ? "Modelo atualizado" : "Modelo criado" });
      setForm((f) => ({ ...f, open: false }));
      router.refresh();
    } catch (err) {
      const issues = (err as ApiError).issues;
      if (issues) setErrors(Object.fromEntries(issues.map((i) => [i.path, i.message])));
      toast({ kind: "error", title: "Não foi possível salvar", description: (err as Error).message });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (t: Template) => {
    if (!(await confirm({ title: "Excluir modelo?", description: t.title, confirmLabel: "Excluir", danger: true }))) return;
    try {
      await api(`/api/templates/${t.id}`, { method: "DELETE" });
      toast({ kind: "success", title: "Modelo excluído" });
      router.refresh();
    } catch (e) {
      toast({ kind: "error", title: "Erro ao excluir", description: (e as Error).message });
    }
  };

  const chips: { value: Filter; label: string; icon?: string }[] = [
    { value: "todos", label: "Todos" },
    { value: "favoritos", label: "Favoritos" },
    { value: "meus", label: "Meus modelos" },
    ...CHANNELS.map((c) => ({ value: c as Filter, label: TEMPLATE_CHANNELS[c].short, icon: TEMPLATE_CHANNELS[c].icon })),
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Biblioteca de abordagens"
        title="Estratégias"
        description="Modelos prontos para cada etapa da venda. Personalize com o nome do contato e copie em um clique."
        actions={<Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={openNew}>Novo modelo</Button>}
      />

      <Card className="mb-5 p-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-medium"><Wand2 className="h-4 w-4 text-neon" /> Personalizar mensagens</div>
        <div className="grid gap-3 md:grid-cols-[1fr_1fr_1fr_200px]">
          <Input value={vars.nome} onChange={(e) => setVars((v) => ({ ...v, nome: e.target.value }))} placeholder="Nome do contato → {{nome}}" aria-label="Nome do contato" />
          <Input value={vars.empresa} onChange={(e) => setVars((v) => ({ ...v, empresa: e.target.value }))} placeholder="Empresa → {{empresa}}" aria-label="Empresa" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar modelos…" icon={<Search className="h-4 w-4" />} aria-label="Buscar modelos" />
          <Select value={segment} onChange={(e) => setSegment(e.target.value)} aria-label="Filtrar por segmento">
            <option value="">Todos os segmentos</option>
            <option value="geral">Uso geral</option>
            {segments.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
        </div>
      </Card>

      <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
        {chips.map((c) => (
          <button key={c.value} onClick={() => changeFilter(c.value)}
            className={cn("relative flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition", filter === c.value ? "border-transparent text-neon" : "border-line text-fg-muted hover:text-fg")}>
            {filter === c.value && <motion.span layoutId="tpl-chip" className="absolute inset-0 rounded-full border border-neon/40 bg-neon/10" />}
            {c.value === "favoritos" ? <Star className="relative h-3.5 w-3.5" /> : c.value === "meus" ? <UserRound className="relative h-3.5 w-3.5" /> : c.icon ? <Icon name={c.icon} className="relative h-3.5 w-3.5" /> : null}
            <span className="relative">{c.label}</span>
            <span className="relative tabular-nums text-fg-subtle">{counts[c.value] ?? 0}</span>
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <Card>
          <EmptyState
            title={filter === "favoritos" ? "Nenhum favorito ainda" : filter === "meus" ? "Você ainda não criou modelos" : "Nenhum modelo encontrado"}
            description={filter === "favoritos" ? "Toque na estrela de um modelo para guardá-lo aqui." : "Crie um modelo personalizado com a sua forma de abordar."}
            action={<Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={openNew}>Novo modelo</Button>}
          />
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
          <AnimatePresence initial={false}>
            {list.map((t) => {
              const ch = TEMPLATE_CHANNELS[t.channel];
              const text = fill(t.content);
              return (
                <motion.div key={t.id} id={`t-${t.id}`} layout initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} className="scroll-mt-24 target:[&>div]:border-neon/50">
                  <Card className="group flex h-full flex-col p-5">
                    <div className="mb-3 flex items-start gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-line bg-white/[0.03] text-neon"><Icon name={ch.icon} className="h-4 w-4" /></span>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-medium leading-snug">{t.title}</h3>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-fg-subtle">
                          <span>{ch.label}</span>
                          {t.segmentName && <span>· {t.segmentName}</span>}
                          {t.ownerId ? (
                            <span className="flex items-center gap-1">· {t.shared ? <Users className="h-3 w-3" /> : <UserRound className="h-3 w-3" />}{t.ownerId === user.id ? (t.shared ? "Meu · compartilhado" : "Meu · privado") : t.ownerName}</span>
                          ) : (
                            <span className="flex items-center gap-1 text-neon/80">· <BadgeCheck className="h-3 w-3" /> Oficial</span>
                          )}
                        </p>
                      </div>
                      <button onClick={() => toggleFav(t.id)} className={cn("rounded-md p-1 transition", favs.has(t.id) ? "text-warning" : "text-fg-subtle hover:text-warning")} aria-label={favs.has(t.id) ? "Remover dos favoritos" : "Favoritar"}>
                        <Star className="h-4 w-4" fill={favs.has(t.id) ? "currentColor" : "none"} />
                      </button>
                    </div>
                    <p className="flex-1 whitespace-pre-wrap rounded-xl border border-line bg-black/20 p-3 text-sm leading-relaxed text-fg-muted">
                      {text.split(/(\{\{\w+\}\})/g).map((part, j) => (/^\{\{\w+\}\}$/.test(part) ? <mark key={j} className="rounded bg-neon/15 px-1 text-neon">{part}</mark> : part))}
                    </p>
                    <div className="mt-4 flex items-center gap-1.5">
                      <Button size="sm" variant={copied === t.id ? "primary" : "secondary"} icon={copied === t.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} onClick={() => copy(t)}>
                        {copied === t.id ? "Copiado" : "Copiar"}
                      </Button>
                      {(t.channel === "whatsapp" || t.channel === "followup" || t.channel === "recuperacao" || t.channel === "fechamento") && (
                        <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs text-fg-muted transition hover:bg-white/[0.04] hover:text-neon">
                          <MessageCircle className="h-3.5 w-3.5" /> Abrir no WhatsApp
                        </a>
                      )}
                      {canEdit(t) && (
                        <div className="ml-auto flex opacity-60 transition group-hover:opacity-100">
                          <Button size="icon" variant="ghost" aria-label="Editar" onClick={() => { setErrors({}); setForm({ open: true, id: t.id, channel: t.channel, segmentId: t.segmentId ?? "", title: t.title, content: t.content, shared: t.shared, official: !t.ownerId }); }}><Pencil className="h-4 w-4" /></Button>
                          <Button size="icon" variant="ghost" aria-label="Excluir" onClick={() => remove(t)}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      )}
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <Modal
        open={form.open}
        onClose={() => setForm((f) => ({ ...f, open: false }))}
        size="lg"
        title={form.id ? "Editar modelo" : "Novo modelo"}
        description="Use {{nome}}, {{empresa}} e {{colaborador}} para campos que serão preenchidos automaticamente."
        footer={
          <>
            <Button variant="ghost" onClick={() => setForm((f) => ({ ...f, open: false }))}>Cancelar</Button>
            <Button variant="primary" loading={saving} onClick={() => save()}>Salvar modelo</Button>
          </>
        }
      >
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Canal / etapa">
              <Select value={form.channel} onChange={(e) => setForm((f) => ({ ...f, channel: e.target.value as TemplateChannel }))}>
                {CHANNELS.map((c) => <option key={c} value={c}>{TEMPLATE_CHANNELS[c].label}</option>)}
              </Select>
            </Field>
            <Field label="Segmento">
              <Select value={form.segmentId} onChange={(e) => setForm((f) => ({ ...f, segmentId: e.target.value }))}>
                <option value="">Uso geral</option>
                {segments.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </Select>
            </Field>
          </div>
          <Field label="Título" required error={errors.title}>
            <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} autoFocus />
          </Field>
          <Field label="Mensagem" required error={errors.content}>
            <Textarea value={form.content} onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))} rows={8} placeholder="Olá, {{nome}}! Aqui é {{colaborador}}, da Nexora…" />
          </Field>
          {(!form.id || form.official === false) && (
            <label className="flex items-center gap-2 text-sm text-fg-muted">
              <input type="checkbox" checked={form.shared} disabled={form.official} onChange={(e) => setForm((f) => ({ ...f, shared: e.target.checked }))} className="accent-[#00E676]" />
              Compartilhar com a equipe
            </label>
          )}
          {manage && !form.id && (
            <label className="flex items-center gap-2 text-sm text-fg-muted">
              <input type="checkbox" checked={form.official} onChange={(e) => setForm((f) => ({ ...f, official: e.target.checked }))} className="accent-[#00E676]" />
              Publicar como modelo oficial da biblioteca
            </label>
          )}
          <button type="submit" className="hidden" />
        </form>
      </Modal>
    </div>
  );
}
