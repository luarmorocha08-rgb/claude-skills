"use client";
import { motion } from "framer-motion";
import { Mail, Pencil, Plus, ShieldCheck, Trash2, UserCheck, UserX } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useCan, useUser } from "@/components/shell/UserContext";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useFeedback } from "@/components/ui/Feedback";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Menu } from "@/components/ui/Menu";
import { Modal } from "@/components/ui/Modal";
import { PageHeader } from "@/components/ui/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { api, type ApiError } from "@/lib/client";
import { PERMISSION_GROUPS, PERMISSIONS, type Permission } from "@/lib/permissions";
import { cn, formatDate, relativeTime } from "@/lib/utils";

type Member = {
  id: string;
  name: string;
  email: string;
  title: string | null;
  avatarUrl: string | null;
  phone: string | null;
  joinedAt: string;
  monthlyGoal: number;
  active: boolean;
  lastSeenAt: string | null;
  roleId: string;
  roleName: string;
  roleSlug: string;
  deliveredMonth: number;
  deliveredTotal: number;
  inProgress: number;
  clients: number;
};
type Role = { id: string; slug: string; name: string; description: string | null; permissions: string[]; isSystem: boolean; userCount: number };

type UserForm = { open: boolean; id?: string; name: string; email: string; password: string; roleId: string; title: string; joinedAt: string; monthlyGoal: string };

