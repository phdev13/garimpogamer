import { relations } from 'drizzle-orm';
import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const sources = sqliteTable('sources', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  url: text('url'),
  isActive: integer('is_active', { mode: 'boolean' }).default(true),
  createdAt: integer('created_at', { mode: 'timestamp' }),
  updatedAt: integer('updated_at', { mode: 'timestamp' }),
});

export const stores = sqliteTable('stores', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  websiteUrl: text('website_url'),
  logoUrl: text('logo_url'),
  isActive: integer('is_active', { mode: 'boolean' }).default(true),
  createdAt: integer('created_at', { mode: 'timestamp' }),
  updatedAt: integer('updated_at', { mode: 'timestamp' }),
});

export const games = sqliteTable('games', {
  id: text('id').primaryKey(), // uuid
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  description: text('description'),
  coverImageUrl: text('cover_image_url'),
  releaseDate: text('release_date'),
  developer: text('developer'),
  publisher: text('publisher'),
  rating: real('rating'),
  isActive: integer('is_active', { mode: 'boolean' }).default(true),
  createdAt: integer('created_at', { mode: 'timestamp' }),
  updatedAt: integer('updated_at', { mode: 'timestamp' }),
});

export const deals = sqliteTable('deals', {
  id: text('id').primaryKey(),
  gameId: text('game_id').references(() => games.id).notNull(),
  storeId: text('store_id').references(() => stores.id).notNull(),
  storeUrl: text('store_url'),
  originalPrice: real('original_price'),
  currentPrice: real('current_price'),
  discountPercent: integer('discount_percent'),
  currency: text('currency').default('BRL'),
  startsAt: integer('starts_at', { mode: 'timestamp' }),
  endsAt: integer('ends_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }),
  updatedAt: integer('updated_at', { mode: 'timestamp' }),
});

export const freeGames = sqliteTable('free_games', {
  id: text('id').primaryKey(),
  gameId: text('game_id').references(() => games.id).notNull(),
  storeId: text('store_id').references(() => stores.id).notNull(),
  storeUrl: text('store_url'),
  startsAt: integer('starts_at', { mode: 'timestamp' }),
  endsAt: integer('ends_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }),
  updatedAt: integer('updated_at', { mode: 'timestamp' }),
});

export const demos = sqliteTable('demos', {
  id: text('id').primaryKey(),
  gameId: text('game_id').references(() => games.id).notNull(),
  storeId: text('store_id').references(() => stores.id).notNull(),
  storeUrl: text('store_url'),
  createdAt: integer('created_at', { mode: 'timestamp' }),
  updatedAt: integer('updated_at', { mode: 'timestamp' }),
});

export const platforms = sqliteTable('platforms', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
});

export const gamePlatforms = sqliteTable('game_platforms', {
  gameId: text('game_id').references(() => games.id).notNull(),
  platformId: text('platform_id').references(() => platforms.id).notNull(),
});

export const tags = sqliteTable('tags', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
});

export const gameTags = sqliteTable('game_tags', {
  gameId: text('game_id').references(() => games.id).notNull(),
  tagId: text('tag_id').references(() => tags.id).notNull(),
});

export const screenshots = sqliteTable('screenshots', {
  id: text('id').primaryKey(),
  gameId: text('game_id').references(() => games.id).notNull(),
  url: text('url').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }),
});

export const trailers = sqliteTable('trailers', {
  id: text('id').primaryKey(),
  gameId: text('game_id').references(() => games.id).notNull(),
  url: text('url').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }),
});

export const syncLogs = sqliteTable('sync_logs', {
  id: text('id').primaryKey(),
  sourceId: text('source_id').references(() => sources.id),
  type: text('type').notNull(), // deals, free_games, demos
  status: text('status').notNull(), // success, failed
  startedAt: integer('started_at', { mode: 'timestamp' }),
  finishedAt: integer('finished_at', { mode: 'timestamp' }),
  itemsProcessed: integer('items_processed'),
  errorMessage: text('error_message'),
});

export const collectionErrors = sqliteTable('collection_errors', {
  id: text('id').primaryKey(),
  syncLogId: text('sync_log_id').references(() => syncLogs.id),
  errorMessage: text('error_message'),
  rawPayload: text('raw_payload'), // JSON
  createdAt: integer('created_at', { mode: 'timestamp' }),
});

// Relations
export const gamesRelations = relations(games, ({ many }) => ({
  deals: many(deals),
  freeGames: many(freeGames),
  demos: many(demos),
  screenshots: many(screenshots),
  trailers: many(trailers),
  platforms: many(gamePlatforms),
  tags: many(gameTags),
}));

export const dealsRelations = relations(deals, ({ one }) => ({
  game: one(games, { fields: [deals.gameId], references: [games.id] }),
  store: one(stores, { fields: [deals.storeId], references: [stores.id] }),
}));

export const freeGamesRelations = relations(freeGames, ({ one }) => ({
  game: one(games, { fields: [freeGames.gameId], references: [games.id] }),
  store: one(stores, { fields: [freeGames.storeId], references: [stores.id] }),
}));

export const demosRelations = relations(demos, ({ one }) => ({
  game: one(games, { fields: [demos.gameId], references: [games.id] }),
  store: one(stores, { fields: [demos.storeId], references: [stores.id] }),
}));
