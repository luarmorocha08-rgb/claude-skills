export const PERMISSIONS = {
  "dashboard.team": "Ver indicadores de toda a equipe",
  "clients.view_all": "Ver clientes de todos os colaboradores",
  "clients.edit": "Cadastrar e editar clientes",
  "clients.delete": "Excluir clientes",
  "services.view_all": "Ver serviços de todos os colaboradores",
  "services.edit": "Registrar e editar serviços",
  "services.delete": "Excluir serviços",
  "catalog.manage": "Gerenciar categorias e catálogo de serviços",
  "tools.view": "Consultar ferramentas e estratégias",
  "tools.manage": "Gerenciar segmentos, estratégias e biblioteca oficial",
  "team.view": "Ver a equipe",
  "team.manage": "Gerenciar usuários e permissões",
  "reports.view": "Acessar relatórios",
  "settings.manage": "Configurações gerais",
} as const;

export type Permission = keyof typeof PERMISSIONS;

export const ALL_PERMISSIONS = Object.keys(PERMISSIONS) as Permission[];

export const PERMISSION_GROUPS: { label: string; items: Permission[] }[] = [
  { label: "Visão geral", items: ["dashboard.team"] },
  { label: "Clientes", items: ["clients.view_all", "clients.edit", "clients.delete"] },
  { label: "Serviços", items: ["services.view_all", "services.edit", "services.delete", "catalog.manage"] },
  { label: "Ferramentas", items: ["tools.view", "tools.manage"] },
  { label: "Equipe", items: ["team.view", "team.manage"] },
  { label: "Gestão", items: ["reports.view", "settings.manage"] },
];

export const DEFAULT_COLLABORATOR_PERMISSIONS: Permission[] = [
  "dashboard.team",
  "clients.view_all",
  "clients.edit",
  "services.view_all",
  "services.edit",
  "tools.view",
  "team.view",
];

export function can(perms: readonly string[] | undefined, p: Permission) {
  return !!perms?.includes(p);
}
