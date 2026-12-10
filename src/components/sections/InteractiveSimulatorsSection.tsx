import React, { useState } from 'react';
import { CROPS_DATA, CREATURES } from '../../data/gddContent';
import { Zap, Calculator, Flame, Eye, RefreshCw, Sparkles, TrendingUp } from 'lucide-react';

export const InteractiveSimulatorsSection: React.FC = () => {
  // Simulator 1: Stamina
  const [maxStamina, setMaxStamina] = useState(250);
  const [tilledPlots, setTilledPlots] = useState(16);
  const [wateredPlots, setWateredPlots] = useState(16);
  const [woodCut, setWoodCut] = useState(4);
  const [minedRocks, setMinedRocks] = useState(6);
  const [animalsTended, setAnimalsTended] = useState(3);
  const [mealsEaten, setMealsEaten] = useState(1);

  // Calculations
  const tillDrain = tilledPlots * 2.0;
  const waterDrain = wateredPlots * 1.5;
  const woodDrain = woodCut * 6.0;
  const mineDrain = minedRocks * 5.0;
  const animalDrain = animalsTended * 3.0;
  const mealRestore = mealsEaten * 45;

  const totalDrain = tillDrain + waterDrain + woodDrain + mineDrain + animalDrain;
  const netStamina = maxStamina - totalDrain + mealRestore;
  const staminaPercentage = Math.max(0, Math.min(100, (netStamina / maxStamina) * 100));
  const isExhausted = netStamina <= 0;

  // Simulator 2: Crops
  const [selectedCropIndex, setSelectedCropIndex] = useState(0);
  const [plotCount, setPlotCount] = useState(24);
  const currentCrop = CROPS_DATA[selectedCropIndex];
  const initialCost = plotCount * currentCrop.seedCost;
  const grossRevenue = plotCount * currentCrop.sellPrice;
  const netProfit = grossRevenue - initialCost;
  const dailyProfitPerTile = (netProfit / (plotCount * currentCrop.growDays)).toFixed(1);

  // Simulator 3: Lantern Fuel
  const [oilFlasks, setOilFlasks] = useState(2);
  const [isFocusedBeam, setIsFocusedBeam] = useState(false);
  const baseMinutesPerFlask = 8;
  const consumptionMultiplier = isFocusedBeam ? 1.5 : 1.0;
  const totalBurnMinutes = (oilFlasks * baseMinutesPerFlask) / consumptionMultiplier;

  // Simulator 4: Creature response
  const [selectedCreatureId, setSelectedCreatureId] = useState(CREATURES[3].id); // Rastejador
  const [lightSource, setLightSource] = useState<'Lanterna Focada' | 'Luz Ambiente' | 'Tocha' | 'Escuridão Total'>('Lanterna Focada');
  const activeCreature = CREATURES.find((c) => c.id === selectedCreatureId) || CREATURES[0];

  const getSimulatedBehavior = () => {
    if (lightSource === 'Escuridão Total') {
      return 'Em escuridão absoluta, a criatura caça por vibração sonora e tem velocidade aumentada em 40%.';
    }
    if (activeCreature.lightReaction === 'Foge da luz') {
      return lightSource === 'Lanterna Focada'
        ? 'A criatura fica cega por 3 segundos, recua bruscamente e tenta fugir para fendas rochosas!'
        : 'A criatura mantém distância cautelosa de 5 metros sem atacar diretamente.';
    }
    if (activeCreature.lightReaction === 'Atraído pela luz') {
      return 'A criatura avança em linha reta em direção à chama da luz, batendo asas e dispersando esporos soporíferos.';
    }
    if (activeCreature.lightReaction === 'Apaga / Rouba lanterna') {
      return 'ALERTA: A criatura salta pelas sombras diretamente sobre a mão do jogador para arremessar a lanterna no chão!';
    }
    return 'A criatura permanece neutra perante a luz artificial e não altera sua rota de patrulha.';
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-amber-400 font-mono tracking-wide mb-1">
          <span>FERRAMENTAS DE BALANCEAMENTO</span>
          <span>·</span>
          <span>WORKBENCH DE GAME DESIGN</span>
          <span>·</span>
          <span className="text-emerald-400">4 SIMULADORES INTERATIVOS</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Calculadoras de Balanceamento & Sistemas
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          Ferramentas interativas para que o Systems Designer e o Economy Designer testem curvas de consumo de energia, rentabilidade agrícola e dinâmica de lanterna.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Simulator 1: Stamina Calculator */}
        <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#1d2734] pb-3">
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              1. Balanço Diário de Estamina
            </h2>
            <span className="text-xs font-mono text-slate-400">Capacidade: {maxStamina} PTS</span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Leiras Aradas com Enxada ({tilledPlots}x)</span>
                <span className="font-mono text-rose-400">-{tillDrain.toFixed(0)} PTS</span>
              </div>
              <input
                type="range"
                min="0"
                max="40"
                value={tilledPlots}
                onChange={(e) => setTilledPlots(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Leiras Regadas ({wateredPlots}x)</span>
                <span className="font-mono text-rose-400">-{waterDrain.toFixed(0)} PTS</span>
              </div>
              <input
                type="range"
                min="0"
                max="40"
                value={wateredPlots}
                onChange={(e) => setWateredPlots(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Árvores Cortadas com Machado ({woodCut}x)</span>
                <span className="font-mono text-rose-400">-{woodDrain.toFixed(0)} PTS</span>
              </div>
              <input
                type="range"
                min="0"
                max="12"
                value={woodCut}
                onChange={(e) => setWoodCut(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Rochas Quebradas na Picareta ({minedRocks}x)</span>
                <span className="font-mono text-rose-400">-{mineDrain.toFixed(0)} PTS</span>
              </div>
              <input
                type="range"
                min="0"
                max="15"
                value={minedRocks}
                onChange={(e) => setMinedRocks(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Refeições Típicas Ingeridas ({mealsEaten}x)</span>
                <span className="font-mono text-emerald-400">+{mealRestore} PTS</span>
              </div>
              <input
                type="range"
                min="0"
                max="4"
                value={mealsEaten}
                onChange={(e) => setMealsEaten(Number(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Results Box */}
          <div className="p-3.5 rounded-lg bg-[#151c27] border border-[#233144] space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-300">Estamina Residual ao Fim do Dia:</span>
              <span className={`font-mono font-bold text-sm ${isExhausted ? 'text-rose-400' : 'text-emerald-400'}`}>
                {Math.round(netStamina)} / {maxStamina} PTS
              </span>
            </div>
            <div className="h-2 rounded-full overflow-hidden bg-[#0c1015]">
              <div
                className={`h-full transition-all ${isExhausted ? 'bg-rose-500' : 'bg-amber-400'}`}
                style={{ width: `${staminaPercentage}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-400">
              {isExhausted ? (
                <span className="text-rose-400 font-semibold">⚠️ Exaustão física atingida! O protagonista desmaia às 00h se não dormir.</span>
              ) : (
                <span className="text-emerald-400">Dia produtivo balanceado. Sobram forças para socializar ou pescar.</span>
              )}
            </div>
          </div>
        </div>

        {/* Simulator 2: Crops ROI Calculator */}
        <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#1d2734] pb-3">
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              2. Calculadora de Lucro Agrícola
            </h2>
            <span className="text-xs font-mono text-amber-400">{currentCrop.season}</span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="text-slate-300 block mb-1">Selecione o Cultivo:</label>
              <select
                value={selectedCropIndex}
                onChange={(e) => setSelectedCropIndex(Number(e.target.value))}
                className="w-full bg-[#131923] border border-[#233144] rounded-md px-3 py-1.5 text-xs text-slate-200 focus:outline-none"
              >
                {CROPS_DATA.map((crop, idx) => (
                  <option key={idx} value={idx}>
                    {crop.name} ({crop.season}) - {crop.growDays} dias
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Área de Plantio ({plotCount} Leiras)</span>
                <span className="font-mono text-slate-200">{plotCount} ladrilhos</span>
              </div>
              <input
                type="range"
                min="6"
                max="96"
                step="6"
                value={plotCount}
                onChange={(e) => setPlotCount(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px]">
              <div className="p-2 bg-[#141b25] rounded border border-[#202c3c]">
                <span className="text-slate-400 block text-[10px]">Custo das Sementes:</span>
                <span className="text-rose-400 font-bold">{initialCost} MC$</span>
              </div>
              <div className="p-2 bg-[#141b25] rounded border border-[#202c3c]">
                <span className="text-slate-400 block text-[10px]">Receita Bruta:</span>
                <span className="text-emerald-400 font-bold">{grossRevenue} MC$</span>
              </div>
            </div>
          </div>

          {/* Results Box */}
          <div className="p-3.5 rounded-lg bg-[#151c27] border border-[#233144] space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-300">Lucro Líquido da Safra:</span>
              <span className="font-mono font-bold text-sm text-emerald-400">+{netProfit} MC$</span>
            </div>
            <div className="flex justify-between items-center text-[11px] text-slate-400 border-t border-[#1d2734] pt-2">
              <span>Rentabilidade Diária por Ladrilho:</span>
              <span className="font-mono text-amber-300 font-semibold">+{dailyProfitPerTile} MC$ / dia / leira</span>
            </div>
          </div>
        </div>

        {/* Simulator 3: Lantern Burn Rate */}
        <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#1d2734] pb-3">
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" />
              3. Autonomia da Lanterna a Óleo
            </h2>
            <span className="text-xs font-mono text-slate-400">8 min / frasco base</span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Frascos de Óleo Mineral no Inventário</span>
                <span className="font-mono text-amber-400 font-bold">{oilFlasks} Frascos</span>
              </div>
              <input
                type="range"
                min="1"
                max="6"
                value={oilFlasks}
                onChange={(e) => setOilFlasks(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3 bg-[#131923] rounded-lg border border-[#202c3c]">
              <div>
                <div className="font-semibold text-slate-200">Modo de Foco: Feixe Concentrado</div>
                <div className="text-[11px] text-slate-400">Alcance longo de 18m, porém queima 50% mais combustível</div>
              </div>
              <input
                type="checkbox"
                checked={isFocusedBeam}
                onChange={(e) => setIsFocusedBeam(e.target.checked)}
                className="w-4 h-4 accent-amber-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Results Box */}
          <div className="p-3.5 rounded-lg bg-[#151c27] border border-[#233144] space-y-1 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-300">Tempo de Exploração Segura:</span>
              <span className="font-mono font-bold text-sm text-cyan-400">
                {totalBurnMinutes.toFixed(1)} minutos reais
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Tempo suficiente para percorrer cerca de {Math.round(totalBurnMinutes * 35)} metros de caverna antes do esgotamento total.
            </p>
          </div>
        </div>

        {/* Simulator 4: Creature Lighting Response */}
        <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#1d2734] pb-3">
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Eye className="w-4 h-4 text-cyan-400" />
              4. Teste de Reação da Criatura à Luz
            </h2>
            <span className="text-xs font-mono text-slate-400">IA Comportamental</span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="text-slate-300 block mb-1">Selecione o Monstro / Animal:</label>
              <select
                value={selectedCreatureId}
                onChange={(e) => setSelectedCreatureId(e.target.value)}
                className="w-full bg-[#131923] border border-[#233144] rounded-md px-3 py-1.5 text-xs text-slate-200 focus:outline-none"
              >
                {CREATURES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.type})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-slate-300 block mb-1">Fonte de Iluminação Aplicada:</label>
              <div className="grid grid-cols-2 gap-1.5">
                {['Lanterna Focada', 'Luz Ambiente', 'Tocha', 'Escuridão Total'].map((src) => (
                  <button
                    key={src}
                    onClick={() => setLightSource(src as any)}
                    className={`p-2 rounded text-[11px] font-medium border text-center transition-all cursor-pointer ${
                      lightSource === src
                        ? 'bg-[#1e293b] text-amber-300 border-amber-400'
                        : 'bg-[#141b25] text-slate-400 border-[#202c3c] hover:text-slate-200'
                    }`}
                  >
                    {src}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results Box */}
          <div className="p-3.5 rounded-lg bg-[#151c27] border border-[#233144] space-y-1.5 text-xs">
            <div className="font-semibold text-amber-300">Comportamento Dinâmico em Tempo Real:</div>
            <p className="text-slate-300 leading-relaxed text-[11px]">
              {getSimulatedBehavior()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
