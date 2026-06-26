'use client';

import type { Game } from '@/lib/types';
import { motion } from 'motion/react';
import Image from 'next/image';
import { Monitor, Bookmark, ExternalLink, Info, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { favoriteService } from '@/lib/gameService';
import { trackingService } from '@/lib/recommendationEngine';
import { mediaSrc } from '@/lib/media';

interface GameCardProps {
  game: Game;
}

export function GameCard({ game }: GameCardProps) {
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);
  const [isFav, setIsFav] = useState(() => favoriteService.isFavorite(game.id));

  // Sync state in render when game.id changes to avoid cascading effects
  const [prevGameId, setPrevGameId] = useState(game.id);
  if (game.id !== prevGameId) {
    setPrevGameId(game.id);
    setIsFav(favoriteService.isFavorite(game.id));
  }

  // Listen for general updates from favoriteService
  useEffect(() => {
    const unsubscribe = favoriteService.subscribe(() => {
      setIsFav(favoriteService.isFavorite(game.id));
    });
    
    return unsubscribe;
  }, [game.id]);

  const formatPrice = (price: number) => {
    if (price === 0) return 'Grátis';
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price);
  };

  const getBadgeColor = (type?: string) => {
    switch (type) {
      case 'discount': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.15)]';
      case 'free': return 'bg-violet-600/25 text-violet-300 border-violet-500/30 shadow-[0_0_12px_rgba(124,58,237,0.15)]';
      case 'new': return 'bg-orange-500/20 text-orange-400 border-orange-500/30 shadow-[0_0_12px_rgba(249,115,22,0.15)]';
      case 'lowspec': return 'bg-blue-500/20 text-blue-300 border-blue-500/30 shadow-[0_0_12px_rgba(59,130,246,0.15)]';
      case 'indie': return 'bg-pink-500/20 text-pink-300 border-pink-500/30 shadow-[0_0_12px_rgba(236,72,153,0.15)]';
      case 'demo': return 'bg-amber-500/20 text-amber-300 border-amber-500/30 shadow-[0_0_12px_rgba(245,158,11,0.15)]';
      default: return 'bg-white/5 text-slate-300 border-white/10';
    }
  };

  const handleCardClick = () => {
    trackingService.trackEvent('view_game', game.id);
    router.push(`/jogo/${game.slug}`);
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextState = favoriteService.toggle(game.id);
    if (nextState) {
      trackingService.trackEvent('favorite_add', game.id);
    }
  };

  const handleStoreClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    trackingService.trackEvent('click_store', game.id);
    window.open(game.officialUrl, '_blank', 'noopener,noreferrer');
  };

  const handleDetailsClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    trackingService.trackEvent('view_game', game.id);
    router.push(`/jogo/${game.slug}`);
  };

  return (
    <motion.div
      onClick={handleCardClick}
      className="group relative flex-shrink-0 w-[280px] sm:w-[310px] rounded-2xl overflow-hidden bg-[#0a0a0f] border border-white/5 cursor-pointer shadow-lg hover:shadow-[0_12px_36px_rgba(0,0,0,0.6)] hover:border-violet-500/20 transition-all duration-300"
      whileHover={{ y: -6 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      {/* Image Container */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-slate-900 to-[#0a0a0f]">
        <Image
          src={mediaSrc(game.coverUrl, game.title)}
          alt={game.title}
          fill
          sizes="(max-width: 640px) 280px, 310px"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        
        {/* Dark overlay for contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f] via-transparent to-black/20 opacity-70 z-10" />

        {/* Top Badges */}
        <div className="absolute top-3.5 left-3.5 flex flex-col gap-2 z-20">
          {game.badgeLabel && (
            <span className={cn("px-2.5 py-1 text-[10px] font-bold rounded uppercase tracking-wider backdrop-blur-md border", getBadgeColor(game.badgeType))}>
              {game.badgeLabel}
            </span>
          )}
        </div>

        {/* Hover Overlay Buttons (Sleek Blur UI) */}
        <div className={cn(
          "absolute inset-0 bg-[#030305]/85 p-5 flex flex-col justify-end transition-all duration-300 z-20 backdrop-blur-md",
          isHovered ? "opacity-100" : "opacity-0 pointer-events-none"
        )}>
          <div className="flex flex-col gap-4 translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
            <div className="flex items-center justify-between text-slate-300 text-xs font-semibold">
              <span className="bg-white/5 border border-white/10 px-2 py-1 rounded-md text-slate-300 text-[10px] uppercase font-mono">{game.genres[0]}</span>
              {game.rating && (
                <div className="flex items-center gap-1 text-amber-400">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span className="font-bold">{game.rating}</span>
                </div>
              )}
            </div>
            
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={handleStoreClick}
                className="flex items-center justify-center gap-1.5 bg-violet-600 hover:bg-violet-500 text-white py-2 rounded-xl text-xs font-bold transition-all shadow-lg active:scale-95"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Loja
              </button>
              <button
                onClick={handleDetailsClick}
                className="flex items-center justify-center gap-1.5 bg-white/5 hover:bg-white/10 text-slate-200 py-2 rounded-xl text-xs font-bold transition-all border border-white/10 active:scale-95"
              >
                <Info className="w-3.5 h-3.5" />
                Detalhes
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Info Container */}
      <div className="p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display font-bold text-base leading-snug text-slate-200 line-clamp-1 group-hover:text-violet-400 transition-colors">
            {game.title}
          </h3>
          <button
            onClick={handleFavoriteClick}
            className={cn(
              "text-slate-500 hover:text-violet-400 transition-colors shrink-0 p-1.5 -mr-1.5 -mt-1.5 rounded-full hover:bg-white/5",
              isFav && "text-violet-500 hover:text-violet-400"
            )}
            title={isFav ? "Remover dos favoritos" : "Salvar nos favoritos"}
          >
            <Bookmark className={cn("w-[18px] h-[18px]", isFav && "fill-violet-500")} />
          </button>
        </div>

        <div className="flex items-center justify-between mt-1">
          <div className="flex items-center gap-2 text-slate-400">
            <div className="w-6 h-6 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
              <Monitor className="w-3.5 h-3.5 text-violet-400" />
            </div>
            <span className="text-xs font-semibold tracking-wide">{game.store}</span>
          </div>

          <div className="flex items-center gap-2">
            {game.sourceType !== 'catalog' && game.originalPrice && game.price < game.originalPrice && (
              <span className="text-xs text-slate-500 font-semibold line-through">
                {formatPrice(game.originalPrice)}
              </span>
            )}
            <span className={cn(
              "font-bold text-sm sm:text-base",
              game.sourceType === 'catalog' ? "text-violet-300 font-bold" : game.price === 0 ? "text-emerald-400 font-extrabold" : "text-white"
            )}>
              {game.sourceType === 'catalog' ? 'Ver na loja' : formatPrice(game.price)}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
