'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, Filter, SlidersHorizontal, RefreshCw, AlertCircle, Sparkles, Trash2, ChevronDown, Check, X, Bookmark } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { Game } from '@/lib/types';
import { GameCard } from '@/components/GameCard';
import { Navbar } from '@/components/Navbar';
import { recommendationEngine, trackingService } from '@/lib/recommendationEngine';
import { cn } from '@/lib/utils';
import { FriendlyAdSlot } from '@/components/FriendlyAdSlot';

interface CatalogViewProps {
  initialPreset?: 'gratis' | 'promocoes' | 'pc-fraco' | 'indies' | 'lancamentos' | 'demos' | 'bem-avaliados';
  title: string;
  subtitle: string;
}

function CatalogViewContent({ initialPreset, title, subtitle }: CatalogViewProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // States
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [loadedCount, setLoadedCount] = useState(6); // Carregar mais pagination
  const [games, setGames] = useState<Game[]>([]);
  
  // Filters State
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedPreset, setSelectedPreset] = useState<string>(initialPreset || searchParams.get('preset') || 'todos');
  const [selectedStore, setSelectedStore] = useState<string>('todos');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('todos');
  const [selectedGenre, setSelectedGenre] = useState<string>('todos');
  const [maxPrice, setMaxPrice] = useState<number>(() => {
    const maxP = searchParams.get('maxPrice');
    return maxP ? parseFloat(maxP) : 300;
  });
  const [sortBy, setSortBy] = useState<string>('recentes');

  // Fetch games
  useEffect(() => {
    async function fetchGames() {
      try {
        const endpoint = searchQuery.trim()
          ? `/api/search?q=${encodeURIComponent(searchQuery.trim())}`
          : '/api/games';
        const res = await fetch(endpoint);
        if (!res.ok) throw new Error('Falha ao carregar jogos');
        const data = await res.json();
        setGames(data);
      } catch (err) {
        console.error(err);
        setErrorState(true);
      } finally {
        setLoading(false);
      }
    }
    fetchGames();
  }, [searchQuery]);

  // Sync search query parameter in render to avoid cascading effects
  const [prevSearchParam, setPrevSearchParam] = useState(() => searchParams.get('q') || '');
  const currentSearchParam = searchParams.get('q') || '';
  if (currentSearchParam !== prevSearchParam) {
    setPrevSearchParam(currentSearchParam);
    setSearchQuery(currentSearchParam);
  }

  // Sync loading state when any filter changes in render
  const [prevFilters, setPrevFilters] = useState(() => ({
    preset: selectedPreset,
    store: selectedStore,
    platform: selectedPlatform,
    genre: selectedGenre,
    maxPrice,
    sortBy
  }));

  const filtersChanged = 
    selectedPreset !== prevFilters.preset ||
    selectedStore !== prevFilters.store ||
    selectedPlatform !== prevFilters.platform ||
    selectedGenre !== prevFilters.genre ||
    maxPrice !== prevFilters.maxPrice ||
    sortBy !== prevFilters.sortBy;

  if (filtersChanged) {
    setPrevFilters({
      preset: selectedPreset,
      store: selectedStore,
      platform: selectedPlatform,
      genre: selectedGenre,
      maxPrice,
      sortBy
    });
  }

  // Clean all filters
  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedPreset('todos');
    setSelectedStore('todos');
    setSelectedPlatform('todos');
    setSelectedGenre('todos');
    setMaxPrice(300);
    setSortBy('recentes');
    router.replace('/catalogo');
  };

  // Genres, Stores & Platforms lists
  const genres = useMemo(() => {
    const set = new Set<string>();
    games.forEach(g => g.genres.forEach(genre => set.add(genre)));
    return Array.from(set);
  }, [games]);

  const uniqueGames = useMemo(() => {
    const seen = new Set<string>();
    return games.filter((game) => {
      const key = game.slug.toLowerCase().trim();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [games]);

  const stores = ['Steam', 'Epic', 'GOG', 'Nuuvem'];
  const platforms = [
    { label: 'Windows', val: 'windows' },
    { label: 'Mac OS', val: 'mac' },
    { label: 'Linux', val: 'linux' },
    { label: 'PlayStation', val: 'playstation' },
    { label: 'Xbox', val: 'xbox' }
  ];

  // Filtering Logic
  const filteredGames = useMemo(() => {
    let result = [...uniqueGames];

    // Local Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(g => 
        g.title.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        g.shortDescription.toLowerCase().includes(q) ||
        g.genres.some(gen => gen.toLowerCase().includes(q)) ||
        g.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    // Category presets
    if (selectedPreset !== 'todos') {
      switch (selectedPreset) {
        case 'gratis':
          result = result.filter(g => g.isFree);
          break;
        case 'promocoes':
          result = result.filter(g => g.originalPrice && g.price < g.originalPrice && !g.isFree);
          break;
        case 'pc-fraco':
          result = result.filter(g => g.isLowSpec);
          break;
        case 'indies':
          result = result.filter(g => g.isIndie);
          break;
        case 'lancamentos':
          result = result.filter(g => g.isNew);
          break;
        case 'demos':
          result = result.filter(g => g.hasDemo);
          break;
        case 'bem-avaliados':
          result = result.filter(g => g.rating >= 9.0);
          break;
      }
    }

    // Store filter
    if (selectedStore !== 'todos') {
      result = result.filter(g => g.store === selectedStore);
    }

    // Platform filter
    if (selectedPlatform !== 'todos') {
      result = result.filter(g => g.platform.includes(selectedPlatform as any));
    }

    // Genre filter
    if (selectedGenre !== 'todos') {
      result = result.filter(g => g.genres.includes(selectedGenre));
    }

    // Price slider
    result = result.filter(g => g.price <= maxPrice);

    // Sorting
    switch (sortBy) {
      case 'recomendado':
        const prefs = trackingService.getPreferences(uniqueGames);
        result.sort((a, b) => {
          const scoreA = recommendationEngine.calculateGameScore(a, prefs).score;
          const scoreB = recommendationEngine.calculateGameScore(b, prefs).score;
          return scoreB - scoreA;
        });
        break;
      case 'recentes':
        result.sort((a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime());
        break;
      case 'maior-desconto':
        result.sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0));
        break;
      case 'menor-preco':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'melhor-avaliacao':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'nome-az':
        result.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }

    return result;
  }, [uniqueGames, searchQuery, selectedPreset, selectedStore, selectedPlatform, selectedGenre, maxPrice, sortBy]);

  // Paginated display subset
  const displayedGames = useMemo(() => {
    return filteredGames.slice(0, loadedCount);
  }, [filteredGames, loadedCount]);

  const loadMore = () => {
    setLoadedCount(prev => prev + 6);
  };

  const hasMore = filteredGames.length > displayedGames.length;

  return (
    <main className="min-h-screen bg-[#030305] flex flex-col pt-24 pb-20 overflow-x-hidden">
      <Navbar />

      {/* Decorative ambient background lights */}
      <div className="absolute top-40 right-0 w-[40%] h-[400px] bg-violet-600/5 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute top-[800px] left-0 w-[30%] h-[450px] bg-indigo-600/5 blur-[160px] rounded-full pointer-events-none" />

      <div className="container mx-auto px-4 md:px-6 relative z-10 flex-1 flex flex-col">
        
        {/* Header section with description */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8 pb-6 border-b border-white/5">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 bg-violet-600/10 border border-violet-500/20 text-violet-400 rounded-lg">
                <SlidersHorizontal className="w-5 h-5" />
              </span>
              <h1 className="text-2xl md:text-3xl font-display font-bold text-white uppercase tracking-tight">
                {title}
              </h1>
            </div>
            <p className="text-slate-400 text-sm font-semibold pl-10">
              {subtitle}
            </p>
          </div>

        </div>

        {/* Error State View */}
        {errorState ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 text-center max-w-md mx-auto">
            <div className="p-4 bg-rose-600/10 border border-rose-500/20 text-rose-400 rounded-full mb-6 shadow-[0_0_20px_rgba(239,68,68,0.1)]">
              <AlertCircle className="w-10 h-10" />
            </div>
            <h2 className="text-xl font-display font-bold text-white uppercase tracking-tight mb-2">Ops! Falha na Sincronização</h2>
            <p className="text-slate-400 text-sm leading-relaxed mb-6 font-semibold">
              Não foi possível estabelecer contato com a base de dados do Garimpo Gamer. Verifique sua conexão ou tente novamente em alguns instantes.
            </p>
            <button
              onClick={async () => {
                setLoading(true);
                setErrorState(false);
                try {
                  const res = await fetch('/api/games');
                  if (!res.ok) throw new Error('Falha ao carregar jogos');
                  const data = await res.json();
                  setGames(data);
                } catch (err) {
                  console.error(err);
                  setErrorState(true);
                } finally {
                  setLoading(false);
                }
              }}
              className="flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-xs font-bold text-white transition-all cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 text-violet-400" />
              Tentar Novamente
            </button>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            
            {/* Desktop Filters Sidebar */}
            <aside className="hidden lg:flex flex-col w-64 bg-[#0a0a0f] border border-white/5 rounded-2xl p-5 shrink-0 gap-6 sticky top-24">
              <div className="flex items-center justify-between pb-3 border-b border-white/5">
                <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">Filtros Avançados</span>
                <button 
                  onClick={handleClearFilters}
                  className="text-[10px] font-bold text-slate-500 hover:text-violet-400 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  Limpar
                </button>
              </div>

              {/* Preset selection */}
              <div className="flex flex-col gap-2.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Categoria</label>
                <div className="flex flex-col gap-1">
                  {[
                    { label: 'Todos os Jogos', val: 'todos' },
                    { label: 'Grátis Agora', val: 'gratis' },
                    { label: 'Promoções', val: 'promocoes' },
                    { label: 'PC Fraco', val: 'pc-fraco' },
                    { label: 'Indie', val: 'indies' },
                    { label: 'Lançamentos', val: 'lancamentos' },
                    { label: 'Demos', val: 'demos' },
                    { label: 'Bem Avaliados', val: 'bem-avaliados' }
                  ].map((preset) => (
                    <button
                      key={preset.val}
                      onClick={() => setSelectedPreset(preset.val)}
                      className={cn(
                        "w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer",
                        selectedPreset === preset.val 
                          ? "bg-violet-600 text-white font-bold shadow-lg shadow-violet-600/10" 
                          : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                      )}
                    >
                      {preset.label}
                      {selectedPreset === preset.val && <Check className="w-3.5 h-3.5 text-white" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price filter slider */}
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Preço Máximo</label>
                  <span className="text-xs font-bold text-violet-400 font-mono">
                    {maxPrice === 0 ? 'Grátis' : maxPrice >= 300 ? 'Qualquer valor' : `Até R$ ${maxPrice}`}
                  </span>
                </div>
                <input 
                  type="range"
                  min="0"
                  max="300"
                  step="10"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                  className="w-full accent-violet-500 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-bold text-slate-600">
                  <span>R$ 0</span>
                  <span>R$ 150</span>
                  <span>Qualquer</span>
                </div>
              </div>

              {/* Stores selector */}
              <div className="flex flex-col gap-2.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Loja / Distribuidor</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => setSelectedStore('todos')}
                    className={cn(
                      "px-2 py-1.5 rounded-xl text-center text-xs font-semibold border cursor-pointer transition-all",
                      selectedStore === 'todos'
                        ? "bg-violet-600/15 border-violet-500 text-violet-300"
                        : "bg-transparent border-white/5 text-slate-400 hover:text-slate-200"
                    )}
                  >
                    Todos
                  </button>
                  {stores.map(store => (
                    <button
                      key={store}
                      onClick={() => setSelectedStore(store)}
                      className={cn(
                        "px-2 py-1.5 rounded-xl text-center text-xs font-semibold border cursor-pointer transition-all truncate",
                        selectedStore === store
                          ? "bg-violet-600/15 border-violet-500 text-violet-300"
                          : "bg-transparent border-white/5 text-slate-400 hover:text-slate-200"
                      )}
                    >
                      {store}
                    </button>
                  ))}
                </div>
              </div>

              {/* Platforms */}
              <div className="flex flex-col gap-2.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Plataforma</label>
                <select
                  value={selectedPlatform}
                  onChange={(e) => setSelectedPlatform(e.target.value)}
                  className="bg-[#050508] border border-white/10 rounded-xl text-xs font-semibold px-3 py-2 text-slate-300 outline-none w-full focus:border-violet-500"
                >
                  <option value="todos">Todas as Plataformas</option>
                  {platforms.map(p => (
                    <option key={p.val} value={p.val}>{p.label}</option>
                  ))}
                </select>
              </div>

              {/* Genres */}
              <div className="flex flex-col gap-2.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Gênero</label>
                <select
                  value={selectedGenre}
                  onChange={(e) => setSelectedGenre(e.target.value)}
                  className="bg-[#050508] border border-white/10 rounded-xl text-xs font-semibold px-3 py-2 text-slate-300 outline-none w-full focus:border-violet-500"
                >
                  <option value="todos">Todos os Gêneros</option>
                  {genres.map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>

            </aside>

            {/* Main grid & list section */}
            <div className="flex-1 w-full flex flex-col gap-6">
              
              {/* Toolbar search + ordering */}
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between w-full bg-[#0a0a0f] border border-white/5 rounded-2xl p-4">
                
                {/* Embedded dynamic search */}
                <div className="relative w-full sm:w-72">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Filtrar nesta página..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[#030305] border border-white/5 rounded-xl pl-10 pr-4 py-2 text-xs font-semibold text-white focus:outline-none focus:border-violet-500/50"
                  />
                </div>

                {/* Ordering & Mobile filter trigger */}
                <div className="flex items-center gap-3 justify-end w-full sm:w-auto">
                  <button
                    onClick={() => setMobileFiltersOpen(true)}
                    className="flex lg:hidden items-center gap-1.5 px-3 py-2 bg-white/5 border border-white/5 hover:bg-white/10 text-xs font-bold text-slate-300 rounded-xl transition-all cursor-pointer"
                  >
                    <Filter className="w-3.5 h-3.5" />
                    Filtros
                  </button>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500 shrink-0 hidden sm:inline">Ordenar:</span>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="bg-[#030305] border border-white/5 rounded-xl text-xs font-bold px-3 py-2 text-slate-300 outline-none focus:border-violet-500"
                    >
                      <option value="recomendado">Recomendado para Você</option>
                      <option value="recentes">Mais Recentes</option>
                      <option value="maior-desconto">Maior Desconto</option>
                      <option value="menor-preco">Menor Preço</option>
                      <option value="melhor-avaliacao">Melhor Avaliação</option>
                      <option value="nome-az">Nome A-Z</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Grid content rendering */}
              {loading ? (
                /* Skeleton Loader */
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div key={idx} className="bg-[#0a0a0f] border border-white/5 rounded-2xl overflow-hidden shadow-md animate-pulse">
                      <div className="aspect-[16/10] bg-white/5 w-full" />
                      <div className="p-5 flex flex-col gap-4">
                        <div className="h-5 bg-white/5 rounded w-3/4" />
                        <div className="flex justify-between items-center mt-2">
                          <div className="h-4 bg-white/5 rounded w-1/4" />
                          <div className="h-4 bg-white/5 rounded w-1/3" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredGames.length === 0 ? (
                /* Beautiful empty state */
                <div className="flex-1 flex flex-col items-center justify-center py-20 text-center max-w-sm mx-auto">
                  <div className="p-4 bg-violet-600/5 border border-violet-500/10 text-violet-400 rounded-2xl mb-5 shadow-[inset_0_0_20px_rgba(124,58,237,0.05)]">
                    <Sparkles className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-display font-bold text-white uppercase tracking-tight mb-2">Sem Resultados</h3>
                  <p className="text-slate-400 text-xs leading-relaxed mb-6 font-semibold">
                    Infelizmente nenhum jogo corresponde aos critérios de filtragem selecionados. Tente relaxar as restrições ou limpe os filtros.
                  </p>
                  <button
                    onClick={handleClearFilters}
                    className="px-5 py-2.5 bg-violet-600 hover:bg-violet-500 rounded-xl text-xs font-bold text-white transition-all shadow-lg active:scale-95 cursor-pointer"
                  >
                    Resetar Filtros
                  </button>
                </div>
              ) : (
                /* Actual Cards Grid with fade-in animation */
                <div className="flex flex-col gap-8">
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {displayedGames.map((game, idx) => (
                      <motion.div
                        key={game.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: Math.min(idx * 0.05, 0.3) }}
                        className="flex justify-center"
                      >
                        <GameCard game={game} />
                      </motion.div>
                    ))}
                  </div>

                  {filteredGames.length >= 8 && (
                    <FriendlyAdSlot
                      placement="search_results_inline"
                      pageKey="catalog"
                      className="mt-2"
                    />
                  )}

                  {/* Load More pagination button */}
                  {hasMore && (
                    <div className="flex justify-center pt-4">
                      <button
                        onClick={loadMore}
                        className="flex items-center gap-2 px-8 py-3 bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 text-xs font-bold text-slate-300 hover:text-white rounded-xl transition-all cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-violet-400" />
                        Carregar Mais Jogos
                      </button>
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>
        )}

      </div>

      {/* Mobile Filters Sliding Drawer Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFiltersOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 lg:hidden"
            />
            {/* Sheet */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-[290px] bg-[#0a0a0f] border-l border-white/5 z-50 p-6 flex flex-col gap-6 overflow-y-auto lg:hidden"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/5">
                <span className="text-sm font-bold text-white uppercase tracking-wider">Filtros</span>
                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  className="p-1.5 rounded-lg bg-white/5 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Preset selection (Mobile) */}
              <div className="flex flex-col gap-2.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Categoria</label>
                <div className="grid grid-cols-2 gap-1">
                  {[
                    { label: 'Todos', val: 'todos' },
                    { label: 'Grátis', val: 'gratis' },
                    { label: 'Promo', val: 'promocoes' },
                    { label: 'PC Fraco', val: 'pc-fraco' },
                    { label: 'Indies', val: 'indies' },
                    { label: 'Lançados', val: 'lancamentos' },
                    { label: 'Demos', val: 'demos' },
                    { label: 'Nota 9+', val: 'bem-avaliados' }
                  ].map((preset) => (
                    <button
                      key={preset.val}
                      onClick={() => setSelectedPreset(preset.val)}
                      className={cn(
                        "text-left px-2 py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer truncate",
                        selectedPreset === preset.val 
                          ? "bg-violet-600 text-white font-bold" 
                          : "bg-white/5 text-slate-400"
                      )}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price filter (Mobile) */}
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Preço Máximo</label>
                  <span className="text-xs font-bold text-violet-400 font-mono">
                    {maxPrice === 0 ? 'Grátis' : maxPrice >= 300 ? 'Qualquer' : `Até R$ ${maxPrice}`}
                  </span>
                </div>
                <input 
                  type="range"
                  min="0"
                  max="300"
                  step="10"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                  className="w-full accent-violet-500 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              {/* Store filter (Mobile) */}
              <div className="flex flex-col gap-2.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Loja</label>
                <select
                  value={selectedStore}
                  onChange={(e) => setSelectedStore(e.target.value)}
                  className="bg-[#030305] border border-white/10 rounded-xl text-xs font-semibold px-3 py-2 text-slate-300 outline-none w-full"
                >
                  <option value="todos">Todas as Lojas</option>
                  {stores.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* Platform filter (Mobile) */}
              <div className="flex flex-col gap-2.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Plataforma</label>
                <select
                  value={selectedPlatform}
                  onChange={(e) => setSelectedPlatform(e.target.value)}
                  className="bg-[#030305] border border-white/10 rounded-xl text-xs font-semibold px-3 py-2 text-slate-300 outline-none w-full"
                >
                  <option value="todos">Todas</option>
                  {platforms.map(p => (
                    <option key={p.val} value={p.val}>{p.label}</option>
                  ))}
                </select>
              </div>

              {/* Genre (Mobile) */}
              <div className="flex flex-col gap-2.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Gênero</label>
                <select
                  value={selectedGenre}
                  onChange={(e) => setSelectedGenre(e.target.value)}
                  className="bg-[#030305] border border-white/10 rounded-xl text-xs font-semibold px-3 py-2 text-slate-300 outline-none w-full"
                >
                  <option value="todos">Todos os Gêneros</option>
                  {genres.map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-2 mt-auto">
                <button
                  onClick={handleClearFilters}
                  className="w-full py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-bold text-slate-300 rounded-xl transition-all cursor-pointer text-center"
                >
                  Limpar Todos
                </button>
                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-full py-2.5 bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white rounded-xl transition-all shadow-lg cursor-pointer text-center"
                >
                  Aplicar Filtros
                </button>
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>
    </main>
  );
}
export function CatalogView(props: CatalogViewProps) {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#030305] text-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-500"></div>
      </div>
    }>
      <CatalogViewContent {...props} />
    </Suspense>
  );
}

export default CatalogView;
