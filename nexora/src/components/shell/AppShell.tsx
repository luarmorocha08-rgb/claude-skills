"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Briefcase, Keyboard, LogOut, Menu as MenuIcon, Plus, Search, UserPlus, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";
import { AmbientBackground } from "@/components/effects/AmbientBackground";
import { Avatar } from "@/components/ui/Avatar";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/utils";
import { CommandPalette } from "./CommandPalette";
import { NAV } from "./nav";
import { Notifications } from "./Notifications";
import { NavLink, Sidebar } from "./Sidebar";
import { useUser } from "./UserContext";

const SHORTCUTS: [string, string][] = [
  ["⌘ K  ou  /", "Busca global"],
  ["G  depois  D", "Visão Geral"],
  ["G  depois  C", "Clientes"],
  ["G  depois  S", "Serviços"],
  ["G  depois  F", "Ferramentas"],
  ["G  depois  E", "Estratégias"],
  ["G  depois  T", "Equipe"],
  ["G  depois  R", "Relatórios"],
  ["G  depois  G", "Configurações"],
  ["N  depois  C", "Novo cliente"],
  ["N  depois  S", "Registrar serviço"],
  ["[", "Recolher / expandir menu"],
  ["?", "Mostrar atalhos"],
];

function isTyping(e: KeyboardEvent) {
  const t = e.target as HTMLElement | null;
  return !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
}

