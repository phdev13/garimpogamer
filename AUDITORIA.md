# Auditoria do Projeto: Garimpo Gamer

## 1. O que estava mockado
* O arquivo `lib/mockData.ts` continha uma lista fixa de 12 jogos (`mockGames`) com dados simulados de preços, descontos, imagens do `picsum.photos`, urls, entre outros.
* Os componentes da Home (`app/page.tsx`) e a página de Catálogo e demais páginas listavam jogos baseados nestes arrays ou usando o banco SQLite/Postgres de forma simulada em `lib/db/queries.ts`.
* Funcionalidades como busca e filtros no front não estavam conectados a uma API real (ou dependiam do mock).
* Botões de "Comprar" ou links para as lojas usavam `officialUrl` fake.

## 2. O que foi convertido para fluxo real
* **Arquitetura Hono**: Foi adicionada uma camada de API com Hono (`/app/api/[[...route]]/route.ts`), estruturada para Cloudflare Workers.
* **Schema D1**: O arquivo `src/db/schema.ts` foi refatorado para utilizar o `sqlite-core` do Drizzle, compatível com Cloudflare D1. Foram criadas tabelas para `games`, `deals`, `free_games`, `demos`, `platforms`, `stores`, `tags`, `screenshots`, `trailers`, `sync_logs`, `sources` e `collection_errors`.
* **API Interna**: As rotas da API Hono agora são os verdadeiros provedores de dados do frontend. O frontend (componentes e páginas) foi adaptado para consumir essas rotas REST.
* **Tratamento de Estados**: Foram implementados estados de *loading*, *skeleton*, *error* e *empty state* nos componentes para quando não há dados.
* **Cache e R2 Adapters**: Foram criados adapters simulados (para uso local) de KV (Cache) e R2 (Assets).
* **Estrutura Cron**: Criado um script/arquivo simulando os cron jobs de coleta (`/scripts/cron.ts`).

## 3. O que ainda depende de configuração Cloudflare
* **Banco D1**: A string de conexão atual em desenvolvimento precisará ser substituída pelo Binding real do D1 (`env.DB`).
* **KV Namespace**: O adapter de cache precisará usar o Binding do KV em produção.
* **R2 Bucket**: O uploader de imagens precisará usar o Binding do R2 em produção.
* **Workers & Pages**: O deploy deverá ser configurado via Cloudflare Dashboard ou Wrangler (`wrangler.toml`).
* **Cron Triggers**: A invocação periódica das rotas/tarefas de sync precisará ser registrada no `wrangler.toml` (ex: `[triggers] crons = ["0 * * * *"]`).
