"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2, Send, AlertTriangle } from "lucide-react";
import { MODES, SERVICES, UFS, quoteSchema, quoteToWhatsApp, type QuoteInput } from "@/lib/quote";
import { waText } from "@/lib/site";
import { WhatsAppIcon } from "./Icons";

type Errors = Partial<Record<keyof QuoteInput, string>>;
type Status = "idle" | "sending" | "done" | "offline";

function maskPhone(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function QuoteForm({
  models, defaultModel = "", defaultService, compact = false,
}: { models: string[]; defaultModel?: string; defaultService?: (typeof SERVICES)[number]; compact?: boolean }) {
  const [v, setV] = useState<Record<string, string>>({
    name: "", phone: "", email: "", city: "", state: "", service: defaultService ?? "", model: defaultModel, mode: "", message: "", website: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const val = k === "phone" ? maskPhone(e.target.value) : e.target.value;
    setV((s) => ({ ...s, [k]: val }));
    if (errors[k as keyof QuoteInput]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = quoteSchema.safeParse(v);
    if (!parsed.success) {
      const fe = parsed.error.flatten().fieldErrors;
      setErrors(Object.fromEntries(Object.entries(fe).map(([k, m]) => [k, m?.[0]])) as Errors);
      document.querySelector<HTMLElement>(`[name="${Object.keys(fe)[0]}"]`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const r = await fetch("/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      setStatus(r.ok ? "done" : "offline");
    } catch {
      setStatus("offline");
    }
  }

  const waLink = waText(quoteToWhatsApp(v as Partial<QuoteInput>));
  const err = (k: keyof QuoteInput) => errors[k] && <p id={`${k}-err`} className="mt-1.5 text-xs font-medium text-red-600">{errors[k]}</p>;
  const aria = (k: keyof QuoteInput) => ({ "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `${k}-err` : undefined });

  return (
    <div className="relative">
      <AnimatePresence mode="wait">
        {status === "done" || status === "offline" ? (
          <motion.div key="done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center py-10 text-center" role="status">
            {status === "done" ? (
              <>
                <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }} className="grid h-20 w-20 place-items-center rounded-full bg-brand/10 text-brand">
                  <CheckCircle2 size={44} />
                </motion.span>
                <h3 className="mt-6 font-display text-2xl font-bold">Solicitação enviada!</h3>
                <p className="mt-3 max-w-md text-graphite/70">Obrigado, {v.name.split(" ")[0]}. Nossa equipe comercial recebeu seu pedido e entrará em contato em breve.</p>
                <p className="mt-6 text-sm text-graphite/70">Quer agilizar? Envie também pelo WhatsApp:</p>
              </>
            ) : (
              <>
                <span className="grid h-20 w-20 place-items-center rounded-full bg-amber-100 text-amber-600"><AlertTriangle size={40} /></span>
                <h3 className="mt-6 font-display text-2xl font-bold">Quase lá!</h3>
                <p className="mt-3 max-w-md text-graphite/70">Não conseguimos registrar sua solicitação agora. Envie pelo WhatsApp — seus dados já estão preenchidos na mensagem.</p>
              </>
            )}
            <a href={waLink} target="_blank" rel="noopener" className="btn-whats mt-4"><WhatsAppIcon className="h-5 w-5" />Enviar pelo WhatsApp</a>
            <button onClick={() => setStatus("idle")} className="mt-4 text-sm font-semibold text-navy underline-offset-4 hover:underline">Fazer nova solicitação</button>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="q-name">Nome completo *</label>
              <input id="q-name" name="name" className="field" value={v.name} onChange={set("name")} autoComplete="name" {...aria("name")} />
              {err("name")}
            </div>
            <div>
              <label className="label" htmlFor="q-phone">Telefone / WhatsApp *</label>
              <input id="q-phone" name="phone" className="field" inputMode="tel" placeholder="(13) 99999-9999" value={v.phone} onChange={set("phone")} autoComplete="tel" {...aria("phone")} />
              {err("phone")}
            </div>
            <div>
              <label className="label" htmlFor="q-email">E-mail *</label>
              <input id="q-email" name="email" type="email" className="field" value={v.email} onChange={set("email")} autoComplete="email" {...aria("email")} />
              {err("email")}
            </div>
            <div className="grid grid-cols-[1fr_96px] gap-3 sm:col-span-2">
              <div>
                <label className="label" htmlFor="q-city">Cidade *</label>
                <input id="q-city" name="city" className="field" value={v.city} onChange={set("city")} autoComplete="address-level2" {...aria("city")} />
                {err("city")}
              </div>
              <div>
                <label className="label" htmlFor="q-state">UF *</label>
                <select id="q-state" name="state" className="field !px-3" value={v.state} onChange={set("state")} {...aria("state")}>
                  <option value="">—</option>
                  {UFS.map((u) => <option key={u}>{u}</option>)}
                </select>
                {err("state")}
              </div>
            </div>
            <div>
              <label className="label" htmlFor="q-service">Tipo de serviço *</label>
              <select id="q-service" name="service" className="field" value={v.service} onChange={set("service")} {...aria("service")}>
                <option value="">Selecione</option>
                {SERVICES.map((s) => <option key={s}>{s}</option>)}
              </select>
              {err("service")}
            </div>
            <div>
              <label className="label" htmlFor="q-model">Modelo de container</label>
              <select id="q-model" name="model" className="field" value={v.model} onChange={set("model")}>
                <option value="">Ainda não sei / outro</option>
                {models.map((m) => <option key={m}>{m}</option>)}
              </select>
            </div>
            <fieldset className="sm:col-span-2">
              <legend className="label">Venda ou locação? *</legend>
              <div className="flex flex-wrap gap-2">
                {MODES.map((m) => (
                  <label key={m} className={`cursor-pointer ${v.mode === m ? "chip-on" : "chip-off"}`}>
                    <input type="radio" name="mode" value={m} checked={v.mode === m} onChange={set("mode")} className="sr-only" />
                    {m}
                  </label>
                ))}
              </div>
              {err("mode")}
            </fieldset>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="q-message">Descreva sua necessidade *</label>
              <textarea id="q-message" name="message" rows={compact ? 3 : 4} className="field resize-y" placeholder="Ex.: preciso de um container para lanchonete, com entrega em..." value={v.message} onChange={set("message")} {...aria("message")} />
              {err("message")}
            </div>
            <input type="text" name="website" value={v.website} onChange={set("website")} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-graphite/50">Seus dados são usados apenas para retorno da equipe comercial.</p>
              <button type="submit" disabled={status === "sending"} className="btn-primary disabled:opacity-70">
                {status === "sending" ? <Loader2 size={18} className="animate-spin" /> : <Send size={16} />}
                {status === "sending" ? "Enviando..." : "Enviar solicitação"}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
