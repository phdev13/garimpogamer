# Game Details Engine — Arquitetura da Camada de Detalhes do GarimpoGamer

## 1. Visão geral

O GarimpoGamer hoje possui um único domínio central de dados que chamamos informalmente de `Game`.
Esse objeto é usado para tudo: home, catálogo, ofertas, busca e página de detalhes.

Isso funciona em um primeiro momento, mas limita a evolução da plataforma.
A página `/jogo/[slug]` precisa de um modelo diferente, muito mais rico e especializado.

O objetivo deste documento é definir o novo domínio do GarimpoGamer:

- `Catalog Engine` → motor atual de listagem
- `Game Details Engine` → motor exclusivo de páginas de detalhes

O `Game Details Engine` deve ser um contrato claro entre:

- providers (CheapShark, Steam, RAWG, Wikidata e futuros)
- motores de persistência e cache
- API interna
- camada de renderização do Next.js

Este documento cobre:

- modelos de dados especializados
- o ciclo de vida de um jogo de detalhes
- responsabilidade de cada provider
- cache e enriquecimento incremental
- contrato de `getGamePageData(slug)`
- estrutura da página de jogo

## 2. Problema atual

Atualmente o domínio do projeto está basicamente assim:

```
Game
```

Esse objeto tenta representar:

- jogo
- oferta
- mídia
- requisitos
- avaliações
- SEO
- home
- catálogo
- busca

Isso gera vários problemas:

- objeto inchado e sem foco
- falta de diferenciação entre apresentação e dados
- acoplamento forte entre catálogo e página de detalhe
- manutenção difícil
- paginação e cache ineficientes
- SEO pobre em detalhes

A solução é criar um novo domínio específico para páginas de detalhe: o `Game Details Engine`.

## 3. Domínios separados

### 3.1 Catalog Engine

Responsável por:

- lista de jogos
- jogos em destaque
- promoções
- filtros básicos
- busca local rápida
- home e páginas de catálogo

Produz essencialmente:

- `GameSummary`

### 3.2 Game Details Engine

Responsável por:

- página de detalhe `/jogo/[slug]`
- dados ricos do jogo
- ofertas oficiais
- avaliações agregadas
- mídia completa
- requisitos completos
- SEO específico
- descoberta e recomendações
- atualizações incrementais em background

Produz:

- `GamePageData`

## 4. Modelos especializados

O `Game Details Engine` deve ser composto por vários modelos independentes.

### 4.1 GameSummary

Usado por catalog, home, busca e listagens.
Campos principais:

- id
- slug
- title
- shortDescription
- coverUrl
- heroImageUrl
- price
- currentPrice
- originalPrice
- discountPercent
- store
- platform
- genres
- tags
- rating
- releaseDate
- badgeLabel
- badgeType
- isFree
- isNew
- isLowSpec
- isIndie
- sourceType

Esse é o payload leve que continua alimentando a UI de catálogo.

### 4.2 GameProfile

Entidade principal do `Game Details Engine`.

Campos sugeridos:

- id
- slug
- title
- subtitle / slogan
- description
- shortDescription
- franchise
- series
- engine
- status
- releaseDate
- originalReleaseDate
- type (game, dlc, expansion)
- ageRating
- developers[]
- publishers[]
- platforms[]
- genres[]
- themes[]
- modes[]
- perspectives[]
- categories[]
- tags[]
- languages
- audioLanguages
- subtitleLanguages
- platformsDetailed
- externalIds
- ratingsSummary
- metadataSources
- contentWarnings
- storeAvailability

### 4.3 GameMedia

Campos sugeridos:

- hero
- cover
- logo
- screenshots[]
- artworks[]
- wallpapers[]
- videos[]
- trailers[]
- gifs[]
- featuredMedia[]

Cada item deve ter tipo, fonte e prioridade.

### 4.4 GameRequirements

Campos sugeridos:

- minimum
- recommended
- steamDeck
- controller
- vr
- rayTracing
- dlss
- fsr
- xess
- directX
- cpu
- gpu
- ram
- storage
- os
- notes
- source

### 4.5 GameOffer

Campos sugeridos:

- id
- gameId
- store
- storeSlug
- storeLogoUrl
- currentPrice
- originalPrice
- discountPercent
- priceCurrency
- priceHistory[]
- availability
- availabilityRegion
- url
- affiliateUrl
- couponCode
- couponLabel
- lastUpdated
- isFree
- isOnSale
- savings
- sourceName
- sourceIds
- merchantRating
- dealRating
- officialUrl

