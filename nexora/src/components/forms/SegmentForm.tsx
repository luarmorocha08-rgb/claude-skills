"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { useFeedback } from "@/components/ui/Feedback";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { api, type ApiError } from "@/lib/client";
import { cn } from "@/lib/utils";

const ICONS = ["Store", "UtensilsCrossed", "Stethoscope", "Scissors", "Dumbbell", "Building2", "ShoppingBag", "Wrench", "GraduationCap", "Car", "PawPrint", "Hotel", "Briefcase", "Scale", "Heart", "Coffee"];

export type SegmentValue = { id?: string; name: string; icon: string; tagline: string | null; overview: string | null; marketSize: string | null };

export function SegmentForm({ open, onClose, initial }: { open: boolean; onClose: () => void; initial?: SegmentValue | null }) {
  const router = useRouter();
  const { toast } = useFeedback();
  const blank: SegmentValue = { name: "", icon: "Store", tagline: "", overview: "", marketSize: "" };
  const [v, setV] = useState<SegmentValue>(initial ?? blank);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [last, setLast] = useState(false);
  if (open !== last) {
    setLast(open);
    if (open) {
      setV(initial ?? blank);
      setErrors({});
    }
  }
  const set = (k: keyof SegmentValue) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const { id, ...payload } = v;
      const r = await api<{ segment: { slug: string } }>(id ? `/api/segments/${id}` : "/api/segments", { method: id ? "PATCH" : "POST", body: payload });
      toast({ kind: "success", title: id ? "Segmento atualizado" : "Segmento criado", description: id ? undefined : "Agora adicione dificuldades, roteiros e argumentos.", mascot: !id });
      onClose();
      if (!id) router.push(`/ferramentas/${r.segment.slug}`);
      router.refresh();
    } catch (err) {
      const issues = (err as ApiError).issues;
      if (issues) setErrors(Object.fromEntries(issues.map((i) => [i.path, i.message])));
      toast({ kind: "error", title: "Não foi possível salvar", description: (err as Error).message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={v.id ? "Editar segmento" : "Novo segmento"}
      description="Segmentos organizam a inteligência comercial por tipo de negócio."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" loading={saving} onClick={() => submit()}>{v.id ? "Salvar" : "Criar segmento"}</Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="Nome" required error={errors.name}>
          <Input value={v.name} onChange={set("name")} placeholder="Ex.: Pet shops" autoFocus />
        </Field>
        <Field label="Ícone">
          <div className="flex flex-wrap gap-2">
            {ICONS.map((i) => (
              <button key={i} type="button" onClick={() => setV((s) => ({ ...s, icon: i }))} aria-label={i} aria-pressed={v.icon === i}
                className={cn("grid h-10 w-10 place-items-center rounded-xl border transition", v.icon === i ? "border-neon/60 bg-neon/10 text-neon" : "border-line text-fg-subtle hover:text-fg")}>
                <Icon name={i} className="h-5 w-5" />
              </button>
            ))}
          </div>
        </Field>
        <Field label="Frase de apresentação" error={errors.tagline}>
          <Input value={v.tagline ?? ""} onChange={set("tagline")} placeholder="Resumo em uma linha" />
        </Field>
        <Field label="Visão geral do mercado" error={errors.overview}>
          <Textarea value={v.overview ?? ""} onChange={set("overview")} rows={5} placeholder="Como o segmento funciona, perfil do decisor, sazonalidade…" />
        </Field>
        <Field label="Tamanho / potencial de mercado" error={errors.marketSize}>
          <Input value={v.marketSize ?? ""} onChange={set("marketSize")} placeholder="Ex.: +40 mil estabelecimentos no estado" />
        </Field>
        <button type="submit" className="hidden" />
      </form>
    </Modal>
  );
}
