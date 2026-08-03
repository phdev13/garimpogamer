import type { Game, HomeData } from '@/lib/types';
import { cachedJson } from './cache';
import { mediaSrc } from '../media';
import {
  CheapSharkDeal,
  getCheapSharkDeals,
  getCheapSharkFreeDeals,
  getCheapSharkPagedDeals,
  getCheapSharkStores,
} from './providers/cheapshark';
import { getRawgPopularGames, searchRawgGames } from './providers/rawg';
import { searchWikidataGames } from './providers/wikidata';
import { getSteamDetails } from './providers/steam';

type StoreMap = Map<string, string>;
type Platform = Game['platform'][number];

const USD_TO_BRL = Number(process.env.USD_TO_BRL || '5.5');
const RECENT_WINDOW_DAYS = 180;
const CHEAPSHARK_PAGES = Number(process.env.CHEAPSHARK_CATALOG_PAGES || '8');
const CHEAPSHARK_PAGE_SIZE = Number(process.env.CHEAPSHARK_CATALOG_PAGE_SIZE || '60');
const GAMEBILLET_AFFILIATE = process.env.GAMEBILLET_AFFILIATE || 'b605fa15-417e-48f3-ad6c-f19ba21c5c61';

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function normalizeTitle(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\b(deluxe|ultimate|complete|bundle|edition|pack|game of the year|goty|director'?s cut|enhanced edition|definitive edition)\b/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function gameSortScore(game: Game) {
  return (
    (game.discountPercent || 0) * 3 +
    (game.rating || 0) * 2 +
    (game.isFree ? 20 : 0) +
    (game.isNew ? 5 : 0) +
    (game.isIndie ? 1 : 0)
  );
}

function buildOfficialUrl(storeName: string, dealId: string, title: string, steamAppID?: string) {
  if (/steam/i.test(storeName) && steamAppID) {
    return `https://store.steampowered.com/app/${encodeURIComponent(steamAppID)}/`;
  }

  if (/gamebillet/i.test(storeName)) {
    const url = new URL('https://www.gamebillet.com/search');
    url.searchParams.set('adv', 'true');
    url.searchParams.set('q', title);
    url.searchParams.set('affiliate', GAMEBILLET_AFFILIATE);
    return url.toString();
  }

  if (/epic/i.test(storeName)) {
    return `https://store.epicgames.com/en-US/browse?q=${encodeURIComponent(title)}&sortBy=relevancy`;
  }

  if (/gog/i.test(storeName)) {
    return `https://www.gog.com/en/games?search=${encodeURIComponent(title)}`;
  }

  if (/nuuvem/i.test(storeName)) {
    return `https://www.nuuvem.com/br-pt/catalog/search/${encodeURIComponent(title)}`;
  }

  if (/humble/i.test(storeName)) {
    return `https://www.humblebundle.com/store/search?sort=bestselling&search=${encodeURIComponent(title)}`;
  }

  return `https://www.cheapshark.com/redirect?dealID=${encodeURIComponent(dealId)}`;
}

function buildCatalogUrl(title: string) {
  return `https://store.steampowered.com/search/?term=${encodeURIComponent(title)}`;
}

function toBrl(value: string | number | undefined) {
  const number = typeof value === 'number' ? value : Number(value || 0);
  return Math.round(number * USD_TO_BRL * 100) / 100;
}

function parseDate(timestamp?: number) {
  if (!timestamp) return '';
  return new Date(timestamp * 1000).toISOString().slice(0, 10);
}

function isRecent(timestamp?: number) {
  if (!timestamp) return false;
  const ageMs = Date.now() - timestamp * 1000;
  return ageMs >= 0 && ageMs <= RECENT_WINDOW_DAYS * 24 * 60 * 60 * 1000;
}

function score(deal: CheapSharkDeal) {
  const dealRating = Number(deal.dealRating || 0);
  const steamRating = Number(deal.steamRatingPercent || 0) / 10;
  return Math.max(dealRating, steamRating);
}

async function mapDealToGame(deal: CheapSharkDeal, stores: StoreMap): Promise<Game> {
  const steamDetails = deal.steamAppID
    ? await cachedJson(`steam:app:${deal.steamAppID}`, 60 * 60 * 24, () => getSteamDetails(deal.steamAppID!)).catch(() => null)
    : null;

  const currentPrice = toBrl(deal.salePrice);
  const originalPrice = toBrl(deal.normalPrice);
  const discountPercent = Math.round(Number(deal.savings || 0));
  const isFree = currentPrice === 0;
  const genres = steamDetails?.genres?.length ? steamDetails.genres : ['Oferta'];
  const tags = steamDetails?.tags?.length ? steamDetails.tags : ['Loja oficial', 'Preço verificado'];
  const platforms: Platform[] = steamDetails?.platforms?.length ? steamDetails.platforms : ['windows'];
  const coverUrl = steamDetails?.coverUrl || deal.thumb;
  const screenshots = steamDetails?.screenshots?.length ? steamDetails.screenshots : [steamDetails?.capsuleUrl, coverUrl].filter(Boolean);
  const releaseDate = parseDate(deal.releaseDate) || steamDetails?.releaseDate || '';
  const title = steamDetails?.title || deal.title;
  const rating = score(deal);
  const heroImage = steamDetails?.libraryHeroUrl || steamDetails?.heroImageUrl || coverUrl;

  return {
    id: deal.gameID,
    slug: `${slugify(title)}-${deal.gameID}`,
    title,
    description: steamDetails?.description || `${deal.title} está com oferta verificada em loja oficial via CheapShark.`,
    shortDescription: steamDetails?.shortDescription || `${discountPercent}% de desconto em ${stores.get(deal.storeID) || 'loja oficial'}.`,
    coverUrl: mediaSrc(steamDetails?.capsuleUrl || coverUrl, title),
    heroImageUrl: mediaSrc(heroImage, title),
    screenshots: screenshots.length ? screenshots.map((img) => mediaSrc(img, title)) : [mediaSrc(coverUrl, title)],
    trailerUrl: steamDetails?.trailerUrl || '',
    price: currentPrice,
    currentPrice,
    originalPrice: originalPrice > currentPrice ? originalPrice : undefined,
    discountPercent,
    isFree,
    hasDemo: tags.some((tag) => /demo/i.test(tag)),
    isLowSpec: tags.some((tag) => /single-player|2d|pixel|casual/i.test(tag)) || currentPrice <= 15,
    isIndie: genres.some((genre) => /indie|independente/i.test(genre)),
    isNew: isRecent(deal.releaseDate || deal.lastChange),
    badgeLabel: isFree ? 'GRATIS' : discountPercent > 0 ? `-${discountPercent}%` : undefined,
    badgeType: isFree ? 'free' : discountPercent > 0 ? 'discount' : undefined,
    store: stores.get(deal.storeID) || 'Loja oficial',
    platform: platforms,
    platforms,
    genres,
    tags,
    rating,
    releaseDate,
    developer: steamDetails?.developer || 'Não informado',
    publisher: steamDetails?.publisher || 'Não informado',
    officialUrl: buildOfficialUrl(stores.get(deal.storeID) || 'Loja oficial', deal.dealID, title, deal.steamAppID),
    requirements: steamDetails?.requirements || {
      minimum: 'Requisitos mínimos não informados pela loja.',
      recommended: 'Requisitos recomendados não informados pela loja.',
    },
    externalIds: {
      steamAppId: deal.steamAppID || undefined,
    },
    steamAppId: deal.steamAppID || undefined,
  };
}

async function fetchCatalog(): Promise<Game[]> {
  const [stores, deals, freeDeals, pagedDeals, rawgPopular] = await Promise.all([
    getCheapSharkStores(),
    getCheapSharkDeals(),
    getCheapSharkFreeDeals().catch(() => []),
    Promise.all(
      Array.from({ length: CHEAPSHARK_PAGES }, (_, index) => index + 1).map((page) =>
        getCheapSharkPagedDeals(page, CHEAPSHARK_PAGE_SIZE).catch(() => []),
      ),
    ),
    getRawgPopularGames(40, 1).catch(() => ({ results: [] })),
  ]);

  const storeMap = new Map(
    stores
      .filter((store) => store.isActive === 1)
      .map((store) => [store.storeID, store.storeName]),
  );

  const mergedDeals = new Map<string, CheapSharkDeal>();
  [...freeDeals, ...deals, ...pagedDeals.flat()].forEach((deal) => {
    const existing = mergedDeals.get(deal.gameID);
    if (!existing || Number(deal.salePrice) < Number(existing.salePrice)) {
      mergedDeals.set(deal.gameID, deal);
    }
  });

  const games = await Promise.all(
    Array.from(mergedDeals.values())
      .slice(0, 420)
      .map((deal) => mapDealToGame(deal, storeMap)),
  );

  const rawgGames: Game[] = rawgPopular.results.slice(0, 40).map((item) => {
    const title = item.name;
    const genres = item.genres?.map((g) => g.name).filter(Boolean) || [];
    const platforms = item.platforms?.map((p) => p.platform?.slug).filter(Boolean).map((slug) => {
      if (/windows/i.test(slug || '')) return 'windows';
      if (/mac/i.test(slug || '')) return 'mac';
      if (/linux/i.test(slug || '')) return 'linux';
      if (/playstation/i.test(slug || '')) return 'playstation';
      if (/xbox/i.test(slug || '')) return 'xbox';
      return 'windows';
    }) as Platform[];

    return {
      id: `rawg-${item.id}`,
      slug: `${slugify(title)}-rawg-${item.id}`,
      title,
      description: `Jogo encontrado no catálogo público RAWG.`,
      shortDescription: genres[0] ? `${genres[0]} em destaque no catálogo.` : 'Título popular no catálogo público.',
      coverUrl: mediaSrc(item.background_image || '', title),
      heroImageUrl: mediaSrc(item.background_image || '', title),
      screenshots: item.background_image ? [mediaSrc(item.background_image, title)] : [],
      trailerUrl: '',
      price: 0,
      currentPrice: 0,
      discountPercent: 0,
      isFree: false,
      hasDemo: false,
      isLowSpec: false,
      isIndie: genres.some((genre) => /indie/i.test(genre)),
      isNew: false,
      badgeLabel: 'CATÁLOGO',
      badgeType: 'new',
      store: 'Catálogo',
      platform: platforms.length ? platforms : ['windows'],
      platforms: platforms.length ? platforms : ['windows'],
      genres: genres.length ? genres : ['Catálogo'],
      tags: ['RAWG', 'Catálogo público'],
      rating: Number(item.rating || item.metacritic || 0) / 10,
      releaseDate: item.released || '',
      developer: 'Não informado',
      publisher: 'Não informado',
      officialUrl: buildCatalogUrl(title),
      requirements: {
        minimum: 'Não informado',
        recommended: 'Não informado',
      },
      sourceType: 'catalog',
      externalIds: {
        rawgId: String(item.id),
      },
      rawgId: String(item.id),
    };
  });

  const dedupedByTitle = new Map<string, Game>();
  for (const game of [...rawgGames, ...games]) {
    const key = normalizeTitle(game.title);
    const existing = dedupedByTitle.get(key);
    if (!existing || gameSortScore(game) > gameSortScore(existing)) {
      dedupedByTitle.set(key, game);
    }
  }

  return Array.from(dedupedByTitle.values())
    .filter((game) => game.coverUrl && game.officialUrl)
    .sort((a, b) => {
      const scoreDelta = gameSortScore(b) - gameSortScore(a);
      if (scoreDelta !== 0) return scoreDelta;
      return a.title.localeCompare(b.title);
    });
}

export async function getCentralCatalog() {
  return cachedJson('catalog:v2', 60 * 20, fetchCatalog);
}

export async function getCentralHomeData(): Promise<HomeData> {
  const games = await getCentralCatalog();
  const byRating = [...games].sort((a, b) => b.rating - a.rating);
  const byRelease = [...games].sort((a, b) => new Date(b.releaseDate || 0).getTime() - new Date(a.releaseDate || 0).getTime());

  return {
    featured: games.slice(0, 5),
    freeNow: games.filter((game) => game.isFree).slice(0, 12),
    promotions: games.filter((game) => game.originalPrice && game.currentPrice < game.originalPrice).slice(0, 18),
    under10: games.filter((game) => game.currentPrice > 0 && game.currentPrice <= 10).slice(0, 12),
    lowSpec: games.filter((game) => game.isLowSpec).slice(0, 12),
    indie: games.filter((game) => game.isIndie).slice(0, 12),
    demos: games.filter((game) => game.hasDemo).slice(0, 12),
    releases: byRelease.filter((game) => game.releaseDate).slice(0, 12),
    topRated: byRating.filter((game) => game.rating >= 8).slice(0, 12),
  };
}

export async function findCentralGameBySlug(slug: string) {
  const games = await getCentralCatalog();
  const normalizedSlug = normalizeTitle(slug.replace(/-\d+$/, '').replace(/-/g, ' '));
  return (
    games.find((game) => game.slug === slug) ||
    games.find((game) => normalizeTitle(game.title) === normalizedSlug) ||
    games.find((game) => game.slug.startsWith(slug.split('-').slice(0, -1).join('-'))) ||
    null
  );
}

export async function searchCentralGames(query?: string) {
  const games = await getCentralCatalog();
  const normalized = query?.trim().toLowerCase();
  if (!normalized) return games;

  const localMatches = games.filter((game) => {
    return [
      game.title,
      game.description,
      game.shortDescription,
      game.store,
      ...game.genres,
      ...game.tags,
    ].some((value) => value.toLowerCase().includes(normalized));
  });

  if (localMatches.length >= 20) {
    return localMatches;
  }

  const [rawgMatches, wikidataMatches] = await Promise.all([
    searchRawgGames(normalized).catch(() => ({ results: [] })),
    searchWikidataGames(normalized).catch(() => []),
  ]);
  const mappedRawg = rawgMatches.results.map((item) => ({
    id: `rawg-search-${item.id}`,
    slug: `${slugify(item.name)}-rawg-${item.id}`,
    title: item.name,
    description: 'Título encontrado no catálogo público RAWG.',
    shortDescription: item.genres?.[0]?.name || 'Catálogo público',
    coverUrl: mediaSrc(item.background_image || '', item.name),
    heroImageUrl: mediaSrc(item.background_image || '', item.name),
    screenshots: item.background_image ? [mediaSrc(item.background_image, item.name)] : [],
    trailerUrl: '',
    price: 0,
    currentPrice: 0,
    discountPercent: 0,
    isFree: false,
    hasDemo: false,
    isLowSpec: false,
    isIndie: item.genres?.some((genre) => /indie/i.test(genre.name)) || false,
    isNew: false,
    badgeLabel: 'CATÁLOGO',
    badgeType: 'new',
    store: 'Catálogo',
    platform: ['windows'],
    platforms: ['windows'],
    genres: item.genres?.map((g) => g.name) || ['Catálogo'],
    tags: ['RAWG', 'Catálogo público'],
    rating: Number(item.rating || item.metacritic || 0) / 10,
    releaseDate: item.released || '',
    developer: 'Não informado',
    publisher: 'Não informado',
    officialUrl: buildCatalogUrl(item.name),
    requirements: {
      minimum: 'Não informado',
      recommended: 'Não informado',
    },
    sourceType: 'catalog' as const,
    externalIds: {
      rawgId: String(item.id),
    },
    rawgId: String(item.id),
  }));

  const mappedWikidata = wikidataMatches.map((item) => ({
    id: `wikidata-${item.id}`,
    slug: `${slugify(item.title)}-${item.id.replace(/[^a-z0-9]+/gi, '').slice(-8)}`,
    title: item.title,
    description: item.description,
    shortDescription: item.genres[0] ? item.genres[0] : 'Catálogo público',
    coverUrl: mediaSrc(item.coverUrl || '', item.title),
    heroImageUrl: mediaSrc(item.coverUrl || '', item.title),
    screenshots: item.coverUrl ? [mediaSrc(item.coverUrl, item.title)] : [],
    trailerUrl: '',
    price: 0,
    currentPrice: 0,
    discountPercent: 0,
    isFree: false,
    hasDemo: false,
    isLowSpec: false,
    isIndie: false,
    isNew: false,
    badgeLabel: 'CATÁLOGO',
    badgeType: 'new',
    store: 'Catálogo',
    platform: ['windows'],
    platforms: ['windows'],
    genres: item.genres.length ? item.genres : ['Catálogo'],
    tags: ['Wikidata', 'Catálogo público'],
    rating: 0,
    releaseDate: item.releaseDate || '',
    developer: 'Não informado',
    publisher: 'Não informado',
    officialUrl: buildCatalogUrl(item.title),
    requirements: {
      minimum: 'Não informado',
      recommended: 'Não informado',
    },
    sourceType: 'catalog' as const,
  }));

  return [...localMatches, ...mappedRawg, ...mappedWikidata];
}
