import { fetchJson } from '../http';

const API_BASE = 'https://www.cheapshark.com/api/1.0';

export interface CheapSharkStore {
  storeID: string;
  storeName: string;
  isActive: number;
  images: {
    banner: string;
    logo: string;
    icon: string;
  };
}

export interface CheapSharkDeal {
  internalName: string;
  title: string;
  metacriticLink?: string;
  dealID: string;
  storeID: string;
  gameID: string;
  salePrice: string;
  normalPrice: string;
  isOnSale: string;
  savings: string;
  metacriticScore: string;
  steamRatingText?: string;
  steamRatingPercent?: string;
  steamRatingCount?: string;
  steamAppID?: string;
  releaseDate?: number;
  lastChange?: number;
  dealRating?: string;
  thumb: string;
}

export async function getCheapSharkStores() {
  return fetchJson<CheapSharkStore[]>(`${API_BASE}/stores`);
}

export async function getCheapSharkDeals() {
  return fetchJson<CheapSharkDeal[]>(
    `${API_BASE}/deals?onSale=1&pageSize=60&sortBy=Deal%20Rating`,
  );
}

export async function getCheapSharkFreeDeals() {
  return fetchJson<CheapSharkDeal[]>(
    `${API_BASE}/deals?upperPrice=0&pageSize=30&sortBy=Deal%20Rating`,
  );
}

export async function getCheapSharkPagedDeals(pageNumber: number, pageSize = 60) {
  return fetchJson<CheapSharkDeal[]>(
    `${API_BASE}/deals?onSale=1&pageSize=${pageSize}&pageNumber=${pageNumber}&sortBy=Deal%20Rating`,
  );
}
