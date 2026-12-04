"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CalendarClock, Columns3, Eye, List, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { DeliveryForm, type CatalogOption, type DeliveryFormValue } from "@/components/forms/DeliveryForm";
import { useCan } from "@/components/shell/UserContext";
import { Avatar } from "@/components/ui/Avatar";
import { DeliveryStatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { useFeedback } from "@/components/ui/Feedback";
import { Input, Select } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Menu } from "@/components/ui/Menu";
import { PageHeader } from "@/components/ui/PageHeader";
import { api } from "@/lib/client";
import { DELIVERY_STATUS, DELIVERY_STATUS_ORDER, type DeliveryStatus } from "@/lib/constants";
import { cn, formatBRL, formatDate } from "@/lib/utils";

type Row = {
  id: string;
  clientId: string;
  catalogId: string | null;
  categoryId: string | null;
  title: string;
  description: string | null;
  startDate: string | null;
  endDate: string | null;
  ownerId: string | null;
  valueCents: number | null;
  status: string;
  links: string[];
  internalNotes: string | null;
  position: number;
  updatedAt: string;
  company: string;
  categoryName: string | null;
  categoryColor: string | null;
  ownerName: string | null;
  ownerAvatar: string | null;
};

const toForm = (r: Row): DeliveryFormValue => ({
  id: r.id,
  clientId: r.clientId,
  catalogId: r.catalogId,
  categoryId: r.categoryId,
  title: r.title,
  description: r.description,
  startDate: r.startDate,
  endDate: r.endDate,
  ownerId: r.ownerId,
  value: r.valueCents != null ? (r.valueCents / 100).toFixed(2).replace(".", ",") : "",
  status: r.status,
  links: r.links,
  internalNotes: r.internalNotes,
});

const isOverdue = (r: Row) => !!r.endDate && !["entregue", "cancelado"].includes(r.status) && r.endDate < new Date().toISOString().slice(0, 10);

