"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Briefcase, CornerDownLeft, FileText, Layers, MessageSquareText, Plus, Search, Sparkles, Stethoscope, Target, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { api } from "@/lib/client";
import { cn } from "@/lib/utils";
import { NAV } from "./nav";
import { useUser } from "./UserContext";

type Result = { type: "client" | "delivery" | "segment" | "strategy" | "template"; id: string; title: string; subtitle?: string; href: string };
type Row = { id: string; group: string; title: string; subtitle?: string; icon: ReactNode; run: () => void };

const TYPE_META: Record<Result["type"], { group: string; icon: ReactNode }> = {
  client: { group: "Clientes", icon: <Users className="h-4 w-4" /> },
  delivery: { group: "Serviços", icon: <Layers className="h-4 w-4" /> },
  segment: { group: "Ferramentas", icon: <Sparkles className="h-4 w-4" /> },
  strategy: { group: "Estratégias", icon: <Target className="h-4 w-4" /> },
  template: { group: "Modelos de abordagem", icon: <MessageSquareText className="h-4 w-4" /> },
};

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const user = useUser();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setQ("");
      setResults([]);
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => {
    if (q.trim().length < 2) {
      setResults([]);
      return;
    }
    setLoading(true);
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: ctrl.signal }).then((r) => r.json());
        setResults(r.results ?? []);
        setActive(0);
      } catch {}
      setLoading(false);
    }, 180);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  const rows: Row[] = useMemo(() => {
    const term = q.trim().toLowerCase();
    const actions: Row[] = [
      { id: "a-client", group: "Ações", title: "Cadastrar cliente", icon: <Plus className="h-4 w-4" />, run: () => go("/clientes?novo=1") },
      { id: "a-service", group: "Ações", title: "Registrar serviço", icon: <Briefcase className="h-4 w-4" />, run: () => go("/servicos?novo=1") },
      { id: "a-diag", group: "Ações", title: "Diagnóstico Comercial", icon: <Stethoscope className="h-4 w-4" />, run: () => go("/ferramentas/diagnostico") },
      { id: "a-tpl", group: "Ações", title: "Biblioteca de abordagens", icon: <FileText className="h-4 w-4" />, run: () => go("/estrategias") },
    ];
    const nav: Row[] = NAV.filter((n) => !n.perm || user.permissions.includes(n.perm)).map((n) => ({
      id: "n-" + n.href,
      group: "Navegação",
      title: n.label,
      subtitle: `G ${n.key.toUpperCase()}`,
      icon: <n.icon className="h-4 w-4" />,
      run: () => go(n.href),
    }));
    const local = [...actions, ...nav].filter((r) => !term || r.title.toLowerCase().includes(term));
    const remote: Row[] = results.map((r) => ({
      id: r.type + r.id,
      group: TYPE_META[r.type].group,
      title: r.title,
      subtitle: r.subtitle,
      icon: TYPE_META[r.type].icon,
      run: () => go(r.href),
    }));
    return [...remote, ...local];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, results, user.permissions]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-idx="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(rows.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      rows[active]?.run();
    } else if (e.key === "Escape") onClose();
  };

  if (typeof document === "undefined") return null;
  let lastGroup = "";
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90] flex items-start justify-center px-3 pt-[12vh]">
          <motion.div className="absolute inset-0 bg-black/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: "spring", damping: 28, stiffness: 380 }}
            className="glass-strong energy-border relative w-full max-w-xl overflow-hidden rounded-2xl"
            role="dialog"
            aria-label="Busca global"
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Search className={cn("h-4 w-4", loading ? "animate-pulse text-neon" : "text-fg-subtle")} />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={onKey}
                placeholder="Buscar clientes, serviços, ferramentas, estratégias…"
                className="h-14 flex-1 bg-transparent text-[0.95rem] text-fg placeholder:text-fg-subtle focus:outline-none"
              />
              <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-fg-subtle">ESC</kbd>
            </div>
            <div ref={listRef} className="max-h-[52vh] overflow-y-auto p-2">
              {rows.length === 0 && <p className="px-3 py-8 text-center text-sm text-fg-subtle">{loading ? "Buscando…" : "Nenhum resultado encontrado."}</p>}
              {rows.map((r, i) => {
                const header = r.group !== lastGroup ? ((lastGroup = r.group), <p key={"g" + r.group} className="px-3 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-fg-subtle">{r.group}</p>) : null;
                return (
                  <div key={r.id}>
                    {header}
                    <button
                      data-idx={i}
                      onMouseMove={() => setActive(i)}
                      onClick={r.run}
                      className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition", i === active ? "bg-neon/10 text-white" : "text-fg-muted")}
                    >
                      <span className={cn("grid h-8 w-8 place-items-center rounded-lg border", i === active ? "border-neon/40 text-neon" : "border-line")}>{r.icon}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm">{r.title}</span>
                        {r.subtitle && <span className="block truncate text-xs text-fg-subtle">{r.subtitle}</span>}
                      </span>
                      {i === active ? <CornerDownLeft className="h-3.5 w-3.5 text-neon" /> : <ArrowRight className="h-3.5 w-3.5 opacity-0" />}
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center gap-4 border-t border-line px-4 py-2 text-[11px] text-fg-subtle">
              <span><kbd className="font-mono">↑↓</kbd> navegar</span>
              <span><kbd className="font-mono">↵</kbd> abrir</span>
              <span className="ml-auto"><kbd className="font-mono">?</kbd> atalhos</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
