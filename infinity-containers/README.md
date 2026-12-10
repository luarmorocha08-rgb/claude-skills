# Infinity Containers — site institucional e comercial

Site em **Next.js 15 (App Router) + Tailwind CSS + Framer Motion + Supabase**, com catálogo, projetos personalizados, galeria, mapa de atendimento, formulário de orçamento e painel administrativo.

## Rodando localmente

```bash
cd infinity-containers
npm install
cp .env.example .env.local   # preencha as variáveis
npm run dev                  # http://localhost:3000
```

Sem o Supabase configurado o site funciona normalmente com o **conteúdo inicial** (`lib/seed.ts`), e o formulário de orçamento direciona o cliente ao WhatsApp com os dados já preenchidos.

## Configurando o Supabase (banco, fotos e painel)

1. Crie um projeto em [supabase.com](https://supabase.com).
2. No **SQL Editor**, execute `supabase/schema.sql` (tabelas, segurança RLS e bucket de fotos `media`).
3. Em **Authentication → Users**, crie o usuário administrador (e-mail e senha). Desative cadastros públicos em *Authentication → Providers → Email*.
4. Libere o administrador rodando no SQL Editor:
   ```sql
   insert into admins (user_id) select id from auth.users where email = 'email-do-admin@exemplo.com';
   ```
5. Copie `Project URL` e `anon public key` (Project Settings → API) para `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
6. Acesse `/admin`, entre e clique em **Importar conteúdo inicial** para popular os modelos, projetos e galeria.

### O que o painel `/admin` gerencia

| Aba | Funções |
| --- | --- |
| Orçamentos | Lista as solicitações do site, status (novo / em atendimento / concluído / arquivado), anotações internas, atalho para WhatsApp/e-mail e exportação CSV |
| Containers | Cadastrar/editar modelos, fotos (upload), descrição, dimensões, características, aplicações, preço, venda/locação, publicação e ordem |
| Projetos | Projetos personalizados com fotos, tipo (filtro) e descrição da visualização ampliada |
| Galeria | Fotos de entregas e projetos com categoria (filtro) |
| Categorias | Categorias do catálogo (tradicionais / personalizados) |
| Regiões atendidas | Cidades exibidas no mapa interativo (nome, UF, latitude, longitude) |
| Indicadores | Números reais da empresa — a seção só aparece quando houver registros |

Alterações aparecem no site em até 1 minuto (revalidação automática).

## Conteúdo que precisa ser preenchido pela empresa

Por orientação do briefing, **nada foi inventado**:

- **Preços, dimensões e especificações** estão em branco e aparecem como “Sob consulta”.
- **Cidades atendidas**: o mapa começa vazio; cadastre no painel.
- **Indicadores numéricos**: ocultos até serem cadastrados.
- **Fotografias**: enquanto não houver fotos reais, os modelos exibem ilustrações vetoriais na identidade da marca (`components/ContainerArt.tsx`). Basta enviar as fotos pelo painel.
- O logotipo usado é o original enviado (versão de Natal). Para trocar, substitua `public/img/logo-full.png`.

## Contatos configurados (`lib/site.ts`)

- WhatsApp (botão flutuante): `https://wa.me/message/CSY237UZ7Y7NH1`
- Mensagens pré-preenchidas (venda, locação, projetos, transporte, produto, região): número `+55 13 99633-2305`
- Instagram: `https://www.instagram.com/infinitycontainers/`

## Publicação

Recomendado: **Vercel** (importar o repositório, definir *Root Directory* = `infinity-containers` e as variáveis de ambiente). Defina `NEXT_PUBLIC_SITE_URL` com o domínio final para SEO, sitemap e links canônicos.

## Estrutura

```
app/                 páginas (/, /containers, /containers/[slug], /projetos-personalizados,
                     /venda-e-locacao, /transporte, /sobre-nos, /contato, /admin, /api/quote)
components/sections/ seções (Hero, Soluções, Catálogo, Projetos, Como funciona, Diferenciais,
                     Galeria, Área de atendimento, Orçamento)
components/admin/    painel administrativo
lib/                 dados, seed, validação do orçamento, constantes do site
supabase/schema.sql  banco de dados + RLS + storage
```
