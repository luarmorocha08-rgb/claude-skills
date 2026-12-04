"use client";
import { Bot, Camera, CheckCircle2, Database, HardDrive, KeyRound, Pencil, Plus, ShieldCheck, Target, Trash2, UserRound, XCircle, Layers } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useCan } from "@/components/shell/UserContext";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useFeedback } from "@/components/ui/Feedback";
import { Field, Input, Select } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { PageHeader } from "@/components/ui/PageHeader";
import { api, type ApiError } from "@/lib/client";
import { CATEGORICAL, OTHER_COLOR } from "@/lib/constants";
import { cn } from "@/lib/utils";

type Category = { id: string; name: string; icon: string; color: string; used: number; services: { id: string; name: string; description: string | null; active: boolean }[] };
type TabKey = "perfil" | "seguranca" | "metas" | "catalogo" | "integracoes";

const CAT_ICONS = ["Code2", "BrainCircuit", "Zap", "Compass", "Layers", "Palette", "Camera", "Globe", "Rocket", "Bot", "Briefcase", "Gem"];
const CAT_COLORS = [...CATEGORICAL, OTHER_COLOR];

/** Resize an image file to a square JPEG data URL (keeps avatars small in the DB). */
async function toAvatar(file: File, size = 256): Promise<string> {
  const bmp = await createImageBitmap(file);
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const s = Math.min(bmp.width, bmp.height);
  c.getContext("2d")!.drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, size, size);
  return c.toDataURL("image/jpeg", 0.85);
}

