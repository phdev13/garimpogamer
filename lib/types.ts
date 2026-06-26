export type GameBadge = 'new' | 'discount' | 'free' | 'demo' | 'lowspec' | 'indie';

export interface GameRequirements {
  minimum: string;
  recommended: string;
}

export interface Game {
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
}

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
