'use client';

import { Navbar } from '@/components/Navbar';
import { motion } from 'motion/react';
import { Gamepad2, Heart, Code2, Sparkles } from 'lucide-react';

export default function SobrePage() {
  return (
    <main className="min-h-screen bg-[#030305] text-white">
      <Navbar />
      <div className="pt-32 pb-16 px-4 md:px-8 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-12"
        >
          <div className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-white to-violet-400">
              Sobre o Garimpo
            </h1>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Sua plataforma definitiva para descobrir os melhores jogos com os menores preços.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white/5 border border-white/10 p-6 rounded-2xl space-y-4">
              <div className="w-12 h-12 bg-violet-500/20 text-violet-400 rounded-xl flex items-center justify-center">
                <Gamepad2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold">Curadoria Especializada</h3>
              <p className="text-slate-400 leading-relaxed">
                Selecionamos manualmente os melhores jogos em promoção, indies promissores e títulos gratuitos que valem seu tempo.
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 p-6 rounded-2xl space-y-4">
              <div className="w-12 h-12 bg-emerald-500/20 text-emerald-400 rounded-xl flex items-center justify-center">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold">Feito de Gamers para Gamers</h3>
              <p className="text-slate-400 leading-relaxed">
                Nossa missão é democratizar o acesso a bons jogos, ajudando você a economizar enquanto joga os melhores títulos.
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-violet-900/20 to-black border border-violet-500/20 p-8 rounded-3xl text-center space-y-6">
            <Sparkles className="w-12 h-12 text-violet-400 mx-auto" />
            <h2 className="text-2xl font-bold">Junte-se à nossa comunidade</h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              Salve seus jogos favoritos, acompanhe preços e descubra sua próxima aventura conosco.
            </p>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
