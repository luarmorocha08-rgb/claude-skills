"use client";
import { Link2, Paperclip, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Drawer } from "@/components/ui/Modal";
import { useFeedback } from "@/components/ui/Feedback";
import { useUser } from "@/components/shell/UserContext";
import { api, type ApiError } from "@/lib/client";
import { DELIVERY_STATUS, DELIVERY_STATUS_ORDER } from "@/lib/constants";

export type DeliveryFormValue = {
  id?: string;
  clientId: string;
  catalogId: string | null;
  categoryId: string | null;
  title: string;
  description: string | null;
  startDate: string | null;
  endDate: string | null;
  ownerId: string | null;
  value: string;
  status: string;
  links: string[];
  internalNotes: string | null;
};

export type CatalogOption = { id: string; name: string; color: string; services: { id: string; name: string; active: boolean }[] };

const today = () => new Date().toISOString().slice(0, 10);

export function DeliveryForm({
  open,
  onClose,
  initial,
  clients,
  catalog,
  team,
  defaultClientId,
}: {
  open: boolean;
  onClose: () => void;
  initial?: DeliveryFormValue | null;
  clients: { id: string; company: string }[];
  catalog: CatalogOption[];
  team: { id: string; name: string }[];
  defaultClientId?: string;
}) {
  const user = useUser();
  const router = useRouter();
  const { toast } = useFeedback();
  const blank = (): DeliveryFormValue => ({
    clientId: defaultClientId ?? "",
    catalogId: "",
    categoryId: "",
    title: "",
    description: "",
    startDate: today(),
    endDate: "",
    ownerId: user.id,
    value: "",
    status: "nao_iniciado",
    links: [],
    internalNotes: "",
  });
  const [v, setV] = useState<DeliveryFormValue>(initial ?? blank());
  const [link, setLink] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [lastOpen, setLastOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) {
      setV(initial ?? blank());
      setFiles([]);
      setLink("");
      setErrors({});
    }
  }
  const set = (k: keyof DeliveryFormValue) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setV((s) => ({ ...s, [k]: e.target.value }));

  const pickService = (catalogId: string) => {
    const cat = catalog.find((c) => c.services.some((s) => s.id === catalogId));
    const svc = cat?.services.find((s) => s.id === catalogId);
    const company = clients.find((c) => c.id === v.clientId)?.company;
    setV((s) => ({
      ...s,
      catalogId,
      categoryId: cat?.id ?? s.categoryId,
      title: !s.title || catalog.some((c) => c.services.some((x) => s.title.startsWith(x.name))) ? (svc ? `${svc.name}${company ? ` — ${company}` : ""}` : s.title) : s.title,
    }));
  };

  const addLink = () => {
    const l = link.trim();
    if (!l) return;
    const url = /^https?:\/\//.test(l) ? l : `https://${l}`;
    setV((s) => ({ ...s, links: [...s.links, url] }));
    setLink("");
  };

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSaving(true);
    setErrors({});
    const { id, ...payload } = v;
    const links = link.trim() ? [...v.links, /^https?:\/\//.test(link.trim()) ? link.trim() : `https://${link.trim()}`] : v.links;
    try {
      const r = await api<{ delivery: { id: string } }>(id ? `/api/deliveries/${id}` : "/api/deliveries", { method: id ? "PATCH" : "POST", body: { ...payload, links } });
      if (files.length) {
        const fd = new FormData();
        files.forEach((f) => fd.append("files", f));
        await api(`/api/deliveries/${r.delivery.id}/attachments`, { form: fd }).catch((err) => toast({ kind: "warning", title: "Serviço salvo, mas anexos falharam", description: (err as Error).message }));
      }
      toast({ kind: "success", title: id ? "Serviço atualizado" : v.status === "entregue" ? "Entrega registrada!" : "Serviço registrado", description: v.title, mascot: !id });
      onClose();
      router.refresh();
    } catch (err) {
      const issues = (err as ApiError).issues;
      if (issues) setErrors(Object.fromEntries(issues.map((i) => [i.path.split(".")[0]!, i.message])));
      toast({ kind: "error", title: "Não foi possível salvar", description: (err as Error).message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width={620}
      title={v.id ? "Editar serviço" : "Registrar serviço"}
      description="Cada entrega fica vinculada ao perfil do cliente."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={() => submit()} loading={saving}>
            {v.id ? "Salvar alterações" : "Registrar serviço"}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Cliente" required error={errors.clientId}>
            <Select value={v.clientId} onChange={set("clientId")} autoFocus={!v.clientId}>
              <option value="">Selecione o cliente…</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.company}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Serviço do catálogo">
            <Select value={v.catalogId ?? ""} onChange={(e) => pickService(e.target.value)}>
              <option value="">Personalizado / outro</option>
              {catalog.map((c) => (
                <optgroup key={c.id} label={c.name}>
                  {c.services
                    .filter((s) => s.active || s.id === v.catalogId)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                </optgroup>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Serviço realizado" required error={errors.title}>
          <Input value={v.title} onChange={set("title")} placeholder="Ex.: Landing page de lançamento" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Categoria">
            <Select value={v.categoryId ?? ""} onChange={set("categoryId")} disabled={!!v.catalogId}>
              <option value="">Sem categoria</option>
              {catalog.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Status">
            <Select value={v.status} onChange={set("status")}>
              {DELIVERY_STATUS_ORDER.map((s) => (
                <option key={s} value={s}>
                  {DELIVERY_STATUS[s].label}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Descrição da entrega" error={errors.description}>
          <Textarea value={v.description ?? ""} onChange={set("description")} placeholder="O que foi feito, escopo, tecnologias, resultados…" rows={4} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Data de início" error={errors.startDate}>
            <Input type="date" value={v.startDate ?? ""} onChange={set("startDate")} />
          </Field>
          <Field label="Data de conclusão" error={errors.endDate}>
            <Input type="date" value={v.endDate ?? ""} onChange={set("endDate")} min={v.startDate ?? undefined} />
          </Field>
          <Field label="Valor (opcional)" error={errors.value}>
            <Input value={v.value} onChange={set("value")} placeholder="R$ 0,00" inputMode="decimal" />
          </Field>
        </div>
        <Field label="Colaborador responsável">
          <Select value={v.ownerId ?? ""} onChange={set("ownerId")}>
            {team.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Links de acesso ou entrega" error={errors.links}>
          <div className="space-y-2">
            {v.links.map((l, i) => (
              <div key={i} className="flex items-center gap-2 rounded-xl border border-line bg-white/[0.02] px-3 py-2 text-sm">
                <Link2 className="h-4 w-4 shrink-0 text-neon" />
                <span className="flex-1 truncate">{l}</span>
                <button type="button" onClick={() => setV((s) => ({ ...s, links: s.links.filter((_, j) => j !== i) }))} className="text-fg-subtle hover:text-danger" aria-label="Remover link">
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
            <div className="flex gap-2">
              <Input
                value={link}
                onChange={(e) => setLink(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addLink();
                  }
                }}
                placeholder="https://…"
              />
              <Button type="button" onClick={addLink} icon={<Plus className="h-4 w-4" />}>
                Adicionar
              </Button>
            </div>
          </div>
        </Field>
        {!v.id && (
          <Field label="Anexos" hint="Até 10 MB por arquivo.">
            <div>
              <input ref={fileRef} type="file" multiple className="hidden" onChange={(e) => setFiles((f) => [...f, ...Array.from(e.target.files ?? [])])} />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line-strong py-4 text-sm text-fg-muted transition hover:border-neon/50 hover:text-neon"
              >
                <Paperclip className="h-4 w-4" /> Selecionar arquivos
              </button>
              {files.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {files.map((f, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs text-fg-muted">
                      <Paperclip className="h-3 w-3" />
                      <span className="flex-1 truncate">{f.name}</span>
                      <span>{(f.size / 1024).toFixed(0)} KB</span>
                      <button type="button" onClick={() => setFiles((s) => s.filter((_, j) => j !== i))} aria-label="Remover arquivo">
                        <X className="h-3 w-3" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Field>
        )}
        <Field label="Observações internas" hint="Visível apenas para a equipe Nexora.">
          <Textarea value={v.internalNotes ?? ""} onChange={set("internalNotes")} rows={3} placeholder="Acessos, pendências, combinados com o cliente…" />
        </Field>
        <button type="submit" className="hidden" />
      </form>
    </Drawer>
  );
}
