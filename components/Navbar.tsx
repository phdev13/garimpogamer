'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Search, Heart, Bell, Gamepad2, Menu, X, Check, User, LogOut, Settings } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { favoriteService } from '@/lib/gameService';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [favCount, setFavCount] = useState(() => favoriteService.list().length);
  
  // Interactive dropdown states
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  
  // Refs for closing dropdowns on click outside
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Mock notifications
  const [notifications, setNotifications] = useState([
    { id: 1, text: 'Hollow Knight está com 50% de desconto na Steam!', read: false, time: 'Hoje' },
    { id: 2, text: 'Space Explorer: Beyond está de graça na Epic Games!', read: false, time: 'Ontem' },
    { id: 3, text: 'Novo jogo brasileiro adicionado: Dodgeball Academia.', read: true, time: '3 dias atrás' }
  ]);

  useEffect(() => {
    // Scroll detection
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    
    // Favorites counter reactive sync
    const unsubscribe = favoriteService.subscribe(() => {
      setFavCount(favoriteService.list().length);
    });

    // Click outside listener for dropdowns
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      unsubscribe();
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Keyboard shortcut for search focus
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.getElementById('navbar-search-input');
        if (searchInput) searchInput.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setMobileMenuOpen(false);
      router.push(`/buscar?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const navLinks = [
    { name: 'Início', href: '/' },
    { name: 'Catálogo', href: '/catalogo' },
    { name: 'Grátis', href: '/gratis' },
    { name: 'Promoções', href: '/promocoes' },
    { name: 'PC Fraco', href: '/pc-fraco' },
    { name: 'Indies', href: '/indies' },
    { name: 'Lançamentos', href: '/lancamentos' },
    { name: 'Demos', href: '/demos' },
  ];

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b',
          scrolled
            ? 'bg-[#030305]/85 backdrop-blur-xl border-white/5 py-3 shadow-lg'
            : 'bg-gradient-to-b from-[#030305]/90 to-transparent border-transparent py-5'
        )}
      >
        <div className="container mx-auto px-4 md:px-6 flex items-center justify-between">
          
          {/* Logo & Desktop Links */}
          <div className="flex items-center gap-6 xl:gap-10">
            <Link href="/" className="flex items-center gap-2 group shrink-0">
              <div className="bg-violet-600 p-2 rounded-xl group-hover:bg-violet-500 transition-colors shadow-lg shadow-violet-600/20">
                <Gamepad2 className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-display font-bold text-lg tracking-tight text-white leading-tight">GARIMPO</span>
                <span className="font-sans font-medium text-[10px] tracking-widest text-violet-400">GAMER</span>
              </div>
            </Link>

            <nav className="hidden xl:flex items-center gap-1">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={cn(
                      'relative px-3.5 py-2 rounded-full text-sm font-semibold transition-colors',
                      isActive
                        ? 'text-white'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    )}
                  >
                    {link.name}
                    {isActive && (
                      <motion.div
                        layoutId="nav-indicator"
                        className="absolute bottom-0 left-1/2 -translate-x-1/2 h-0.5 w-1/2 bg-violet-500 rounded-full"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Actions */}
          <div className="hidden lg:flex items-center gap-5">
            
            {/* Search Form */}
            <form onSubmit={handleSearchSubmit} className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-slate-500 group-focus-within:text-violet-400 transition-colors" />
              </div>
              <input
                id="navbar-search-input"
                type="text"
                placeholder="Buscar jogos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#0a0a0f]/80 border border-white/5 text-white text-sm rounded-full pl-10 pr-16 py-2 focus:outline-none focus:ring-1 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all w-48 xl:w-64 focus:w-80 placeholder:text-slate-500 shadow-inner"
              />
              <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none">
                <div className="flex items-center gap-1 bg-white/5 px-1.5 py-0.5 rounded border border-white/5">
                  <span className="text-[9px] font-medium text-slate-500">Ctrl</span>
                  <span className="text-[9px] font-medium text-slate-500">K</span>
                </div>
              </div>
            </form>

            {/* Actions list */}
            <div className="flex items-center gap-4">
              
              {/* Favorites button */}
              <Link
                href="/favoritos"
                className={cn(
                  "px-3.5 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors flex items-center gap-2 text-sm font-semibold group",
                  pathname === '/favoritos' && "text-white bg-white/5"
                )}
              >
                <div className="relative">
                  <Heart className={cn("w-4 h-4 transition-all group-hover:scale-110", favCount > 0 ? "fill-violet-500 text-violet-500" : "group-hover:fill-white/10")} />
                  {favCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-violet-600 rounded-full text-[8px] flex items-center justify-center font-bold text-white">
                      {favCount}
                    </span>
                  )}
                </div>
                <span>Favoritos</span>
              </Link>
              
              {/* Notification bell dropdown */}
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => {
                    setNotifOpen(!notifOpen);
                    setProfileOpen(false);
                  }}
                  className="relative p-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors group"
                >
                  <Bell className="w-[18px] h-[18px] group-hover:rotate-12 transition-transform" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-violet-600 rounded-full text-[9px] flex items-center justify-center font-bold text-white border border-[#030305]">
                      {unreadCount}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-80 bg-[#0a0a0f] border border-white/5 rounded-2xl shadow-2xl p-4 z-50 backdrop-blur-xl"
                    >
                      <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-3">
                        <span className="text-xs font-bold text-slate-200 tracking-wide uppercase">Notificações</span>
                        {notifications.length > 0 && (
                          <div className="flex gap-2">
                            <button onClick={markAllRead} className="text-[10px] text-violet-400 hover:text-violet-300 font-semibold">
                              Lidas
                            </button>
                            <span className="text-slate-600">|</span>
                            <button onClick={clearNotifications} className="text-[10px] text-slate-500 hover:text-slate-400 font-semibold">
                              Limpar
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="py-6 text-center text-slate-500 text-xs">
                            Nenhuma notificação nova por aqui.
                          </div>
                        ) : (
                          notifications.map((notif) => (
                            <div
                              key={notif.id}
                              className={cn(
                                "p-2.5 rounded-xl border transition-colors text-xs flex flex-col gap-1",
                                notif.read 
                                  ? "bg-transparent border-transparent text-slate-400" 
                                  : "bg-violet-600/5 border-violet-500/10 text-slate-200"
                              )}
                            >
                              <div className="flex justify-between items-start">
                                <p className="leading-relaxed pr-2">{notif.text}</p>
                                {!notif.read && <div className="w-1.5 h-1.5 bg-violet-500 rounded-full shrink-0 mt-1" />}
                              </div>
                              <span className="text-[9px] text-slate-600 font-mono mt-0.5">{notif.time}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              
              {/* Profile dropdown */}
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => {
                    setProfileOpen(!profileOpen);
                    setNotifOpen(false);
                  }}
                  className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600/30 to-violet-500/10 border border-violet-500/30 flex items-center justify-center text-xs font-bold text-violet-300 hover:bg-violet-600/40 transition-colors ring-2 ring-transparent hover:ring-violet-500/20"
                >
                  C
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-56 bg-[#0a0a0f] border border-white/5 rounded-2xl shadow-2xl p-2 z-50 backdrop-blur-xl"
                    >
                      <div className="px-3 py-2.5 border-b border-white/5 mb-1">
                        <p className="text-xs text-slate-400 leading-none">Conectado como</p>
                        <p className="text-sm font-bold text-white truncate mt-1">cintia.farinha12@gmail.com</p>
                      </div>

                      <div className="flex flex-col gap-0.5">
                        <Link
                          href="/favoritos"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
                        >
                          <Heart className="w-3.5 h-3.5 text-violet-400" />
                          Meus Favoritos ({favCount})
                        </Link>
                        <Link
                          href="/sobre"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
                        >
                          <Settings className="w-3.5 h-3.5 text-slate-400" />
                          Sobre o Garimpo
                        </Link>
                        <hr className="border-white/5 my-1" />
                        <button
                          onClick={async () => {
                            setProfileOpen(false);
                            const { trackingService } = await import('@/lib/recommendationEngine');
                            trackingService.clearHistory();
                            alert('Seu radar e preferências locais foram limpos com sucesso.');
                          }}
                          className="flex w-full items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-amber-400 hover:bg-amber-500/5 transition-colors text-left"
                        >
                          <Settings className="w-3.5 h-3.5" />
                          Limpar meu Radar
                        </button>
                        <button
                          onClick={() => {
                            setProfileOpen(false);
                            alert('Funcionalidade de login real em breve! O frontend de luxo está totalmente pronto.');
                          }}
                          className="flex w-full items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-400 hover:bg-rose-500/5 transition-colors text-left"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          Sair
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

            </div>
          </div>

          {/* Mobile Actions and Hamburger */}
          <div className="flex lg:hidden items-center gap-3">
            <Link
              href="/favoritos"
              className="relative p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
            >
              <Heart className={cn("w-5 h-5", favCount > 0 ? "fill-violet-500 text-violet-500" : "")} />
              {favCount > 0 && (
                <span className="absolute top-1 right-1 w-3 h-3 bg-violet-600 rounded-full text-[8px] flex items-center justify-center font-bold text-white">
                  {favCount}
                </span>
              )}
            </Link>

            <button
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-x-0 top-0 z-40 bg-[#030305]/98 backdrop-blur-2xl pt-24 px-4 pb-8 shadow-2xl border-b border-white/5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex flex-col gap-6">
              
              {/* Mobile Search */}
              <form onSubmit={handleSearchSubmit} className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Buscar jogos..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#0a0a0f] border border-white/10 text-white rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-violet-500"
                />
              </form>

              {/* Mobile Navigation Links */}
              <nav className="flex flex-col gap-1.5">
                {navLinks.map((link) => {
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.name}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "text-base font-semibold px-4 py-3 rounded-xl flex items-center justify-between transition-colors",
                        isActive 
                          ? "bg-violet-600/15 text-violet-400 border-l-4 border-violet-500" 
                          : "text-slate-300 hover:text-white hover:bg-white/5"
                      )}
                    >
                      {link.name}
                    </Link>
                  );
                })}
              </nav>

              <hr className="border-white/5" />

              {/* Mobile Profile & Extra tools */}
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-violet-600/20 border border-violet-500/30 flex items-center justify-center font-bold text-violet-300">
                    C
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">cintia.farinha12@gmail.com</p>
                    <p className="text-xs font-semibold text-white mt-0.5">Cíntia Farinha</p>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    setMobileMenuOpen(false);
                    alert('Funcionalidade de login real em breve! O frontend está pronto.');
                  }}
                  className="p-2.5 rounded-xl bg-white/5 text-slate-400 text-xs font-bold"
                >
                  Sair
                </button>
              </div>

              <div className="px-2">
                <button
                  onClick={async () => {
                    setMobileMenuOpen(false);
                    const { trackingService } = await import('@/lib/recommendationEngine');
                    trackingService.clearHistory();
                    alert('Seu radar e preferências locais foram limpos com sucesso.');
                  }}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-amber-500/10 text-amber-400 font-bold text-xs border border-amber-500/10"
                >
                  <Settings className="w-4 h-4" />
                  Limpar meu Radar (Privacidade)
                </button>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
