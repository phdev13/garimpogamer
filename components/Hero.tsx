'use client';

import { motion } from 'motion/react';
import type { Game } from '@/lib/types';
import { Play, Bookmark, ChevronRight, Monitor, Star, ExternalLink, Info } from 'lucide-react';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { favoriteService } from '@/lib/gameService';
import { mediaSrc } from '@/lib/media';

interface HeroProps {
  games: Game[];
}

export function Hero({ games }: HeroProps) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentGame = games[currentIndex];
  const [isFav, setIsFav] = useState(() => currentGame ? favoriteService.isFavorite(currentGame.id) : false);

  // Sync state in render when currentGame changes to avoid cascading effects
  const [prevGameId, setPrevGameId] = useState(currentGame?.id);
  if (currentGame && currentGame.id !== prevGameId) {
    setPrevGameId(currentGame.id);
    setIsFav(favoriteService.isFavorite(currentGame.id));
  }

  // Auto advance slide every 10 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % games.length);
    }, 10000);
    return () => clearInterval(timer);
  }, [games.length]);

  // Sync favorite state via subscriptions
  useEffect(() => {
    if (!currentGame) return;
    
    const unsubscribe = favoriteService.subscribe(() => {
      setIsFav(favoriteService.isFavorite(currentGame.id));
    });

    return unsubscribe;
  }, [currentGame]);

  const nextSlide = () => setCurrentIndex((prev) => (prev + 1) % games.length);

  if (!currentGame) return null;

  const handleFavoriteToggle = () => {
    favoriteService.toggle(currentGame.id);
  };

  const handleVerOferta = () => {
    window.open(currentGame.officialUrl, '_blank', 'noopener,noreferrer');
  };

  const handleDetailsClick = () => {
    router.push(`/jogo/${currentGame.slug}`);
  };

  return (
    <section className="relative w-full h-[70vh] min-h-[620px] max-h-[760px] flex items-center pt-24 pb-12 overflow-hidden">
      {/* Background Image Setup */}
      <div className="absolute inset-0 z-0">
        <AnimateBackground image={mediaSrc(currentGame.heroImageUrl || currentGame.coverUrl, currentGame.title)} id={currentGame.id} />
        {/* Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#030305] via-[#030305]/90 to-transparent z-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#030305] via-[#030305]/10 to-[#030305]/60 z-10" />
        <div className="absolute inset-0 bg-[#030305]/20 backdrop-blur-[2px] z-10" />
        {/* Vignette */}
        <div className="absolute inset-0 shadow-[inset_0_0_200px_rgba(3,3,5,0.9)] z-10 pointer-events-none" />
      </div>

      <div className="container mx-auto px-4 md:px-6 relative z-20 flex w-full">
        
        {/* Left Navigation Indicators (Desktop) */}
        <div className="hidden lg:flex flex-col justify-center gap-6 mr-12 w-8">
          {games.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className="group relative flex items-center justify-center w-full h-8 cursor-pointer"
            >
              {idx === currentIndex && (
                <motion.div
                  layoutId="hero-active-indicator"
                  className="absolute left-0 w-1 h-full bg-violet-500 rounded-full"
                />
              )}
              <span
                className={cn(
                  "font-mono text-xs font-semibold transition-all duration-300",
                  idx === currentIndex ? "text-white pl-4" : "text-slate-500 group-hover:text-slate-300"
                )}
              >
                0{idx + 1}
              </span>
            </button>
          ))}
        </div>

        {/* Main Content */}
        <div className="flex-1 w-full max-w-3xl flex flex-col justify-center">
          <motion.div
            key={`content-${currentGame.id}`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex flex-col gap-5 md:gap-6"
          >
            {/* Badge */}
            {currentGame.badgeLabel && (
              <div className="self-start">
                <span className="inline-block px-4 py-1.5 bg-violet-600/25 border border-violet-500/30 text-violet-300 text-xs font-bold tracking-widest uppercase rounded-full backdrop-blur-md shadow-[0_0_15px_rgba(124,58,237,0.15)]">
                  {currentGame.badgeLabel}
                </span>
              </div>
            )}

            {/* Title */}
            <h1 className="font-display text-4xl md:text-6xl lg:text-[76px] font-bold tracking-tighter text-white leading-[0.95] drop-shadow-2xl">
              {currentGame.title}
            </h1>

            {/* Meta tags */}
            <div className="flex flex-wrap items-center gap-3 text-xs md:text-sm font-semibold text-slate-300 bg-white/5 w-fit px-4 py-2 rounded-xl backdrop-blur-sm border border-white/5">
              <div className="flex items-center gap-2">
                {currentGame.genres.map((genre, i) => (
                  <span key={genre} className="flex items-center gap-2 text-slate-200">
                    {i > 0 && <span className="w-1 h-1 rounded-full bg-slate-600" />}
                    {genre}
                  </span>
                ))}
              </div>
              <div className="w-1.5 h-1.5 rounded-full bg-slate-600" />
              <div className="flex items-center gap-1.5 text-slate-300">
                <Monitor className="w-4 h-4 text-violet-400" />
                <span className="capitalize">{currentGame.platform[0]}</span>
              </div>
              
              {currentGame.originalPrice && currentGame.price < currentGame.originalPrice && (
                <>
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-600" />
                  <div className="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-extrabold text-xs border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                    -{Math.round((1 - currentGame.price / currentGame.originalPrice) * 100)}%
                  </div>
                </>
              )}

              {currentGame.rating && (
                <>
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-600" />
                  <div className="flex items-center gap-1 text-amber-400">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span>{currentGame.rating}</span>
                  </div>
                </>
              )}
            </div>

            {/* Description */}
            <p className="text-slate-300 text-base md:text-lg leading-relaxed max-w-[620px] font-semibold drop-shadow-md">
              {currentGame.shortDescription || currentGame.description}
            </p>

            {/* Quick Info Badges */}
            <div className="flex items-center gap-4 mt-2 hidden sm:flex">
              {currentGame.price === 0 && (
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Grátis Agora
                </div>
              )}
              <div className="flex items-center gap-2 text-xs font-bold text-violet-400 bg-violet-500/10 border border-violet-500/20 px-2.5 py-1 rounded-lg">
                <div className="w-1.5 h-1.5 rounded-full bg-violet-400" />
                {currentGame.store} Oficial
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center gap-3.5 mt-4 w-full sm:w-auto">
              <button
                onClick={handleVerOferta}
                className="flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-500 hover:to-violet-400 text-white px-8 py-3.5 rounded-xl font-bold transition-all shadow-[0_0_30px_rgba(124,58,237,0.3)] hover:shadow-[0_0_40px_rgba(124,58,237,0.5)] hover:-translate-y-0.5 active:scale-95 w-full sm:w-auto cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Ver Oferta</span>
              </button>
              
              <button
                onClick={handleDetailsClick}
                className="flex items-center justify-center gap-2 px-8 py-3.5 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold transition-all border border-white/10 backdrop-blur-md active:scale-95 hover:border-white/20 w-full sm:w-auto cursor-pointer"
              >
                <Info className="w-4 h-4 text-violet-400" />
                <span>Detalhes</span>
              </button>
              
              <button
                onClick={handleFavoriteToggle}
                className={cn(
                  "p-3.5 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-xl transition-all border border-white/10 backdrop-blur-md active:scale-95 hover:border-white/20 cursor-pointer w-full sm:w-auto flex items-center justify-center gap-2 sm:gap-0",
                  isFav && "border-violet-500/30 bg-violet-600/10 text-violet-400 hover:bg-violet-600/20"
                )}
                title={isFav ? "Remover dos favoritos" : "Salvar nos favoritos"}
              >
                <Bookmark className={cn("w-4.5 h-4.5", isFav && "fill-violet-500 text-violet-500")} />
                <span className="sm:hidden text-sm font-bold">
                  {isFav ? "Remover dos Favoritos" : "Salvar nos Favoritos"}
                </span>
              </button>
            </div>
          </motion.div>
        </div>
        
        {/* Right Arrow (Desktop) */}
        <div className="hidden lg:flex flex-col justify-center absolute right-4 md:right-8 z-30">
           <button 
             onClick={nextSlide}
             className="w-12 h-12 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-white backdrop-blur-lg transition-all hover:scale-105 active:scale-95 shadow-xl cursor-pointer"
           >
             <ChevronRight className="w-5 h-5" />
           </button>
        </div>
      </div>
      
      {/* Mobile Controls */}
      <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-2 lg:hidden z-30">
        {games.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={cn(
              "h-1.5 rounded-full transition-all duration-300 cursor-pointer",
              idx === currentIndex ? "bg-violet-500 w-8 shadow-[0_0_10px_rgba(124,58,237,0.5)]" : "bg-white/20 w-1.5 hover:bg-white/40"
            )}
          />
        ))}
      </div>
    </section>
  );
}

// Separate component for background animation to not re-render heavy images too jarringly
function AnimateBackground({ image, id }: { image: string, id: string }) {
  return (
    <motion.div
      key={id}
      initial={{ opacity: 0, scale: 1.05 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="absolute inset-0"
    >
      {image && (
        <Image
          src={image}
          alt="Background"
          fill
          className="object-cover object-right md:object-center"
          priority
          referrerPolicy="no-referrer"
          quality={90}
        />
      )}
    </motion.div>
  );
}
