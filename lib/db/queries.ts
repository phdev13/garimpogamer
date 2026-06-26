import type { Game, HomeData } from '../types';
import { findCentralGameBySlug, getCentralCatalog, getCentralHomeData } from '../server/catalog';

export async function getGamesList(): Promise<Game[]> {
  try {
    return await getCentralCatalog();
  } catch (error) {
    console.error('Failed to fetch games list', error);
    return [];
  }
}

export async function getHomeData(): Promise<HomeData> {
  try {
    return await getCentralHomeData();
  } catch (error) {
    console.error('Failed to fetch home data', error);
    return {
      featured: [],
      freeNow: [],
      promotions: [],
      under10: [],
      lowSpec: [],
      indie: [],
      demos: [],
      releases: [],
      topRated: []
    };
  }
}

export async function getGameBySlug(slug: string): Promise<Game | null> {
  try {
    return await findCentralGameBySlug(slug);
  } catch (error) {
    console.error(`Failed to fetch game ${slug}`, error);
    return null;
  }
}