export function TeamView({ members, roles, initialTab }: { members: Member[]; roles: Role[]; initialTab: "membros" | "perfis" }) {
  const can = useCan();
  const me = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const { toast, confirm } = useFeedback();
  const manage = can("team.manage");
  const [tab, setTab] = useState(initialTab);
  const [uf, setUf] = useState<UserForm>({ open: false, name: "", email: "", password: "", roleId: "", title: "", joinedAt: "", monthlyGoal: "8" });
  const [rf, setRf] = useState<{ open: boolean; id?: string; slug?: string; name: string; description: string; permissions: Set<string> }>({ open: false, name: "", description: "", permissions: new Set() });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const changeTab = (t: "membros" | "perfis") => {
    setTab(t);
    window.history.replaceState(null, "", `${pathname}${t === "perfis" ? "?tab=perfis" : ""}`);
  };

  const fail = (err: unknown, title = "Não foi possível salvar") => {
    const issues = (err as ApiError).issues;
    if (issues) setErrors(Object.fromEntries(issues.map((i) => [i.path, i.message])));
    toast({ kind: "error", title, description: (err as Error).message });
  };

  const openNewUser = () => {
    setErrors({});
    setUf({ open: true, name: "", email: "", password: "", roleId: roles.find((r) => r.slug === "colaborador")?.id ?? roles[0]?.id ?? "", title: "", joinedAt: new Date().toISOString().slice(0, 10), monthlyGoal: "8" });
  };
  const openEditUser = (m: Member) => {
    setErrors({});
    setUf({ open: true, id: m.id, name: m.name, email: m.email, password: "", roleId: m.roleId, title: m.title ?? "", joinedAt: m.joinedAt, monthlyGoal: String(m.monthlyGoal) });
  };

  const saveUser = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      if (uf.id) {
        await api(`/api/users/${uf.id}`, { method: "PATCH", body: { name: uf.name, title: uf.title, roleId: uf.roleId, joinedAt: uf.joinedAt, monthlyGoal: uf.monthlyGoal, ...(uf.password ? { password: uf.password } : {}) } });
        toast({ kind: "success", title: "Membro atualizado", description: uf.password ? "A nova senha já vale; as sessões dele foram encerradas." : undefined });
      } else {
        await api("/api/users", { method: "POST", body: { name: uf.name, email: uf.email, password: uf.password, roleId: uf.roleId, title: uf.title, joinedAt: uf.joinedAt, monthlyGoal: uf.monthlyGoal } });
        toast({ kind: "success", title: "Membro adicionado", description: `Envie a ${uf.name.split(" ")[0]} o e-mail e a senha inicial. No primeiro acesso, o onboarding é exibido.`, mascot: true });
      }
      setUf((f) => ({ ...f, open: false }));
      router.refresh();
    } catch (err) {
      fail(err);
    } finally {
      setSaving(false);
    }
  };

  const setActive = async (m: Member, active: boolean) => {
    if (!active && !(await confirm({ title: `Desativar ${m.name}?`, description: "O acesso é bloqueado imediatamente. Clientes e serviços continuam no histórico.", confirmLabel: "Desativar", danger: true }))) return;
    try {
      await api(`/api/users/${m.id}`, { method: "PATCH", body: { active } });
      toast({ kind: "success", title: active ? "Acesso reativado" : "Acesso desativado" });
      router.refresh();
    } catch (err) {
      fail(err, "Não foi possível alterar");
    }
  };

  const openRole = (r?: Role) => {
    setErrors({});
    setRf(r ? { open: true, id: r.id, slug: r.slug, name: r.name, description: r.description ?? "", permissions: new Set(r.permissions) } : { open: true, name: "", description: "", permissions: new Set(["tools.view", "team.view"]) });
  };
  const saveRole = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const payload = { name: rf.name, description: rf.description, permissions: [...rf.permissions] };
      await api(rf.id ? `/api/roles/${rf.id}` : "/api/roles", { method: rf.id ? "PATCH" : "POST", body: payload });
      toast({ kind: "success", title: rf.id ? "Permissões atualizadas" : "Perfil criado", description: rf.id ? "As mudanças valem no próximo carregamento de página de cada membro." : undefined });
      setRf((f) => ({ ...f, open: false }));
      router.refresh();
    } catch (err) {
      fail(err);
    } finally {
      setSaving(false);
    }
  };
  const removeRole = async (r: Role) => {
    if (!(await confirm({ title: `Excluir o perfil ${r.name}?`, confirmLabel: "Excluir", danger: true }))) return;
    try {
      await api(`/api/roles/${r.id}`, { method: "DELETE" });
      toast({ kind: "success", title: "Perfil excluído" });
      router.refresh();
    } catch (err) {
      fail(err, "Não foi possível excluir");
    }
  };

  const active = members.filter((m) => m.active);
  const inactive = members.filter((m) => !m.active);
  const lockedAdmin = rf.slug === "admin";

  return (
    <div>
      <PageHeader
        eyebrow="Pessoas"
        title="Equipe"
        description={`${active.length} membro${active.length === 1 ? "" : "s"} ativo${active.length === 1 ? "" : "s"} na Nexora.`}
        actions={manage && (tab === "membros" ? <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={openNewUser}>Adicionar membro</Button> : <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => openRole()}>Novo perfil</Button>)}
      />
      {manage && (
        <Tabs className="mb-5 w-fit" value={tab} onChange={changeTab} tabs={[{ value: "membros", label: "Membros", count: members.length }, { value: "perfis", label: "Perfis e permissões", count: roles.length }]} />
      )}

      {tab === "membros" ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {active.map((m, i) => <MemberCard key={m.id} m={m} i={i} me={me.id} manage={manage} onEdit={() => openEditUser(m)} onToggle={() => setActive(m, false)} />)}
          </div>
          {inactive.length > 0 && (
            <>
              <h2 className="mb-3 mt-10 text-sm font-semibold text-fg-muted">Acessos desativados</h2>
              <div className="grid gap-4 opacity-70 sm:grid-cols-2 xl:grid-cols-3">
                {inactive.map((m, i) => <MemberCard key={m.id} m={m} i={i} me={me.id} manage={manage} onEdit={() => openEditUser(m)} onToggle={() => setActive(m, true)} />)}
              </div>
            </>
          )}
        </>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {roles.map((r) => (
            <Card key={r.id} className="p-5">
              <div className="mb-3 flex items-start gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl border border-neon/30 bg-neon/10 text-neon"><ShieldCheck className="h-5 w-5" /></span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-medium">{r.name}{r.isSystem && <span className="ml-2 rounded-full border border-line px-2 py-0.5 text-[10px] text-fg-subtle">padrão</span>}</h3>
                  <p className="text-xs text-fg-subtle">{r.description ?? "Sem descrição"} · {r.userCount} membro{r.userCount === 1 ? "" : "s"}</p>
                </div>
                <Button size="sm" variant="secondary" icon={<Pencil className="h-3.5 w-3.5" />} onClick={() => openRole(r)}>{r.slug === "admin" ? "Ver" : "Editar"}</Button>
                {!r.isSystem && <Button size="icon" variant="ghost" aria-label="Excluir perfil" onClick={() => removeRole(r)}><Trash2 className="h-4 w-4" /></Button>}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {r.permissions.map((p) => <span key={p} className="rounded-md bg-white/[0.04] px-2 py-0.5 text-[11px] text-fg-muted">{PERMISSIONS[p as Permission] ?? p}</span>)}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={uf.open}
        onClose={() => setUf((f) => ({ ...f, open: false }))}
        size="lg"
        title={uf.id ? "Editar membro" : "Adicionar membro"}
        description={uf.id ? uf.email : "O membro acessa com o e-mail e a senha inicial definidos aqui."}
        footer={
          <>
            <Button variant="ghost" onClick={() => setUf((f) => ({ ...f, open: false }))}>Cancelar</Button>
            <Button variant="primary" loading={saving} onClick={() => saveUser()}>{uf.id ? "Salvar" : "Adicionar"}</Button>
          </>
        }
      >
        <form onSubmit={saveUser} className="grid gap-4 sm:grid-cols-2">
          <Field label="Nome completo" required error={errors.name}><Input value={uf.name} onChange={(e) => setUf((f) => ({ ...f, name: e.target.value }))} autoFocus /></Field>
          {!uf.id && <Field label="E-mail" required error={errors.email}><Input type="email" value={uf.email} onChange={(e) => setUf((f) => ({ ...f, email: e.target.value }))} /></Field>}
          <Field label="Cargo" error={errors.title}><Input value={uf.title} onChange={(e) => setUf((f) => ({ ...f, title: e.target.value }))} placeholder="Ex.: Executivo de contas" /></Field>
          <Field label="Perfil de acesso" required error={errors.roleId}>
            <Select value={uf.roleId} onChange={(e) => setUf((f) => ({ ...f, roleId: e.target.value }))}>
              {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </Select>
          </Field>
          <Field label="Data de entrada" error={errors.joinedAt}><Input type="date" value={uf.joinedAt} onChange={(e) => setUf((f) => ({ ...f, joinedAt: e.target.value }))} /></Field>
          <Field label="Meta mensal de entregas" error={errors.monthlyGoal}><Input type="number" min={0} value={uf.monthlyGoal} onChange={(e) => setUf((f) => ({ ...f, monthlyGoal: e.target.value }))} /></Field>
          <Field label={uf.id ? "Nova senha (opcional)" : "Senha inicial"} required={!uf.id} error={errors.password} hint="Mínimo de 8 caracteres.">
            <Input type="password" autoComplete="new-password" value={uf.password} onChange={(e) => setUf((f) => ({ ...f, password: e.target.value }))} />
          </Field>
          <button type="submit" className="hidden" />
        </form>
      </Modal>

      <Modal
        open={rf.open}
        onClose={() => setRf((f) => ({ ...f, open: false }))}
        size="lg"
        title={rf.id ? `Perfil: ${rf.name}` : "Novo perfil de acesso"}
        description={lockedAdmin ? "O perfil Administrador sempre tem todas as permissões, para que a plataforma nunca fique sem gestão." : "Escolha o que os membros com este perfil podem ver e fazer."}
        footer={
          <>
            <Button variant="ghost" onClick={() => setRf((f) => ({ ...f, open: false }))}>Cancelar</Button>
            <Button variant="primary" loading={saving} onClick={() => saveRole()}>Salvar perfil</Button>
          </>
        }
      >
        <form onSubmit={saveRole} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nome" required error={errors.name}><Input value={rf.name} onChange={(e) => setRf((f) => ({ ...f, name: e.target.value }))} /></Field>
            <Field label="Descrição"><Textarea rows={1} value={rf.description} onChange={(e) => setRf((f) => ({ ...f, description: e.target.value }))} /></Field>
          </div>
          <div className="space-y-4">
            {PERMISSION_GROUPS.map((g) => (
              <div key={g.label}>
                <p className="mb-1.5 text-[11px] uppercase tracking-wider text-fg-subtle">{g.label}</p>
                <div className="grid gap-1.5">
                  {g.items.map((p) => {
                    const on = lockedAdmin || rf.permissions.has(p);
                    return (
                      <label key={p} className={cn("flex items-center gap-3 rounded-xl border px-3 py-2 text-sm transition", on ? "border-neon/30 bg-neon/[0.05]" : "border-line text-fg-muted", lockedAdmin ? "cursor-not-allowed" : "cursor-pointer")}>
                        <input type="checkbox" className="accent-[#00E676]" checked={on} disabled={lockedAdmin} onChange={(e) => setRf((f) => { const s = new Set(f.permissions); e.target.checked ? s.add(p) : s.delete(p); return { ...f, permissions: s }; })} />
                        {PERMISSIONS[p]}
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <button type="submit" className="hidden" />
        </form>
      </Modal>
    </div>
  );
}

function MemberCard({ m, i, me, manage, onEdit, onToggle }: { m: Member; i: number; me: string; manage: boolean; onEdit: () => void; onToggle: () => void }) {
  const pct = m.monthlyGoal > 0 ? Math.min(100, Math.round((m.deliveredMonth / m.monthlyGoal) * 100)) : 0;
  const online = m.lastSeenAt && Date.now() - new Date(m.lastSeenAt).getTime() < 5 * 60_000;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.04, 0.3) }}>
      <Card interactive className="relative h-full p-5">
        {manage && (
          <div className="absolute right-3 top-3">
            <Menu items={[
              { label: "Editar", icon: <Pencil className="h-4 w-4" />, onClick: onEdit },
              { label: m.active ? "Desativar acesso" : "Reativar acesso", icon: m.active ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />, onClick: onToggle, danger: m.active, hidden: m.id === me },
            ]} />
          </div>
        )}
        <Link href={`/equipe/${m.id}`} className="block">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Avatar name={m.name} src={m.avatarUrl} size={52} ring />
              {online && <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-ink bg-neon" title="Online" />}
            </div>
            <div className="min-w-0 pr-6">
              <p className="truncate font-medium">{m.name}{m.id === me && <span className="ml-1.5 text-xs text-fg-subtle">(você)</span>}</p>
              <p className="truncate text-xs text-fg-muted">{m.title ?? "—"}</p>
              <p className="mt-1 inline-flex items-center gap-1 rounded-full border border-line px-2 py-0.5 text-[10px] text-fg-subtle"><ShieldCheck className="h-3 w-3" />{m.roleName}</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[["Entregas", m.deliveredTotal], ["Andamento", m.inProgress], ["Clientes", m.clients]].map(([l, v]) => (
              <div key={l} className="rounded-xl bg-white/[0.03] py-2">
                <p className="font-display text-lg tabular-nums">{v}</p>
                <p className="text-[10px] text-fg-subtle">{l}</p>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <div className="mb-1 flex justify-between text-[11px] text-fg-subtle"><span>Meta do mês</span><span className="tabular-nums">{m.deliveredMonth}/{m.monthlyGoal}</span></div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
              <motion.div className="h-full rounded-full bg-neon shadow-[0_0_10px_#00E676]" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, delay: 0.1 }} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 border-t border-line pt-3 text-[11px] text-fg-subtle">
            <Mail className="h-3 w-3" /><span className="truncate">{m.email}</span>
            <span className="ml-auto shrink-0">desde {formatDate(m.joinedAt, { month: "short", year: "numeric" })}</span>
          </div>
          {m.lastSeenAt && !online && <p className="mt-1 text-[10px] text-fg-subtle">Visto {relativeTime(m.lastSeenAt)}</p>}
        </Link>
      </Card>
    </motion.div>
  );
}
