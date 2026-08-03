import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getGamePageData } from '@/lib/server/game-details';
import GameDetailClient from './GameDetailClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const pageData = await getGamePageData(slug);
  if (!pageData) {
    return {
      title: 'Jogo não encontrado - GarimpoGamer',
      description: 'Jogo não encontrado no GarimpoGamer.',
    };
  }

  const { seo } = pageData;
  return {
    title: seo.title,
    description: seo.description,
    openGraph: {
      title: seo.openGraph.title,
      description: seo.openGraph.description,
      url: seo.openGraph.url,
      images: seo.openGraph.images,
      type: seo.openGraph.type,
    },
    twitter: {
      card: seo.twitter.card,
      title: seo.twitter.title,
      description: seo.twitter.description,
      images: [seo.twitter.image],
    },
    alternates: {
      canonical: seo.canonical,
    },
    metadataBase: new URL(seo.canonical),
  };
}

export default async function JogoDetalhesPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pageData = await getGamePageData(slug);
  if (!pageData) {
    notFound();
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageData.seo.jsonLd) }}
      />
      <GameDetailClient data={pageData} />
    </>
  );
}
