'use client';

import { CatalogView } from '@/components/CatalogView';

export default function LancamentosPage() {
  return (
    <CatalogView
      initialPreset="lancamentos"
      title="Lançamentos Recentes"
      subtitle="Os títulos mais recentes adicionados ao ecossistema e recém-chegados às lojas."
    />
  );
}
