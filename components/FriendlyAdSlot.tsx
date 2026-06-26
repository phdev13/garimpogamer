'use client';

import { useEffect, useMemo } from 'react';
import { adsConfig, AdPlacement } from '@/lib/ads.config';
import { canRenderAd, getAdLabel, getFallbackCopy } from '@/lib/ads';
import { cn } from '@/lib/utils';
import { Megaphone, Sparkles } from 'lucide-react';

interface FriendlyAdSlotProps {
  placement: AdPlacement;
  variant?: 'banner' | 'native' | 'sidebar' | 'footer';
  className?: string;
  mobileBehavior?: 'show' | 'hide' | 'collapse';
  desktopBehavior?: 'show' | 'hide' | 'collapse';
  lazyLoad?: boolean;
  fallback?: boolean;
  reservedHeight?: number;
  pageKey?: 'home' | 'catalog' | 'game' | 'other';
}

export function FriendlyAdSlot({
  placement,
  variant,
  className,
  mobileBehavior,
  desktopBehavior,
  lazyLoad = adsConfig.lazyLoad,
  fallback = adsConfig.enableFallback,
  reservedHeight,
  pageKey = 'other',
}: FriendlyAdSlotProps) {
  const placementConfig = adsConfig.placements[placement];
  const resolvedVariant = variant || placementConfig.variant;
  const height = reservedHeight || placementConfig.reservedHeight;
  const label = useMemo(() => getAdLabel(placement), [placement]);

  if (!canRenderAd(pageKey, placement)) return null;

  useEffect(() => {
    if (adsConfig.provider !== 'adsense' || !adsConfig.adsenseClientId) return;
    try {
      const queue = (window as Window & { adsbygoogle?: unknown[] }).adsbygoogle || [];
      (window as Window & { adsbygoogle?: unknown[] }).adsbygoogle = queue;
      queue.push({});
    } catch (error) {
      console.error('Failed to initialize AdSense slot', error);
    }
  }, [placement, pageKey]);

  return (
    <aside
      className={cn(
        'w-full rounded-2xl border border-white/5 bg-white/[0.02] text-left overflow-hidden',
        resolvedVariant === 'sidebar' && 'md:max-w-[340px]',
        resolvedVariant === 'footer' && 'rounded-xl',
        className,
      )}
      style={{ minHeight: height }}
      aria-label="Publicidade"
      data-ad-placement={placement}
      data-ad-variant={resolvedVariant}
      data-lazy={lazyLoad ? 'true' : 'false'}
    >
      <div className="flex items-center justify-between border-b border-white/5 px-4 py-2 text-[10px] uppercase tracking-[0.18em] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <Megaphone className="h-3.5 w-3.5 text-violet-400" />
          Publicidade
        </span>
        <span className="font-semibold text-slate-500">{label}</span>
      </div>

      <div className={cn(
        'flex h-full flex-col justify-center gap-2 px-4 py-4 text-sm text-slate-300',
        resolvedVariant === 'banner' && 'md:flex-row md:items-center md:justify-between',
        resolvedVariant === 'native' && 'gap-3',
        resolvedVariant === 'sidebar' && 'md:min-h-[240px]',
        resolvedVariant === 'footer' && 'md:flex-row md:items-center md:justify-between',
      )}>
        {adsConfig.provider === 'adsense' && adsConfig.adsenseClientId ? (
          <ins
            className="adsbygoogle block w-full"
            style={{ display: 'block', minHeight: height }}
            data-ad-client={adsConfig.adsenseClientId}
            data-ad-slot={adsConfig.adsenseSlotId || ''}
            data-ad-format={resolvedVariant === 'native' ? 'fluid' : 'auto'}
            data-full-width-responsive="true"
          />
        ) : (
          <>
            <div className="space-y-1">
              <p className="font-semibold text-slate-200">Espaço patrocinado</p>
              <p className="text-xs leading-relaxed text-slate-400">
                {adsConfig.testMode
                  ? 'Placeholder de anúncio para desenvolvimento. Integre o provider real quando configurar o canal.'
                  : 'Espaço de publicidade discreto e identificado.'}
              </p>
            </div>

            {fallback && (
              <div className="inline-flex items-center gap-2 rounded-xl border border-dashed border-white/10 bg-black/20 px-3 py-2 text-xs text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                {getFallbackCopy()}
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
