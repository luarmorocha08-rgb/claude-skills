"use client";
import { motion } from "framer-motion";
import { ArrowLeft, Building2, CalendarCheck, CalendarClock, Download, ExternalLink, FileText, History, Link2, MessageSquare, Paperclip, Pencil, Send, Trash2, Upload, Wallet } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { DeliveryForm, type CatalogOption } from "@/components/forms/DeliveryForm";
import { useCan } from "@/components/shell/UserContext";
import { Avatar } from "@/components/ui/Avatar";
import { DeliveryStatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { useFeedback } from "@/components/ui/Feedback";
import { Textarea } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { api } from "@/lib/client";
import { DELIVERY_STATUS, DELIVERY_STATUS_ORDER, type DeliveryStatus } from "@/lib/constants";
import { cn, formatBRL, formatDate, relativeTime } from "@/lib/utils";

type Delivery = {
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
  deliveredAt: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  company: string;
  categoryName: string | null;
  categoryColor: string | null;
  catalogName: string | null;
};
type Comment = { id: string; content: string; createdAt: string; userId: string | null; userName: string | null; userAvatar: string | null };
type Attachment = { id: string; filename: string; mime: string; size: number; createdAt: string; uploadedBy: string | null; userName: string | null };
type HistoryItem = { id: string; action: string; summary: string; createdAt: string; userName: string | null; userAvatar: string | null };

const fileSize = (b: number) => (b < 1024 ? `${b} B` : b < 1024 * 1024 ? `${(b / 1024).toFixed(0)} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

export function DeliveryDetail({
  delivery: d,
  owner,
  comments,
  attachments,
  history,
  team,
  clients,
  catalog,
  currentUserId,
  isAdmin,
}: {
  delivery: Delivery;
  owner: { name: string; avatarUrl: string | null } | null;
  comments: Comment[];
  attachments: Attachment[];
  history: HistoryItem[];
  team: { id: string; name: string }[];
  clients: { id: string; company: string }[];
  catalog: CatalogOption[];
  currentUserId: string;
  isAdmin: boolean;
}) {
  const router = useRouter();
  const can = useCan();
  const { toast, confirm } = useFeedback();
  const [status, setStatus] = useState(d.status as DeliveryStatus);
  const [lastStatus, setLastStatus] = useState(d.status);
  if (d.status !== lastStatus) {
    setLastStatus(d.status);
    setStatus(d.status as DeliveryStatus);
  }
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const editable = can("services.edit");
  const overdue = !!d.endDate && !["entregue", "cancelado"].includes(status) && d.endDate < new Date().toISOString().slice(0, 10);

  const changeStatus = async (s: DeliveryStatus) => {
    if (s === status) return;
    const prev = status;
    setStatus(s);
    try {
      await api(`/api/deliveries/${d.id}/status`, { method: "PATCH", body: { status: s } });
      toast({ kind: "success", title: s === "entregue" ? "Serviço entregue! 🎉" : `Status: ${DELIVERY_STATUS[s].label}`, mascot: s === "entregue" });
      router.refresh();
    } catch (e) {
      setStatus(prev);
      toast({ kind: "error", title: "Não foi possível alterar o status", description: (e as Error).message });
    }
  };

  const sendComment = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!comment.trim()) return;
    setSending(true);
    try {
      await api(`/api/deliveries/${d.id}/comments`, { method: "POST", body: { content: comment } });
      setComment("");
      router.refresh();
    } catch (err) {
      toast({ kind: "error", title: "Erro ao comentar", description: (err as Error).message });
    } finally {
      setSending(false);
    }
  };

  const removeComment = async (c: Comment) => {
    if (!(await confirm({ title: "Excluir comentário?", confirmLabel: "Excluir", danger: true }))) return;
    try {
      await api(`/api/deliveries/${d.id}/comments/${c.id}`, { method: "DELETE" });
      router.refresh();
    } catch (err) {
      toast({ kind: "error", title: "Erro ao excluir", description: (err as Error).message });
    }
  };

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append("files", f));
    setUploading(true);
    try {
      await api(`/api/deliveries/${d.id}/attachments`, { form: fd });
      toast({ kind: "success", title: files.length > 1 ? `${files.length} arquivos anexados` : "Arquivo anexado" });
      router.refresh();
    } catch (err) {
      toast({ kind: "error", title: "Falha no envio", description: (err as Error).message });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const removeAttachment = async (a: Attachment) => {
    if (!(await confirm({ title: "Excluir anexo?", description: a.filename, confirmLabel: "Excluir", danger: true }))) return;
    try {
      await api(`/api/attachments/${a.id}`, { method: "DELETE" });
      router.refresh();
    } catch (err) {
      toast({ kind: "error", title: "Erro ao excluir", description: (err as Error).message });
    }
  };

  const remove = async () => {
    if (!(await confirm({ title: "Excluir serviço?", description: `"${d.title}" e seus comentários e anexos serão removidos permanentemente.`, confirmLabel: "Excluir", danger: true }))) return;
    try {
      await api(`/api/deliveries/${d.id}`, { method: "DELETE" });
      toast({ kind: "success", title: "Serviço excluído" });
      router.push("/servicos");
      router.refresh();
    } catch (err) {
      toast({ kind: "error", title: "Erro ao excluir", description: (err as Error).message });
    }
  };

  const info = [
    { icon: Building2, label: "Cliente", value: <Link href={`/clientes/${d.clientId}`} className="hover:text-neon">{d.company}</Link> },
    { icon: CalendarClock, label: "Início", value: formatDate(d.startDate) },
    { icon: CalendarCheck, label: "Conclusão", value: <span className={overdue ? "text-danger" : ""}>{formatDate(d.endDate)}{overdue && " · atrasado"}</span> },
    { icon: Wallet, label: "Valor", value: formatBRL(d.valueCents) },
  ];

  return (
    <div>
      <Link href="/servicos" className="mb-4 inline-flex items-center gap-1.5 text-sm text-fg-subtle transition hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> Serviços
      </Link>

      <Card className="relative mb-5 overflow-hidden p-6">
        <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full blur-3xl" style={{ background: `${d.categoryColor ?? "#00E676"}22` }} />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-start">
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              {d.categoryName && (
                <span className="flex items-center gap-1.5 rounded-full border border-line px-2.5 py-0.5 text-xs text-fg-muted">
                  <span className="h-2 w-2 rounded-full" style={{ background: d.categoryColor ?? "#5f6b66" }} />
                  {d.categoryName}
                </span>
              )}
              {d.catalogName && <span className="text-xs text-fg-subtle">{d.catalogName}</span>}
              <DeliveryStatusBadge status={status} />
            </div>
            <h1 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">{d.title}</h1>
            <div className="mt-3 flex items-center gap-2 text-sm text-fg-muted">
              <Avatar name={owner?.name ?? "?"} src={owner?.avatarUrl} size={24} />
              <span>{owner?.name ?? "Sem responsável"}</span>
              <span className="text-fg-subtle">· atualizado {relativeTime(d.updatedAt)}</span>
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            {editable && (
              <Button icon={<Pencil className="h-4 w-4" />} onClick={() => setEditing(true)}>
                Editar
              </Button>
            )}
            {can("services.delete") && (
              <Button variant="danger" icon={<Trash2 className="h-4 w-4" />} onClick={remove}>
                Excluir
              </Button>
            )}
          </div>
        </div>

        {editable && (
          <div className="relative mt-6 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {DELIVERY_STATUS_ORDER.map((s) => {
              const m = DELIVERY_STATUS[s];
              const active = s === status;
              return (
                <button
                  key={s}
                  onClick={() => changeStatus(s)}
                  className={cn("relative flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition", active ? "border-transparent text-fg" : "border-line text-fg-subtle hover:border-line-strong hover:text-fg")}
                >
                  {active && <motion.span layoutId="status-pill" className="absolute inset-0 rounded-xl border" style={{ borderColor: `${m.color}88`, background: `${m.color}1f`, boxShadow: `0 0 24px -8px ${m.color}` }} />}
                  <Icon name={m.icon} className="relative h-4 w-4" style={{ color: m.color }} />
                  <span className="relative">{m.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </Card>

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-5">
          <Card className="grid grid-cols-2 gap-px overflow-hidden bg-line p-0 md:grid-cols-4">
            {info.map(({ icon: I, label, value }) => (
              <div key={label} className="bg-ink-2/95 p-4">
                <p className="mb-1 flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-fg-subtle">
                  <I className="h-3.5 w-3.5" /> {label}
                </p>
                <p className="truncate text-sm font-medium">{value}</p>
              </div>
            ))}
          </Card>

          <Card className="p-5 [&>div:first-child]:mb-4 [&>div:first-child]:p-0">
            <CardHeader title="Descrição da entrega" icon={<FileText className="h-4 w-4" />} />
            {d.description ? <p className="whitespace-pre-wrap text-sm leading-relaxed text-fg-muted">{d.description}</p> : <p className="text-sm text-fg-subtle">Sem descrição.</p>}
            {d.internalNotes && (
              <div className="mt-5 rounded-xl border border-warning/25 bg-warning/[0.05] p-4">
                <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-warning">Observações internas</p>
                <p className="whitespace-pre-wrap text-sm text-fg-muted">{d.internalNotes}</p>
              </div>
            )}
          </Card>

          <Card className="p-5 [&>div:first-child]:mb-4 [&>div:first-child]:p-0">
            <CardHeader title={`Comentários (${comments.length})`} icon={<MessageSquare className="h-4 w-4" />} />
            {comments.length === 0 ? (
              <p className="mb-4 text-sm text-fg-subtle">Nenhum comentário ainda. Use este espaço para alinhar a equipe.</p>
            ) : (
              <ul className="mb-5 space-y-4">
                {comments.map((c) => (
                  <li key={c.id} className="group flex gap-3">
                    <Avatar name={c.userName ?? "?"} src={c.userAvatar} size={32} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-medium text-fg">{c.userName ?? "Usuário removido"}</span>
                        <span className="text-fg-subtle">{relativeTime(c.createdAt)}</span>
                        {(c.userId === currentUserId || isAdmin) && (
                          <button onClick={() => removeComment(c)} className="ml-auto text-fg-subtle opacity-0 transition hover:text-danger group-hover:opacity-100" aria-label="Excluir comentário">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <p className="mt-1 whitespace-pre-wrap rounded-xl rounded-tl-sm border border-line bg-white/[0.02] px-3 py-2 text-sm text-fg-muted">{c.content}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <form onSubmit={sendComment} className="flex items-end gap-2">
              <Textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) sendComment();
                }}
                rows={2}
                placeholder="Escreva um comentário… (Ctrl+Enter envia)"
                className="flex-1"
              />
              <Button type="submit" variant="primary" size="icon" loading={sending} disabled={!comment.trim()} aria-label="Enviar comentário">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-5 [&>div:first-child]:mb-4 [&>div:first-child]:p-0">
            <CardHeader title="Links" icon={<Link2 className="h-4 w-4" />} />
            {d.links.length === 0 ? (
              <p className="text-sm text-fg-subtle">Nenhum link cadastrado.</p>
            ) : (
              <ul className="space-y-2">
                {d.links.map((l) => (
                  <li key={l}>
                    <a href={l} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm text-fg-muted transition hover:border-neon/40 hover:text-neon">
                      <ExternalLink className="h-4 w-4 shrink-0" />
                      <span className="truncate">{l.replace(/^https?:\/\//, "")}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-5 [&>div:first-child]:mb-4 [&>div:first-child]:p-0">
            <CardHeader
              title={`Anexos (${attachments.length})`}
              icon={<Paperclip className="h-4 w-4" />}
              action={
                editable && (
                  <>
                    <input ref={fileRef} type="file" multiple className="hidden" onChange={(e) => upload(e.target.files)} />
                    <Button size="sm" icon={<Upload className="h-3.5 w-3.5" />} loading={uploading} onClick={() => fileRef.current?.click()}>
                      Enviar
                    </Button>
                  </>
                )
              }
            />
            {attachments.length === 0 ? (
              <p className="text-sm text-fg-subtle">Nenhum arquivo anexado.</p>
            ) : (
              <ul className="space-y-2">
                {attachments.map((a) => (
                  <li key={a.id} className="group flex items-center gap-3 rounded-xl border border-line px-3 py-2">
                    <FileText className="h-4 w-4 shrink-0 text-neon" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm">{a.filename}</p>
                      <p className="text-[11px] text-fg-subtle">
                        {fileSize(a.size)} · {a.userName ?? "—"} · {relativeTime(a.createdAt)}
                      </p>
                    </div>
                    <a href={`/api/attachments/${a.id}`} target="_blank" rel="noopener noreferrer" className="text-fg-subtle hover:text-neon" aria-label={`Baixar ${a.filename}`}>
                      <Download className="h-4 w-4" />
                    </a>
                    {editable && (a.uploadedBy === currentUserId || isAdmin) && (
                      <button onClick={() => removeAttachment(a)} className="text-fg-subtle hover:text-danger" aria-label={`Excluir ${a.filename}`}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-5 [&>div:first-child]:mb-4 [&>div:first-child]:p-0">
            <CardHeader title="Histórico" icon={<History className="h-4 w-4" />} />
            {history.length === 0 ? (
              <EmptyState compact title="Sem histórico" description="As alterações aparecem aqui." />
            ) : (
              <ol className="relative space-y-4 border-l border-line pl-4">
                {history.map((h) => (
                  <li key={h.id} className="relative">
                    <span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-neon shadow-[0_0_8px_#00E676]" />
                    <p className="text-sm text-fg-muted">
                      <span className="font-medium text-fg">{h.userName ?? "Sistema"}</span> {h.summary}
                    </p>
                    <p className="text-[11px] text-fg-subtle">{relativeTime(h.createdAt)}</p>
                  </li>
                ))}
              </ol>
            )}
            <p className="mt-4 border-t border-line pt-3 text-[11px] text-fg-subtle">
              Registrado em {formatDate(d.createdAt)}
              {d.deliveredAt && ` · entregue em ${formatDate(d.deliveredAt)}`}
            </p>
          </Card>
        </div>
      </div>

      <DeliveryForm
        open={editing}
        onClose={() => setEditing(false)}
        clients={clients}
        catalog={catalog}
        team={team}
        initial={{
          id: d.id,
          clientId: d.clientId,
          catalogId: d.catalogId,
          categoryId: d.categoryId,
          title: d.title,
          description: d.description,
          startDate: d.startDate,
          endDate: d.endDate,
          ownerId: d.ownerId,
          value: d.valueCents != null ? (d.valueCents / 100).toFixed(2).replace(".", ",") : "",
          status,
          links: d.links,
          internalNotes: d.internalNotes,
        }}
      />
    </div>
  );
}