Uma página de detalhe de jogo deve exibir múltiplas ofertas e comparações.

### 4.6 GameRating

Campos sugeridos:

- source
- score
- maxScore
- reviewCount
- url
- type (critic, user, aggregated)
- lastUpdated

### 4.7 GameSEO

Campos sugeridos:

- title
- description
- keywords[]
- canonical
- openGraph
- twitterCard
- jsonLd
- breadcrumb
- faq
- alternateLanguages
- robots

### 4.8 GameCommunity

Campos sugeridos:

- reviews[]
- comments[]
- forumUrl
- lists[]
- favoritesCount
- communityRating
- recommendations
- activities

Essa parte pode ser leve no início, mas o modelo deve estar preparado.

### 4.9 GamePageData

O objeto de retorno da página deve ser composto:

```
GamePageData {
  profile: GameProfile
  media: GameMedia
  offers: GameOffer[]
  ratings: GameRating[]
  requirements: GameRequirements
  supportedFeatures: string[]
  languages: {
    interface: string[]
    audio: string[]
    subtitles: string[]
  }
  developers: string[]
  publishers: string[]
  franchise: string
  collections: string[]
  achievements: any[]
  dlcs: any[]
  editions: any[]
  similarGames: GameSummary[]
  relatedGames: GameSummary[]
  priceHistory: any[]
  seo: GameSEO
  breadcrumbs: any[]
  faq: any[]
  community: GameCommunity
}
```

Cada campo é um domínio específico, não um grande plano único.

## 5. Responsabilidade de cada provider

### 5.1 CheapShark

Responsável por:

- ofertas de preço
- preço atual e preço original
- desconto
- id da loja/deal
- URL de compra / affiliate
- disponibilidade de oferta
- histórico do deal (se disponível)
- rating da oferta (`dealRating`)
- correspondência de loja

Dados que já existem e devem ser usados melhor:

- `metacriticLink`
- `steamRatingText`
- `steamRatingPercent`
- `steamRatingCount`
- `dealRating`
- `lastChange`
- `isOnSale`

### 5.2 Steam

Responsável por:

- descrição longa e curta
- screenshots e vídeos
- hero e header
- plataformas detalhadas
- categorias que representam recursos (Steam Deck, VR, Remote Play, Achievements, Cloud Saves)
- desenvolvedores e publishers reais
- requisitos técnicos
- release date oficial do Steam
- tipos de conteúdo, produtos e DLC
- trailers múltiplos
- suporte de idioma e localização

Dados que existem e devem ser aproveitados:

- `categories`
- `movies`
- `genres`
- `platforms`
- `release_date`
- `developers`
- `publishers`
- `pc_requirements`
- `background_raw`, `header_image`

### 5.3 RAWG

Responsável por:

- metadados de catálogo
- taxonomia de gêneros, tags e temas
- ratings agregados e metacritic
- plataforma e loja universal
- imagens adicionais
- dados semânticos do game

Dados que podem ser extraídos:

- `tags`
- `metacritic`
- `genres`
- `platforms`
- `stores` (potencial)
- `rating`

No atual estado, apenas o endpoint de lista é usado.
Deve-se usar também o endpoint de detalhes do RAWG para enriquecer o perfil.

### 5.4 Wikidata

Responsável por:

- semântica de franquia e série
- engine e desenvolvedora
- modos de jogo, temas e plataformas adicionais
- classificações e datas de lançamento complementares
- imagens e links oficiais
- estatísticas históricas e relacionamentos

Dados que podem ser extraídos:

- `P31`, `P136`, `P178`, `P123`, `P577`, `P18`, `P179`, `P495` etc.

Wikidata deve ser o fallback semântico e não apenas uma busca extra.

## 6. Ciclo de vida do Game Details Engine

### 6.1 Descoberta

O jogo pode ser descoberto por:

- CheapShark deal
- RAWG popular
- busca interna
- slug de página existente

Quando um jogo é identificado, ele entra no pipeline de detalhe.

### 6.2 Persistência

Idealmente, o `Game Details Engine` deve gravar perfis enriquecidos em uma base persistente.
A persistência deve ser usada para:

- reduzir chamada de API em tempo real
- permitir renderização imediata
- habilitar updates incrementais
- servir como cache de fonte primária

### 6.3 Renderização imediata

Ao abrir `/jogo/[slug]`:

