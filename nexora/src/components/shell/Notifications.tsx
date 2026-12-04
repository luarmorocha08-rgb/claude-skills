"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, CheckCheck } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Mascot } from "@/components/brand/Mascot";
import { api } from "@/lib/client";
import { cn, relativeTime } from "@/lib/utils";

type N = { id: string; title: string; body: string | null; link: string | null; readAt: string | null; createdAt: string; type: string };

export function Notifications({ initialUnread }: { initialUnread: number }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<N[] | null>(null);
  const [unread, setUnread] = useState(initialUnread);
  const ref = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const r = await api<{ items: N[]; unread: number }>("/api/notifications").catch(() => null);
    if (r) {
      setItems(r.items);
      setUnread(r.unread);
    }
  }, []);

  useEffect(() => {
    const t = setInterval(async () => {
      if (document.hidden) return;
      const r = await api<{ unread: number }>("/api/notifications?count=1").catch(() => null);
      if (r) setUnread(r.unread);
    }, 45000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!open) return;
    load();
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open, load]);

  const markAll = async () => {
    await api("/api/notifications", { method: "PATCH", body: { all: true } });
    setItems((s) => s?.map((n) => ({ ...n, readAt: n.readAt ?? new Date().toISOString() })) ?? null);
    setUnread(0);
  };
  const markOne = (id: string) => {
    api("/api/notifications", { method: "PATCH", body: { ids: [id] } }).catch(() => {});
    setItems((s) => s?.map((n) => (n.id === id ? { ...n, readAt: new Date().toISOString() } : n)) ?? null);
    setUnread((u) => Math.max(0, u - 1));
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative grid h-9 w-9 place-items-center rounded-xl border border-line bg-white/[0.02] text-fg-muted transition hover:border-line-strong hover:text-fg"
        aria-label={`Notificações${unread ? ` (${unread} não lidas)` : ""}`}
      >
        <motion.span animate={unread ? { rotate: [0, -14, 12, -8, 0] } : {}} transition={{ duration: 0.8, repeat: unread ? Infinity : 0, repeatDelay: 6 }}>
          <Bell className="h-4 w-4" />
        </motion.span>
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-neon px-1 text-[10px] font-bold text-ink shadow-[0_0_10px_rgba(0,230,118,0.8)]">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="glass-strong absolute right-0 z-50 mt-2 w-[min(380px,calc(100vw-1.5rem))] overflow-hidden rounded-2xl max-sm:-right-12"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <p className="text-sm font-semibold">Notificações</p>
              {unread > 0 && (
                <button onClick={markAll} className="flex items-center gap-1 text-xs text-neon hover:underline">
                  <CheckCheck className="h-3.5 w-3.5" /> Marcar todas como lidas
                </button>
              )}
            </div>
            <div className="max-h-[420px] overflow-y-auto">
              {items === null ? (
                <div className="space-y-2 p-4">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="skeleton h-12" />
                  ))}
                </div>
              ) : items.length === 0 ? (
                <div className="flex flex-col items-center py-8 text-center">
                  <Mascot mood="sleepy" size={70} />
                  <p className="mt-2 text-sm text-fg-muted">Tudo em dia por aqui.</p>
                </div>
              ) : (
                items.map((n) => {
                  const inner = (
                    <div className={cn("flex gap-3 border-b border-line/60 px-4 py-3 transition hover:bg-white/[0.03]", !n.readAt && "bg-neon/[0.03]")}>
                      <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.readAt ? "bg-transparent" : "bg-neon shadow-[0_0_8px_rgba(0,230,118,0.8)]")} />
                      <div className="min-w-0">
                        <p className="text-sm text-fg">{n.title}</p>
                        {n.body && <p className="mt-0.5 line-clamp-2 text-xs text-fg-muted">{n.body}</p>}
                        <p className="mt-1 text-[11px] text-fg-subtle">{relativeTime(n.createdAt)}</p>
                      </div>
                    </div>
                  );
                  return n.link ? (
                    <Link key={n.id} href={n.link} onClick={() => { markOne(n.id); setOpen(false); }}>
                      {inner}
                    </Link>
                  ) : (
                    <button key={n.id} className="block w-full text-left" onClick={() => markOne(n.id)}>
                      {inner}
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
