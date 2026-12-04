"use client";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronsLeft, Home, LogOut, Search } from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/Logo";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";
import { NAV, type NavItem } from "./nav";
import { useUser } from "./UserContext";

const HOVER = {
  spin: { rotate: 90 },
  bounce: { y: -2, scale: 1.08 },
  tilt: { rotate: -10, scale: 1.08 },
  pulse: { scale: 1.18 },
};

export function NavLink({ item, active, collapsed, onClick }: { item: NavItem; active: boolean; collapsed?: boolean; onClick?: () => void }) {
  const I = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onClick}
      title={collapsed ? item.label : undefined}
      className={cn(
        "group relative flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors",
        active ? "text-white" : "text-fg-muted hover:text-fg",
        collapsed && "justify-center px-0",
      )}
    >
      {active && (
        <motion.span
          layoutId="nav-active"
          className="absolute inset-0 rounded-xl border border-neon/25 bg-gradient-to-r from-neon/[0.14] to-neon/[0.02]"
          transition={{ type: "spring", damping: 30, stiffness: 380 }}
        >
          <span className="absolute -left-[13px] top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-neon shadow-[0_0_12px_2px_rgba(0,230,118,0.8)]" />
        </motion.span>
      )}
      <span className="absolute inset-0 rounded-xl bg-white/[0.03] opacity-0 transition-opacity group-hover:opacity-100" />
      <motion.span whileHover={HOVER[item.hover]} transition={{ type: "spring", stiffness: 400, damping: 12 }} className="relative">
        <I className={cn("h-[18px] w-[18px] transition-colors", active ? "text-neon drop-shadow-[0_0_6px_rgba(0,230,118,0.7)]" : "group-hover:text-fg")} />
      </motion.span>
      {!collapsed && <span className="relative truncate">{item.label}</span>}
      {!collapsed && (
        <kbd className="relative ml-auto hidden rounded border border-line px-1 font-mono text-[10px] text-fg-subtle opacity-0 transition-opacity group-hover:opacity-100 lg:block">
          G {item.key.toUpperCase()}
        </kbd>
      )}
    </Link>
  );
}

export function Sidebar({ collapsed, onToggle, onSearch }: { collapsed: boolean; onToggle: () => void; onSearch: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useUser();
  const items = NAV.filter((n) => !n.perm || user.permissions.includes(n.perm));

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  };

  return (
    <motion.aside
      animate={{ width: collapsed ? 76 : 264 }}
      transition={{ type: "spring", damping: 30, stiffness: 260 }}
      className="sticky top-0 z-40 hidden h-dvh shrink-0 flex-col border-r border-line bg-ink-2/80 backdrop-blur-xl md:flex"
    >
      <div className="pointer-events-none absolute inset-y-0 right-0 w-px bg-gradient-to-b from-neon/0 via-neon/25 to-neon/0" />
      <div className={cn("flex h-16 items-center", collapsed ? "justify-center" : "justify-between px-5")}>
        <Link href="/dashboard" aria-label="Início">
          {collapsed ? <LogoMark size={30} /> : <Logo size={28} />}
        </Link>
        {!collapsed && (
          <button onClick={onToggle} className="rounded-lg p-1.5 text-fg-subtle transition hover:bg-white/5 hover:text-fg" aria-label="Recolher menu" title="Recolher ( [ )">
            <ChevronsLeft className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className={cn("px-3", collapsed && "px-2")}>
        <button
          onClick={onSearch}
          className={cn(
            "flex h-9 w-full items-center gap-2 rounded-xl border border-line bg-white/[0.02] text-sm text-fg-subtle transition hover:border-line-strong hover:text-fg-muted",
            collapsed ? "justify-center" : "px-3",
          )}
          title="Busca global (⌘K)"
        >
          <Search className="h-4 w-4" />
          {!collapsed && (
            <>
              <span>Buscar…</span>
              <kbd className="ml-auto rounded border border-line px-1.5 font-mono text-[10px]">⌘K</kbd>
            </>
          )}
        </button>
      </div>

      <nav className={cn("mt-5 flex-1 space-y-1 overflow-y-auto overflow-x-hidden", collapsed ? "px-2" : "px-3")}>
        {!collapsed && <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-fg-subtle">Plataforma</p>}
        {items.map((item) => (
          <NavLink key={item.href} item={item} collapsed={collapsed} active={pathname === item.href || pathname.startsWith(item.href + "/")} />
        ))}
      </nav>

      <div className={cn("space-y-2 border-t border-line p-3", collapsed && "px-2")}>
        {collapsed && (
          <button onClick={onToggle} className="flex h-9 w-full items-center justify-center rounded-xl text-fg-subtle hover:bg-white/5 hover:text-fg" aria-label="Expandir menu">
            <ChevronsLeft className="h-4 w-4 rotate-180" />
          </button>
        )}
        <Link
          href="/dashboard"
          className={cn("flex h-9 items-center gap-3 rounded-xl px-3 text-sm text-fg-muted hover:bg-white/5 hover:text-fg", collapsed && "justify-center px-0")}
          title="Voltar ao início"
        >
          <Home className="h-4 w-4" />
          {!collapsed && "Início"}
        </Link>
        <div className={cn("flex items-center gap-3 rounded-2xl border border-line bg-white/[0.02] p-2", collapsed && "flex-col p-1.5")}>
          <Link href="/configuracoes" className="relative" title="Meu perfil">
            <Avatar name={user.name} src={user.avatarUrl} size={34} />
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-ink-2 bg-neon animate-breathe" />
          </Link>
          <AnimatePresence>
            {!collapsed && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-fg">{user.name}</p>
                <p className="truncate text-[11px] text-fg-subtle">{user.title || user.roleName}</p>
              </motion.div>
            )}
          </AnimatePresence>
          <button onClick={logout} className="rounded-lg p-1.5 text-fg-subtle transition hover:bg-danger/10 hover:text-danger" aria-label="Sair" title="Sair">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.aside>
  );
}
