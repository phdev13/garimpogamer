import type { GamePageData, GameProfile, GameMedia, GameMediaItem, GameOffer, GameRating, GameSEO } from '@/lib/types';
import { cachedJson } from './cache';
import { findCentralGameBySlug, getCentralCatalog } from './catalog';
import type { SteamDetails } from './providers/steam';
import { getSteamDetails } from './providers/steam';
import type { RawgGameDetails } from './providers/rawg';
import { getRawgGameDetails } from './providers/rawg';
import { mediaSrc } from '../media';

const GAME_PAGE_CACHE_TTL = 60 * 15;
const SIMILAR_GAME_LIMIT = 6;
const RELATED_GAME_LIMIT = 6;
const DEFAULT_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://garimpogamer.shop';

function normalizePlatform(platform: string) {
  const value = platform.toLowerCase();
  if (value.includes('windows')) return 'windows';
  if (value.includes('mac')) return 'mac';
  if (value.includes('linux')) return 'linux';
  if (value.includes('playstation')) return 'playstation';
  if (value.includes('ps')) return 'playstation';
  if (value.includes('xbox')) return 'xbox';
  return 'windows';
}

function buildProfile(summary: any, steamDetails: SteamDetails | null, rawgDetails: RawgGameDetails | null): GameProfile {
  const developers = steamDetails?.developer
    ? [steamDetails.developer]
    : summary.developer
    ? [summary.developer]
    : [];
  const publishers = steamDetails?.publisher
    ? [steamDetails.publisher]
    : summary.publisher
    ? [summary.publisher]
    : [];
  const genres: string[] = steamDetails?.genres?.length
    ? steamDetails.genres
    : rawgDetails?.genres?.map((genre) => genre.name).filter(Boolean) || summary.genres;
  const categories: string[] = steamDetails?.tags?.length
    ? steamDetails.tags
    : rawgDetails?.tags?.map((tag) => tag.name).filter(Boolean) || summary.tags;
  const themes: string[] = rawgDetails?.tags?.map((tag) => tag.name).filter((name): name is string => Boolean(name)) || [];
  const modes: string[] = categories.filter((name) => /single player|multiplayer|co-op|co op|coop|online|local/i.test(name));
  const perspectives: string[] = categories.filter((name) => /first-person|third-person|top-down|isometric|side-scroller|2d|3d/i.test(name));
  const platforms = Array.from(
    new Set([
      ...(steamDetails?.platforms || summary.platforms || []),
      ...(rawgDetails?.platforms?.map((platform) => normalizePlatform(platform.platform?.slug || platform.platform?.name || '')) || []),
    ]).values(),
  );

  const supportedFeatures = Array.from(
    new Set([
      ...(categories || []),
      ...(genres || []),
      ...(platforms || []),
      ...(steamDetails?.platforms || []),
    ]),
  );

  const rawgLanguages: string[] = []; // RAWG does not expose structured language metadata in the current endpoint.

  return {
    id: summary.id,
    slug: summary.slug,
    title: summary.title,
    subtitle: summary.title,
    slogan: undefined,
    description:
      steamDetails?.description || rawgDetails?.description_raw || summary.description || summary.shortDescription || '',
    shortDescription: steamDetails?.shortDescription || summary.shortDescription || summary.description || '',
    franchise: undefined,
    series: undefined,
    engine: undefined,
    status: categories.find((tag) => /early access|coming soon|beta|released/i.test(tag)) || undefined,
    releaseDate: steamDetails?.releaseDate || rawgDetails?.released || summary.releaseDate || '',
    originalReleaseDate: undefined,
    type: 'game',
    ageRating: undefined,
    developers,
    publishers,
    platforms,
    genres,
    themes,
    modes,
    perspectives,
    categories,
    tags: categories,
    languages: {
      interface: rawgLanguages,
      audio: rawgLanguages,
      subtitles: rawgLanguages,
    },
    externalIds: summary.externalIds || {
      steamAppId: summary.steamAppId,
      rawgId: summary.rawgId,
      wikidataId: summary.wikidataId,
    },
    rating: summary.rating,
    ratingCount: undefined,
    supportedFeatures,
    collections: [],
    achievements: [],
    dlcs: [],
    editions: [],
  };
}

