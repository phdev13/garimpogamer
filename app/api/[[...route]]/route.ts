import { Hono } from 'hono';
import { handle } from 'hono/vercel';
import {
  findCentralGameBySlug,
  getCentralCatalog,
  getCentralHomeData,
  searchCentralGames,
} from '@/lib/server/catalog';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const app = new Hono().basePath('/api');

function errorResponse(c: any, error: unknown) {
  const message = error instanceof Error ? error.message : 'Unknown API error';
  return c.json({ error: message }, 502);
}

app.get('/health', (c) => c.json({
  status: 'ok',
  environment: process.env.NODE_ENV,
  redis: Boolean(process.env.REDIS_URL),
  sources: ['CheapShark', 'Steam Store'],
}));

app.get('/home', async (c) => {
  try {
    return c.json(await getCentralHomeData());
  } catch (error) {
    return errorResponse(c, error);
  }
});

app.get('/games', async (c) => {
  try {
    return c.json(await getCentralCatalog());
  } catch (error) {
    return errorResponse(c, error);
  }
});

app.get('/games/:slug', async (c) => {
  try {
    const game = await findCentralGameBySlug(c.req.param('slug'));
    if (!game) return c.json({ error: 'Game not found' }, 404);
    return c.json(game);
  } catch (error) {
    return errorResponse(c, error);
  }
});

app.get('/search', async (c) => {
  try {
    return c.json(await searchCentralGames(c.req.query('q')));
  } catch (error) {
    return errorResponse(c, error);
  }
});

app.get('/deals', async (c) => {
  try {
    const games = await getCentralCatalog();
    return c.json(games.filter((game) => game.originalPrice && game.currentPrice < game.originalPrice));
  } catch (error) {
    return errorResponse(c, error);
  }
});

app.get('/free-games', async (c) => {
  try {
    const games = await getCentralCatalog();
    return c.json(games.filter((game) => game.isFree));
  } catch (error) {
    return errorResponse(c, error);
  }
});

app.get('/demos', async (c) => {
  try {
    const games = await getCentralCatalog();
    return c.json(games.filter((game) => game.hasDemo));
  } catch (error) {
    return errorResponse(c, error);
  }
});

app.get('/stores', async (c) => {
  try {
    const games = await getCentralCatalog();
    const stores = Array.from(new Set(games.map((game) => game.store))).sort();
    return c.json(stores.map((name) => ({ name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-') })));
  } catch (error) {
    return errorResponse(c, error);
  }
});

app.post('/admin/sync', async (c) => {
  try {
    const games = await getCentralCatalog();
    return c.json({ message: 'Catalog refreshed through central API', items: games.length });
  } catch (error) {
    return errorResponse(c, error);
  }
});

export const GET = handle(app);
export const POST = handle(app);
export const PUT = handle(app);
export const DELETE = handle(app);
export const PATCH = handle(app);
