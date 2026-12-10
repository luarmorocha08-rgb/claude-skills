-- =========================================================
-- Infinity Containers — esquema do banco (Supabase / Postgres)
-- Execute no SQL Editor do Supabase. Depois, crie o usuário
-- administrador em Authentication > Users e rode o INSERT
-- no final deste arquivo com o e-mail dele.
-- =========================================================

create extension if not exists "pgcrypto";

-- Administradores autorizados a editar o conteúdo
create table if not exists admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  "group" text not null check ("group" in ('tradicional','personalizado')),
  sort int default 0
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text not null references categories(slug) on update cascade,
  summary text default '',
  description text default '',
  dimensions text,
  features text[] default '{}',
  applications text[] default '{}',
  for_sale boolean default true,
  for_rent boolean default false,
  price text,
  images text[] default '{}',
  art text default 'dry20',
  published boolean default true,
  sort int default 0,
  updated_at timestamptz default now()
);

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  type text not null,
  summary text default '',
  description text default '',
  images text[] default '{}',
  art text default 'comercial',
  published boolean default true,
  sort int default 0
);

create table if not exists gallery (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Entregas',
  image text,
  art text,
  sort int default 0
);

create table if not exists cities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  state text not null,
  lat double precision not null,
  lng double precision not null,
  note text
);

create table if not exists stats (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  value int not null,
  suffix text,
  sort int default 0
);

create table if not exists quotes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  name text not null,
  phone text not null,
  email text not null,
  city text not null,
  state text not null,
  service text not null,
  model text,
  mode text not null,
  message text not null,
  status text not null default 'novo' check (status in ('novo','em atendimento','concluído','arquivado')),
  notes text
);

-- ---------- Row Level Security ----------
alter table admins enable row level security;
alter table categories enable row level security;
alter table products enable row level security;
alter table projects enable row level security;
alter table gallery enable row level security;
alter table cities enable row level security;
alter table stats enable row level security;
alter table quotes enable row level security;

create policy "admins self read" on admins for select using (user_id = auth.uid());

do $$
declare t text;
begin
  foreach t in array array['categories','products','projects','gallery','cities','stats'] loop
    execute format('create policy "public read %1$s" on %1$I for select using (true)', t);
    execute format('create policy "admin write %1$s" on %1$I for all using (is_admin()) with check (is_admin())', t);
  end loop;
end $$;

-- Orçamentos: qualquer visitante pode ENVIAR; só administradores leem/alteram.
create policy "public insert quotes" on quotes for insert with check (status = 'novo');
create policy "admin read quotes" on quotes for select using (is_admin());
create policy "admin update quotes" on quotes for update using (is_admin());
create policy "admin delete quotes" on quotes for delete using (is_admin());

-- ---------- Storage (fotografias) ----------
insert into storage.buckets (id, name, public) values ('media', 'media', true)
on conflict (id) do nothing;
create policy "public read media" on storage.objects for select using (bucket_id = 'media');
create policy "admin upload media" on storage.objects for insert with check (bucket_id = 'media' and is_admin());
create policy "admin update media" on storage.objects for update using (bucket_id = 'media' and is_admin());
create policy "admin delete media" on storage.objects for delete using (bucket_id = 'media' and is_admin());

-- ---------- Categorias iniciais ----------
insert into categories (slug, name, "group", sort) values
  ('20-dry','Container 20 Dry','tradicional',1),
  ('40-dry','Container 40 Dry','tradicional',2),
  ('high-cube','Container High Cube','tradicional',3),
  ('reefer','Container Reefer','tradicional',4),
  ('lanchonete','Lanchonete','personalizado',5),
  ('mercadinho','Mercadinho','personalizado',6),
  ('kitnet','Kitnet','personalizado',7),
  ('banheiro','Banheiro','personalizado',8),
  ('almoxarifado','Almoxarifado','personalizado',9),
  ('barbearia','Barbearia','personalizado',10),
  ('escritorio','Escritório','personalizado',11)
on conflict (slug) do nothing;

-- ---------- Libere o primeiro administrador ----------
-- insert into admins (user_id) select id from auth.users where email = 'SEU-EMAIL@exemplo.com';
