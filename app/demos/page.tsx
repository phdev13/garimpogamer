'use client';

import { CatalogView } from '@/components/CatalogView';

export default function DemosPage() {
  return (
    <CatalogView
      initialPreset="demos"
      title="Demos Gratuitas"
      subtitle="Experimente jogos em primeira mão de graça antes de decidir pela compra definitiva."
    />
  );
}
