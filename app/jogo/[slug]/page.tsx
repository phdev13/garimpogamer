'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect, useMemo } from 'react';
import { Navbar } from '@/components/Navbar';
import { gameService, favoriteService } from '@/lib/gameService';
import { trackingService } from '@/lib/recommendationEngine';
import RecommendationSection from '@/components/RecommendationSection';
import type { Game } from '@/lib/types';
import { 
  Star, Play, Bookmark, ExternalLink, ArrowLeft, Monitor, Calendar, 
  User, Building2, HelpCircle, AlertTriangle, Eye, Sparkles, X,
  BadgeCheck, Gamepad2, Layers3, Package, Film, Quote, ShieldCheck
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { GameCard } from '@/components/GameCard';
import { mediaSrc } from '@/lib/media';
import { FriendlyAdSlot } from '@/components/FriendlyAdSlot';

export default function JogoDetalhesPage() {
  const { slug } = useParams() as { slug: string };
  const router = useRouter();

  // States
  const [game, setGame] = useState<Game | null | undefined>(undefined);
  const [activeScreenshot, setActiveScreenshot] = useState<string>('');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isFav, setIsFav] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notifText, setNotifText] = useState('');
  const [activeMediaTab, setActiveMediaTab] = useState<'screenshots' | 'overview'>('screenshots');

  useEffect(() => {
    async function fetchGame() {
      try {
        const res = await fetch(`/api/games/${slug}`);
        if (!res.ok) {
          setGame(null);
          return;
        }
        const data = await res.json();
        setGame(data);
        setActiveScreenshot(data.screenshots?.[0] || data.coverUrl);
        setIsFav(favoriteService.isFavorite(data.id));
      } catch (err) {
        console.error(err);
        setGame(null);
      }
    }
    fetchGame();
  }, [slug]);

  // Tracking view_game
  useEffect(() => {
    if (game) {
      trackingService.trackEvent('view_game', game.id);
    }
  }, [game]);

  // Subscribe to external favorites updates
  useEffect(() => {
    if (game) {
      const unsubscribe = favoriteService.subscribe(() => {
        setIsFav(favoriteService.isFavorite(game.id));
      });
      return unsubscribe;
    }
  }, [game]);

  const mediaImages = useMemo(() => {
    if (!game) return [];
    const unique = new Set<string>();
    const images = [game.heroImageUrl, game.coverUrl, ...(game.screenshots || [])].filter(Boolean);
    return images.filter((img) => {
      if (unique.has(img)) return false;
      unique.add(img);
      return true;
    });
  }, [game]);

  const overviewPoints = useMemo(() => {
    if (!game) return [];
    const points = [
      game.shortDescription,
      game.description,
      `Lançado em ${game.releaseDate || 'data não informada'}`,
      game.developer && `Desenvolvido por ${game.developer}`,
      game.publisher && `Publicado por ${game.publisher}`,
      game.trailerUrl ? 'Inclui trailer oficial ou vídeo da loja' : null,
    ].filter(Boolean) as string[];
    return points;
  }, [game]);

  const featureTags = useMemo(() => {
    if (!game) return [];
    return Array.from(new Set([
      ...game.genres,
      ...game.tags,
      game.isFree ? 'Grátis' : null,
      game.hasDemo ? 'Demo disponível' : null,
      game.isLowSpec ? 'Roda em PC fraco' : null,
      game.isIndie ? 'Indie' : null,
      game.platform.includes('windows') ? 'Windows' : null,
      game.platform.includes('mac') ? 'Mac' : null,
      game.platform.includes('linux') ? 'Linux' : null,
    ].filter(Boolean) as string[]));
  }, [game]);

  if (game === undefined) {
    return (
      <div className="min-h-screen bg-[#030305] text-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-500"></div>
      </div>
    );
  }

  if (game === null) {
    // 404 Fallback
    return (
      <main className="min-h-screen bg-[#030305] flex flex-col pt-24 pb-20 justify-center items-center text-center px-4">
        <Navbar />
        <div className="absolute inset-0 bg-gradient-to-b from-violet-900/10 to-transparent pointer-events-none" />
        
        <div className="p-5 bg-violet-600/10 border border-violet-500/20 text-violet-400 rounded-3xl mb-6 shadow-2xl">
          <AlertTriangle className="w-12 h-12" />
        </div>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-white uppercase tracking-tight mb-3">Jogo Não Encontrado</h1>
        <p className="text-slate-400 text-sm max-w-md leading-relaxed mb-8 font-semibold">
          Desculpe, mas não encontramos nenhuma publicação ou jogo correspondente ao endereço solicitado em nosso acervo.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <Link
            href="/"
            className="px-6 py-3 bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white rounded-xl transition-all shadow-lg shadow-violet-600/20 cursor-pointer"
          >
            Voltar ao Início
          </Link>
          <Link
            href="/catalogo"
            className="px-6 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-bold text-slate-300 hover:text-white rounded-xl transition-all"
          >
            Ver Catálogo Completo
          </Link>
        </div>
      </main>
    );
  }

  const formatPrice = (price: number) => {
    if (price === 0) return 'Grátis';
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price);
  };

  const handleFavoriteToggle = () => {
    const nextState = favoriteService.toggle(game.id);
    if (nextState) {
      trackingService.trackEvent('favorite_add', game.id);
    }
    setNotifText(nextState ? 'Salvo nos favoritos!' : 'Removido dos favoritos!');
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 2500);
  };

  const handleOpenStore = () => {
    trackingService.trackEvent('click_store', game.id);
    window.open(game.officialUrl, '_blank', 'noopener,noreferrer');
  };

  const getBadgeColor = (type?: string) => {
    switch (type) {
      case 'discount': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'free': return 'bg-violet-600/25 text-violet-300 border-violet-500/30';
      case 'new': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'lowspec': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'indie': return 'bg-pink-500/20 text-pink-400 border-pink-500/30';
      case 'demo': return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      default: return 'bg-white/10 text-slate-300 border-white/10';
    }
  };

  return (
    <main className="min-h-screen bg-[#030305] flex flex-col pb-24 overflow-x-hidden">
      <Navbar />

      {/* Floating notification bar */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 0.95 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-[#0a0a0f] border border-violet-500/20 px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span className="text-xs font-bold text-white">{notifText}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cinematic Banner Background Header */}
      <section className="relative w-full h-[58vh] min-h-[500px] flex items-end pb-10 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src={mediaSrc(game.heroImageUrl || game.coverUrl, game.title)}
            alt={game.title}
            fill
            priority
            className="object-cover object-center scale-105"
            referrerPolicy="no-referrer"
          />
          {/* Gradients */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#030305] via-[#030305]/60 to-transparent z-10" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#030305] via-[#030305]/40 to-transparent z-10" />
        </div>

        <div className="container mx-auto px-4 md:px-6 relative z-20 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 w-full">
          {/* Breadcrumb + Titles */}
          <div className="flex flex-col gap-3 max-w-4xl">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white transition-colors group mb-2 bg-black/45 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/5 w-fit cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
              Voltar
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {game.badgeLabel && (
                <span className={cn("px-2.5 py-1 text-[10px] font-extrabold rounded uppercase tracking-wider border backdrop-blur-md", getBadgeColor(game.badgeType))}>
                  {game.badgeLabel}
                </span>
              )}
              {game.rating > 0 && (
                <span className="px-2.5 py-1 text-[10px] font-extrabold rounded uppercase tracking-wider border border-amber-500/20 bg-amber-500/10 text-amber-300 backdrop-blur-md flex items-center gap-1">
                  <Star className="w-3 h-3 fill-current" />
                  Nota {game.rating}
                </span>
              )}
              {game.genres.map(g => (
                <span key={g} className="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-white/5 text-slate-300 border border-white/5 uppercase">
                  {g}
                </span>
              ))}
            </div>

            <h1 className="font-display text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-none drop-shadow-2xl">
              {game.title}
            </h1>
          </div>

          {/* Quick interactive stats */}
          <div className="flex items-center gap-4 bg-[#0a0a0f]/80 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/5 shadow-2xl shrink-0">
            {game.rating && (
              <div className="flex flex-col items-center border-r border-white/10 pr-4">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none">Avaliação</span>
                <div className="flex items-center gap-1 mt-1 text-amber-400 font-bold text-sm">
                  <Star className="w-4 h-4 fill-current" />
                  <span>{game.rating}</span>
                </div>
              </div>
            )}

            <div className="flex flex-col items-center">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none">Distribuidor</span>
              <span className="text-xs font-bold text-white mt-1.5">{game.store}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Grid Content */}
      <section className="container mx-auto px-4 md:px-6 py-10 relative z-30">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Left Columns (Description, Gallery, Trailer, Specs) */}
          <div className="lg:col-span-2 flex flex-col gap-8">
            
            {/* About Box */}
            <div className="bg-[#0a0a0f] border border-white/5 rounded-2xl p-6 md:p-8 flex flex-col gap-5 shadow-xl">
              <h2 className="text-lg font-display font-bold text-white uppercase tracking-tight flex items-center gap-2">
                <div className="w-1.5 h-4 bg-violet-600 rounded-full" />
                Sobre o Jogo
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <p className="text-slate-300 text-sm md:text-base leading-relaxed font-medium">
                    {game.description}
                  </p>
                  {overviewPoints.slice(0, 3).map((point) => (
                    <div key={point} className="flex items-start gap-2 text-sm text-slate-300">
                      <BadgeCheck className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                    <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Preço atual</div>
                    <div className="mt-1 text-xl font-extrabold text-white">{game.sourceType === 'catalog' ? 'Ver na loja' : formatPrice(game.price)}</div>
                  </div>
                  <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                    <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Loja</div>
                    <div className="mt-1 text-sm font-bold text-white">{game.store}</div>
                  </div>
                  <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                    <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Plataformas</div>
                    <div className="mt-1 text-sm font-bold text-white">{game.platform.join(' / ')}</div>
                  </div>
                  <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                    <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Avaliação</div>
                    <div className="mt-1 text-sm font-bold text-amber-300">{game.rating || 'Sem nota'}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Screenshots Gallery Box */}
            <div className="bg-[#0a0a0f] border border-white/5 rounded-2xl p-6 md:p-8 flex flex-col gap-5 shadow-xl">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-display font-bold text-white uppercase tracking-tight flex items-center gap-2">
                  <div className="w-1.5 h-4 bg-violet-600 rounded-full" />
                  Imagens e Capturas
                </h2>
                <div className="flex items-center gap-2 rounded-xl border border-white/5 bg-white/[0.03] p-1">
                  <button
                    onClick={() => setActiveMediaTab('screenshots')}
                    className={cn(
                      'px-3 py-1.5 text-[11px] font-bold rounded-lg transition-colors',
                      activeMediaTab === 'screenshots' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
                    )}
                  >
                    Galeria
                  </button>
                  <button
                    onClick={() => setActiveMediaTab('overview')}
                    className={cn(
                      'px-3 py-1.5 text-[11px] font-bold rounded-lg transition-colors',
                      activeMediaTab === 'overview' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
                    )}
                  >
                    Visão geral
                  </button>
                </div>
              </div>
              {activeMediaTab === 'screenshots' ? (
                <>
                  <div 
                    onClick={() => setLightboxOpen(true)}
                    className="relative aspect-[16/9] w-full bg-slate-900 rounded-xl overflow-hidden border border-white/10 group cursor-zoom-in"
                  >
                {activeScreenshot && (
                  <Image
                    src={mediaSrc(activeScreenshot, game.title)}
                    alt={`${game.title} Screenshot`}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                        referrerPolicy="no-referrer"
                      />
                    )}
                    <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />
                    <div className="absolute bottom-4 right-4 bg-black/60 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-200 flex items-center gap-1 border border-white/5 shadow-md">
                      <Eye className="w-3.5 h-3.5" />
                      Ampliar Imagem
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5">
                    {mediaImages.map((screen, idx) => (
                      <button
                        key={`${screen}-${idx}`}
                        onClick={() => setActiveScreenshot(screen)}
                        className={cn(
                          "relative aspect-[16/9] bg-slate-800 rounded-lg overflow-hidden border-2 transition-all cursor-pointer",
                          activeScreenshot === screen 
                            ? "border-violet-500 scale-[0.98] opacity-100 shadow-[0_0_15px_rgba(124,58,237,0.2)]" 
                            : "border-transparent opacity-60 hover:opacity-100"
                        )}
                      >
                    <Image
                      src={mediaSrc(screen, game.title)}
                      alt="thumbnail"
                          fill
                          className="object-cover"
                          sizes="150px"
                          referrerPolicy="no-referrer"
                        />
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {overviewPoints.map((point, idx) => (
                    <div key={`${point}-${idx}`} className="rounded-xl border border-white/5 bg-white/[0.02] p-4 min-h-[110px]">
                      <div className="text-[10px] uppercase tracking-wider text-violet-300 font-bold mb-2">Resumo {idx + 1}</div>
                      <p className="text-sm leading-relaxed text-slate-300">{point}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Embedded Trailer Player */}
            {game.trailerUrl && (
              <div className="bg-[#0a0a0f] border border-white/5 rounded-2xl p-6 md:p-8 flex flex-col gap-4 shadow-xl">
                <h2 className="text-lg font-display font-bold text-white uppercase tracking-tight flex items-center gap-2">
                  <div className="w-1.5 h-4 bg-violet-600 rounded-full" />
                  Trailer do Jogo
                </h2>
                <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden border border-white/10 bg-black shadow-lg">
                  <iframe
                    src={game.trailerUrl}
                    title={`${game.title} Trailer`}
                    className="absolute inset-0 w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </div>
            )}

            {/* System Requirements Tab */}
            <div className="bg-[#0a0a0f] border border-white/5 rounded-2xl p-6 md:p-8 flex flex-col gap-6 shadow-xl">
              <h2 className="text-lg font-display font-bold text-white uppercase tracking-tight flex items-center gap-2">
                <div className="w-1.5 h-4 bg-violet-600 rounded-full" />
                Requisitos do Sistema (PC)
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 bg-white/[0.01] border border-white/5 rounded-xl flex flex-col gap-2.5">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Configuração Mínima</span>
                  <p className="text-slate-300 text-xs md:text-sm leading-relaxed font-semibold">
                    {game.requirements.minimum}
                  </p>
                </div>

                <div className="p-4 bg-violet-600/[0.01] border border-violet-500/5 rounded-xl flex flex-col gap-2.5">
                  <span className="text-xs font-bold text-violet-400 uppercase tracking-wider">Configuração Recomendada</span>
                  <p className="text-slate-200 text-xs md:text-sm leading-relaxed font-semibold">
                    {game.requirements.recommended}
                  </p>
                </div>
              </div>
            </div>

            <FriendlyAdSlot
              placement="game_detail_between_sections"
              pageKey="game"
              className="hidden lg:block"
            />

            <div className="bg-[#0a0a0f] border border-white/5 rounded-2xl p-6 md:p-8 flex flex-col gap-4 shadow-xl">
              <h2 className="text-lg font-display font-bold text-white uppercase tracking-tight flex items-center gap-2">
                <div className="w-1.5 h-4 bg-violet-600 rounded-full" />
                Recursos e Destaques
              </h2>
              <div className="flex flex-wrap gap-2">
                {featureTags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] font-bold text-slate-300"
                  >
                    <Layers3 className="w-3 h-3 text-violet-400" />
                    {tag}
                  </span>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column Sidebar (Pricing, Metadata, Reports) */}
          <div className="flex flex-col gap-6 sticky top-24">
            
            {/* Direct Pricing & Actions Card */}
            <div className="bg-gradient-to-b from-[#0a0a0f] to-[#060609] border border-white/5 rounded-2xl p-6 flex flex-col gap-6 shadow-2xl">
              
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Preço de Garimpo</span>
                <div className="flex items-baseline gap-3">
                  <span className={cn(
                    "font-display text-3xl md:text-4xl font-extrabold leading-none tracking-tight",
                    game.price === 0 ? "text-emerald-400" : "text-white"
                  )}>
                    {formatPrice(game.price)}
                  </span>
                  {game.originalPrice && game.price < game.originalPrice && (
                    <span className="text-sm font-semibold text-slate-500 line-through">
                      {formatPrice(game.originalPrice)}
                    </span>
                  )}
                </div>
                {game.originalPrice && game.price < game.originalPrice && (
                  <span className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-wider bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/10 w-fit mt-1 shadow-[0_0_10px_rgba(16,185,129,0.1)] animate-pulse">
                    Economia de {Math.round((1 - game.price / game.originalPrice) * 100)}%
                  </span>
                )}
              </div>

              {/* Store Identifier */}
              <div className="flex items-center gap-3 p-3 bg-white/5 border border-white/5 rounded-xl">
                <div className="w-8 h-8 bg-violet-600/10 border border-violet-500/20 rounded-lg flex items-center justify-center text-violet-400 shrink-0">
                  <Monitor className="w-4 h-4" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Loja de Origem</span>
                  <span className="text-xs font-bold text-white">{game.store} (Oficial)</span>
                </div>
              </div>

              {/* Major Action CTA */}
              <div className="flex flex-col gap-3">
                <button
                  onClick={handleOpenStore}
                  className="flex w-full items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-500 hover:to-violet-400 text-white py-3.5 rounded-xl font-bold text-sm transition-all shadow-[0_0_30px_rgba(124,58,237,0.25)] hover:shadow-[0_0_40px_rgba(124,58,237,0.4)] hover:-translate-y-0.5 cursor-pointer active:scale-95"
                >
                  <ExternalLink className="w-4 h-4" />
                  Ir para Loja Oficial
                </button>

                <button
                  onClick={handleFavoriteToggle}
                  className={cn(
                    "flex w-full items-center justify-center gap-2 py-3.5 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-xl font-bold text-sm transition-all border border-white/10 cursor-pointer active:scale-95",
                    isFav && "bg-violet-600/10 border-violet-500/25 text-violet-400 hover:bg-violet-600/15"
                  )}
                >
                  <Bookmark className={cn("w-4 h-4", isFav && "fill-violet-500")} />
                  {isFav ? 'Salvo nos Favoritos' : 'Salvar nos Favoritos'}
                </button>
              </div>

              <div className="text-[10px] font-semibold text-slate-500 text-center leading-relaxed">
                Você será redirecionado para o ambiente original verificado. Apoie desenvolvedores.
              </div>

            </div>

            {/* Game metadata details sheet */}
            <div className="bg-[#0a0a0f] border border-white/5 rounded-2xl p-6 flex flex-col gap-4 shadow-xl">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-white/5 pb-2">Especificações da Publicação</span>
              
              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Lançamento</span>
                  </div>
                  <span className="font-bold text-white font-mono">{game.releaseDate}</span>
                </div>

                <div className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <User className="w-3.5 h-3.5" />
                    <span>Desenvolvedor</span>
                  </div>
                  <span className="font-bold text-white">{game.developer}</span>
                </div>

                <div className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Publicadora</span>
                  </div>
                  <span className="font-bold text-white">{game.publisher}</span>
                </div>

                <div className="flex justify-between items-start text-xs">
                  <div className="flex items-center gap-1.5 text-slate-400 mt-0.5">
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Plataformas</span>
                  </div>
                  <span className="font-bold text-white uppercase text-right leading-relaxed flex flex-col items-end">
                    {game.platform.map(p => (
                      <span key={p}>{p}</span>
                    ))}
                  </span>
                </div>

                <div className="flex justify-between items-start text-xs">
                  <div className="flex items-center gap-1.5 text-slate-400 mt-0.5">
                    <Package className="w-3.5 h-3.5" />
                    <span>Preço original</span>
                  </div>
                  <span className="font-bold text-white text-right leading-relaxed">
                    {game.originalPrice ? formatPrice(game.originalPrice) : 'Não informado'}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Report actions */}
            <div className="bg-[#0a0a0f] border border-white/5 rounded-2xl p-5 flex items-center justify-between shadow-xl">
              <div className="flex items-center gap-2.5">
                <HelpCircle className="w-4 h-4 text-slate-500" />
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-slate-300">Achou algum erro?</span>
                  <span className="text-[10px] font-semibold text-slate-500 mt-0.5">Link quebrado, preço incorreto...</span>
                </div>
              </div>
              <Link
                href={`/reportar?game=${game.slug}`}
                className="px-3.5 py-1.5 bg-rose-500/10 border border-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-xl text-xs font-bold transition-all"
              >
                Reportar
              </Link>
            </div>

            <FriendlyAdSlot
              placement="game_detail_sidebar"
              pageKey="game"
              className="hidden lg:block"
              reservedHeight={220}
            />

          </div>

        </div>
      </section>

      {/* Recomendações Dinâmicas */}
      <div className="mt-8 border-t border-white/5 pt-8">
        <RecommendationSection 
          title="Jogos Parecidos" 
          subtitle="Com base no gênero e especificações deste jogo"
          type="similar"
          contextGameId={game.id}
          limit={6}
        />
      </div>

      {/* Screenshot Lightbox Modal Zoom */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 cursor-zoom-out"
            onClick={() => setLightboxOpen(false)}
          >
            {/* Close button */}
            <button 
              onClick={() => setLightboxOpen(false)}
              className="absolute top-6 right-6 p-2 bg-white/5 hover:bg-white/10 rounded-full text-white cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
            <div className="relative w-full max-w-5xl aspect-[16/9] rounded-xl overflow-hidden border border-white/5">
              {activeScreenshot && (
                <Image
                  src={mediaSrc(activeScreenshot, game.title)}
                  alt="Enlarged gallery view"
                  fill
                  className="object-contain"
                  sizes="100vw"
                  referrerPolicy="no-referrer"
                />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
