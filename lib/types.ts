export type GameBadge = 'new' | 'discount' | 'free' | 'demo' | 'lowspec' | 'indie';

export interface GameRequirements {
  minimum: string;
  recommended: string;
  steamDeck?: string;
  controller?: string;
  vr?: string;
  rayTracing?: string;
  dlss?: string;
  fsr?: string;
  xess?: string;
  directX?: string;
  cpu?: string;
  gpu?: string;
  ram?: string;
  storage?: string;
  os?: string;
  notes?: string;
  source?: string;
}

export interface GameSourceIds {
  steamAppId?: string;
  rawgId?: string;
  wikidataId?: string;
  igdbId?: string;
}

export interface GameSummary {
  id: string;
  slug: string;
  title: string;
  description: string;
  shortDescription: string;
  coverUrl: string;
  heroImageUrl: string;
  screenshots: string[];
  trailerUrl: string;
  price: number;
  currentPrice: number;
  originalPrice?: number;
  discountPercent?: number;
  isFree: boolean;
  hasDemo: boolean;
  isLowSpec: boolean;
  isIndie: boolean;
  isNew: boolean;
  badgeLabel?: string;
  badgeType?: GameBadge;
  store: string;
  platform: ('windows' | 'mac' | 'linux' | 'xbox' | 'playstation')[];
  platforms: ('windows' | 'mac' | 'linux' | 'xbox' | 'playstation')[];
  genres: string[];
  tags: string[];
  rating: number;
  releaseDate: string;
  developer: string;
  publisher: string;
  officialUrl: string;
  requirements: GameRequirements;
  sourceType?: 'deal' | 'catalog';
  externalIds?: GameSourceIds;
  steamAppId?: string;
  rawgId?: string;
  wikidataId?: string;
}

export interface GameMediaItem {
  url: string;
  type: 'hero' | 'cover' | 'logo' | 'screenshot' | 'artwork' | 'wallpaper' | 'trailer' | 'video' | 'gif';
  caption?: string;
  source?: string;
  thumbnailUrl?: string;
}

export interface GameMedia {
  hero: string;
  cover: string;
  logo?: string;
  screenshots: GameMediaItem[];
  artworks: GameMediaItem[];
  wallpapers: GameMediaItem[];
  trailers: GameMediaItem[];
  videos: GameMediaItem[];
  gifs: GameMediaItem[];
}

export interface GameOffer {
  id: string;
  gameId: string;
  store: string;
  storeSlug?: string;
  storeLogoUrl?: string;
  currentPrice: number;
  originalPrice?: number;
  discountPercent?: number;
  currency: string;
  availability?: string;
  availabilityRegion?: string;
  url: string;
  affiliateUrl?: string;
  couponCode?: string;
  couponLabel?: string;
  lastUpdated?: string;
  isFree: boolean;
  isOnSale?: boolean;
  savings?: number;
  sourceName?: string;
  sourceIds?: GameSourceIds;
  merchantRating?: number;
  dealRating?: number;
}

export interface GameRating {
  source: string;
  score: number;
  maxScore: number;
  count?: number;
  url?: string;
  type?: 'critic' | 'user' | 'aggregated';
  lastUpdated?: string;
}

export interface GameSEO {
  title: string;
  description: string;
  canonical: string;
  keywords: string[];
  openGraph: {
    title: string;
    description: string;
    images: string[];
    url: string;
    type: 'website' | 'article' | 'video.other';
  };
  twitter: {
    card: 'summary_large_image' | 'summary' | 'app';
    title: string;
    description: string;
    image: string;
  };
  jsonLd?: Record<string, unknown>;
  breadcrumbs?: Array<{ name: string; url: string }>;
  faq?: Array<{ question: string; answer: string }>;
  alternateLanguages?: Array<{ lang: string; url: string }>;
  robots?: string;
}

export interface GameCommunity {
  reviews: Array<Record<string, unknown>>;
  comments: Array<Record<string, unknown>>;
  forumUrl?: string;
  lists: Array<Record<string, unknown>>;
  favoritesCount?: number;
  communityRating?: number;
  recommendations: Array<Record<string, unknown>>;
  activities: Array<Record<string, unknown>>;
}

export interface GameProfile {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  slogan?: string;
  description: string;
  shortDescription: string;
  franchise?: string;
  series?: string;
  engine?: string;
  status?: string;
  releaseDate: string;
  originalReleaseDate?: string;
  type?: 'game' | 'dlc' | 'expansion' | 'bundle' | 'collection';
  ageRating?: string;
  developers: string[];
  publishers: string[];
  platforms: string[];
  genres: string[];
  themes: string[];
  modes: string[];
  perspectives: string[];
  categories: string[];
  tags: string[];
  languages: {
    interface: string[];
    audio: string[];
    subtitles: string[];
  };
  externalIds: GameSourceIds;
  rating?: number;
  ratingCount?: number;
  supportedFeatures: string[];
  collections: string[];
  achievements: Array<Record<string, unknown>>;
  dlcs: Array<Record<string, unknown>>;
  editions: Array<Record<string, unknown>>;
}

export interface GamePageData {
  profile: GameProfile;
  summary: GameSummary;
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
  achievements: Array<Record<string, unknown>>;
  dlcs: Array<Record<string, unknown>>;
  editions: Array<Record<string, unknown>>;
  similarGames: GameSummary[];
  relatedGames: GameSummary[];
  priceHistory: Array<Record<string, unknown>>;
  seo: GameSEO;
  breadcrumbs: Array<{ name: string; url: string }>;
  faq: Array<{ question: string; answer: string }>;
  community: GameCommunity;
}

export type Game = GameSummary;

export interface HomeData {
  featured: Game[];
  freeNow: Game[];
  promotions: Game[];
  under10: Game[];
  lowSpec: Game[];
  indie: Game[];
  demos: Game[];
  releases: Game[];
  topRated: Game[];
}
