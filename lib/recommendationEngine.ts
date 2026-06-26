'use client';

import type { Game } from './types';
import { favoriteService } from './gameService';

const STORAGE_KEY_EVENTS = 'garimpo_user_events';
const STORAGE_KEY_PREFS = 'garimpo_user_prefs';

type EventType = 'view_game' | 'click_store' | 'favorite_add' | 'search' | 'filter';

interface UserEvent {
  id: string;
  eventType: EventType;
  gameId?: string;
  query?: string;
  timestamp: number;
}

export interface UserPreferences {
  genres: Record<string, number>;
  tags: Record<string, number>;
  platforms: Record<string, number>;
  stores: Record<string, number>;
  priceSensitivity: number; // 0 to 1
  prefersFree: number;
  prefersDeals: number;
  prefersLowSpec: number;
  prefersIndie: number;
  prefersDemos: number;
}

export interface RecommendationScore {
  game: Game;
  score: number;
  reasons: string[];
}

export const trackingService = {
  getLocalStorage(): Storage | null {
    if (typeof window !== 'undefined') {
      return window.localStorage;
    }
    return null;
  },

  getEvents(): UserEvent[] {
    const storage = this.getLocalStorage();
    if (!storage) return [];
    try {
      const data = storage.getItem(STORAGE_KEY_EVENTS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  trackEvent(eventType: EventType, gameId?: string, query?: string) {
    const storage = this.getLocalStorage();
    if (!storage) return;

    try {
      const events = this.getEvents();
      events.push({
        id: Math.random().toString(36).substring(7),
        eventType,
        gameId,
        query,
        timestamp: Date.now()
      });

      // Keep only last 500 events
      if (events.length > 500) {
        events.shift();
      }

      storage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(events));
      
      // We don't have mockGames synchronously anymore, so recalculatePreferences needs the games list.
      // We will skip recalculating here and do it on demand.
    } catch (e) {
      console.error('Failed to track event', e);
    }
  },

  getPreferences(games: Game[]): UserPreferences {
    const storage = this.getLocalStorage();
    const defaultPrefs: UserPreferences = {
      genres: {}, tags: {}, platforms: {}, stores: {},
      priceSensitivity: 0.5, prefersFree: 0, prefersDeals: 0, prefersLowSpec: 0, prefersIndie: 0, prefersDemos: 0
    };
    
    // Dynamically calculate from events to avoid stale prefs
    const events = this.getEvents();
    if (events.length === 0) return defaultPrefs;
    
    const prefs: UserPreferences = { ...defaultPrefs };
    let priceSum = 0;
    let priceCount = 0;

    events.forEach(event => {
      const weight = event.eventType === 'favorite_add' ? 3 : 
                     event.eventType === 'click_store' ? 2 : 1;
      
      if (event.gameId) {
        const game = games.find(g => g.id === event.gameId);
        if (game) {
          game.genres.forEach(g => prefs.genres[g] = (prefs.genres[g] || 0) + weight);
          game.tags.forEach(t => prefs.tags[t] = (prefs.tags[t] || 0) + weight);
          game.platforms.forEach(p => prefs.platforms[p] = (prefs.platforms[p] || 0) + weight);
          prefs.stores[game.store] = (prefs.stores[game.store] || 0) + weight;

          if (game.isFree) prefs.prefersFree += weight;
          if (game.discountPercent && game.discountPercent > 0) prefs.prefersDeals += weight;
          if (game.isLowSpec) prefs.prefersLowSpec += weight;
          if (game.isIndie) prefs.prefersIndie += weight;
          if (game.hasDemo) prefs.prefersDemos += weight;

          if (!game.isFree) {
            priceSum += game.currentPrice * weight;
            priceCount += weight;
          }
        }
      }
    });

    if (priceCount > 0) {
      prefs.priceSensitivity = Math.min(1, Math.max(0, 1 - ((priceSum / priceCount) / 200)));
    } else {
      prefs.priceSensitivity = 0.5;
    }

    return prefs;
  },
  
  clearHistory() {
     const storage = this.getLocalStorage();
     if (!storage) return;
     storage.removeItem(STORAGE_KEY_EVENTS);
     storage.removeItem(STORAGE_KEY_PREFS);
  }
};

export const recommendationEngine = {
  calculateGameScore(game: Game, prefs: UserPreferences, context?: { ignoreIds?: string[], boostGenre?: string }): RecommendationScore {
    let score = 0;
    const reasons: string[] = [];

    if (context?.ignoreIds?.includes(game.id)) {
      return { game, score: -1000, reasons: [] };
    }

    // New user fallback (if preferences are completely empty)
    const isColdStart = Object.keys(prefs.genres).length === 0;

    if (isColdStart) {
      // General scoring for cold start
      if (game.rating >= 9.0) { score += 20; reasons.push("Aclamado"); }
      if (game.isFree) { score += 15; reasons.push("Popular e Grátis"); }
      if (game.discountPercent && game.discountPercent >= 50) { score += 15; reasons.push("Ótimo Desconto"); }
      if (game.isNew) { score += 10; reasons.push("Lançamento"); }
      return { game, score, reasons };
    }

    // Personalized Scoring
    let genreScore = 0;
    game.genres.forEach(g => {
      if (prefs.genres[g]) genreScore += prefs.genres[g] * 5;
      if (context?.boostGenre === g) genreScore += 20;
    });
    if (genreScore > 0) {
      score += genreScore;
      reasons.push("Gêneros que você curte");
    }

    let tagScore = 0;
    game.tags.forEach(t => {
      if (prefs.tags[t]) tagScore += prefs.tags[t] * 3;
    });
    if (tagScore > 0) {
      score += tagScore;
      if (reasons.length === 0) reasons.push("Tags do seu interesse");
    }

    if (game.isFree && prefs.prefersFree > 5) {
      score += 20;
      reasons.push("Grátis para você");
    }

    if (game.discountPercent && game.discountPercent >= 50 && prefs.prefersDeals > 5) {
      score += 20;
      reasons.push(`Desconto de ${game.discountPercent}%`);
    }
    
    if (game.isLowSpec && prefs.prefersLowSpec > 5) {
      score += 15;
      reasons.push("Deve rodar liso");
    }
    
    if (game.isIndie && prefs.prefersIndie > 5) {
      score += 15;
      reasons.push("Indie em destaque");
    }

    if (game.rating >= 9.0) {
      score += 10;
    }

    return { game, score, reasons: Array.from(new Set(reasons)) };
  },

  getRecommendations(allGames: Game[], options?: {
    limit?: number;
    excludeIds?: string[];
    requireFree?: boolean;
    requireDeals?: boolean;
    requireLowSpec?: boolean;
    requireIndie?: boolean;
    contextGameId?: string;
  }): RecommendationScore[] {
    const prefs = trackingService.getPreferences(allGames);
    let candidates = allGames;

    if (options?.requireFree) candidates = candidates.filter(g => g.isFree);
    if (options?.requireDeals) candidates = candidates.filter(g => g.discountPercent && g.discountPercent > 0);
    if (options?.requireLowSpec) candidates = candidates.filter(g => g.isLowSpec);
    if (options?.requireIndie) candidates = candidates.filter(g => g.isIndie);

    let ignoreIds = options?.excludeIds ? [...options.excludeIds] : [];
    
    // Penalize recently viewed or favorited games slightly to discover new ones
    // Or ignore them if we don't want repeats
    const favs = favoriteService.list();
    ignoreIds = [...ignoreIds, ...favs];
    
    if (options?.contextGameId) {
      ignoreIds.push(options.contextGameId);
    }

    let scored = candidates.map(game => {
      // If we are on a game page, boost games with similar genres
      let boostGenre: string | undefined = undefined;
      if (options?.contextGameId) {
        const contextGame = allGames.find(g => g.id === options.contextGameId);
        if (contextGame && contextGame.genres.length > 0) {
          boostGenre = contextGame.genres[0];
        }
      }

      return this.calculateGameScore(game, prefs, { ignoreIds, boostGenre });
    });

    scored = scored.filter(s => s.score > 0);
    scored.sort((a, b) => b.score - a.score);
    
    // Fallback if not enough recommendations
    if (scored.length === 0) {
       scored = candidates
         .filter(c => !ignoreIds.includes(c.id))
         .map(c => ({ game: c, score: 1, reasons: ["Populares"] }));
    }

    if (options?.limit) {
      return scored.slice(0, options.limit);
    }

    return scored;
  },

  getSimilarGames(allGames: Game[], gameId: string, limit: number = 4): RecommendationScore[] {
    const game = allGames.find(g => g.id === gameId);
    if (!game) return [];

    let scored = allGames
      .filter(g => g.id !== gameId)
      .map(g => {
        let score = 0;
        const reasons: string[] = [];
        
        // Similar Genre
        const commonGenres = g.genres.filter(gen => game.genres.includes(gen));
        if (commonGenres.length > 0) {
          score += commonGenres.length * 15;
          reasons.push("Mesmo Gênero");
        }
        
        // Similar Tags
        const commonTags = g.tags.filter(t => game.tags.includes(t));
        if (commonTags.length > 0) {
          score += commonTags.length * 10;
        }

        // Similar specs/price
        if (game.isLowSpec && g.isLowSpec) {
          score += 10;
          reasons.push("PC Fraco");
        }
        if (game.isFree && g.isFree) {
           score += 10;
           reasons.push("Também Grátis");
        }

        return { game: g, score, reasons: Array.from(new Set(reasons)) };
      });

    scored = scored.filter(s => s.score > 0);
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit);
  }
};
