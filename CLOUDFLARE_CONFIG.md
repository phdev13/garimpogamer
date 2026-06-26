# Garimpo Gamer - Cloudflare Setup

## 1. Visão Geral
Este projeto foi adaptado para rodar na stack da Cloudflare, com:
- **Cloudflare Pages**: Hospedagem do front-end Next.js.
- **Cloudflare D1**: Banco de dados relacional baseado em SQLite.
- **Cloudflare KV**: Cache distribuído para respostas de listagens e páginas.
- **Cloudflare R2**: Armazenamento de objetos para screenshots e thumbnails otimizadas.
- **Cloudflare Workers Cron Triggers**: Rotinas de atualização periódica dos preços e ofertas (Sync).

---

## 2. Configurações Futuras Necessárias (`wrangler.toml`)

Para rodar este projeto em produção na Cloudflare, você precisará configurar o `wrangler.toml` (que será lido pelo seu build pipeline ou Cloudflare dashboard) com os seguintes bindings:

```toml
name = "garimpo-gamer-api"
main = "app/api/[[...route]]/route.ts"
compatibility_date = "2024-02-18"

# 1. Banco de Dados (D1)
[[d1_databases]]
binding = "DB"
database_name = "garimpo_db"
database_id = "<your-d1-database-id>"

# 2. Cache (KV)
[[kv_namespaces]]
binding = "CACHE_KV"
id = "<your-kv-namespace-id>"

# 3. Assets (R2)
[[r2_buckets]]
binding = "ASSETS_BUCKET"
bucket_name = "garimpo-assets"

# 4. Agendamento Automático (Cron Triggers)
[triggers]
crons = [
  "0 * * * *", # Coleta de deals toda hora
  "30 * * * *", # Coleta de jogos grátis a cada hora no minuto 30
  "0 0 * * *" # Coleta de demos todos os dias meia-noite
]
```

---

## 3. Ambiente Local de Desenvolvimento

Atualmente o sistema está configurado com mock fallbacks de banco de dados e arquivos simulados, rodando em ambiente Node (`better-sqlite3`).

### Como rodar localmente com Fallback
1. Certifique-se de que no arquivo `.env.example` o `NODE_ENV="development"`.
2. O sistema de Cache (`/lib/adapters/kv.ts`) armazenará os itens em memória local.
3. O sistema de R2 (`/lib/adapters/r2.ts`) não fará uploads reais, retornará mocks.
4. O Drizzle utilizará um arquivo local SQLite (`sqlite.db`), verifique em `src/db/drizzle.config.ts`.
5. Execute as migrações no dev usando: `npx drizzle-kit generate` e `npx drizzle-kit push`.

### Como migrar do Mock para Produção
- Substitua a conexão de SQLite simples dentro de `src/db/index.ts` usando `drizzle-orm/d1` se utilizando puro Workers, ou mantenha Hono gerindo a Request caso preferir usar as APIs nativas da Cloudflare vinculadas através do objeto `env`.
- Modifique `app/api/[[...route]]/route.ts` para ler os Bindings através do contexto do Hono (`c.env`).

---

## 4. Migração e Schema

O `src/db/schema.ts` foi completamente migrado de Postgres (`pg-core`) para SQLite (`sqlite-core`), garantindo total compatibilidade com Cloudflare D1.
Tabelas disponíveis e mapeadas:
- `games`
- `deals`
- `freeGames`
- `demos`
- `platforms`, `stores`, `tags`
- `screenshots`, `trailers`
- `syncLogs`, `collectionErrors`

## 5. Rotas de API Existentes

A API roda por trás do Hono. As rotas estruturadas são:
- `GET /api/home`: Compila dados essenciais para Home de forma agrupada.
- `GET /api/games`: Lista jogos gerais ativos.
- `GET /api/games/:slug`: Detalhes de um jogo.
- `GET /api/deals`, `GET /api/free-games`, `GET /api/demos`, `GET /api/stores`, `GET /api/search`
- `POST /api/admin/sync`: Execução manual de Cron Jobs.
- `GET /api/health`: Checagem de disponibilidade e ambiente.

## 6. Jobs Cron Criados
Estão definidos em `scripts/cron.ts`:
- `syncPromotions()`
- `syncFreeGames()`
- `syncDemos()`
Eles gravam logs e erros de coleta nas tabelas `sync_logs` e `collection_errors`.
