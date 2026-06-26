'use client';

import { useSearchParams } from 'next/navigation';
import { CatalogView } from '@/components/CatalogView';
import { Suspense, useEffect } from 'react';
import { trackingService } from '@/lib/recommendationEngine';

function BuscarPageContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';

  useEffect(() => {
    if (query.trim().length > 2) {
      trackingService.trackEvent('search', undefined, query);
    }
  }, [query]);

  return (
    <CatalogView
      title={query ? `Busca: "${query}"` : 'Buscar no Garimpo'}
      subtitle={query 
        ? `Resultados encontrados para o termo de busca "${query}" no acervo do Garimpo Gamer.` 
        : 'Digite os termos desejados para varrer todo o catálogo de ofertas, jogos grátis e dicas.'
      }
    />
  );
}

export default function BuscarPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#030305] text-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-500"></div>
      </div>
    }>
      <BuscarPageContent />
    </Suspense>
  );
}
