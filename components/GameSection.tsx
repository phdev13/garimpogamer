'use client';

import { ReactNode, useRef, useState, useEffect, useCallback } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import Link from 'next/link';

interface GameSectionProps {
  title: string;
  subtitle?: string;
  actionText?: string;
  onAction?: () => void;
  href?: string;
  children: ReactNode;
}

export function GameSection({ title, subtitle, actionText = 'Ver todos', onAction, href, children }: GameSectionProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (container) {
      const { scrollLeft, scrollWidth, clientWidth } = container;
      setCanScrollLeft(scrollLeft > 5);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 5);
    }
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container) {
      checkScroll();
      
      container.addEventListener('scroll', checkScroll, { passive: true });
      window.addEventListener('resize', checkScroll);
      
      const resizeObserver = new ResizeObserver(() => {
        checkScroll();
      });
      resizeObserver.observe(container);

      return () => {
        container.removeEventListener('scroll', checkScroll);
        window.removeEventListener('resize', checkScroll);
        resizeObserver.disconnect();
      };
    }
  }, [checkScroll, children]);

  const scroll = (direction: 'left' | 'right') => {
    const container = scrollContainerRef.current;
    if (container) {
      const { clientWidth } = container;
      const scrollAmount = clientWidth * 0.75;
      container.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const renderActionButton = () => {
    const btnClasses = "flex items-center gap-1 text-xs md:text-sm font-semibold text-slate-400 hover:text-white transition-colors group px-3.5 py-1.5 md:px-4 md:py-2 bg-white/5 hover:bg-white/10 rounded-xl border border-white/5 hover:border-white/10";
    
    if (href) {
      return (
        <Link href={href} className={btnClasses}>
          {actionText}
          <ChevronRight className="w-3.5 h-3.5 md:w-4 md:h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      );
    }

    if (onAction) {
      return (
        <button onClick={onAction} className={btnClasses}>
          {actionText}
          <ChevronRight className="w-3.5 h-3.5 md:w-4 md:h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      );
    }

    return null;
  };

  return (
    <section className="pt-8 md:pt-12 pb-0">
      <div className="container mx-auto px-4 md:px-6 relative">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2.5">
              <div className="w-1 h-5 md:w-1.5 md:h-6 bg-gradient-to-b from-violet-500 to-violet-700 rounded-full shadow-[0_0_10px_rgba(124,58,237,0.5)]" />
              <h2 className="text-lg md:text-xl font-display font-bold text-slate-100 uppercase tracking-tight">
                {title}
              </h2>
            </div>
            {subtitle && (
              <p className="text-slate-400 text-xs md:text-sm pl-3.5 md:pl-4 font-semibold">{subtitle}</p>
            )}
          </div>
          
          {renderActionButton()}
        </div>

        {/* Scrollable Container with standard snapping and hide scrollbar */}
        <div className="relative group">
          {/* Left Arrow Button */}
          <button
            onClick={() => scroll('left')}
            className={`absolute -left-4 md:-left-6 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-10 h-10 md:w-14 md:h-14 rounded-full bg-slate-900/90 hover:bg-violet-600 text-slate-300 hover:text-white border border-white/10 hover:border-violet-500/50 shadow-2xl backdrop-blur-md transition-all duration-300 ${
              canScrollLeft 
                ? 'opacity-100 scale-100 cursor-pointer pointer-events-auto' 
                : 'opacity-0 scale-90 pointer-events-none'
            }`}
            aria-label="Rolar para esquerda"
          >
            <ChevronLeft className="w-6 h-6 md:w-8 md:h-8" />
          </button>

          {/* Right Arrow Button */}
          <button
            onClick={() => scroll('right')}
            className={`absolute -right-4 md:-right-6 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-10 h-10 md:w-14 md:h-14 rounded-full bg-slate-900/90 hover:bg-violet-600 text-slate-300 hover:text-white border border-white/10 hover:border-violet-500/50 shadow-2xl backdrop-blur-md transition-all duration-300 ${
              canScrollRight 
                ? 'opacity-100 scale-100 cursor-pointer pointer-events-auto' 
                : 'opacity-0 scale-90 pointer-events-none'
            }`}
            aria-label="Rolar para direita"
          >
            <ChevronRight className="w-6 h-6 md:w-8 md:h-8" />
          </button>

          <div className="-mx-4 md:mx-0">
            <div 
              ref={scrollContainerRef}
              className="flex gap-4 md:gap-6 overflow-x-auto pb-4 px-4 md:px-0 snap-x snap-mandatory hide-scrollbar scroll-smooth"
            >
              {children}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
