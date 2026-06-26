'use client';

import { useEffect, useState } from 'react';
import type { Game } from '@/lib/types';
import { recommendationEngine, RecommendationScore } from '@/lib/recommendationEngine';
import { GameCard } from './GameCard';
import { GameSection } from './GameSection';

interface RecommendationSectionProps {
  title: string;
  subtitle?: string;
  type: 'foryou' | 'similar' | 'deals' | 'lowspec' | 'free';
  contextGameId?: string;
  limit?: number;
}

export default function RecommendationSection({ title, subtitle, type, contextGameId, limit = 6 }: RecommendationSectionProps) {
  const [recommendations, setRecommendations] = useState<RecommendationScore[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadRecs() {
      try {
        const res = await fetch('/api/games');
        if (!res.ok) throw new Error('Failed to load games');
        const allGames = await res.json();
        
        let recs: RecommendationScore[] = [];
        switch (type) {
          case 'foryou':
            recs = recommendationEngine.getRecommendations(allGames, { limit });
            break;
          case 'similar':
            if (contextGameId) {
              recs = recommendationEngine.getSimilarGames(allGames, contextGameId, limit);
            }
            break;
          case 'deals':
            recs = recommendationEngine.getRecommendations(allGames, { limit, requireDeals: true, contextGameId });
            break;
          case 'lowspec':
            recs = recommendationEngine.getRecommendations(allGames, { limit, requireLowSpec: true, contextGameId });
            break;
          case 'free':
            recs = recommendationEngine.getRecommendations(allGames, { limit, requireFree: true, contextGameId });
            break;
        }
        setRecommendations(recs);
      } catch (e) {
        console.error("Failed to load recommendations", e);
      } finally {
        setIsLoading(false);
      }
    }
    loadRecs();
  }, [type, contextGameId, limit]);

  if (isLoading) {
    return (
      <GameSection title={title} subtitle={subtitle}>
         {[...Array(4)].map((_, i) => (
           <div key={i} className="snap-start shrink-0 w-[280px] md:w-[320px] h-[360px] animate-pulse bg-white/5 rounded-2xl border border-white/5"></div>
         ))}
      </GameSection>
    );
  }

  if (recommendations.length === 0) return null;

  return (
    <GameSection title={title} subtitle={subtitle}>
      {recommendations.map((rec) => (
        <div key={rec.game.id} className="snap-start shrink-0 relative group">
          <GameCard game={rec.game} />
          {rec.reasons.length > 0 && (
            <div className="absolute top-2 left-2 z-20 pointer-events-none">
               <span className="bg-violet-600/90 text-white text-[10px] uppercase tracking-wider px-2 py-1 rounded shadow-sm backdrop-blur-md font-bold">
                 {rec.reasons[0]}
               </span>
            </div>
          )}
        </div>
      ))}
    </GameSection>
  );
}
