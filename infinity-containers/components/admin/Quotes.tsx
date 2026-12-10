"use client";
import { useEffect, useState } from "react";
import { Loader2, Mail, Phone } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { WhatsAppIcon } from "../Icons";

const STATUS = ["novo", "em atendimento", "concluído", "arquivado"] as const;
type Quote = { id: string; created_at: string; name: string; phone: string; email: string; city: string; state: string; service: string; model: string | null; mode: string; message: string; status: string; notes: string | null };

export function Quotes() {
  const sb = getSupabase()!;
  const [rows, setRows] = useState<Quote[]>([]);
  const [filter, setFilter] = useState<string>("novo");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    let q = sb.from("quotes").select("*").order("created_at", { ascending: false });
    if (filter !== "todos") q = q.eq("status", filter);
    const { data } = await q;
    setRows((data as Quote[]) ?? []);
    setLoading(false);
  }
  useEffect(() => { load(); }, [filter]); // eslint-disable-line react-hooks/exhaustive-deps

  async function update(id: string, patch: Partial<Quote>) {
    await sb.from("quotes").update(patch).eq("id", id);
    setRows((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  }

  function exportCsv() {
    const cols = ["created_at", "name", "phone", "email", "city", "state", "service", "model", "mode", "message", "status"] as const;
    const csv = [cols.join(";"), ...rows.map((r) => cols.map((c) => `"${String(r[c] ?? "").replace(/"/g, '""')}"`).join(";"))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = `orcamentos-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {["todos", ...STATUS].map((s) => <button key={s} onClick={() => setFilter(s)} className={`${filter === s ? "chip-on" : "chip-off"} !min-h-[36px] capitalize`}>{s}</button>)}
        </div>
        <button onClick={exportCsv} className="btn-outline !min-h-[40px] !text-[11px]">Exportar CSV</button>
      </div>
      <div className="mt-6 space-y-4">
        {loading ? <Loader2 className="mx-auto animate-spin text-brand" /> : rows.length === 0 ? (
          <p className="rounded-2xl bg-white p-10 text-center text-graphite/50">Nenhuma solicitação {filter !== "todos" && `com status "${filter}"`}.</p>
        ) : rows.map((q) => (
          <article key={q.id} className="rounded-2xl border border-navy/5 bg-white p-5 shadow-card">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-display text-lg font-bold text-navy">{q.name}</p>
                <p className="text-xs text-graphite/50">{new Date(q.created_at).toLocaleString("pt-BR")} · {q.city}/{q.state}</p>
              </div>
              <select value={q.status} onChange={(e) => update(q.id, { status: e.target.value })} className="field !w-auto !py-2 text-sm capitalize">
                {STATUS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-navy px-2.5 py-1 font-semibold text-white">{q.service}</span>
              <span className="rounded-full bg-brand/15 px-2.5 py-1 font-semibold text-brand-dark">{q.mode}</span>
              {q.model && <span className="rounded-full bg-cloud px-2.5 py-1 font-semibold text-navy">{q.model}</span>}
            </div>
            <p className="mt-3 whitespace-pre-line text-[15px] text-graphite/80">{q.message}</p>
            <textarea defaultValue={q.notes ?? ""} onBlur={(e) => update(q.id, { notes: e.target.value })} placeholder="Anotações internas..." rows={2} className="field mt-3 text-sm" />
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={`https://wa.me/55${q.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Olá, ${q.name.split(" ")[0]}! Aqui é da Infinity Containers, sobre sua solicitação de orçamento.`)}`} target="_blank" rel="noopener" className="btn-whats !min-h-[38px] !px-4 !text-[11px]"><WhatsAppIcon className="h-4 w-4" />{q.phone}</a>
              <a href={`mailto:${q.email}`} className="btn-outline !min-h-[38px] !px-4 !text-[11px]"><Mail size={14} />{q.email}</a>
              <a href={`tel:+55${q.phone.replace(/\D/g, "")}`} className="btn-outline !min-h-[38px] !px-4 !text-[11px]"><Phone size={14} />Ligar</a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