export function AppShell({ children, unread }: { children: ReactNode; unread: number }) {
  const user = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [palette, setPalette] = useState(false);
  const [help, setHelp] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [quick, setQuick] = useState(false);
  const chord = useRef<{ key: string; at: number } | null>(null);

  useEffect(() => {
    setCollapsed(localStorage.getItem("nx_sidebar") === "1");
  }, []);
  const toggle = useCallback(() => {
    setCollapsed((c) => {
      localStorage.setItem("nx_sidebar", c ? "0" : "1");
      return !c;
    });
  }, []);

  useEffect(() => setMobileMenu(false), [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
        return;
      }
      if (isTyping(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      const c = chord.current;
      if (c && Date.now() - c.at < 1200) {
        chord.current = null;
        if (c.key === "g") {
          const item = NAV.find((n) => n.key === k && (!n.perm || user.permissions.includes(n.perm)));
          if (item) router.push(item.href);
        } else if (c.key === "n") {
          if (k === "c") router.push("/clientes?novo=1");
          if (k === "s") router.push("/servicos?novo=1");
        }
        return;
      }
      if (k === "g" || k === "n") chord.current = { key: k, at: Date.now() };
      else if (k === "/") {
        e.preventDefault();
        setPalette(true);
      } else if (k === "[") toggle();
      else if (e.key === "?") setHelp(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router, toggle, user.permissions]);

  const current = NAV.find((n) => pathname === n.href || pathname.startsWith(n.href + "/"));
  const items = NAV.filter((n) => !n.perm || user.permissions.includes(n.perm));
  const mobileTabs = items.slice(0, 4);

  return (
    <div className="flex min-h-dvh">
      <AmbientBackground />
      <Sidebar collapsed={collapsed} onToggle={toggle} onSearch={() => setPalette(true)} />

      <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-ink/60 px-4 backdrop-blur-xl md:px-8">
          <Link href="/dashboard" className="md:hidden" aria-label="Início">
            <Logo size={26} />
          </Link>
          <div className="hidden items-center gap-2 text-sm md:flex">
            <span className="text-fg-subtle">Nexora</span>
            <span className="text-fg-subtle">/</span>
            <span className="font-medium text-fg">{current?.label ?? "Plataforma"}</span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setPalette(true)}
              className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-white/[0.02] text-fg-muted md:hidden"
              aria-label="Buscar"
            >
              <Search className="h-4 w-4" />
            </button>
            <div className="relative">
              <button
                onClick={() => setQuick((q) => !q)}
                onBlur={() => setTimeout(() => setQuick(false), 150)}
                className="flex h-9 items-center gap-1.5 rounded-xl bg-neon px-3 text-sm font-semibold text-ink shadow-[0_0_20px_-6px_rgba(0,230,118,0.9)] transition hover:bg-neon-soft"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Novo</span>
              </button>
              <AnimatePresence>
                {quick && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="glass-strong absolute right-0 z-50 mt-2 w-52 rounded-xl p-1"
                  >
                    <Link href="/clientes?novo=1" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-fg-muted hover:bg-white/5 hover:text-fg">
                      <UserPlus className="h-4 w-4 text-neon" /> Novo cliente
                    </Link>
                    <Link href="/servicos?novo=1" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-fg-muted hover:bg-white/5 hover:text-fg">
                      <Briefcase className="h-4 w-4 text-neon" /> Registrar serviço
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <Notifications initialUnread={unread} />
            <button
              onClick={() => setHelp(true)}
              className="hidden h-9 w-9 place-items-center rounded-xl border border-line bg-white/[0.02] text-fg-muted transition hover:text-fg lg:grid"
              aria-label="Atalhos de teclado"
              title="Atalhos (?)"
            >
              <Keyboard className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="relative flex-1 px-4 pb-28 pt-6 md:px-8 md:pb-12 md:pt-8">{children}</main>
      </div>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-around rounded-2xl border border-line-strong bg-ink-2/90 p-1.5 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.9)] backdrop-blur-xl md:hidden">
        {mobileTabs.map((n) => {
          const active = pathname === n.href || pathname.startsWith(n.href + "/");
          return (
            <Link key={n.href} href={n.href} className="relative flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5">
              {active && <motion.span layoutId="mob-active" className="absolute inset-0 rounded-xl bg-neon/10" />}
              <n.icon className={cn("relative h-5 w-5", active ? "text-neon" : "text-fg-subtle")} />
              <span className={cn("relative text-[10px]", active ? "text-neon" : "text-fg-subtle")}>{n.label.split(" ")[0]}</span>
            </Link>
          );
        })}
        <button onClick={() => setMobileMenu(true)} className="flex flex-1 flex-col items-center gap-0.5 py-1.5 text-fg-subtle">
          <MenuIcon className="h-5 w-5" />
          <span className="text-[10px]">Menu</span>
        </button>
      </nav>

      <AnimatePresence>
        {mobileMenu && (
          <div className="fixed inset-0 z-[70] md:hidden">
            <motion.div className="absolute inset-0 bg-black/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileMenu(false)} />
            <motion.div
              className="glass-strong absolute inset-x-0 bottom-0 rounded-t-3xl p-5 pb-8"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              onDragEnd={(_, i) => i.offset.y > 80 && setMobileMenu(false)}
            >
              <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20" />
              <div className="mb-4 flex items-center gap-3">
                <Avatar name={user.name} src={user.avatarUrl} size={42} ring />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{user.name}</p>
                  <p className="truncate text-xs text-fg-subtle">{user.title || user.roleName}</p>
                </div>
                <button onClick={() => setMobileMenu(false)} className="rounded-lg p-2 text-fg-subtle" aria-label="Fechar">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1">
                {items.map((n) => (
                  <NavLink key={n.href} item={n} active={pathname === n.href || pathname.startsWith(n.href + "/")} />
                ))}
              </div>
              <button
                onClick={async () => {
                  await fetch("/api/auth/logout", { method: "POST" });
                  router.replace("/login");
                  router.refresh();
                }}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-danger/30 py-2.5 text-sm text-danger"
              >
                <LogOut className="h-4 w-4" /> Sair
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <CommandPalette open={palette} onClose={() => setPalette(false)} />
      <Modal open={help} onClose={() => setHelp(false)} title="Atalhos de teclado" description="Navegue pela Nexora sem tirar as mãos do teclado." size="sm">
        <div className="divide-y divide-line">
          {SHORTCUTS.map(([k, label]) => (
            <div key={label} className="flex items-center justify-between py-2.5 text-sm">
              <span className="text-fg-muted">{label}</span>
              <kbd className="rounded-md border border-line bg-white/[0.04] px-2 py-0.5 font-mono text-xs text-fg">{k}</kbd>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
