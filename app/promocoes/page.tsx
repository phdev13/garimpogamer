'use client';

import { CatalogView } from '@/components/CatalogView';

export default function PromocoesPage() {
  return (
    <CatalogView
      initialPreset="promocoes"
      title="Ofertas & Promoções"
      subtitle="Descontos explosivos validados para você economizar o máximo possível."
    />
  );
}