1. buscar `GamePageData` persistido no banco ou cache
2. se existir, renderizar imediatamente
3. se não existir, gerar `GamePageData` com disponibilidade mínima e salvar
4. devolver página ao usuário rapidamente

A página deve escolher o melhor conteúdo disponível imediatamente e não esperar pelo enriquecimento completo.

### 6.4 Enriquecimento incremental

Após a renderização inicial, o sistema deve atualizar o perfil em background:

- comparação de dados atuais com provider
- rechecagem apenas de campos faltantes ou desatualizados
- revalidação de ofertas e preços
- atualização de mídia
- atualização de SEO

Esse fluxo é vital para reduzir TTFB e evitar timeouts de requisição.

### 6.5 Atualização contínua

O enriquecimento incremental deve acontecer em jobs periódicos ou eventos:

- novo deal CheapShark
- atualização SteamDetails
- mudança de preço
- enrichments RAWG/Wikidata

O pipeline de atualização pode ser:

- discovery → persistência básica → renderização
- background job → Steam
- background job → CheapShark
- background job → RAWG
- background job → Wikidata
- unify / merge → persistência

## 7. Contrato `getGamePageData(slug)`

### 7.1 Responsabilidade

`getGamePageData(slug)` deve ser a função única que a página chama.
Ela deve entregar:

- `profile`
- `media`
- `offers`
- `ratings`
- `requirements`
- `supportedFeatures`
- `languages`
- `developers`
- `publishers`
- `franchise`
- `collections`
- `achievements`
- `dlcs`
- `editions`
- `similarGames`
- `relatedGames`
- `priceHistory`
- `seo`
- `breadcrumbs`
- `faq`
- `community`

A página não deve precisar de lógica adicional para montar esses dados.

### 7.2 Formato de retorno sugerido

```
interface GamePageData {
  profile: GameProfile;
  media: GameMedia;
  offers: GameOffer[];
  ratings: GameRating[];
  requirements: GameRequirements;
  supportedFeatures: string[];
  languages: {
    interface: string[];
    audio: string[];
    subtitles: string[];
  };
  developers: string[];
  publishers: string[];
  franchise?: string;
  collections: string[];
  achievements: any[];
  dlcs: any[];
  editions: any[];
  similarGames: GameSummary[];
  relatedGames: GameSummary[];
  priceHistory: any[];
  seo: GameSEO;
  breadcrumbs: any[];
  faq: any[];
  community: GameCommunity;
}
```

### 7.3 Interface mínima para `getGamePageData`

`getGamePageData` deve encapsular:

- busca de `GameProfile` por slug
- fallback por IDs externos
- merge de providers
- carregamento de ofertas na melhor ordem
- construção de `GameSEO`
- geração de `breadcrumbs` e `faq`
- lista de `similarGames` e `relatedGames`

Isso permite que a página de detalhe faça apenas:

```
const page = await getGamePageData(slug);
return <GameDetailPage data={page} />;
```

## 8. Estrutura ideal da página `/jogo/[slug]`

A página deve ser um server component que:

1. chama `getGamePageData(slug)` no servidor
2. usa `generateMetadata({ params })` com `data.seo`
3. renderiza os blocos de conteúdo com `page.profile`, `page.media`, `page.offers` etc.
4. delega interatividade para componentes client only mínimos:
   - lightbox
   - favoritos
   - eventos de analytics

### 8.1 Blocos sugeridos

- Breadcrumb + hero principal
- Título, subtítulo, badges e status
- Price spotlight / melhor oferta
- Mídia principal (hero + trailer)
- Destaques principais
- Seção de ofertas oficiais
- Descrição longa + bullets de features
- Requisitos detalhados
- Idiomas e localização
- Ratings e reviews de fontes
- Mídia adicional (screenshots, artworks, vídeos)
- DLCs / expansões / edições
- Jogos semelhantes / relacionados / mesmos temas
- FAQ
- Community / comentários / ações
- SEO markup JSON-LD

### 8.2 Separação de responsabilidades

A UI deve ficar com:

- apresentação
- layout
- interações do usuário
- animações leves
- acessibilidade

A camada de dados deve ficar com:

- enriquecimento
- merge de providers
- cache
- persistência
- fallback
- SEO data

## 9. Cache e invalidação

### 9.1 Cache por domínio

Não use apenas um cache monolítico para todo catálogo.
Cache granular deve incluir:

