'use client';

import { CatalogView } from '@/components/CatalogView';

export default function BemAvaliadosPage() {
  return (
    <CatalogView
      initialPreset="bem-avaliados"
      title="Jogos Bem Avaliados"
      subtitle="Os maiores sucessos de aprovação, recomendados fortemente pela crítica e comunidade."
    />
  );
}
