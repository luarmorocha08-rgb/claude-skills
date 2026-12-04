"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Briefcase, Eye, LayoutGrid, List, MapPin, MessageCircle, Pencil, Phone, Plus, Search, Trash2, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { ClientForm, type ClientFormValue } from "@/components/forms/ClientForm";
import { useCan } from "@/components/shell/UserContext";
import { Avatar } from "@/components/ui/Avatar";
import { ClientStatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { useFeedback } from "@/components/ui/Feedback";
import { Input, Select } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Menu } from "@/components/ui/Menu";
import { PageHeader } from "@/components/ui/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { api } from "@/lib/client";
import { CLIENT_STATUS, CLIENT_STATUS_ORDER, type ClientStatus } from "@/lib/constants";
import { cn, formatDate, waLink } from "@/lib/utils";

type Row = ClientFormValue & {
  id: string;
  createdAt: string;
  segmentName: string | null;
  segmentIcon: string | null;
  ownerName: string | null;
  ownerAvatar: string | null;
  services: number;
  delivered: number;
};

export function ClientsView({
  rows,
  team,
  segments,
  counts,
  filters,
  openNew,
  prefill,
}: {
  rows: Row[];
  team: { id: string; name: string }[];
  segments: { id: string; name: string }[];
  counts: Record<string, number>;
  filters: { q: string; segment: string; owner: string; status: string };
  openNew: boolean;
  prefill?: { company?: string; segmentId?: string };
}) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const can = useCan();
  const { toast, confirm } = useFeedback();
  const [pending, start] = useTransition();
  const [q, setQ] = useState(filters.q);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [form, setForm] = useState<{ open: boolean; initial: ClientFormValue | null }>({ open: openNew && can("clients.edit"), initial: null });

  useEffect(() => {
    const saved = localStorage.getItem("nx_clients_view");
    if (saved === "list" || saved === "grid") setView(saved);
  }, []);
  useEffect(() => {
    if (openNew && can("clients.edit")) setForm({ open: true, initial: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openNew]);

  const push = (patch: Record<string, string>) => {
    const next = new URLSearchParams(sp.toString());
    next.delete("novo");
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k));
    start(() => router.replace(`${pathname}?${next}`, { scroll: false }));
  };

  useEffect(() => {
    if (q === filters.q) return;
    const t = setTimeout(() => push({ q }), 280);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const closeForm = () => {
    setForm({ open: false, initial: null });
    if (sp.get("novo")) push({});
  };

  const remove = async (r: Row) => {
    const ok = await confirm({ title: `Excluir ${r.company}?`, description: `O cliente, ${r.services} serviço(s) vinculados, interações e anexos serão removidos.`, confirmLabel: "Excluir cliente", danger: true });
    if (!ok) return;
    try {
      await api(`/api/clients/${r.id}`, { method: "DELETE" });
      toast({ kind: "success", title: "Cliente excluído", description: r.company });
      router.refresh();
    } catch (e) {
      toast({ kind: "error", title: "Erro ao excluir", description: (e as Error).message });
    }
  };

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const hasFilters = !!(filters.q || filters.segment || filters.owner || filters.status);

  const actions = (r: Row) => [
    { label: "Ver perfil", icon: <Eye className="h-4 w-4" />, onClick: () => router.push(`/clientes/${r.id}`) },
    { label: "Editar", icon: <Pencil className="h-4 w-4" />, onClick: () => setForm({ open: true, initial: r }), hidden: !can("clients.edit") },
    { label: "Registrar serviço", icon: <Briefcase className="h-4 w-4" />, onClick: () => router.push(`/servicos?novo=1&cliente=${r.id}`), hidden: !can("services.edit") },
    { label: "Excluir", icon: <Trash2 className="h-4 w-4" />, onClick: () => remove(r), danger: true, hidden: !can("clients.delete") },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Relacionamento"
        title="Clientes"
        description="Empresas atendidas, responsáveis e histórico completo de cada relacionamento."
        actions={
          can("clients.edit") && (
            <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => setForm({ open: true, initial: null })}>
              Novo cliente
            </Button>
          )
        }
      />

      <Tabs
        className="mb-4 w-fit max-w-full"
        size="sm"
        value={filters.status || "all"}
        onChange={(v) => push({ status: v === "all" ? "" : v })}
        tabs={[{ value: "all", label: "Todos", count: total }, ...CLIENT_STATUS_ORDER.map((s) => ({ value: s, label: CLIENT_STATUS[s].label, count: counts[s] ?? 0 }))]}
      />

      <Card className="mb-5 flex flex-col gap-3 p-3 md:flex-row md:items-center">
        <div className="flex-1">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por empresa, responsável ou e-mail…" icon={<Search className="h-4 w-4" />} aria-label="Buscar clientes" />
        </div>
        <div className="grid grid-cols-2 gap-3 md:flex">
          <Select value={filters.segment} onChange={(e) => push({ segment: e.target.value })} aria-label="Filtrar por segmento" className="md:w-52">
            <option value="">Todos os segmentos</option>
            {segments.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
          <Select value={filters.owner} onChange={(e) => push({ owner: e.target.value })} aria-label="Filtrar por colaborador" className="md:w-48">
            <option value="">Todos os colaboradores</option>
            {team.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex items-center gap-1 rounded-xl border border-line p-1">
          {(["grid", "list"] as const).map((m) => (
            <button
              key={m}
              onClick={() => {
                setView(m);
                localStorage.setItem("nx_clients_view", m);
              }}
              className={cn("grid h-8 w-8 place-items-center rounded-lg transition", view === m ? "bg-neon/15 text-neon" : "text-fg-subtle hover:text-fg")}
              aria-label={m === "grid" ? "Visualizar em cards" : "Visualizar em lista"}
            >
              {m === "grid" ? <LayoutGrid className="h-4 w-4" /> : <List className="h-4 w-4" />}
            </button>
          ))}
        </div>
      </Card>

      {hasFilters && (
        <div className="mb-4 flex items-center gap-2 text-xs text-fg-muted">
          <span>
            {rows.length} {rows.length === 1 ? "resultado" : "resultados"}
          </span>
          <button
            onClick={() => {
              setQ("");
              push({ q: "", segment: "", owner: "", status: "" });
            }}
            className="flex items-center gap-1 rounded-full border border-line px-2 py-0.5 hover:border-line-strong hover:text-fg"
          >
            <X className="h-3 w-3" /> Limpar filtros
          </button>
        </div>
      )}

      <div className={cn("transition-opacity", pending && "opacity-50")}>
        {rows.length === 0 ? (
          <Card>
            <EmptyState
              title={hasFilters ? "Nenhum cliente encontrado" : "Sua carteira está vazia"}
              description={hasFilters ? "Ajuste a busca ou os filtros." : "Cadastre o primeiro cliente e comece a registrar serviços e interações."}
              action={
                !hasFilters &&
                can("clients.edit") && (
                  <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => setForm({ open: true, initial: null })}>
                    Cadastrar cliente
                  </Button>
                )
              }
            />
          </Card>
        ) : view === "grid" ? (
          <motion.div layout className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence initial={false}>
              {rows.map((r, i) => (
                <motion.div key={r.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i, 12) * 0.03 } }} exit={{ opacity: 0, scale: 0.96 }}>
                  <Card interactive className="group relative h-full p-4">
                    <Link href={`/clientes/${r.id}`} className="absolute inset-0 z-0 rounded-2xl" aria-label={`Abrir ${r.company}`} />
                    <div className="pointer-events-none relative flex items-start gap-3">
                      <Avatar name={r.company} size={42} className="rounded-xl" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-fg">{r.company}</p>
                        <p className="truncate text-xs text-fg-subtle">{r.contactName || "Sem responsável definido"}</p>
                      </div>
                      <div className="pointer-events-auto relative z-10">
                        <Menu items={actions(r)} />
                      </div>
                    </div>
                    <div className="pointer-events-none relative mt-4 flex flex-wrap items-center gap-2">
                      <ClientStatusBadge status={r.status as ClientStatus} />
                      {r.segmentName && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-0.5 text-[11px] text-fg-muted">
                          <Icon name={r.segmentIcon ?? "Store"} className="h-3 w-3" />
                          {r.segmentName}
                        </span>
                      )}
                    </div>
                    <div className="pointer-events-none relative mt-4 grid grid-cols-3 gap-2 border-t border-line pt-3 text-center">
                      <div>
                        <p className="font-display text-base font-semibold tabular-nums">{r.services}</p>
                        <p className="text-[10px] text-fg-subtle">serviços</p>
                      </div>
                      <div>
                        <p className="font-display text-base font-semibold tabular-nums text-neon">{r.delivered}</p>
                        <p className="text-[10px] text-fg-subtle">entregues</p>
                      </div>
                      <div>
                        <p className="truncate pt-1 text-xs text-fg">{formatDate(r.createdAt, { day: "2-digit", month: "short" })}</p>
                        <p className="text-[10px] text-fg-subtle">cadastro</p>
                      </div>
                    </div>
                    <div className="relative mt-3 flex items-center gap-2">
                      <Avatar name={r.ownerName ?? "—"} src={r.ownerAvatar} size={22} />
                      <span className="pointer-events-none flex-1 truncate text-xs text-fg-subtle">{r.ownerName ?? "Sem responsável"}</span>
                      {r.city && (
                        <span className="pointer-events-none hidden items-center gap-1 text-[11px] text-fg-subtle sm:flex">
                          <MapPin className="h-3 w-3" />
                          {r.city}
                        </span>
                      )}
                      {waLink(r.whatsapp) && (
                        <a href={waLink(r.whatsapp)!} target="_blank" rel="noreferrer" className="relative z-10 grid h-7 w-7 place-items-center rounded-lg border border-line text-fg-muted transition hover:border-neon/40 hover:text-neon" aria-label="Abrir WhatsApp" onClick={(e) => e.stopPropagation()}>
                          <MessageCircle className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <Card className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-fg-subtle">
                  <th className="px-4 py-3 font-medium">Empresa</th>
                  <th className="px-4 py-3 font-medium">Segmento</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Responsável</th>
                  <th className="px-4 py-3 text-right font-medium">Serviços</th>
                  <th className="px-4 py-3 font-medium">Contato</th>
                  <th className="w-10" />
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="cursor-pointer border-b border-line/60 transition hover:bg-white/[0.02]" onClick={() => router.push(`/clientes/${r.id}`)}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={r.company} size={30} className="rounded-lg" />
                        <div className="min-w-0">
                          <p className="truncate font-medium">{r.company}</p>
                          <p className="truncate text-xs text-fg-subtle">{r.contactName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-fg-muted">{r.segmentName ?? "—"}</td>
                    <td className="px-4 py-3">
                      <ClientStatusBadge status={r.status as ClientStatus} />
                    </td>
                    <td className="px-4 py-3 text-fg-muted">{r.ownerName ?? "—"}</td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {r.delivered}/{r.services}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                        {waLink(r.whatsapp) && (
                          <a href={waLink(r.whatsapp)!} target="_blank" rel="noreferrer" className="rounded-md p-1.5 text-fg-subtle hover:text-neon" aria-label="WhatsApp">
                            <MessageCircle className="h-4 w-4" />
                          </a>
                        )}
                        {r.phone && (
                          <a href={`tel:${r.phone}`} className="rounded-md p-1.5 text-fg-subtle hover:text-neon" aria-label="Ligar">
                            <Phone className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="px-2" onClick={(e) => e.stopPropagation()}>
                      <Menu items={actions(r)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </div>

      <ClientForm prefill={form.initial ? undefined : prefill} open={form.open} onClose={closeForm} initial={form.initial} team={team} segments={segments} onSaved={(id) => !form.initial && router.push(`/clientes/${id}`)} />
    </div>
  );
}