- `gameSummary:slug`
- `gamePageData:slug`
- `gameOffers:gameId`
- `gameMedia:gameId`
- `gameRatings:gameId`
- `gameSeo:gameId`
- `provider:steam:appId`
- `provider:rawg:gameId`
- `provider:wikidata:itemId`
- `provider:cheapshark:dealId`
- `search:query`

### 9.2 Regras de invalidação

- se o preço mudar, invalidar `gameOffers` e `gamePageData`
- se `SteamDetails` mudar, invalidar `gameProfile`, `gameMedia`, `gameRequirements`
- se `RAWG` mudar, invalidar `gameProfile` e `ratings`
- se `Wikidata` mudar, invalidar `gameProfile`
- se a página for acessada e os dados estiverem idosos, renderize e agende atualização

### 9.3 Enriquecimento assíncrono

O sistema deve preferir:

- render first, enrich later
- usar dados condicionais quando necessário
- retornar seções básicas imediatamente
- preencher o restante em background

Esse fluxo reduz riscos de timeout e melhora TTFB.

### 9.4 Persistência x cache

A base de dados deve ser a fonte primária de verdade para `GamePageData`.
O cache é um acelerador.

Se a persistência ainda não estiver pronta, pelo menos `getGamePageData` deve usar um cache de `gamePageData:slug` e um cache de provider separado.

## 10. Mapeamento de campos por provider

### 10.1 CheapShark

Campos que devem alimentar `GameOffer`:

- `dealID` → id da oferta
- `storeID` → store id
- `gameID` → link com perfil do jogo
- `salePrice` / `normalPrice` → preço atual e original
- `savings` → discountPercent
- `metacriticLink` → URL de avaliação externa
- `steamRatingPercent` / `steamRatingCount` → score e review count
- `steamAppID` → externalIds.steam
- `releaseDate` / `lastChange` → timestamps de oferta
- `dealRating` → qualidade da oferta
- `thumb` → imagem de oferta / thumbnail

### 10.2 Steam

Campos que devem alimentar `GameProfile`, `GameMedia`, `GameRequirements`, `supportedFeatures`:

- `name` → title
- `short_description` → shortDescription
- `detailed_description` → description
- `header_image`, `background_raw` → hero, cover
- `screenshots` → screenshots
- `movies` → trailers/videos
- `genres` → genres
- `categories` → supportedFeatures / modes / themes
- `platforms` → platformsDetailed
- `release_date` → releaseDate
- `developers` / `publishers` → developers / publishers
- `pc_requirements` → requirements

### 10.3 RAWG

Campos que devem alimentar `GameProfile`, `ratings`, `media`:

- `name` → title
- `metacritic` → ratings (Metacritic source)
- `rating` → ratings
- `genres` → genres
- `platforms` → platforms
- `tags` → tags
- `background_image` → media

### 10.4 Wikidata

Campos que devem alimentar `GameProfile` e `franchise`:

- título oficial
- data de lançamento
- gênero/tags
- imagem/Cover
- franquia/série
- desenvolvedor/publisher
- engine/tema/modo/plataforma
- classificações e status

## 11. Enriquecimento incremental

### 11.1 Fluxo recomendado

1. descobrir jogo e criar `GameProfile` básico
2. persistir perfil com dados mínimos
3. renderizar página imediatamente
4. disparar job incremental para:
   - buscar Steam details
   - buscar CheapShark offers
   - buscar RAWG metadata
   - buscar Wikidata semântica
5. mergear dados e persistir novamente
6. revalidar cache e página

### 11.2 Critérios de atualização

Atualize se:

- não existe perfil completo
- dados críticos estão faltando
- o tempo desde a última atualização passou do limite
- a fonte externa mudou
- o usuário acessou a página e os dados estão desatualizados

### 11.3 Dados prioritários para enrich

1. `profile.description`
2. `media.hero` / `cover` / `screenshots`
3. `offers` e preço
4. `requirements`
5. `ratings`
6. `languages`
7. `franchise` / `series`
8. `dlcs` / `editions`
9. `seo`

## 12. Contrato com o Catalog Engine

O `Catalog Engine` deve continuar produzindo `GameSummary` para listagens.

O `Game Details Engine` deve consumir esses dados como ponto de entrada, mas não ser obrigado a reusar o modelo inteiro.

Ou seja:

- `Catalog Engine` → resultados leves e rápidos
- `Game Details Engine` → dados ricos e profundos

A transição deve ser feita assim:

