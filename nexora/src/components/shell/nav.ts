import { BarChart3, LayoutDashboard, Layers, Settings, Sparkles, Target, Users, UsersRound, type LucideIcon } from "lucide-react";
import type { Permission } from "@/lib/permissions";

export type NavItem = { href: string; label: string; icon: LucideIcon; perm?: Permission; key: string; hover: "spin" | "bounce" | "tilt" | "pulse" };

export const NAV: NavItem[] = [
  { href: "/dashboard", label: "Visão Geral", icon: LayoutDashboard, key: "d", hover: "tilt" },
  { href: "/clientes", label: "Clientes", icon: Users, key: "c", hover: "bounce" },
  { href: "/servicos", label: "Serviços", icon: Layers, key: "s", hover: "bounce" },
  { href: "/ferramentas", label: "Ferramentas", icon: Sparkles, perm: "tools.view", key: "f", hover: "pulse" },
  { href: "/estrategias", label: "Estratégias", icon: Target, perm: "tools.view", key: "e", hover: "pulse" },
  { href: "/equipe", label: "Equipe", icon: UsersRound, perm: "team.view", key: "t", hover: "bounce" },
  { href: "/relatorios", label: "Relatórios", icon: BarChart3, perm: "reports.view", key: "r", hover: "tilt" },
  { href: "/configuracoes", label: "Configurações", icon: Settings, key: "g", hover: "spin" },
];