export function SettingsView({ me, goals, catalog, integrations, initialTab }: {
  me: { name: string; email: string; title: string | null; phone: string | null; avatarUrl: string | null };
  goals: { monthlyDeliveries: number; monthlyClients: number };
  catalog: Category[];
  integrations: { ai: boolean; aiModel: string; files: number; bytes: number; dbProvider: string };
  initialTab?: string;
}) {
  const can = useCan();
  const router = useRouter();
  const pathname = usePathname();
  const { toast, confirm } = useFeedback();
  const tabs = ([
    { key: "perfil", label: "Meu perfil", icon: UserRound },
    { key: "seguranca", label: "Segurança", icon: KeyRound },
    can("settings.manage") && { key: "metas", label: "Metas da equipe", icon: Target },
    can("catalog.manage") && { key: "catalogo", label: "Catálogo de serviços", icon: Layers },
    { key: "integracoes", label: "Integrações", icon: Database },
  ].filter(Boolean) as { key: TabKey; label: string; icon: typeof UserRound }[]);
  const [tab, setTab] = useState<TabKey>(tabs.some((t) => t.key === initialTab) ? (initialTab as TabKey) : "perfil");
  const go = (t: TabKey) => {
    setTab(t);
    window.history.replaceState(null, "", `${pathname}${t === "perfil" ? "" : `?tab=${t}`}`);
  };

  // profile
  const [p, setP] = useState({ name: me.name, title: me.title ?? "", phone: me.phone ?? "", avatarUrl: me.avatarUrl ?? "" });
  const [pErr, setPErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  // password
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwErr, setPwErr] = useState<Record<string, string>>({});
  // goals
  const [g, setG] = useState({ monthlyDeliveries: String(goals.monthlyDeliveries), monthlyClients: String(goals.monthlyClients) });
  // catalog
  const [cf, setCf] = useState<{ open: boolean; id?: string; name: string; icon: string; color: string }>({ open: false, name: "", icon: "Layers", color: CATEGORICAL[0] });
  const [sf, setSf] = useState<{ open: boolean; id?: string; categoryId: string; name: string; description: string; active: boolean }>({ open: false, categoryId: "", name: "", description: "", active: true });
  const [cErr, setCErr] = useState<Record<string, string>>({});

  const errs = (err: unknown) => {
    const issues = (err as ApiError).issues;
    return issues ? Object.fromEntries(issues.map((i) => [i.path, i.message])) : {};
  };
  const run = async (key: string, fn: () => Promise<void>, onErr?: (e: Record<string, string>) => void) => {
    setBusy(key);
    try {
      await fn();
    } catch (err) {
      onErr?.(errs(err));
      toast({ kind: "error", title: "Não foi possível salvar", description: (err as Error).message });
    } finally {
      setBusy(null);
    }
  };

  const saveProfile = () =>
    run("profile", async () => {
      setPErr({});
      await api("/api/me/profile", { method: "PATCH", body: p });
      toast({ kind: "success", title: "Perfil atualizado" });
      router.refresh();
    }, setPErr);

  const pickAvatar = async (f?: File) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) return toast({ kind: "error", title: "Escolha uma imagem (JPG, PNG ou WebP)." });
    try {
      setP((s) => ({ ...s, avatarUrl: "" }));
      const url = await toAvatar(f);
      setP((s) => ({ ...s, avatarUrl: url }));
    } catch {
      toast({ kind: "error", title: "Não foi possível ler a imagem" });
    }
  };

  const savePassword = () => {
    if (pw.next !== pw.confirm) return setPwErr({ confirm: "As senhas não conferem." });
    return run("password", async () => {
      setPwErr({});
      await api("/api/me/password", { method: "POST", body: { current: pw.current, next: pw.next } });
      setPw({ current: "", next: "", confirm: "" });
      toast({ kind: "success", title: "Senha alterada", description: "Outras sessões abertas foram encerradas." });
    }, setPwErr);
  };

  const saveGoals = () =>
    run("goals", async () => {
      await api("/api/settings", { method: "PATCH", body: g });
      toast({ kind: "success", title: "Metas atualizadas", description: "O painel já usa os novos valores." });
      router.refresh();
    });

  const saveCategory = () =>
    run("cat", async () => {
      setCErr({});
      const { open: _o, id, ...body } = cf;
      await api(id ? `/api/catalog/categories/${id}` : "/api/catalog/categories", { method: id ? "PATCH" : "POST", body });
      toast({ kind: "success", title: id ? "Categoria atualizada" : "Categoria criada" });
      setCf((c) => ({ ...c, open: false }));
      router.refresh();
    }, setCErr);
  const removeCategory = async (c: Category) => {
    if (!(await confirm({ title: `Excluir a categoria ${c.name}?`, description: c.services.length ? `Os ${c.services.length} serviços do catálogo desta categoria também serão removidos.` : undefined, confirmLabel: "Excluir", danger: true }))) return;
    run("cat-del", async () => {
      await api(`/api/catalog/categories/${c.id}`, { method: "DELETE" });
      toast({ kind: "success", title: "Categoria excluída" });
      router.refresh();
    });
  };
  const saveService = () =>
    run("svc", async () => {
      setCErr({});
      const { open: _o, id, ...body } = sf;
      await api(id ? `/api/catalog/services/${id}` : "/api/catalog/services", { method: id ? "PATCH" : "POST", body });
      toast({ kind: "success", title: id ? "Serviço atualizado" : "Serviço adicionado ao catálogo" });
      setSf((s) => ({ ...s, open: false }));
      router.refresh();
    }, setCErr);
  const toggleService = (id: string, active: boolean) =>
    run(`svc-${id}`, async () => {
      await api(`/api/catalog/services/${id}`, { method: "PATCH", body: { active } });
      router.refresh();
    });
  const removeService = async (s: { id: string; name: string }) => {
    if (!(await confirm({ title: `Remover "${s.name}" do catálogo?`, description: "Serviços já registrados mantêm a categoria e o histórico.", confirmLabel: "Remover", danger: true }))) return;
    run("svc-del", async () => {
      await api(`/api/catalog/services/${s.id}`, { method: "DELETE" });
      router.refresh();
    });
  };

  const mb = (b: number) => (b < 1024 * 1024 ? `${(b / 1024).toFixed(0)} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

  return (
    <div>
      <PageHeader eyebrow="Sistema" title="Configurações" description="Seu perfil, segurança e as preferências da plataforma." />
      <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
        <nav className="-mx-4 flex gap-1 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:px-0">
          {tabs.map((t) => (
            <button key={t.key} onClick={() => go(t.key)} className={cn("flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition", tab === t.key ? "bg-neon/10 text-neon" : "text-fg-muted hover:bg-white/[0.03] hover:text-fg")}>
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
          {can("team.manage") && (
            <Link href="/equipe?tab=perfis" className="flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-fg-muted transition hover:bg-white/[0.03] hover:text-fg">
              <ShieldCheck className="h-4 w-4" /> Permissões
            </Link>
          )}
        </nav>

        <div className="min-w-0">
          {tab === "perfil" && (
            <Card className="max-w-2xl p-6">
              <div className="mb-6 flex items-center gap-5">
                <div className="relative">
                  <Avatar name={p.name || me.name} src={p.avatarUrl || null} size={84} ring />
                  <button onClick={() => fileRef.current?.click()} className="absolute -bottom-1 -right-1 grid h-8 w-8 place-items-center rounded-full border border-line bg-ink-2 text-fg-muted transition hover:text-neon" aria-label="Trocar foto"><Camera className="h-4 w-4" /></button>
                  <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => pickAvatar(e.target.files?.[0])} />
                </div>
                <div>
                  <p className="font-medium">{me.email}</p>
                  <p className="text-xs text-fg-subtle">A foto é redimensionada para 256×256 antes de salvar.</p>
                  {p.avatarUrl && <button onClick={() => setP((s) => ({ ...s, avatarUrl: "" }))} className="mt-1 text-xs text-danger hover:underline">Remover foto</button>}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nome" required error={pErr.name}><Input value={p.name} onChange={(e) => setP((s) => ({ ...s, name: e.target.value }))} /></Field>
                <Field label="Cargo" error={pErr.title}><Input value={p.title} onChange={(e) => setP((s) => ({ ...s, title: e.target.value }))} /></Field>
                <Field label="Telefone / WhatsApp" error={pErr.phone}><Input value={p.phone} onChange={(e) => setP((s) => ({ ...s, phone: e.target.value }))} placeholder="(11) 99999-0000" /></Field>
              </div>
              {pErr.avatarUrl && <p className="mt-2 text-xs text-danger">{pErr.avatarUrl}</p>}
              <div className="mt-6 flex justify-end"><Button variant="primary" loading={busy === "profile"} onClick={saveProfile}>Salvar perfil</Button></div>
            </Card>
          )}

          {tab === "seguranca" && (
            <Card className="max-w-xl p-6">
              <h2 className="mb-1 font-display text-lg font-semibold">Alterar senha</h2>
              <p className="mb-5 text-sm text-fg-subtle">Ao trocar a senha, as outras sessões abertas são encerradas.</p>
              <form onSubmit={(e) => { e.preventDefault(); savePassword(); }} className="space-y-4">
                <Field label="Senha atual" error={pwErr.current}><Input type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw((s) => ({ ...s, current: e.target.value }))} /></Field>
                <Field label="Nova senha" error={pwErr.next} hint="Mínimo de 8 caracteres."><Input type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw((s) => ({ ...s, next: e.target.value }))} /></Field>
                <Field label="Confirmar nova senha" error={pwErr.confirm}><Input type="password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw((s) => ({ ...s, confirm: e.target.value }))} /></Field>
                <div className="flex justify-end"><Button type="submit" variant="primary" loading={busy === "password"} disabled={!pw.current || !pw.next}>Alterar senha</Button></div>
              </form>
            </Card>
          )}

          {tab === "metas" && (
            <Card className="max-w-xl p-6">
              <h2 className="mb-1 font-display text-lg font-semibold">Metas mensais da equipe</h2>
              <p className="mb-5 text-sm text-fg-subtle">Usadas nos anéis de meta do painel. Metas individuais são definidas em Equipe.</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Entregas por mês"><Input type="number" min={0} value={g.monthlyDeliveries} onChange={(e) => setG((s) => ({ ...s, monthlyDeliveries: e.target.value }))} /></Field>
                <Field label="Novos clientes por mês"><Input type="number" min={0} value={g.monthlyClients} onChange={(e) => setG((s) => ({ ...s, monthlyClients: e.target.value }))} /></Field>
              </div>
              <div className="mt-6 flex justify-end"><Button variant="primary" loading={busy === "goals"} onClick={saveGoals}>Salvar metas</Button></div>
            </Card>
          )}

          {tab === "catalogo" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-fg-subtle">Categorias e serviços disponíveis ao registrar uma entrega.</p>
                <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => { setCErr({}); setCf({ open: true, name: "", icon: "Layers", color: CAT_COLORS[catalog.length % CAT_COLORS.length]! }); }}>Nova categoria</Button>
              </div>
              {catalog.map((c) => (
                <Card key={c.id} className="p-5">
                  <div className="mb-3 flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl border" style={{ borderColor: `${c.color}55`, background: `${c.color}1a`, color: c.color }}><Icon name={c.icon} className="h-5 w-5" /></span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-medium">{c.name}</h3>
                      <p className="text-xs text-fg-subtle">{c.services.length} serviço(s) no catálogo · {c.used} entrega(s) registrada(s)</p>
                    </div>
                    <Button size="sm" variant="secondary" icon={<Plus className="h-3.5 w-3.5" />} onClick={() => { setCErr({}); setSf({ open: true, categoryId: c.id, name: "", description: "", active: true }); }}>Serviço</Button>
                    <Button size="icon" variant="ghost" aria-label="Editar categoria" onClick={() => { setCErr({}); setCf({ open: true, id: c.id, name: c.name, icon: c.icon, color: c.color }); }}><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" aria-label="Excluir categoria" onClick={() => removeCategory(c)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                  <ul className="divide-y divide-line/60">
                    {c.services.map((s) => (
                      <li key={s.id} className="group flex items-center gap-3 py-2">
                        <div className={cn("min-w-0 flex-1", !s.active && "opacity-50")}>
                          <p className="text-sm">{s.name}</p>
                          {s.description && <p className="truncate text-xs text-fg-subtle">{s.description}</p>}
                        </div>
                        <label className="flex items-center gap-2 text-xs text-fg-subtle">
                          <input type="checkbox" className="accent-[#00E676]" checked={s.active} disabled={busy === `svc-${s.id}`} onChange={(e) => toggleService(s.id, e.target.checked)} /> Ativo
                        </label>
                        <button onClick={() => { setCErr({}); setSf({ open: true, id: s.id, categoryId: c.id, name: s.name, description: s.description ?? "", active: s.active }); }} className="text-fg-subtle hover:text-fg" aria-label={`Editar ${s.name}`}><Pencil className="h-4 w-4" /></button>
                        <button onClick={() => removeService(s)} className="text-fg-subtle hover:text-danger" aria-label={`Remover ${s.name}`}><Trash2 className="h-4 w-4" /></button>
                      </li>
                    ))}
                    {c.services.length === 0 && <li className="py-2 text-sm text-fg-subtle">Nenhum serviço nesta categoria.</li>}
                  </ul>
                </Card>
              ))}
            </div>
          )}

          {tab === "integracoes" && (
            <div className="grid max-w-3xl gap-4">
              <Card className="p-5">
                <div className="flex items-start gap-4">
                  <span className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-white/[0.03] text-neon"><Bot className="h-5 w-5" /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-medium">Inteligência artificial (Claude)</h3>
                      <Status ok={integrations.ai} />
                    </div>
                    <p className="mt-1 text-sm text-fg-muted">Usada pelo Diagnóstico Comercial no modo IA{integrations.ai ? ` (modelo ${integrations.aiModel})` : ""}.</p>
                    {!integrations.ai && <p className="mt-2 text-xs leading-relaxed text-fg-subtle">Para ativar, defina <code className="text-fg-muted">ANTHROPIC_API_KEY</code> nas variáveis de ambiente do servidor e reinicie a aplicação. Por segurança, a chave nunca é salva pelo navegador nem no banco. Sem ela, o diagnóstico usa o motor de regras.</p>}
                  </div>
                </div>
              </Card>
              <Card className="p-5">
                <div className="flex items-start gap-4">
                  <span className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-white/[0.03] text-neon"><Database className="h-5 w-5" /></span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2"><h3 className="font-medium">Banco de dados</h3><Status ok /></div>
                    <p className="mt-1 text-sm text-fg-muted">{integrations.dbProvider} — todos os dados da plataforma ficam no servidor.</p>
                  </div>
                </div>
              </Card>
              <Card className="p-5">
                <div className="flex items-start gap-4">
                  <span className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-white/[0.03] text-neon"><HardDrive className="h-5 w-5" /></span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2"><h3 className="font-medium">Armazenamento de arquivos</h3><Status ok /></div>
                    <p className="mt-1 text-sm text-fg-muted">Anexos armazenados no banco, com controle de acesso. {integrations.files} arquivo(s) · {mb(integrations.bytes)} · limite de 10 MB por arquivo.</p>
                  </div>
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>

      <Modal open={cf.open} onClose={() => setCf((c) => ({ ...c, open: false }))} title={cf.id ? "Editar categoria" : "Nova categoria"}
        footer={<><Button variant="ghost" onClick={() => setCf((c) => ({ ...c, open: false }))}>Cancelar</Button><Button variant="primary" loading={busy === "cat"} onClick={saveCategory}>Salvar</Button></>}>
        <form onSubmit={(e) => { e.preventDefault(); saveCategory(); }} className="space-y-4">
          <Field label="Nome" required error={cErr.name}><Input value={cf.name} onChange={(e) => setCf((c) => ({ ...c, name: e.target.value }))} autoFocus /></Field>
          <Field label="Ícone">
            <div className="flex flex-wrap gap-2">
              {CAT_ICONS.map((i) => (
                <button key={i} type="button" aria-label={i} aria-pressed={cf.icon === i} onClick={() => setCf((c) => ({ ...c, icon: i }))} className={cn("grid h-10 w-10 place-items-center rounded-xl border transition", cf.icon === i ? "border-neon/60 bg-neon/10 text-neon" : "border-line text-fg-subtle hover:text-fg")}><Icon name={i} className="h-5 w-5" /></button>
              ))}
            </div>
          </Field>
          <Field label="Cor nos gráficos" hint="Paleta validada para daltonismo no tema escuro.">
            <div className="flex gap-2">
              {CAT_COLORS.map((c) => (
                <button key={c} type="button" aria-label={c} aria-pressed={cf.color === c} onClick={() => setCf((s) => ({ ...s, color: c }))} className={cn("h-9 w-9 rounded-full border-2 transition", cf.color === c ? "scale-110 border-fg" : "border-transparent")} style={{ background: c }} />
              ))}
            </div>
          </Field>
        </form>
      </Modal>

      <Modal open={sf.open} onClose={() => setSf((s) => ({ ...s, open: false }))} title={sf.id ? "Editar serviço do catálogo" : "Novo serviço no catálogo"}
        footer={<><Button variant="ghost" onClick={() => setSf((s) => ({ ...s, open: false }))}>Cancelar</Button><Button variant="primary" loading={busy === "svc"} onClick={saveService}>Salvar</Button></>}>
        <form onSubmit={(e) => { e.preventDefault(); saveService(); }} className="space-y-4">
          <Field label="Categoria">
            <Select value={sf.categoryId} onChange={(e) => setSf((s) => ({ ...s, categoryId: e.target.value }))}>{catalog.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
          </Field>
          <Field label="Nome" required error={cErr.name}><Input value={sf.name} onChange={(e) => setSf((s) => ({ ...s, name: e.target.value }))} autoFocus /></Field>
          <Field label="Descrição" error={cErr.description}><Input value={sf.description} onChange={(e) => setSf((s) => ({ ...s, description: e.target.value }))} /></Field>
        </form>
      </Modal>
    </div>
  );
}

function Status({ ok }: { ok: boolean }) {
  return ok ? (
    <span className="inline-flex items-center gap-1 rounded-full border border-neon/30 bg-neon/10 px-2 py-0.5 text-[11px] text-neon"><CheckCircle2 className="h-3 w-3" /> Ativo</span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-0.5 text-[11px] text-fg-subtle"><XCircle className="h-3 w-3" /> Não configurado</span>
  );
}
