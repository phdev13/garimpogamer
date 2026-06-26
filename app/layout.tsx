import type {Metadata} from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css'; // Global styles
import Script from 'next/script';
import { adsConfig } from '@/lib/ads.config';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
});

export const metadata: Metadata = {
  title: 'Garimpo Gamer - O Portal Gamer Definitivo',
  description: 'Agregador automático de jogos legais, promoções, jogos grátis, demos, jogos indie e jogos para PC fraco.',
  other: {
    'google-adsense-account': 'ca-pub-3877861704398920',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${spaceGrotesk.variable} dark`}>
      <body className="font-sans bg-[#030305] text-slate-200 antialiased selection:bg-violet-500/30 selection:text-violet-200" suppressHydrationWarning>
        {children}
        {adsConfig.provider === 'adsense' && adsConfig.adsenseClientId && (
          <Script
            id="adsense-script"
            async
            strategy="afterInteractive"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsConfig.adsenseClientId)}`}
            crossOrigin="anonymous"
          />
        )}
      </body>
    </html>
  );
}
