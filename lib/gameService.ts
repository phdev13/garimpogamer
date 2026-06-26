'use client';

import type { Game } from './types';

// Safe check for localStorage to support SSR
const getLocalStorage = (): Storage | null => {
  if (typeof window !== 'undefined') {
    return window.localStorage;
  }
  return null;
};

export const gameService = {
  async getGames(): Promise<Game[]> {
    const res = await fetch('/api/games');
    if (!res.ok) return [];
    return await res.json();
  },

  async getGameBySlug(slug: string): Promise<Game | undefined> {
    const res = await fetch(`/api/games/${slug}`);
    if (!res.ok) return undefined;
    return await res.json();
  },

  async getHomeData() {
    const res = await fetch('/api/home');
    if (!res.ok) return null;
    return await res.json();
  },

  async searchGames(query: string): Promise<Game[]> {
    if (!query) return this.getGames();
    const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
    if (!res.ok) return [];
    return await res.json();
  }
};

// Listeners list for favorites updates
const favListeners: Set<() => void> = new Set();

export const favoriteService = {
  subscribe(callback: () => void): () => void {
    favListeners.add(callback);
    return () => {
      favListeners.delete(callback);
    };
  },

  notify() {
    favListeners.forEach(callback => callback());
  },

  list(): string[] {
    const storage = getLocalStorage();
    if (!storage) return [];
    try {
      const favs = storage.getItem('garimpo_favorites');
      return favs ? JSON.parse(favs) : [];
    } catch {
      return [];
    }
  },

  async getFavoriteGames(): Promise<Game[]> {
    const ids = this.list();
    if (ids.length === 0) return [];
    const allGames = await gameService.getGames();
    return allGames.filter((game: Game) => ids.includes(game.id));
  },

  isFavorite(gameId: string): boolean {
    return this.list().includes(gameId);
  },

  toggle(gameId: string): boolean {
    const storage = getLocalStorage();
    if (!storage) return false;
    try {
      const favs = this.list();
      const index = favs.indexOf(gameId);
      let isFav = false;
      if (index === -1) {
        favs.push(gameId);
        isFav = true;
      } else {
        favs.splice(index, 1);
        isFav = false;
      }
      storage.setItem('garimpo_favorites', JSON.stringify(favs));
      this.notify();
      return isFav;
    } catch {
      return false;
    }
  }
};
