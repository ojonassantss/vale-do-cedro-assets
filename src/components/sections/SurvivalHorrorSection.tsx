import React from 'react';
import { Flame, Shield, Heart, Zap, Clock, Package, Eye, Moon, AlertTriangle } from 'lucide-react';

export const SurvivalHorrorSection: React.FC = () => {
  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-amber-400 font-mono tracking-wide mb-1">
          <span>SEÇÃO 04</span>
          <span>·</span>
          <span>SISTEMAS DE SOBREVIVÊNCIA & HORROR</span>
          <span>·</span>
          <span className="text-emerald-400">APROVADO</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Sobrevivência, Iluminação & Mecânicas de Horror
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          O equilíbrio entre vitalidade humana, desgaste de estamina e o gerenciamento tenso de fontes de luz na escuridão.
        </p>
      </div>

      {/* 4 Indicadores Vitais */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Vida */}
        <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-400 flex items-center gap-1.5">
              <Heart className="w-4 h-4" /> Vida (HP)
            </span>
            <span className="text-xs font-mono text-slate-400">Base: 100 HP</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Perdida em combates contra monstros, quedas de despenhadeiros, armadilhas e acidentes. Recuperada com medicamentos de Mariana e refeições cozidas.
          </p>
        </div>

        {/* Energia */}
        <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
              <Zap className="w-4 h-4" /> Energia (Stamina)
            </span>
            <span className="text-xs font-mono text-slate-400">Base: 250 PTS</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Consumida ao capinar, arar, cortar árvores, minerar rochas e correr. Se zerar, o jogador entra em exaustão (velocidade reduzida em 60%).
          </p>
        </div>

        {/* Ciclo de Sono */}
        <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-cyan-400 flex items-center gap-1.5">
              <Clock className="w-4 h-4" /> Sono & Descanso
            </span>
            <span className="text-xs font-mono text-slate-400">Limite: 02h00</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Dormir na cama restaura 100% da estamina. Passar das 02h00 da madrugada resulta em desmaio por exaustão física, acordando no dia seguinte com 50% de energia.
          </p>
        </div>

        {/* Peso do Inventário */}
        <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
              <Package className="w-4 h-4" /> Peso no Inventário
            </span>
            <span className="text-xs font-mono text-slate-400">Capacidade: 30kg</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Minérios e toras pesam no bolso. Ultrapassar o limite desativa a corrida e aumenta o gasto de estamina ao caminhar até descarregar no baú.
          </p>
        </div>
      </div>

      {/* Sistema Central de Iluminação & Combustível */}
      <section className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2 border-b border-[#1d2734] pb-3">
          <Flame className="w-4 h-4 text-amber-400" />
          A Mecânica Vital da Lanterna a Óleo
        </h2>

        <p className="text-sm text-slate-300 leading-relaxed">
          A escuridão em Vale do Cedro é opaca e diegética. A lanterna de latão de Antônio não é apenas um item visual, mas um <strong>escudo de sobrevivência</strong>. O jogador deve gerenciar o combustível mineral com rigor:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 bg-[#141b25] rounded-lg border border-[#202c3c] space-y-1.5">
            <div className="font-semibold text-amber-300">Intensidade & Alcance</div>
            <p className="text-slate-300">A lanterna possui 2 modos reguláveis: feixe focado (longo alcance, queima 50% mais óleo) e luz ambiente 360° (curto alcance, econômica).</p>
          </div>

          <div className="p-3.5 bg-[#141b25] rounded-lg border border-[#202c3c] space-y-1.5">
            <div className="font-semibold text-amber-300">Duração do Óleo Mineral</div>
            <p className="text-slate-300">1 frasco de óleo fornece 8 minutos reais de iluminação contínua. Sem óleo, a chama diminui até apagar, ativando pânico no escuro.</p>
          </div>

          <div className="p-3.5 bg-[#141b25] rounded-lg border border-[#202c3c] space-y-1.5">
            <div className="font-semibold text-amber-300">Tochas Fixas de Caverna</div>
            <p className="text-slate-300">Em expedições profundas, o jogador pode craftar tochas e piras de enxofre permanentes nas paredes para criar corredores seguros de retorno.</p>
          </div>
        </div>
      </section>

      {/* Reação das Criaturas à Luz */}
      <section className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2 border-b border-[#1d2734] pb-3">
          <Eye className="w-4 h-4 text-cyan-400" />
          Matriz de Reação Comportamental à Luz
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 bg-[#141b25] rounded-lg border border-[#222e3e] space-y-1.5">
            <div className="font-semibold text-emerald-400 flex items-center gap-1.5">
              <span>Foge da Luz</span>
            </div>
            <p className="text-slate-300">Rastejadores das Fendas, Morcegos das Grutas e Lobos comuns recuam quando iluminados diretamente pelo feixe forte.</p>
          </div>

          <div className="p-3.5 bg-[#141b25] rounded-lg border border-[#222e3e] space-y-1.5">
            <div className="font-semibold text-slate-300 flex items-center gap-1.5">
              <span>Indiferente</span>
            </div>
            <p className="text-slate-300">Cervos Marcados, Capivaras e o próprio Guardião não mudam de comportamento perante chamas comuns.</p>
          </div>

          <div className="p-3.5 bg-[#141b25] rounded-lg border border-[#222e3e] space-y-1.5">
            <div className="font-semibold text-amber-300 flex items-center gap-1.5">
              <span>Atraído pela Luz</span>
            </div>
            <p className="text-slate-300">Mariposas Gigantes de Esporos e Besouros Blindados marcham em direção ao fogo, queimando-se mas espalhando pólen soporífero.</p>
          </div>

          <div className="p-3.5 bg-[#141b25] rounded-lg border border-[#222e3e] space-y-1.5">
            <div className="font-semibold text-rose-400 flex items-center gap-1.5">
              <span>Apaga / Rouba Lanterna</span>
            </div>
            <p className="text-slate-300">Larápios das Sombras saltam do teto visando especificamente arrancar a lanterna do jogador ou soprar a chama para mergulhá-lo no breu.</p>
          </div>
        </div>
      </section>

      {/* Progressão em Camadas do Horror */}
      <section className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2 border-b border-[#1d2734] pb-3">
          <Moon className="w-4 h-4 text-purple-400" />
          A Curva de Tensão Progressiva (Horror Moderado)
        </h2>

        <div className="space-y-3 text-xs">
          <div className="flex items-start gap-3 p-3 bg-[#131923] rounded-lg border border-[#1e2838]">
            <span className="font-mono text-amber-400 font-bold shrink-0">FASE 1</span>
            <div>
              <div className="font-semibold text-slate-200">Aconchego & Rotina Pura</div>
              <p className="text-slate-400 mt-0.5">Dias ensolarados, música suave de viola caipira, passarinhos e tarefas leves de plantio e amizade.</p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-[#131923] rounded-lg border border-[#1e2838]">
            <span className="font-mono text-amber-400 font-bold shrink-0">FASE 2</span>
            <div>
              <div className="font-semibold text-slate-200">Sutilezas & Ruídos na Madrugada</div>
              <p className="text-slate-400 mt-0.5">Estalos de galhos nos fundos da casa, animais amanhecendo assustados e rastros de seiva no orvalho.</p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-[#131923] rounded-lg border border-[#1e2838]">
            <span className="font-mono text-amber-400 font-bold shrink-0">FASE 3</span>
            <div>
              <div className="font-semibold text-slate-200">Primeiros Confrontos & Alertas</div>
              <p className="text-slate-400 mt-0.5">Ataque ao galinheiro, necessidade de forjar armas com Seu Tião e a descoberta do Olho talhado no cedro.</p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-[#131923] rounded-lg border border-[#1e2838]">
            <span className="font-mono text-amber-400 font-bold shrink-0">FASE 4</span>
            <div>
              <div className="font-semibold text-slate-200">A Floresta Desperta</div>
              <p className="text-slate-400 mt-0.5">Fauna com alterações bio-orgânicas, esporos no ar e avistamento da silhueta colossal do Guardião entre o nevoeiro.</p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-[#131923] rounded-lg border border-[#1e2838]">
            <span className="font-mono text-amber-400 font-bold shrink-0">FASE 5</span>
            <div>
              <div className="font-semibold text-slate-200">O Âmago Subterrâneo & Resolução</div>
              <p className="text-slate-400 mt-0.5">Descida aos salões de raízes pulsantes, encontro com os restos de Antônio e a escolha final entre destruição ou pacto.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
