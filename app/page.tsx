import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { GameSection } from '@/components/GameSection';
import { GameCard } from '@/components/GameCard';
import RecommendationSection from '@/components/RecommendationSection';
import { FriendlyAdSlot } from '@/components/FriendlyAdSlot';
import { getHomeData } from '@/lib/db/queries';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const homeData = await getHomeData();
  const uniqueList = (items: typeof homeData.featured) => {
    const seen = new Set<string>();
    return items.filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  };

  const featured = uniqueList(homeData.featured);
  const freeNow = uniqueList(homeData.freeNow);
  const promotions = uniqueList(homeData.promotions);
  const under10 = uniqueList(homeData.under10);
  const lowSpec = uniqueList(homeData.lowSpec);
  const indie = uniqueList(homeData.indie);
  const demos = uniqueList(homeData.demos);
  const releases = uniqueList(homeData.releases);
  const topRated = uniqueList(homeData.topRated);

  return (
    <main className="min-h-screen bg-[#030305] flex flex-col overflow-x-hidden">
      <Navbar />
      
      {/* Hero Showcase slider */}
      <Hero games={featured} />

      <div className="container mx-auto px-4 md:px-6 -mt-6 relative z-20">
        <FriendlyAdSlot
          placement="home_after_hero"
          pageKey="home"
          className="mx-auto max-w-5xl"
        />
      </div>

      <div className="flex flex-col relative z-30 -mt-12 pb-24 gap-6">
        {/* Subtle atmospheric ambient glow lights */}
        <div className="absolute top-40 left-[-10%] w-[40%] h-[500px] bg-violet-600/10 blur-[150px] rounded-full pointer-events-none" />
        <div className="absolute top-[1200px] right-[-10%] w-[35%] h-[500px] bg-indigo-600/10 blur-[160px] rounded-full pointer-events-none" />
        <div className="absolute bottom-40 left-[-5%] w-[30%] h-[400px] bg-emerald-600/5 blur-[130px] rounded-full pointer-events-none" />
        
        {/* Recomendações Personalizadas */}
        <RecommendationSection 
          title="Recomendados para Você" 
          type="foryou" 
          limit={4} 
        />
        
        {/* Grátis Agora Section */}
        <GameSection 
          title="Grátis Agora" 
          subtitle="Jogos 100% gratuitos disponíveis em fontes oficiais."
          href="/gratis"
        >
        {freeNow.length === 0 ? (
            <div className="w-full py-12 flex flex-col items-center justify-center text-slate-500 text-sm border border-dashed border-white/5 rounded-2xl mx-4 md:mx-6 bg-white/[0.01]">
              <span>Nenhum jogo grátis no radar. Volta mais tarde!</span>
            </div>
          ) : (
            freeNow.map((game: any) => (
              <div key={game.id} className="snap-start shrink-0">
                <GameCard game={game} />
              </div>
            ))
          )}
        </GameSection>

        {/* Promoções Absurdas Section */}
        <GameSection 
          title="Promoções Absurdas" 
          subtitle="Descontos fortes verificados em lojas oficiais."
          href="/promocoes"
        >
        {promotions.length === 0 ? (
            <div className="w-full py-12 flex flex-col items-center justify-center text-slate-500 text-sm border border-dashed border-white/5 rounded-2xl mx-4 md:mx-6 bg-white/[0.01]">
              <span>As promoções acabaram ou os bots ainda estão garimpando.</span>
            </div>
          ) : (
            promotions.map((game: any) => (
              <div key={game.id} className="snap-start shrink-0">
                <GameCard game={game} />
              </div>
            ))
          )}
        </GameSection>

        {/* Até R$ 10 Section */}
        <GameSection 
          title="Até R$ 10" 
          subtitle="Jogos super baratos para se divertir sem pesar no bolso."
          href="/catalogo?maxPrice=10"
        >
        {under10.length === 0 ? (
            <div className="w-full py-12 flex flex-col items-center justify-center text-slate-500 text-sm border border-dashed border-white/5 rounded-2xl mx-4 md:mx-6 bg-white/[0.01]">
              <span>Nenhum jogo nesta faixa de preço por enquanto.</span>
            </div>
          ) : (
            under10.map((game: any) => (
              <div key={game.id} className="snap-start shrink-0">
                <GameCard game={game} />
              </div>
            ))
          )}
        </GameSection>

        {/* PC Fraco Section */}
        <GameSection 
          title="PC Fraco" 
          subtitle="Jogos leves e otimizados para rodar liso em qualquer máquina."
          href="/pc-fraco"
        >
        {lowSpec.length === 0 ? (
            <div className="w-full py-12 flex flex-col items-center justify-center text-slate-500 text-sm border border-dashed border-white/5 rounded-2xl mx-4 md:mx-6 bg-white/[0.01]">
              <span>Nenhum jogo listado para PC Fraco no momento.</span>
            </div>
          ) : (
            lowSpec.map((game: any) => (
              <div key={game.id} className="snap-start shrink-0">
                <GameCard game={game} />
              </div>
            ))
          )}
        </GameSection>

        {/* Indies Escondidos Section */}
        <GameSection 
          title="Indies Escondidos" 
          subtitle="Pérolas independentes que você precisa conhecer hoje."
          href="/indies"
        >
        {indie.length === 0 ? (
            <div className="w-full py-12 flex flex-col items-center justify-center text-slate-500 text-sm border border-dashed border-white/5 rounded-2xl mx-4 md:mx-6 bg-white/[0.01]">
              <span>Nenhum indie garimpado hoje.</span>
            </div>
          ) : (
            indie.map((game: any) => (
              <div key={game.id} className="snap-start shrink-0">
                <GameCard game={game} />
              </div>
            ))
          )}
        </GameSection>

        {/* Demos Recentes Section */}
        <GameSection 
          title="Demos Recentes" 
          subtitle="Experimente gratuitamente antes de decidir comprar."
          href="/demos"
        >
        {demos.length === 0 ? (
            <div className="w-full py-12 flex flex-col items-center justify-center text-slate-500 text-sm border border-dashed border-white/5 rounded-2xl mx-4 md:mx-6 bg-white/[0.01]">
              <span>Sem novas demos no radar.</span>
            </div>
          ) : (
            demos.map((game: any) => (
              <div key={game.id} className="snap-start shrink-0">
                <GameCard game={game} />
              </div>
            ))
          )}
        </GameSection>

        {/* Lançamentos Section */}
        <GameSection 
          title="Lançamentos" 
          subtitle="Novidades quentes adicionadas recentemente ao catálogo."
          href="/lancamentos"
        >
        {releases.length === 0 ? (
            <div className="w-full py-12 flex flex-col items-center justify-center text-slate-500 text-sm border border-dashed border-white/5 rounded-2xl mx-4 md:mx-6 bg-white/[0.01]">
              <span>Nada de lançamentos hoje.</span>
            </div>
          ) : (
            releases.map((game: any) => (
              <div key={game.id} className="snap-start shrink-0">
                <GameCard game={game} />
              </div>
            ))
          )}
        </GameSection>

        {/* Bem Avaliados Section */}
        <GameSection 
          title="Bem Avaliados" 
          subtitle="Os jogos mais aclamados pelas notas da crítica e público."
          href="/bem-avaliados"
        >
        {topRated.length === 0 ? (
            <div className="w-full py-12 flex flex-col items-center justify-center text-slate-500 text-sm border border-dashed border-white/5 rounded-2xl mx-4 md:mx-6 bg-white/[0.01]">
              <span>Nada por aqui.</span>
            </div>
          ) : (
            topRated.map((game: any) => (
              <div key={game.id} className="snap-start shrink-0">
                <GameCard game={game} />
              </div>
            ))
          )}
        </GameSection>

        <div className="container mx-auto px-4 md:px-6">
          <FriendlyAdSlot
            placement="home_after_game_grid"
            pageKey="home"
            className="mt-2"
          />
        </div>

      </div>
      
      {/* High-fidelity Footer */}
      <footer className="relative border-t border-white/5 pt-16 pb-12 bg-[#040407] mt-auto overflow-hidden">
        {/* Footer subtle glow lights */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-[200px] bg-violet-600/5 blur-[100px] rounded-full pointer-events-none" />
        
        <div className="container mx-auto px-4 md:px-6 relative z-10 flex flex-col gap-10">
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-white/5">
            {/* Column 1 - Brand description */}
            <div className="md:col-span-2 flex flex-col gap-4">
              <Link href="/" className="flex items-center gap-2">
                <span className="font-display font-bold text-xl text-white tracking-tight">GARIMPO</span>
                <span className="font-sans text-[10px] tracking-widest text-violet-400 font-bold border border-violet-500/30 px-1.5 py-0.5 rounded bg-violet-600/10">GAMER</span>
              </Link>
              <p className="text-slate-400 text-sm max-w-sm leading-relaxed">
                Garimpamos as melhores ofertas, jogos gratuitos, lançamentos e dicas para PC fraco direto das fontes oficiais. Nosso compromisso é com o jornalismo gamer e os desenvolvedores de jogos.
              </p>
            </div>

            {/* Column 2 - Links publicos */}
            <div className="flex flex-col gap-3">
              <span className="text-xs font-bold text-white uppercase tracking-wider">Explorar</span>
              <div className="flex flex-col gap-2 text-sm text-slate-400">
                <Link href="/catalogo" className="hover:text-violet-400 transition-colors">Catálogo Completo</Link>
                <Link href="/gratis" className="hover:text-violet-400 transition-colors">Jogos Gratuitos</Link>
                <Link href="/promocoes" className="hover:text-violet-400 transition-colors">Ofertas e Promoções</Link>
                <Link href="/pc-fraco" className="hover:text-violet-400 transition-colors">Especial PC Fraco</Link>
              </div>
            </div>

            {/* Column 3 - Links corporativos */}
            <div className="flex flex-col gap-3">
              <span className="text-xs font-bold text-white uppercase tracking-wider">Institucional</span>
              <div className="flex flex-col gap-2 text-sm text-slate-400">
                <Link href="/sobre" className="hover:text-violet-400 transition-colors">Sobre o Garimpo</Link>
                <Link href="/contato" className="hover:text-violet-400 transition-colors">Fale Conosco / Contato</Link>
                <Link href="/reportar" className="hover:text-violet-400 transition-colors">Reportar Erro / Correção</Link>
                <Link href="/direitos-autorais" className="hover:text-violet-400 transition-colors">Direitos Autorais (DMCA)</Link>
              </div>
            </div>
          </div>
          
          {/* Legal references */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
            <div className="flex flex-col gap-3 max-w-xl">
              <p className="text-slate-500 text-xs leading-relaxed">
                Aviso: Garimpo Gamer é um agregador e portal de conteúdo. Redirecionamos exclusivamente para lojas e distribuidores oficiais licenciados (Steam, Epic Games, GOG, Nuuvem). Não hospedamos, distribuímos ou facilitamos downloads de jogos pirateados, cracks ou ROMs de consoles proprietários. Valorize a indústria gamer nacional e internacional.
              </p>
              <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-500">
                <Link href="/termos" className="hover:text-slate-300 transition-colors">Termos de Uso</Link>
                <span className="text-slate-700">•</span>
                <Link href="/privacidade" className="hover:text-slate-300 transition-colors">Política de Privacidade</Link>
                <span className="text-slate-700">•</span>
                <Link href="/direitos-autorais" className="hover:text-slate-300 transition-colors">Direitos Autorais</Link>
              </div>
            </div>
            <p className="text-slate-600 text-xs font-mono shrink-0">
              © {new Date().getFullYear()} Garimpo Gamer. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
