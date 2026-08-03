import { fetchJson } from '../http';

const API_BASE = 'https://api.rawg.io/api';
const RAWG_API_KEY = process.env.RAWG_API_KEY || '';

interface RawgGameListResponse {
  results: Array<{
    id: number;
    name: string;
    slug: string;
    released?: string;
    background_image?: string;
    rating?: number;
    metacritic?: number;
    genres?: Array<{ id: number; name: string }>;
    platforms?: Array<{ platform?: { id: number; name: string; slug: string } }>;
    tags?: Array<{ id: number; name: string }>;
  }>;
}

function buildUrl(path: string, params: Record<string, string | number | undefined>) {
  const url = new URL(`${API_BASE}${path}`);
  if (RAWG_API_KEY) url.searchParams.set('key', RAWG_API_KEY);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') url.searchParams.set(key, String(value));
  });
  return url.toString();
}

export async function getRawgPopularGames(pageSize = 40, page = 1) {
  return fetchJson<RawgGameListResponse>(buildUrl('/games', {
    page_size: pageSize,
    page,
    ordering: '-rating',
  }));
}

export async function searchRawgGames(query: string, pageSize = 20) {
  return fetchJson<RawgGameListResponse>(buildUrl('/games', {
    search: query,
    page_size: pageSize,
    search_precise: 1,
  }));
}

export interface RawgGameDetails {
  id: number;
  name: string;
  description_raw?: string;
  background_image?: string;
  background_image_additional?: string;
  short_screenshots?: Array<{ id: number; image: string }>;
  clip?: { clip?: string };
  developers?: Array<{ name: string }>;
  publishers?: Array<{ name: string }>;
  platforms?: Array<{ platform?: { name?: string; slug?: string } }>;
  genres?: Array<{ name?: string }>;
  tags?: Array<{ name?: string }>;
  released?: string;
  rating?: number;
  metacritic?: number;
}

export async function getRawgGameDetails(id: string | number) {
  return fetchJson<RawgGameDetails>(buildUrl(`/games/${id}`, {}));
}
