# Nexora — Ideias em Soluções Reais

Plataforma interna da Nexora: clientes, serviços entregues, inteligência comercial por segmento, equipe e relatórios. É de uso exclusivo da equipe; não há cadastro público.

## Stack

- **Next.js 15** (App Router), **React 19**, **TypeScript**
- **Tailwind CSS v4**, **Framer Motion**, **Lucide**
- **PostgreSQL** (Neon em produção) com **Drizzle ORM** e migrações versionadas em `drizzle/`
- Autenticação própria: sessão em cookie `httpOnly` com token aleatório (só o hash SHA-256 fica no banco), senhas com bcrypt e limite de tentativas no login
- Anexos guardados no próprio Postgres (`bytea`, até 10 MB por arquivo), com o acesso validado a cada download
- Validação no servidor com **Zod** em todas as rotas de API
- Exportação em **PDF** (jsPDF + AutoTable) e **CSV**
- IA opcional (**Claude API**) no Diagnóstico Comercial

## Módulos

| Rota | O que faz |
|---|---|
| `/dashboard` | KPIs, metas, gráficos, ranking, serviços que pedem atenção e atividade recente; filtros por período e visão equipe/individual |
| `/clientes` | CRUD com busca e filtros; perfil com linha do tempo, interações, observações e serviços |
| `/servicos` | Registro de entregas, Kanban com arrastar e soltar, lista, filtros, detalhe com comentários, anexos e histórico |
| `/ferramentas` | Central de Inteligência Comercial: segmentos com 11 seções (dores, roteiros, objeções…) e Diagnóstico Comercial |
| `/estrategias` | Biblioteca de abordagens por canal: copiar, abrir no WhatsApp, favoritos e modelos pessoais ou compartilhados |
| `/equipe` | Membros, desempenho, metas individuais, perfis de acesso e permissões |
| `/relatorios` | Relatórios por período, colaborador e categoria, exportáveis em PDF e CSV |
| `/configuracoes` | Perfil e foto, senha, metas da equipe, catálogo de serviços e status das integrações |

Atalhos: `⌘K` ou `/` abre a busca global, `G` + letra navega, `N C` cria um cliente, `N S` registra um serviço, `[` recolhe o menu e `?` mostra a ajuda.

## Como rodar

```bash
cp .env.example .env        # preencha DATABASE_URL e o administrador inicial
npm install
npm run db:setup            # aplica as migrações e cria o admin, o catálogo, os segmentos e os modelos
npm run dev                 # http://localhost:3000
```

No **Neon**, use a connection string *pooled* (`...-pooler...`). O cliente detecta o pooler e desativa os prepared statements automaticamente.

### Dados de demonstração (opcional)

```bash
npm run db:seed:demo            # 4 colaboradores, 28 clientes, ~50 serviços, interações
npx tsx scripts/seed-demo.ts --remove   # remove tudo o que o demo criou
```

Os usuários de demonstração usam o domínio `@demo.nexora.local` e a senha `demo12345`. Não rode o demo em produção.

### Scripts

| Script | Descrição |
|---|---|
| `npm run dev` / `build` / `start` | Desenvolvimento, build e produção |
| `npm run typecheck` | Verificação de tipos |
| `npm test` | Testes do motor de diagnóstico e do gerador de CSV |
| `npm run db:generate` | Gera uma nova migração após alterar `src/db/schema.ts` |
| `npm run db:migrate` | Aplica as migrações pendentes |
| `npm run db:seed` | Dados base (idempotente: pode rodar de novo) |

## Permissões

São dois perfis padrão, **Administrador** e **Colaborador**, e é possível criar outros em *Equipe → Perfis e permissões*. Cada rota de API verifica a permissão no servidor. Sem `clients.view_all` ou `services.view_all`, o colaborador vê apenas os registros que criou ou pelos quais responde. O perfil Administrador mantém sempre todas as permissões, e a plataforma não permite desativar ou rebaixar o último administrador ativo.

## Diagnóstico Comercial e IA

O diagnóstico funciona sempre com o **motor de regras** (`src/lib/diagnostic.ts`): sinais observados, objetivo e conteúdo do segmento geram problemas, oportunidades, serviços priorizados, abordagem e argumentos.

Para habilitar o modo **IA**, defina `ANTHROPIC_API_KEY` no servidor e reinicie a aplicação. A chamada usa saída estruturada validada pelo mesmo schema do motor de regras, e o modelo só pode recomendar serviços do catálogo. Sem a chave, a opção aparece como “não configurada” e nenhuma integração é simulada.

## Gráficos e cores

A paleta categórica (`CATEGORICAL` em `src/lib/constants.ts`) foi validada para daltonismo e contraste sobre a superfície escura `#0A0D0B`. O verde da marca `#00E676` é usado em séries únicas, e cada categoria de serviço mantém a própria cor em todos os gráficos.