function buildMedia(summary: any, steamDetails: SteamDetails | null, rawgDetails: RawgGameDetails | null): GameMedia {
  const hero = steamDetails?.heroImageUrl || rawgDetails?.background_image_additional || summary.heroImageUrl;
  const cover = steamDetails?.coverUrl || rawgDetails?.background_image || summary.coverUrl;
  const logo = steamDetails?.capsuleUrl || summary.coverUrl;
  const screenshotEntries = [
    ...(steamDetails?.screenshots || []).map((url: string) => [url, { url: mediaSrc(url, summary.title), type: 'screenshot' as const }] as const),
    ...(rawgDetails?.short_screenshots || []).map((screenshot) => [screenshot.image, { url: mediaSrc(screenshot.image, summary.title), type: 'screenshot' as const }] as const),
    ...(summary.screenshots || []).map((url: string) => [url, { url: mediaSrc(url, summary.title), type: 'screenshot' as const }] as const),
  ];
  const screenshots: GameMediaItem[] = Array.from(new Map(screenshotEntries).values()).filter(Boolean) as GameMediaItem[];

  const trailers: GameMediaItem[] = [];
  if (steamDetails?.trailerUrl) {
    trailers.push({ url: steamDetails.trailerUrl, type: 'trailer' });
  }
  if (summary.trailerUrl) {
    trailers.push({ url: summary.trailerUrl, type: 'trailer' });
  }
  if (rawgDetails?.clip?.clip) {
    trailers.push({ url: rawgDetails.clip.clip, type: 'trailer' });
  }

  const artworks: GameMediaItem[] = [
    rawgDetails?.background_image_additional && {
      url: mediaSrc(rawgDetails.background_image_additional, summary.title),
      type: 'artwork',
      caption: 'Artwork principal',
      source: 'RAWG',
    },
  ].filter(Boolean) as GameMediaItem[];

  const wallpapers: GameMediaItem[] = [
    steamDetails?.heroImageUrl && {
      url: mediaSrc(steamDetails.heroImageUrl, summary.title),
      type: 'wallpaper',
      caption: 'Wallpaper Steam',
      source: 'Steam',
    },
    rawgDetails?.background_image && {
      url: mediaSrc(rawgDetails.background_image, summary.title),
      type: 'wallpaper',
      caption: 'Wallpaper RAWG',
      source: 'RAWG',
    },
  ].filter(Boolean) as GameMediaItem[];

  const heroUrl = mediaSrc(hero || cover || summary.coverUrl, summary.title);
  const coverUrl = mediaSrc(cover || hero || summary.coverUrl, summary.title);

  return {
    hero: heroUrl,
    cover: coverUrl,
    logo: logo ? mediaSrc(logo, summary.title) : undefined,
    screenshots,
    artworks,
    wallpapers,
    trailers,
    videos: [],
    gifs: [],
  };
}

function buildOffer(summary: any): GameOffer {
  return {
    id: `${summary.id}-offer`,
    gameId: summary.id,
    store: summary.store,
    storeSlug: summary.store.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    storeLogoUrl: undefined,
    currentPrice: summary.currentPrice,
    originalPrice: summary.originalPrice,
    discountPercent: summary.discountPercent,
    currency: 'BRL',
    availability: summary.isFree ? 'free' : 'available',
    availabilityRegion: 'BR',
    url: summary.officialUrl,
    affiliateUrl: summary.officialUrl,
    couponCode: undefined,
    couponLabel: summary.badgeLabel,
    lastUpdated: new Date().toISOString(),
    isFree: summary.isFree,
    isOnSale: Boolean(summary.originalPrice && summary.currentPrice < summary.originalPrice),
    savings:
      summary.originalPrice && summary.currentPrice < summary.originalPrice
        ? summary.originalPrice - summary.currentPrice
        : undefined,
    sourceName: summary.store,
    sourceIds: summary.externalIds,
  };
}

function buildRatings(summary: any, rawgDetails: RawgGameDetails | null): GameRating[] {
  const ratings: GameRating[] = [];
  if (summary.rating) {
    ratings.push({
      source: 'GarimpoGamer',
      score: summary.rating,
      maxScore: 10,
      count: undefined,
      type: 'aggregated',
      lastUpdated: new Date().toISOString(),
    });
  }

  if (rawgDetails?.rating) {
    ratings.push({
      source: 'RAWG',
      score: Number(rawgDetails.rating) * 2,
      maxScore: 10,
      count: undefined,
      url: rawgDetails.id ? `https://rawg.io/games/${rawgDetails.id}` : undefined,
      type: 'user',
      lastUpdated: new Date().toISOString(),
    });
  }

  if (rawgDetails?.metacritic) {
    ratings.push({
      source: 'Metacritic',
      score: rawgDetails.metacritic,
      maxScore: 100,
      count: undefined,
      type: 'critic',
      lastUpdated: new Date().toISOString(),
    });
  }

  return ratings;
}

