"use client";
import { useCallback, useEffect, useState } from "react";
import { Loader2, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { getSupabase, MEDIA_BUCKET } from "@/lib/supabase";
import { Media } from "../Media";
import type { ArtKind } from "@/lib/types";

export type Field = {
  key: string;
  label: string;
  type: "text" | "textarea" | "number" | "bool" | "select" | "lines" | "images" | "image";
  options?: { value: string; label: string }[];
  required?: boolean;
  help?: string;
  list?: boolean; // mostrar na tabela
};

type Row = Record<string, any>;

export const ART_OPTIONS: { value: ArtKind; label: string }[] = (
  ["dry20", "dry40", "hc", "reefer", "lanchonete", "mercadinho", "kitnet", "banheiro", "almoxarifado", "barbearia", "escritorio", "comercial"] as ArtKind[]
).map((v) => ({ value: v, label: v }));

function slugify(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

async function uploadFile(file: File) {
  const sb = getSupabase()!;
  const path = `${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, ""))}.${file.name.split(".").pop()}`;
  const { error } = await sb.storage.from(MEDIA_BUCKET).upload(path, file, { cacheControl: "31536000", upsert: false });
  if (error) throw error;
  return sb.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}

export function Crud({ table, fields, order = "sort", defaults = {}, titleKey = "name" }: {
  table: string; fields: Field[]; order?: string; defaults?: Row; titleKey?: string;
}) {
  const sb = getSupabase()!;
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Row | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await sb.from(table).select("*").order(order, { ascending: true });
    if (error) setMsg(error.message);
    setRows(data ?? []);
    setLoading(false);
  }, [sb, table, order]);
  useEffect(() => { load(); }, [load]);

  async function save() {
    if (!editing) return;
    for (const f of fields) if (f.required && (editing[f.key] === "" || editing[f.key] == null)) return setMsg(`Preencha: ${f.label}`);
    setSaving(true);
    const payload: Row = { ...editing };
    if ("slug" in payload && !payload.slug && payload[titleKey]) payload.slug = slugify(payload[titleKey]);
    for (const f of fields) {
      if (f.type === "number") payload[f.key] = payload[f.key] === "" || payload[f.key] == null ? null : Number(payload[f.key]);
      if ((f.type === "text" || f.type === "textarea" || f.type === "image") && payload[f.key] === "") payload[f.key] = null;
    }
    const { error } = payload.id
      ? await sb.from(table).update(payload).eq("id", payload.id)
      : await sb.from(table).insert(payload);
    setSaving(false);
    if (error) return setMsg(error.message);
    setMsg("Salvo com sucesso. O site é atualizado em até 1 minuto.");
    setEditing(null);
    load();
  }

  async function remove(r: Row) {
    if (!confirm(`Excluir "${r[titleKey]}"? Esta ação não pode ser desfeita.`)) return;
    const { error } = await sb.from(table).delete().eq("id", r.id);
    if (error) return setMsg(error.message);
    load();
  }

  const listFields = fields.filter((f) => f.list);

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-graphite/60">{rows.length} registro(s)</p>
        <button onClick={() => setEditing({ ...defaults })} className="btn-primary !min-h-[40px] !text-[11px]"><Plus size={16} />Novo</button>
      </div>
      {msg && <p className="mt-4 rounded-xl bg-navy/5 px-4 py-3 text-sm text-navy" onClick={() => setMsg(null)}>{msg}</p>}

      <div className="mt-4 overflow-x-auto rounded-2xl border border-navy/5 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-cloud text-xs uppercase tracking-wider text-graphite/60">
            <tr>{listFields.map((f) => <th key={f.key} className="px-4 py-3">{f.label}</th>)}<th className="w-28 px-4 py-3" /></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={listFields.length + 1} className="p-8 text-center"><Loader2 className="mx-auto animate-spin text-brand" /></td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={listFields.length + 1} className="p-8 text-center text-graphite/50">Nenhum registro ainda.</td></tr>
            ) : rows.map((r) => (
              <tr key={r.id} className="border-t border-navy/5 hover:bg-cloud/60">
                {listFields.map((f) => (
                  <td key={f.key} className="px-4 py-3 align-middle">
                    {f.type === "bool" ? (r[f.key] ? "Sim" : "Não")
                      : f.type === "images" ? `${r[f.key]?.length ?? 0} foto(s)`
                      : f.type === "image" ? (r[f.key] ? "✓" : "—")
                      : String(r[f.key] ?? "—")}
                  </td>
                ))}
                <td className="px-4 py-3 text-right">
                  <button onClick={() => setEditing(r)} className="mr-1 inline-grid h-9 w-9 place-items-center rounded-lg hover:bg-navy/5" aria-label="Editar"><Pencil size={16} /></button>
                  <button onClick={() => remove(r)} className="inline-grid h-9 w-9 place-items-center rounded-lg text-red-600 hover:bg-red-50" aria-label="Excluir"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex justify-end bg-navy-950/50 backdrop-blur-sm" onClick={() => setEditing(null)}>
          <div className="flex h-full w-full max-w-2xl flex-col bg-white shadow-lift" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-navy/5 px-6 py-4">
              <h3 className="font-display text-lg font-bold">{editing.id ? "Editar" : "Novo registro"}</h3>
              <button onClick={() => setEditing(null)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-navy/5" aria-label="Fechar"><X size={18} /></button>
            </div>
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
              {fields.map((f) => <FieldInput key={f.key} f={f} value={editing[f.key]} onChange={(v) => setEditing((e) => ({ ...e!, [f.key]: v }))} onError={setMsg} />)}
            </div>
            <div className="flex justify-end gap-3 border-t border-navy/5 px-6 py-4">
              <button onClick={() => setEditing(null)} className="btn-outline !min-h-[44px]">Cancelar</button>
              <button onClick={save} disabled={saving} className="btn-primary !min-h-[44px]">{saving && <Loader2 size={16} className="animate-spin" />}Salvar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FieldInput({ f, value, onChange, onError }: { f: Field; value: any; onChange: (v: any) => void; onError: (m: string) => void }) {
  const [busy, setBusy] = useState(false);
  const id = `f-${f.key}`;
  const label = <label htmlFor={id} className="label">{f.label}{f.required && " *"}</label>;
  const help = f.help && <p className="mt-1 text-xs text-graphite/50">{f.help}</p>;

  async function onFiles(files: FileList | null, multiple: boolean) {
    if (!files?.length) return;
    setBusy(true);
    try {
      const urls = await Promise.all(Array.from(files).map(uploadFile));
      onChange(multiple ? [...(value ?? []), ...urls] : urls[0]);
    } catch (e: any) {
      onError(`Falha no envio: ${e.message}`);
    }
    setBusy(false);
  }

  switch (f.type) {
    case "textarea":
      return <div>{label}<textarea id={id} rows={4} className="field" value={value ?? ""} onChange={(e) => onChange(e.target.value)} />{help}</div>;
    case "number":
      return <div>{label}<input id={id} type="number" step="any" className="field" value={value ?? ""} onChange={(e) => onChange(e.target.value)} />{help}</div>;
    case "bool":
      return (
        <label className="flex cursor-pointer items-center gap-3">
          <input type="checkbox" className="h-5 w-5 accent-[#F28C00]" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
          <span className="text-sm font-semibold text-navy">{f.label}</span>
        </label>
      );
    case "select":
      return (
        <div>{label}
          <select id={id} className="field" value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
            <option value="">Selecione</option>
            {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>{help}
        </div>
      );
    case "lines":
      return (
        <div>{label}
          <textarea id={id} rows={4} className="field" value={(value ?? []).join("\n")} onChange={(e) => onChange(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean))} />
          <p className="mt-1 text-xs text-graphite/50">Um item por linha.</p>
        </div>
      );
    case "image":
    case "images": {
      const multiple = f.type === "images";
      const list: string[] = multiple ? value ?? [] : value ? [value] : [];
      return (
        <div>{label}
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {list.map((src, i) => (
              <div key={src} className="group relative">
                <Media src={src} alt="" className="aspect-square w-full rounded-xl" sizes="120px" />
                {i === 0 && multiple && <span className="absolute left-1.5 top-1.5 rounded bg-brand px-1.5 py-0.5 text-[10px] font-bold text-white">CAPA</span>}
                <button type="button" onClick={() => onChange(multiple ? list.filter((x) => x !== src) : null)} className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-white/90 text-red-600 shadow" aria-label="Remover"><X size={14} /></button>
              </div>
            ))}
            <label className="grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed border-navy/15 text-graphite/50 transition hover:border-brand hover:text-brand">
              {busy ? <Loader2 className="animate-spin" /> : <span className="flex flex-col items-center gap-1 text-xs"><Upload size={20} />Enviar</span>}
              <input type="file" accept="image/*" multiple={multiple} className="sr-only" onChange={(e) => onFiles(e.target.files, multiple)} />
            </label>
          </div>
          <p className="mt-1 text-xs text-graphite/50">{multiple ? "A primeira foto é usada como capa." : "Envie uma fotografia."} Prefira imagens horizontais com pelo menos 1600px.</p>
        </div>
      );
    }
    default:
      return <div>{label}<input id={id} className="field" value={value ?? ""} onChange={(e) => onChange(e.target.value)} />{help}</div>;
  }
}
