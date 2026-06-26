export type AdPlacement =
  | 'home_after_hero'
  | 'home_after_game_grid'
  | 'game_detail_sidebar'
  | 'game_detail_between_sections'
  | 'deals_list_inline'
  | 'search_results_inline'
  | 'article_bottom'
  | 'footer_soft';

export type AdVariant = 'banner' | 'native' | 'sidebar' | 'footer';

export type AdBehavior = 'show' | 'hide' | 'collapse';

export interface AdsConfig {
  enabled: boolean;
  provider: 'placeholder' | 'adsense' | 'affiliate' | 'direct' | 'internal';
  adsenseClientId?: string;
  adsenseSlotId?: string;
  maxPerPage: number;
  minCardsBetweenAds: number;
  enableFallback: boolean;
  disableOnMobileCriticalAreas: boolean;
  lazyLoad: boolean;
  testMode: boolean;
  placements: Record<AdPlacement, {
    enabled: boolean;
    variant: AdVariant;
    reservedHeight: number;
    mobileBehavior: AdBehavior;
    desktopBehavior: AdBehavior;
  }>;
}

export const adsConfig: AdsConfig = {
  enabled: process.env.NEXT_PUBLIC_ADS_ENABLED !== 'false',
  provider: (process.env.NEXT_PUBLIC_ADS_PROVIDER as AdsConfig['provider']) || 'adsense',
  adsenseClientId: process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || process.env.NEXT_PUBLIC_ADSENSE_CLIENT || 'pub-3877861704398920',
  adsenseSlotId: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ID || '',
  maxPerPage: Number(process.env.NEXT_PUBLIC_ADS_MAX_PER_PAGE || 2),
  minCardsBetweenAds: Number(process.env.NEXT_PUBLIC_ADS_MIN_CARDS_BETWEEN || 8),
  enableFallback: process.env.NEXT_PUBLIC_ADS_ENABLE_FALLBACK !== 'false',
  disableOnMobileCriticalAreas: true,
  lazyLoad: true,
  testMode: process.env.NODE_ENV !== 'production',
  placements: {
    home_after_hero: { enabled: true, variant: 'banner', reservedHeight: 112, mobileBehavior: 'show', desktopBehavior: 'show' },
    home_after_game_grid: { enabled: true, variant: 'native', reservedHeight: 180, mobileBehavior: 'show', desktopBehavior: 'show' },
    game_detail_sidebar: { enabled: true, variant: 'sidebar', reservedHeight: 240, mobileBehavior: 'collapse', desktopBehavior: 'show' },
    game_detail_between_sections: { enabled: true, variant: 'banner', reservedHeight: 104, mobileBehavior: 'show', desktopBehavior: 'show' },
    deals_list_inline: { enabled: true, variant: 'native', reservedHeight: 176, mobileBehavior: 'show', desktopBehavior: 'show' },
    search_results_inline: { enabled: true, variant: 'native', reservedHeight: 176, mobileBehavior: 'show', desktopBehavior: 'show' },
    article_bottom: { enabled: true, variant: 'banner', reservedHeight: 96, mobileBehavior: 'show', desktopBehavior: 'show' },
    footer_soft: { enabled: true, variant: 'footer', reservedHeight: 88, mobileBehavior: 'show', desktopBehavior: 'show' },
  },
};
