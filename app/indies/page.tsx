'use client';

import { CatalogView } from '@/components/CatalogView';

export default function IndiesPage() {
  return (
    <CatalogView
      initialPreset="indies"
      title="Joias Indie"
      subtitle="Obras de arte independentes que fogem do comum e oferecem experiências únicas."
    />
  );
}