function buildSeo(summary: any, profile: GameProfile, media: GameMedia): GameSEO {
  const canonical = `${DEFAULT_SITE_URL}/jogo/${summary.slug}`;
  const title = `${summary.title} - GarimpoGamer`;
  const description = profile.shortDescription || profile.description || summary.description;
  const cards = [media.cover, media.hero, summary.coverUrl].filter(Boolean).slice(0, 3);

  return {
    title,
    description,
    canonical,
    keywords: Array.from(new Set([...
      profile.genres,
      profile.tags,
      profile.platforms,
      profile.developers,
      profile.publishers,
    ].flat().filter(Boolean))),
    openGraph: {
      title,
      description,
      images: cards,
      url: canonical,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      image: cards[0] || summary.coverUrl,
    },
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'VideoGame',
      name: summary.title,
      description,
      url: canonical,
      image: cards,
      applicationCategory: profile.categories?.join(', ') || 'VideoGame',
      publisher: profile.publishers?.map((publisher) => ({ '@type': 'Organization', name: publisher })),
      developer: profile.developers?.map((developer) => ({ '@type': 'Organization', name: developer })),
      datePublished: profile.releaseDate,
      genre: profile.genres,
      keywords: Array.from(new Set([...
        profile.genres,
        profile.themes,
        profile.modes,
        profile.perspectives,
        profile.tags,
      ].flat().filter(Boolean))),
      aggregateRating: summary.rating
        ? {
            '@type': 'AggregateRating',
            ratingValue: summary.rating,
            bestRating: 10,
            ratingCount: summary.rating ? 1 : 0,
          }
        : undefined,
    },
    breadcrumbs: [
      { name: 'Início', url: DEFAULT_SITE_URL },
      { name: 'Catálogo', url: `${DEFAULT_SITE_URL}/catalogo` },
      { name: summary.title, url: canonical },
    ],
    faq: [],
    alternateLanguages: [],
    robots: 'index,follow',
  };
}

export async function getGamePageData(slug: string): Promise<GamePageData | null> {
  return cachedJson(`gamePageData:${slug}`, GAME_PAGE_CACHE_TTL, async () => {
    const summary = await findCentralGameBySlug(slug);
    if (!summary) return null;

    const [steamDetails, rawgDetails] = await Promise.all([
      summary.externalIds?.steamAppId
        ? cachedJson(
            `steam:app:${summary.externalIds.steamAppId}`,
            60 * 60 * 24,
            () => getSteamDetails(summary.externalIds!.steamAppId!),
          ).catch(() => null)
        : Promise.resolve(null),
      summary.externalIds?.rawgId
        ? cachedJson(
            `rawg:game:${summary.externalIds.rawgId}`,
            60 * 60 * 24,
            () => getRawgGameDetails(summary.externalIds!.rawgId!),
          ).catch(() => null)
        : Promise.resolve(null),
    ]);

    const profile = buildProfile(summary, steamDetails, rawgDetails);
    const media = buildMedia(summary, steamDetails, rawgDetails);
    const offers = [buildOffer(summary)];
    const ratings = buildRatings(summary, rawgDetails);
    const requirements = steamDetails?.requirements || summary.requirements || {
      minimum: 'Requisitos mínimos não informados.',
      recommended: 'Requisitos recomendados não informados.',
    };

    const catalog = await getCentralCatalog();
    const genreMatches = catalog
      .filter((game) => game.id !== summary.id && game.genres.some((genre) => profile.genres.includes(genre)))
      .slice(0, SIMILAR_GAME_LIMIT);
    const relatedMatches = catalog
      .filter(
        (game) =>
          game.id !== summary.id &&
          (game.platforms.some((platform) => profile.platforms.includes(platform)) ||
            game.tags.some((tag) => profile.tags.includes(tag))),
      )
      .slice(0, RELATED_GAME_LIMIT);

    return {
      profile,
      summary,
      media,
      offers,
      ratings,
      requirements,
      supportedFeatures: profile.supportedFeatures,
      languages: profile.languages,
      developers: profile.developers,
      publishers: profile.publishers,
      franchise: profile.franchise,
      collections: profile.collections,
      achievements: profile.achievements,
      dlcs: profile.dlcs,
      editions: profile.editions,
      similarGames: genreMatches,
      relatedGames: relatedMatches,
      priceHistory: [],
      seo: buildSeo(summary, profile, media),
      breadcrumbs: [
        { name: 'Início', url: DEFAULT_SITE_URL },
        { name: 'Catálogo', url: `${DEFAULT_SITE_URL}/catalogo` },
        { name: summary.title, url: `${DEFAULT_SITE_URL}/jogo/${summary.slug}` },
      ],
      faq: [],
      community: {
        reviews: [],
        comments: [],
        forumUrl: undefined,
        lists: [],
        favoritesCount: undefined,
        communityRating: undefined,
        recommendations: [],
        activities: [],
      },
    };
  });
}