export function ServicesView({
  rows,
  clients,
  catalog,
  team,
  filters,
  openNew,
  defaultClientId,
  initialView,
}: {
  rows: Row[];
  clients: { id: string; company: string }[];
  catalog: CatalogOption[];
  team: { id: string; name: string }[];
  filters: Record<"q" | "client" | "category" | "owner" | "status" | "from" | "to", string>;
  openNew: boolean;
  defaultClientId?: string;
  initialView: "board" | "list";
}) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const can = useCan();
  const { toast, confirm } = useFeedback();
  const [pending, start] = useTransition();
  const [items, setItems] = useState(rows);
  const [view, setView] = useState(initialView);
  const [q, setQ] = useState(filters.q);
  const [drag, setDrag] = useState<{ id: string; over: DeliveryStatus | null } | null>(null);
  const [form, setForm] = useState<{ open: boolean; initial: DeliveryFormValue | null }>({ open: openNew && can("services.edit"), initial: null });

  useEffect(() => setItems(rows), [rows]);
  useEffect(() => {
    if (openNew && can("services.edit")) setForm({ open: true, initial: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openNew]);

  const push = (patch: Record<string, string>) => {
    const next = new URLSearchParams(sp.toString());
    next.delete("novo");
    next.delete("cliente");
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k));
    start(() => router.replace(`${pathname}?${next}`, { scroll: false }));
  };
  useEffect(() => {
    if (q === filters.q) return;
    const t = setTimeout(() => push({ q }), 280);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const moveTo = async (id: string, status: DeliveryStatus) => {
    const prev = items;
    const row = items.find((r) => r.id === id);
    if (!row || row.status === status) return;
    setItems((s) => s.map((r) => (r.id === id ? { ...r, status } : r)));
    try {
      await api(`/api/deliveries/${id}/status`, { method: "PATCH", body: { status } });
      toast({ kind: "success", title: status === "entregue" ? "Serviço entregue! 🎉" : `Movido para ${DELIVERY_STATUS[status].label}`, description: row.title, mascot: status === "entregue" });
      router.refresh();
    } catch (e) {
      setItems(prev);
      toast({ kind: "error", title: "Não foi possível mover", description: (e as Error).message });
    }
  };

  const remove = async (r: Row) => {
    if (!(await confirm({ title: "Excluir serviço?", description: `"${r.title}" e seus comentários e anexos serão removidos.`, confirmLabel: "Excluir", danger: true }))) return;
    try {
      await api(`/api/deliveries/${r.id}`, { method: "DELETE" });
      setItems((s) => s.filter((x) => x.id !== r.id));
      toast({ kind: "success", title: "Serviço excluído" });
      router.refresh();
    } catch (e) {
      toast({ kind: "error", title: "Erro ao excluir", description: (e as Error).message });
    }
  };

  const menu = (r: Row) => [
    { label: "Ver detalhes", icon: <Eye className="h-4 w-4" />, onClick: () => router.push(`/servicos/${r.id}`) },
    { label: "Editar", icon: <Pencil className="h-4 w-4" />, onClick: () => setForm({ open: true, initial: toForm(r) }), hidden: !can("services.edit") },
    ...DELIVERY_STATUS_ORDER.filter((s) => s !== r.status).map((s) => ({
      label: `Mover para ${DELIVERY_STATUS[s].label}`,
      icon: <Icon name={DELIVERY_STATUS[s].icon} className="h-4 w-4" style={{ color: DELIVERY_STATUS[s].color }} />,
      onClick: () => moveTo(r.id, s),
      hidden: !can("services.edit"),
    })),
    { label: "Excluir", icon: <Trash2 className="h-4 w-4" />, onClick: () => remove(r), danger: true, hidden: !can("services.delete") },
  ];

  const hasFilters = Object.values(filters).some(Boolean);
  const closeForm = () => {
    setForm({ open: false, initial: null });
    if (sp.get("novo")) push({});
  };

  return (
    <div>
      <PageHeader
        eyebrow="Operação"
        title="Serviços"
        description="Registre entregas, acompanhe etapas e mantenha o histórico de cada cliente."
        actions={
          <>
            <div className="flex items-center gap-1 rounded-xl border border-line p-1">
              {(
                [
                  ["board", Columns3, "Kanban"],
                  ["list", List, "Lista"],
                ] as const
              ).map(([m, I, label]) => (
                <button
                  key={m}
                  onClick={() => {
                    setView(m);
                    push({ view: m === "list" ? "lista" : "" });
                  }}
                  className={cn("flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition", view === m ? "bg-neon/15 text-neon" : "text-fg-subtle hover:text-fg")}
                >
                  <I className="h-4 w-4" /> {label}
                </button>
              ))}
            </div>
            {can("services.edit") && (
              <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => setForm({ open: true, initial: null })}>
                Registrar serviço
              </Button>
            )}
          </>
        }
      />

      <Card className="mb-5 grid gap-3 p-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-[1.4fr_repeat(4,1fr)_1.3fr]">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar serviço ou cliente…" icon={<Search className="h-4 w-4" />} aria-label="Buscar serviços" />
        <Select value={filters.client} onChange={(e) => push({ client: e.target.value })} aria-label="Filtrar por cliente">
          <option value="">Todos os clientes</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.company}
            </option>
          ))}
        </Select>
        <Select value={filters.category} onChange={(e) => push({ category: e.target.value })} aria-label="Filtrar por categoria">
          <option value="">Todas as categorias</option>
          {catalog.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select value={filters.owner} onChange={(e) => push({ owner: e.target.value })} aria-label="Filtrar por colaborador">
          <option value="">Todos os colaboradores</option>
          {team.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </Select>
        <Select value={filters.status} onChange={(e) => push({ status: e.target.value })} aria-label="Filtrar por status">
          <option value="">Todos os status</option>
          {DELIVERY_STATUS_ORDER.map((s) => (
            <option key={s} value={s}>
              {DELIVERY_STATUS[s].label}
            </option>
          ))}
        </Select>
        <div className="flex items-center gap-1.5 rounded-xl border border-line px-2 md:col-span-2 xl:col-span-1">
          <CalendarClock className="h-4 w-4 shrink-0 text-fg-subtle" />
          <input type="date" value={filters.from} onChange={(e) => push({ from: e.target.value })} className="w-full bg-transparent py-2 text-xs text-fg focus:outline-none" aria-label="Registrados a partir de" />
          <span className="text-xs text-fg-subtle">→</span>
          <input type="date" value={filters.to} onChange={(e) => push({ to: e.target.value })} className="w-full bg-transparent py-2 text-xs text-fg focus:outline-none" aria-label="Registrados até" />
        </div>
      </Card>
      {hasFilters && (
        <div className="mb-4 flex items-center gap-2 text-xs text-fg-muted">
          <span>{items.length} serviço(s)</span>
          <button
            onClick={() => {
              setQ("");
              push({ q: "", client: "", category: "", owner: "", status: "", from: "", to: "" });
            }}
            className="flex items-center gap-1 rounded-full border border-line px-2 py-0.5 hover:text-fg"
          >
            <X className="h-3 w-3" /> Limpar filtros
          </button>
        </div>
      )}

      <div className={cn("transition-opacity", pending && "opacity-50")}>
        {items.length === 0 && !hasFilters ? (
          <Card>
            <EmptyState
              title="Nenhum serviço registrado ainda"
              description="Registre a primeira entrega e acompanhe tudo pelo Kanban."
              action={
                can("services.edit") && (
                  <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => setForm({ open: true, initial: null })}>
                    Registrar serviço
                  </Button>
                )
              }
            />
          </Card>
        ) : view === "board" ? (
          <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-4 md:mx-0 md:px-0">
            {DELIVERY_STATUS_ORDER.map((s) => {
              const col = items.filter((r) => r.status === s);
              const meta = DELIVERY_STATUS[s];
              const isOver = drag?.over === s;
              return (
                <div
                  key={s}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (drag && drag.over !== s) setDrag({ ...drag, over: s });
                  }}
                  onDragLeave={() => drag?.over === s && setDrag({ ...drag, over: null })}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (drag) moveTo(drag.id, s);
                    setDrag(null);
                  }}
                  className={cn(
                    "flex w-[268px] shrink-0 snap-start flex-col rounded-2xl border bg-white/[0.015] transition-colors 2xl:w-auto 2xl:min-w-[240px] 2xl:flex-1",
                    isOver ? "border-neon/50 bg-neon/[0.04] shadow-[inset_0_0_40px_-20px_rgba(0,230,118,0.6)]" : "border-line",
                  )}
                >
                  <div className="flex items-center gap-2 px-3.5 py-3">
                    <span className="h-2 w-2 rounded-full" style={{ background: meta.color, boxShadow: `0 0 10px ${meta.color}` }} />
                    <Icon name={meta.icon} className="h-3.5 w-3.5" style={{ color: meta.color }} />
                    <span className="text-sm font-medium">{meta.label}</span>
                    <span className="ml-auto rounded-full bg-white/[0.06] px-2 py-0.5 text-[11px] tabular-nums text-fg-muted">{col.length}</span>
                  </div>
                  <div className="flex min-h-[200px] flex-1 flex-col gap-2 p-2 pt-0">
                    <AnimatePresence initial={false}>
                      {col.map((r) => (
                        <motion.div
                          key={r.id}
                          layout
                          layoutId={r.id}
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: drag?.id === r.id ? 0.4 : 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          transition={{ type: "spring", damping: 28, stiffness: 380 }}
                        >
                          <div
                            draggable={can("services.edit")}
                            onDragStart={(e) => {
                              e.dataTransfer.effectAllowed = "move";
                              setDrag({ id: r.id, over: null });
                            }}
                            onDragEnd={() => setDrag(null)}
                            onClick={() => router.push(`/servicos/${r.id}`)}
                            className="glass group relative cursor-pointer rounded-xl p-3 transition hover:-translate-y-0.5 hover:border-neon/25 active:cursor-grabbing"
                          >
                            <span className="absolute inset-y-3 left-0 w-[3px] rounded-r-full" style={{ background: r.categoryColor ?? "#5f6b66" }} />
                            <div className="flex items-start gap-2">
                              <p className="line-clamp-2 flex-1 text-sm font-medium leading-snug">{r.title}</p>
                              <div className="-mr-1 -mt-1 opacity-60 transition group-hover:opacity-100">
                                <Menu items={menu(r)} />
                              </div>
                            </div>
                            <p className="mt-1 truncate text-xs text-fg-subtle">{r.company}</p>
                            <div className="mt-3 flex min-w-0 items-center gap-2">
                              {r.categoryName && <span className="min-w-0 truncate rounded-md bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-fg-muted">{r.categoryName}</span>}
                              {r.endDate && (
                                <span className={cn("ml-auto flex shrink-0 items-center gap-1 whitespace-nowrap text-[11px]", isOverdue(r) ? "text-danger" : "text-fg-subtle")}>
                                  <CalendarClock className="h-3 w-3" />
                                  {formatDate(r.endDate, { day: "2-digit", month: "short" })}
                                </span>
                              )}
                              <Avatar name={r.ownerName ?? "?"} src={r.ownerAvatar} size={22} className={cn("shrink-0", !r.endDate && "ml-auto")} />
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    {col.length === 0 && (
                      <div className={cn("grid flex-1 place-items-center rounded-xl border border-dashed text-xs text-fg-subtle transition", isOver ? "border-neon/50 text-neon" : "border-line")}>
                        {drag ? "Solte aqui" : "Nenhum serviço"}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : items.length === 0 ? (
          <Card>
            <EmptyState title="Nenhum serviço encontrado" description="Ajuste os filtros para ver outros resultados." />
          </Card>
        ) : (
          <Card className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-fg-subtle">
                  <th className="px-4 py-3 font-medium">Serviço</th>
                  <th className="px-4 py-3 font-medium">Cliente</th>
                  <th className="px-4 py-3 font-medium">Responsável</th>
                  <th className="px-4 py-3 font-medium">Prazo</th>
                  <th className="px-4 py-3 text-right font-medium">Valor</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="w-10" />
                </tr>
              </thead>
              <tbody>
                {items.map((r) => (
                  <tr key={r.id} onClick={() => router.push(`/servicos/${r.id}`)} className="cursor-pointer border-b border-line/60 transition hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="h-8 w-1 rounded-full" style={{ background: r.categoryColor ?? "#5f6b66" }} />
                        <div className="min-w-0">
                          <p className="max-w-[320px] truncate font-medium">{r.title}</p>
                          <p className="text-xs text-fg-subtle">{r.categoryName ?? "Sem categoria"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/clientes/${r.clientId}`} onClick={(e) => e.stopPropagation()} className="text-fg-muted hover:text-neon">
                        {r.company}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 text-fg-muted">
                        <Avatar name={r.ownerName ?? "?"} src={r.ownerAvatar} size={22} />
                        {r.ownerName ?? "—"}
                      </div>
                    </td>
                    <td className={cn("px-4 py-3", isOverdue(r) ? "text-danger" : "text-fg-muted")}>{formatDate(r.endDate, { day: "2-digit", month: "short" })}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-fg-muted">{formatBRL(r.valueCents)}</td>
                    <td className="px-4 py-3">
                      <DeliveryStatusBadge status={r.status as DeliveryStatus} />
                    </td>
                    <td className="px-2" onClick={(e) => e.stopPropagation()}>
                      <Menu items={menu(r)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
        {view === "board" && items.length > 0 && (
          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-fg-subtle">
            <ArrowRight className="h-3 w-3" /> Arraste os cards entre as colunas ou use o menu de cada card para mudar a etapa.
          </p>
        )}
      </div>

      <DeliveryForm open={form.open} onClose={closeForm} initial={form.initial} clients={clients} catalog={catalog} team={team} defaultClientId={defaultClientId} />
    </div>
  );
}
