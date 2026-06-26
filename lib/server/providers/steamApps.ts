import { fetchJsonWithRetry } from '../http';

interface SteamAppListResponse {
  applist?: {
    apps?: {
      app?: Array<{ appid: number; name: string }>;
    };
  };
}

export interface SteamAppSummary {
  appid: number;
  name: string;
}

export async function getSteamPublicAppList(): Promise<SteamAppSummary[]> {
  const url = 'https://api.steampowered.com/ISteamApps/GetAppList/v2/';
  const response = await fetchJsonWithRetry<SteamAppListResponse>(url);
  return response.applist?.apps?.app || [];
}
