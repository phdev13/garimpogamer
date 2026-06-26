'use client';

import { useState, useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { GameCard } from '@/components/GameCard';
import { favoriteService } from '@/lib/gameService';
import type { Game } from '@/lib/types';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Search } from 'lucide-react';
import Link from 'next/link';

export default function FavoritosPage() {
  const [favorites, setFavorites] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load favorites on mount
    const loadFavs = async () => {
      try {
        const res = await fetch('/api/games');
        if (!res.ok) throw new Error('Failed to fetch');
        const allGames = await res.json();
        
        const favIds = favoriteService.list();
        const favGames = allGames.filter((g: Game) => favIds.includes(g.id));
        setFavorites(favGames);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    loadFavs();
    
    // Subscribe to changes
    const unsubscribe = favoriteService.subscribe(loadFavs);
    return unsubscribe;
  }, []);

  return (
    <main className="min-h-screen bg-[#030305] text-white">
      <Navbar />
      
      <div className="pt-24 pb-8 px-4 md:px-8 border-b border-white/5 bg-slate-900/20">
        <div className="max-w-7xl mx-auto space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 text-violet-400"
          >
            <Heart className="w-5 h-5 fill-current" />
            <span className="font-semibold tracking-wide uppercase text-sm">Biblioteca</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-5xl font-bold tracking-tight text-white"
          >
            Meus Favoritos
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-slate-400 max-w-2xl text-lg"
          >
            Os jogos que você marcou para acompanhar ou comprar depois.
          </motion.p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-500"></div>
          </div>
        ) : favorites.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <AnimatePresence mode="popLayout">
              {favorites.map((game, index) => (
                <motion.div
                  key={game.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                >
                  <GameCard game={game} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center text-center space-y-6 h-64 bg-white/5 border border-white/5 rounded-3xl"
          >
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center text-slate-500">
              <Heart className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-slate-300">Nenhum favorito ainda</h3>
              <p className="text-slate-500 max-w-md mx-auto">
                Você ainda não adicionou nenhum jogo à sua lista de favoritos.
              </p>
            </div>
            <Link 
              href="/catalogo"
              className="px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-xl transition-colors flex items-center gap-2"
            >
              <Search className="w-4 h-4" />
              Explorar Catálogo
            </Link>
          </motion.div>
        )}
      </div>
    </main>
  );
}
