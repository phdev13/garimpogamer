import { fetchJson } from '../http';

interface SteamAppDetailsResponse {
  [appid: string]: {
    success: boolean;
    data?: {
      name?: string;
      type?: string;
      short_description?: string;
      detailed_description?: string;
      header_image?: string;
      background_raw?: string;
      screenshots?: Array<{ id: number; path_thumbnail: string; path_full: string }>;
      movies?: Array<{ id: number; name: string; webm?: { max?: string }; mp4?: { max?: string } }>;
      genres?: Array<{ id: string; description: string }>;
      categories?: Array<{ id: number; description: string }>;
      platforms?: { windows?: boolean; mac?: boolean; linux?: boolean };
      release_date?: { coming_soon?: boolean; date?: string };
      developers?: string[];
      publishers?: string[];
      pc_requirements?: {
        minimum?: string;
        recommended?: string;
      } | [];
    };
  };
}

export interface SteamDetails {
  title?: string;
  description?: string;
  shortDescription?: string;
  coverUrl?: string;
  heroImageUrl?: string;
  libraryHeroUrl?: string;
  capsuleUrl?: string;
  screenshots: string[];
  trailerUrl?: string;
  genres: string[];
  tags: string[];
  platforms: ('windows' | 'mac' | 'linux')[];
  releaseDate?: string;
  developer?: string;
  publisher?: string;
  requirements?: {
    minimum: string;
    recommended: string;
  };
}

function buildStoreAssetUrls(appId: string) {
  return {
    hero: `https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/${appId}/library_hero.jpg`,
    header: `https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/${appId}/header.jpg`,
    capsule: `https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/${appId}/capsule_616x353.jpg`,
    capsuleMain: `https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/${appId}/capsule_231x87.jpg`,
  };
}

function stripHtml(value?: string) {
  if (!value) return '';
  return value
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function getSteamDetails(appId: string): Promise<SteamDetails | null> {
  const url = `https://store.steampowered.com/api/appdetails?appids=${encodeURIComponent(appId)}&cc=br&l=portuguese`;
  const response = await fetchJson<SteamAppDetailsResponse>(url);
  const entry = response[appId];

  if (!entry?.success || !entry.data) return null;

  const data = entry.data;
  const platforms = Object.entries(data.platforms || {})
    .filter(([, enabled]) => Boolean(enabled))
    .map(([platform]) => platform as 'windows' | 'mac' | 'linux');

  const minimum = Array.isArray(data.pc_requirements)
    ? ''
    : stripHtml(data.pc_requirements?.minimum);
  const recommended = Array.isArray(data.pc_requirements)
    ? ''
    : stripHtml(data.pc_requirements?.recommended);
  const assets = buildStoreAssetUrls(appId);

  return {
    title: data.name,
    description: stripHtml(data.detailed_description || data.short_description),
    shortDescription: stripHtml(data.short_description),
    coverUrl: data.header_image,
    heroImageUrl: data.background_raw || assets.hero || data.header_image,
    libraryHeroUrl: assets.hero,
    capsuleUrl: assets.capsule,
    screenshots: data.screenshots?.map((s) => s.path_full).filter(Boolean) || [],
    trailerUrl: data.movies?.[0]?.mp4?.max || data.movies?.[0]?.webm?.max,
    genres: data.genres?.map((genre) => genre.description) || [],
    tags: data.categories?.map((category) => category.description).slice(0, 8) || [],
    platforms: platforms.length ? platforms : ['windows'],
    releaseDate: data.release_date?.date,
    developer: data.developers?.join(', '),
    publisher: data.publishers?.join(', '),
    requirements: {
      minimum: minimum || 'Requisitos mínimos não informados pela loja.',
      recommended: recommended || 'Requisitos recomendados não informados pela loja.',
    },
  };
}
