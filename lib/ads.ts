import { adsConfig, AdPlacement } from './ads.config';

type PageKey = 'home' | 'catalog' | 'game' | 'other';

const pageCounters = new Map<PageKey, number>();

export function resetAdCounters() {
  pageCounters.clear();
}

export function canRenderAd(page: PageKey, placement: AdPlacement) {
  if (!adsConfig.enabled) return false;
  const current = pageCounters.get(page) || 0;
  if (current >= adsConfig.maxPerPage) return false;
  pageCounters.set(page, current + 1);
  return adsConfig.placements[placement]?.enabled ?? false;
}

export function getAdPlacementConfig(placement: AdPlacement) {
  return adsConfig.placements[placement];
}

export function getAdLabel(placement: AdPlacement) {
  const labels: Record<AdPlacement, string[]> = {
    home_after_hero: [
      'Anúncio — ajuda o Garimpo a continuar cavando promoções',
      'Publicidade — esse slot paga o café do NPC responsável',
    ],
    home_after_game_grid: [
      'Anúncio — sem lootbox, sem pegadinha',
      'Publicidade — o boss dos boletos não se derrota sozinho',
    ],
    game_detail_sidebar: [
      'Anúncio — aparece aqui, mas não atrapalha sua hunt',
      'Publicidade — esse espacinho mantém o servidor respirando',
    ],
    game_detail_between_sections: [
      'Anúncio — pausa breve entre as missões',
      'Publicidade — sem atrapalhar a próxima quest',
    ],
    deals_list_inline: [
      'Anúncio — ajuda a manter as ofertas vivas',
      'Publicidade — sem tapar seu loot',
    ],
    search_results_inline: [
      'Anúncio — um descanso antes do próximo drop',
      'Publicidade — slot extra do garimpo',
    ],
    article_bottom: [
      'Anúncio — no fim da página, sem drama',
      'Publicidade — o último checkpoint',
    ],
    footer_soft: [
      'Anúncio — fim de fase, sem barulho',
      'Publicidade — suporte silencioso ao servidor',
    ],
  };

  const items = labels[placement];
  return items[Math.floor(Math.random() * items.length)];
}

export function getFallbackCopy() {
  const fallbacks = [
    'Sem anúncio agora. Aproveita o silêncio raro.',
    'O anúncio fugiu igual teammate em ranked.',
    'Nada pra mostrar aqui. Até o algoritmo tirou folga.',
    'Slot vazio. O boss dos anúncios ainda não spawnou.',
  ];
  return fallbacks[Math.floor(Math.random() * fallbacks.length)];
}
