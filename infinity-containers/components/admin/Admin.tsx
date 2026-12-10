"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import { Boxes, Database, ExternalLink, FolderKanban, Images, Inbox, Loader2, LogOut, MapPin, Tags, TrendingUp } from "lucide-react";
import { getSupabase, hasSupabase } from "@/lib/supabase";
import { seedCategories, seedGallery, seedProducts, seedProjects } from "@/lib/seed";
import { Crud, ART_OPTIONS, type Field } from "./Crud";
import { Quotes } from "./Quotes";
import { Logo } from "../Logo";

const TABS = [
  { id: "quotes", label: "Orçamentos", icon: Inbox },
  { id: "products", label: "Containers", icon: Boxes },
  { id: "projects", label: "Projetos", icon: FolderKanban },
  { id: "gallery", label: "Galeria", icon: Images },
  { id: "categories", label: "Categorias", icon: Tags },
  { id: "cities", label: "Regiões atendidas", icon: MapPin },
  { id: "stats", label: "Indicadores", icon: TrendingUp },
] as const;
type Tab = (typeof TABS)[number]["id"];

export function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>("quotes");
  const [cats, setCats] = useState<{ value: string; label: string }[]>([]);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return setReady(true);
    sb.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb || !session) return;
    sb.from("admins").select("user_id").eq("user_id", session.user.id).maybeSingle().then(({ data }) => setIsAdmin(!!data));
    sb.from("categories").select("slug,name").order("sort").then(({ data }) => setCats((data ?? []).map((c) => ({ value: c.slug, label: c.name }))));
  }, [session, tab]);

  if (!hasSupabase) return <Setup />;
  if (!ready) return <Center><Loader2 className="animate-spin text-brand" /></Center>;
  if (!session) return <Login />;
  if (isAdmin === null) return <Center><Loader2 className="animate-spin text-brand" /></Center>;
  if (!isAdmin) return (
    <Center>
      <p className="max-w-md text-center text-graphite/70">O usuário <strong>{session.user.email}</strong> não tem permissão de administrador. Libere-o na tabela <code>admins</code> do Supabase (veja <code>supabase/schema.sql</code>).</p>
      <button onClick={() => getSupabase()!.auth.signOut()} className="btn-outline mt-6">Sair</button>
    </Center>
  );

  const productFields: Field[] = [
    { key: "name", label: "Nome do modelo", type: "text", required: true, list: true },
    { key: "slug", label: "URL amigável (slug)", type: "text", help: "Gerado automaticamente a partir do nome se ficar em branco." },
    { key: "category", label: "Categoria", type: "select", options: cats, required: true, list: true },
    { key: "summary", label: "Resumo (cards)", type: "textarea" },
    { key: "description", label: "Descrição completa", type: "textarea" },
    { key: "dimensions", label: "Dimensões", type: "text", help: "Deixe em branco para exibir \"Sob consulta\"." },
    { key: "features", label: "Características", type: "lines" },
    { key: "applications", label: "Aplicações recomendadas", type: "lines" },
    { key: "price", label: "Preço / condição", type: "text", help: "Ex.: \"A partir de R$ ...\". Em branco exibe \"Consulte valores\"." },
    { key: "for_sale", label: "Disponível para venda", type: "bool", list: true },
    { key: "for_rent", label: "Disponível para locação", type: "bool", list: true },
    { key: "images", label: "Fotografias", type: "images", list: true },
    { key: "art", label: "Ilustração provisória (sem fotos)", type: "select", options: ART_OPTIONS },
    { key: "published", label: "Publicado no site", type: "bool", list: true },
    { key: "sort", label: "Ordem de exibição", type: "number", list: true },
  ];

  return (
    <div className="min-h-screen bg-cloud">
      <header className="sticky top-0 z-40 bg-navy text-white shadow-lift">
        <div className="container-x flex items-center justify-between py-3">
          <div className="flex items-center gap-4"><Logo className="h-10 w-auto" /><span className="hidden text-xs uppercase tracking-[0.2em] text-white/50 sm:block">Painel administrativo</span></div>
          <div className="flex items-center gap-2">
            <Link href="/" target="_blank" className="hidden items-center gap-1 rounded-full px-3 py-2 text-sm text-white/70 hover:text-white sm:flex"><ExternalLink size={15} />Ver site</Link>
            <button onClick={() => getSupabase()!.auth.signOut()} className="flex items-center gap-1 rounded-full border border-white/15 px-3 py-2 text-sm hover:border-brand"><LogOut size={15} />Sair</button>
          </div>
        </div>
      </header>
      <div className="container-x grid gap-8 py-8 lg:grid-cols-[220px_1fr]">
        <nav className="flex gap-2 overflow-x-auto lg:flex-col">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${tab === t.id ? "bg-navy text-white shadow-card" : "text-graphite/70 hover:bg-white"}`}>
              <t.icon size={18} className={tab === t.id ? "text-brand" : ""} />{t.label}
            </button>
          ))}
          <SeedButton />
        </nav>
        <section>
          <h1 className="mb-6 font-display text-2xl font-bold">{TABS.find((t) => t.id === tab)?.label}</h1>
          {tab === "quotes" && <Quotes />}
          {tab === "products" && <Crud key="p" table="products" fields={productFields} defaults={{ for_sale: true, for_rent: false, published: true, features: [], applications: [], images: [], art: "dry20", sort: 0 }} />}
          {tab === "projects" && <Crud key="pr" table="projects" titleKey="title" defaults={{ images: [], published: true, art: "comercial", sort: 0 }} fields={[
            { key: "title", label: "Título", type: "text", required: true, list: true },
            { key: "slug", label: "Slug", type: "text" },
            { key: "type", label: "Tipo de projeto (filtro)", type: "text", required: true, list: true, help: "Ex.: Lanchonete, Escritório, Barbearia..." },
            { key: "summary", label: "Resumo", type: "textarea" },
            { key: "description", label: "Descrição (visualização ampliada)", type: "textarea" },
            { key: "images", label: "Fotografias", type: "images", list: true },
            { key: "art", label: "Ilustração provisória", type: "select", options: ART_OPTIONS },
            { key: "published", label: "Publicado", type: "bool", list: true },
            { key: "sort", label: "Ordem", type: "number", list: true },
          ]} />}
          {tab === "gallery" && <Crud key="g" table="gallery" titleKey="title" defaults={{ category: "Entregas", sort: 0 }} fields={[
            { key: "title", label: "Título", type: "text", required: true, list: true },
            { key: "category", label: "Categoria (filtro)", type: "text", required: true, list: true, help: "Ex.: Entregas, Projetos, Containers" },
            { key: "image", label: "Fotografia", type: "image", list: true },
            { key: "art", label: "Ilustração (se não houver foto)", type: "select", options: ART_OPTIONS },
            { key: "sort", label: "Ordem", type: "number", list: true },
          ]} />}
          {tab === "categories" && <Crud key="c" table="categories" defaults={{ group: "tradicional", sort: 0 }} fields={[
            { key: "name", label: "Nome", type: "text", required: true, list: true },
            { key: "slug", label: "Slug", type: "text", list: true },
            { key: "group", label: "Grupo", type: "select", required: true, list: true, options: [{ value: "tradicional", label: "Containers tradicionais" }, { value: "personalizado", label: "Containers personalizados" }] },
            { key: "sort", label: "Ordem", type: "number", list: true },
          ]} />}
          {tab === "cities" && <Crud key="ci" table="cities" order="name" defaults={{}} fields={[
            { key: "name", label: "Cidade", type: "text", required: true, list: true },
            { key: "state", label: "UF", type: "text", required: true, list: true },
            { key: "lat", label: "Latitude", type: "number", required: true, list: true, help: "Clique com o botão direito no Google Maps para copiar as coordenadas." },
            { key: "lng", label: "Longitude", type: "number", required: true, list: true },
            { key: "note", label: "Observação (opcional)", type: "text" },
          ]} />}
          {tab === "stats" && (
            <>
              <p className="mb-4 rounded-xl bg-brand/10 px-4 py-3 text-sm text-brand-dark">Cadastre apenas números reais e verificáveis (ex.: containers entregues). A seção de indicadores só aparece no site quando houver registros.</p>
              <Crud key="s" table="stats" titleKey="label" defaults={{ sort: 0 }} fields={[
                { key: "label", label: "Descrição", type: "text", required: true, list: true },
                { key: "value", label: "Valor", type: "number", required: true, list: true },
                { key: "suffix", label: "Sufixo (ex.: +)", type: "text", list: true },
                { key: "sort", label: "Ordem", type: "number", list: true },
              ]} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function SeedButton() {
  const [busy, setBusy] = useState(false);
  async function run() {
    if (!confirm("Importar o conteúdo inicial (modelos, projetos e galeria) para as tabelas vazias?")) return;
    setBusy(true);
    const sb = getSupabase()!;
    const out: string[] = [];
    for (const [t, rows] of [["categories", seedCategories], ["products", seedProducts], ["projects", seedProjects], ["gallery", seedGallery]] as const) {
      const { count } = await sb.from(t).select("*", { count: "exact", head: true });
      if (count) { out.push(`${t}: já possui dados`); continue; }
      const { error } = await sb.from(t).insert(rows as any);
      out.push(`${t}: ${error ? error.message : "importado"}`);
    }
    setBusy(false);
    alert(out.join("\n"));
    location.reload();
  }
  return (
    <button onClick={run} disabled={busy} className="mt-4 flex shrink-0 items-center gap-3 rounded-xl border border-dashed border-navy/15 px-4 py-3 text-xs font-semibold text-graphite/60 hover:border-brand hover:text-brand">
      {busy ? <Loader2 size={16} className="animate-spin" /> : <Database size={16} />}Importar conteúdo inicial
    </button>
  );
}

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await getSupabase()!.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) setError("E-mail ou senha inválidos.");
  }
  return (
    <div className="grid min-h-screen place-items-center bg-navy px-5">
      <div className="grid-lines pointer-events-none fixed inset-0" />
      <form onSubmit={submit} className="relative w-full max-w-sm rounded-3xl bg-white p-8 shadow-lift">
        <div className="-mx-8 -mt-8 mb-6 flex justify-center rounded-t-3xl bg-navy py-6"><Logo className="h-16 w-auto" link={false} /></div>
        <h1 className="font-display text-xl font-bold">Painel administrativo</h1>
        <p className="mt-1 text-sm text-graphite/60">Acesse para gerenciar o conteúdo do site.</p>
        <label className="label mt-6" htmlFor="email">E-mail</label>
        <input id="email" type="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
        <label className="label mt-4" htmlFor="password">Senha</label>
        <input id="password" type="password" className="field" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        <button disabled={busy} className="btn-primary mt-6 w-full">{busy && <Loader2 size={16} className="animate-spin" />}Entrar</button>
      </form>
    </div>
  );
}

function Setup() {
  return (
    <Center>
      <div className="max-w-xl rounded-3xl bg-white p-8 shadow-lift">
        <h1 className="font-display text-2xl font-bold">Configure o Supabase</h1>
        <p className="mt-3 text-graphite/70">O painel precisa de um projeto Supabase para armazenar containers, projetos, fotos e orçamentos.</p>
        <ol className="mt-5 list-decimal space-y-2 pl-5 text-sm text-graphite/80">
          <li>Crie um projeto em supabase.com.</li>
          <li>No SQL Editor, execute o arquivo <code>supabase/schema.sql</code>.</li>
          <li>Crie o usuário administrador em Authentication &gt; Users e libere-o com o INSERT no final do schema.</li>
          <li>Defina <code>NEXT_PUBLIC_SUPABASE_URL</code> e <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> no arquivo <code>.env.local</code> (ou na hospedagem) e reinicie.</li>
        </ol>
        <p className="mt-5 text-sm text-graphite/60">Enquanto isso, o site funciona com o conteúdo inicial e os orçamentos são direcionados ao WhatsApp.</p>
      </div>
    </Center>
  );
}

function Center({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-screen flex-col items-center justify-center bg-cloud p-6">{children}</div>;
}