1. manter `getCentralCatalog()` para home/catálogo
2. criar `getGamePageData(slug)` para detalhes
3. permitir que `getGamePageData` use `GameSummary` como fallback
4. evoluir `catalog.ts` para um orquestrador de fontes, não mais para a página de detalhe exclusiva

## 13. Proposta de módulo/arquivo

Sugerido:

- `lib/server/catalog.ts`
  - `getCentralCatalog()`
  - `getCentralHomeData()`
  - `searchCentralGames()`
- `lib/server/game-details.ts`
  - `getGamePageData(slug)`
  - `buildGameProfile()`
  - `buildGameMedia()`
  - `buildGameRequirements()`
  - `buildGameOffers()`
  - `buildGameSeo()`
  - `buildGameBreadcrumbs()`
  - `mergeProviderData()`
- `lib/types.ts`
  - `GameSummary`
  - `GameProfile`
  - `GameMedia`
  - `GameOffer`
  - `GameRequirements`
  - `GameRating`
  - `GameSEO`
  - `GamePageData`
- `app/api/[[...route]]/route.ts`
  - `GET /api/games/:slug`
  - `GET /api/games/:slug/offers`
  - `GET /api/games/:slug/seo`
  - `GET /api/games/:slug/related`
- `app/jogo/[slug]/page.tsx`
  - server component renderizando `GamePageData`
- `scripts/cron.ts` ou `src/server/jobs/*`
  - jobs de enriquecimento incremental

## 14. Mudança de nome e impacto

### 14.1 Renomear `Game`

O nome `Game` é genérico demais e deve ser dividido.

Proposta:

- `GameSummary` para catálogo e listagens
- `GameProfile` para página de detalhes

### 14.2 Impacto no código atual

- `GameSummary` pode ser um subconjunto de `GameProfile`
- os componentes de listagem continuam usando `GameSummary`
- a página de detalhes migra para `GamePageData`
- `catalog.ts` permanece como orquestrador, mas não carrega mais o payload completo da página de detalhes diretamente

## 15. Backlog inicial de implementação

### Fase 1: definição do domínio e tipos

- criar `GameSummary`, `GameProfile`, `GameMedia`, `GameOffer`, `GameRequirements`, `GameRating`, `GameSEO`, `GameCommunity`, `GamePageData`
- atualize `lib/types.ts`
- documente o novo domínio

### Fase 2: arquitetura do `Game Details Engine`

- criar `lib/server/game-details.ts`
- implementar contrato de `getGamePageData(slug)`
- manter `catalog.ts` como `Catalog Engine`
- mapear providers

### Fase 3: página de detalhe como server component

- transformar `app/jogo/[slug]/page.tsx`
- usar `generateMetadata` e JSON-LD
- consumir `GamePageData`
- manter interatividade como cliente apenas quando necessário

### Fase 4: enriquecimento incremental

- implementar jobs de refresh
- usar cache granular
- persistência de perfis e ofertas
- fallback rápido + background update

### Fase 5: otimização e SEO avançado

- schema `Offer`, `AggregateRating`, `BreadcrumbList`, `VideoObject`
- seção de FAQ
- discovery e recommendations
- performance e lazy load

## 16. Por que isso é essencial?

Sem essa separação, o GarimpoGamer continuará com:

- páginas de detalhe sem profundidade
- catálogo que é sobrecarregado com campos desnecessários
- alto custo de manutenção
- dificuldade de escalar para ofertas múltiplas e SEO
- arquitetura frágil que se quebra quando novos providers são adicionados

Com o `Game Details Engine`, a página de jogo deixa de ser um derivado simples do catálogo e vira um produto autônomo.
Ela pode crescer de forma ordenada e escalável.

## 17. Conclusão

A proposta aqui não é apenas refatorar `catalog.ts`.
É criar um segundo domínio dentro do GarimpoGamer.

O `Catalog Engine` continua existindo e servindo browse/search.
O `Game Details Engine` nasce como motor especializado para `/jogo/[slug]`.

A página deve entrar no nível de detalhe de Steam/IGDB/RAVG/Epic/GOG, mas fazendo isso com uma arquitetura própria e enxuta:

- `GameSummary` para listagens
- `GamePageData` para detalhe
- `getGamePageData(slug)` como contrato único
- enriquecimento incremental
- cache segmentado
- persistência verdadeiramente integrada
- providers mapeados com responsabilidade clara

Com isso, o GarimpoGamer poderá entregar uma página de jogo extremamente rica e sustentável.