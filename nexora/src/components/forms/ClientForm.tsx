"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Drawer } from "@/components/ui/Modal";
import { useFeedback } from "@/components/ui/Feedback";
import { useUser } from "@/components/shell/UserContext";
import { api, ApiError } from "@/lib/client";
import { CLIENT_STATUS, CLIENT_STATUS_ORDER } from "@/lib/constants";

export type ClientFormValue = {
  id?: string;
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
};

const EMPTY: ClientFormValue = { company: "", contactName: "", segmentId: "", phone: "", whatsapp: "", email: "", address: "", city: "", status: "lead", ownerId: "", notes: "" };

export function ClientForm({
  open,
  onClose,
  initial,
  prefill,
  team,
  segments,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  initial?: ClientFormValue | null;
  prefill?: Partial<ClientFormValue>;
  team: { id: string; name: string }[];
  segments: { id: string; name: string }[];
  onSaved?: (id: string) => void;
}) {
  const user = useUser();
  const router = useRouter();
  const { toast } = useFeedback();
  const [v, setV] = useState<ClientFormValue>(initial ?? { ...EMPTY, ownerId: user.id, ...Object.fromEntries(Object.entries(prefill ?? {}).filter(([, x]) => x != null)) });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [lastOpen, setLastOpen] = useState(false);
  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) {
      setV(initial ?? { ...EMPTY, ownerId: user.id, ...Object.fromEntries(Object.entries(prefill ?? {}).filter(([, x]) => x != null)) });
      setErrors({});
    }
  }
  const set = (k: keyof ClientFormValue) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setV((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const { id, ...payload } = v;
      const r = await api<{ client: { id: string } }>(id ? `/api/clients/${id}` : "/api/clients", { method: id ? "PATCH" : "POST", body: payload });
      toast({ kind: "success", title: id ? "Cliente atualizado" : "Cliente cadastrado", description: v.company, mascot: !id });
      onClose();
      onSaved?.(r.client.id);
      router.refresh();
    } catch (err) {
      const issues = (err as ApiError & { issues?: { path: string; message: string }[] }).issues;
      if (issues) setErrors(Object.fromEntries(issues.map((i) => [i.path, i.message])));
      toast({ kind: "error", title: "Não foi possível salvar", description: (err as Error).message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={v.id ? "Editar cliente" : "Novo cliente"}
      description="Os dados ficam vinculados ao histórico de serviços e interações."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={() => submit()} loading={saving}>
            {v.id ? "Salvar alterações" : "Cadastrar cliente"}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5">
        <section className="space-y-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-subtle">Empresa</p>
          <Field label="Nome da empresa" required error={errors.company}>
            <Input value={v.company} onChange={set("company")} placeholder="Ex.: Cantina Bella Nonna" autoFocus />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Segmento de atuação">
              <Select value={v.segmentId ?? ""} onChange={set("segmentId")}>
                <option value="">Selecione…</option>
                {segments.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Status do relacionamento">
              <Select value={v.status} onChange={set("status")}>
                {CLIENT_STATUS_ORDER.map((s) => (
                  <option key={s} value={s}>
                    {CLIENT_STATUS[s].label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </section>
        <section className="space-y-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-subtle">Contato</p>
          <Field label="Nome do responsável">
            <Input value={v.contactName ?? ""} onChange={set("contactName")} placeholder="Quem decide pela empresa" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Telefone" error={errors.phone}>
              <Input value={v.phone ?? ""} onChange={set("phone")} placeholder="(11) 3333-4444" inputMode="tel" />
            </Field>
            <Field label="WhatsApp" error={errors.whatsapp}>
              <Input value={v.whatsapp ?? ""} onChange={set("whatsapp")} placeholder="(11) 99999-0000" inputMode="tel" />
            </Field>
          </div>
          <Field label="E-mail" error={errors.email}>
            <Input type="email" value={v.email ?? ""} onChange={set("email")} placeholder="contato@empresa.com.br" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr]">
            <Field label="Endereço">
              <Input value={v.address ?? ""} onChange={set("address")} placeholder="Rua, número, bairro" />
            </Field>
            <Field label="Cidade / UF">
              <Input value={v.city ?? ""} onChange={set("city")} placeholder="São Paulo, SP" />
            </Field>
          </div>
        </section>
        <section className="space-y-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-subtle">Gestão</p>
          <Field label="Colaborador responsável">
            <Select value={v.ownerId ?? ""} onChange={set("ownerId")}>
              {team.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Observações" error={errors.notes}>
            <Textarea value={v.notes ?? ""} onChange={set("notes")} placeholder="Contexto, preferências, dores identificadas…" rows={4} />
          </Field>
        </section>
        <button type="submit" className="hidden" />
      </form>
    </Drawer>
  );
}
