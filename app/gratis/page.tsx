'use client';

import { CatalogView } from '@/components/CatalogView';

export default function GratisPage() {
  return (
    <CatalogView
      initialPreset="gratis"
      title="Jogos Gratuitos"
      subtitle="Todos os jogos 100% grátis disponíveis para resgate imediato nas plataformas oficiais."
    />
  );
}
