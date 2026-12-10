import React from 'react';
import { CROPS_DATA } from '../../data/gddContent';
import { Tractor, Sprout, Egg, Sun, Droplets, CheckCircle, AlertCircle } from 'lucide-react';

export const FarmingRuralSection: React.FC = () => {
  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-amber-400 font-mono tracking-wide mb-1">
          <span>SEÇÃO 03</span>
          <span>·</span>
          <span>SISTEMAS RURAIS</span>
          <span>·</span>
          <span className="text-emerald-400">APROVADO</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          A Fazenda, Agricultura & Pecuária
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          O loop central acolhedor de restauração da Fazenda Santos, manejo da terra e cuidados animais com identidade rural brasileira.
        </p>
      </div>

      {/* Regra de Ouro: Sem Morte de Plantação */}
      <div className="p-4 bg-emerald-950/30 border border-emerald-500/30 rounded-xl flex items-start gap-3">
        <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="text-sm font-semibold text-emerald-300">Regra de Ouro da Agricultura: Crescimento Interrompido sem Morte</div>
          <p className="text-xs text-slate-300 leading-relaxed">
            As plantações <strong>não morrem quando deixam de receber água</strong>. Se o jogador esquecer ou decidir passar vários dias explorando cavernas ou participando de festivais, o ciclo de crescimento dos cultivos simplesmente fica pausado no estado atual até que a terra seja regada novamente. Isso elimina a ansiedade punitiva e reforça o equilíbrio cozy do jogo.
          </p>
        </div>
      </div>

      {/* Ciclo Principal de Gameplay */}
      <section className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2 border-b border-[#1d2734] pb-3">
          <Tractor className="w-4 h-4 text-amber-400" />
          O Ciclo Diário da Fazenda Santos
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 bg-[#141b25] rounded-lg border border-[#202c3c] space-y-1.5">
            <div className="font-semibold text-amber-300 flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5 text-amber-400" />
              1. Alvorada (06h - 09h)
            </div>
            <p className="text-slate-300">Acordar na casa colonial, abrir o poleiro das galinhas, fazer carinho, recolher ovos frescos e verificar a caixa postal.</p>
          </div>

          <div className="p-3.5 bg-[#141b25] rounded-lg border border-[#202c3c] space-y-1.5">
            <div className="font-semibold text-amber-300 flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-cyan-400" />
              2. Manejo da Terra (09h - 13h)
            </div>
            <p className="text-slate-300">Regar leiras aradas na bica d'água, colher safras maduras, plantar novas mudas sazonais e fertilizar o solo.</p>
          </div>

          <div className="p-3.5 bg-[#141b25] rounded-lg border border-[#202c3c] space-y-1.5">
            <div className="font-semibold text-amber-300 flex items-center gap-1.5">
              <Sprout className="w-3.5 h-3.5 text-emerald-400" />
              3. Cidade & Exploração (13h - 18h)
            </div>
            <p className="text-slate-300">Ir à cidade vender colheitas, conversar com NPCs, pescar no Rio Claro ou forragear cedros na serra.</p>
          </div>

          <div className="p-3.5 bg-[#141b25] rounded-lg border border-[#202c3c] space-y-1.5">
            <div className="font-semibold text-amber-300 flex items-center gap-1.5">
              <Egg className="w-3.5 h-3.5 text-rose-400" />
              4. Anoitecer & Segurança (18h - 00h)
            </div>
            <p className="text-slate-300">Recolher os animais para o abrigo aquecido, trancar a porteira, cozinhar no fogão a lenha e descansar antes da exaustão.</p>
          </div>
        </div>
      </section>

      {/* A Primeira Galinha e Animais de Criação */}
      <section className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2 border-b border-[#1d2734] pb-3">
          <Egg className="w-4 h-4 text-amber-400" />
          Pecuária e a Primeira Companheira ("Pipoca")
        </h2>

        <p className="text-sm text-slate-300 leading-relaxed">
          No Capítulo 1, o jogador recebe sua primeira galinha caipira, batizada de <strong>Pipoca</strong>. Através dela, o jogador aprende os três pilares do bem-estar animal em Vale do Cedro:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 bg-[#141b25] rounded-lg border border-[#222e3e] space-y-1">
            <div className="font-semibold text-amber-300">Alimentação & Carinho</div>
            <p className="text-slate-300">Fornecer grãos de milho diários e fazer carinho matinal aumenta a fidelidade e produz ovos maiores e de qualidade Ouro.</p>
          </div>

          <div className="p-4 bg-[#141b25] rounded-lg border border-[#222e3e] space-y-1">
            <div className="font-semibold text-amber-300">Abrigo Térmico</div>
            <p className="text-slate-300">Em dias chuvosos ou no inverno frio da serra, os animais precisam permanecer dentro de galinheiros ou estábulos aquecidos com feno.</p>
          </div>

          <div className="p-4 bg-[#141b25] rounded-lg border border-[#222e3e] space-y-1">
            <div className="font-semibold text-amber-300">Proteção Anti-Predadores</div>
            <p className="text-slate-300">À noite, predadores selvagens e criaturas alteradas podem tentar forçar cercados frágeis. O jogador deve construir cercas reforçadas de cedro.</p>
          </div>
        </div>
      </section>

      {/* Tabela de Cultivos Rurais Brasileiros */}
      <section className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#1d2734] pb-3">
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Sprout className="w-4 h-4 text-emerald-400" />
            Tabela de Cultivos Agroecológicos do Vale (Identidade Brasileira)
          </h2>
          <span className="text-xs text-slate-400 font-mono">12 Culturas Principais</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#222e3d] text-slate-400 font-mono text-[11px]">
                <th className="py-2.5 px-3">Cultura</th>
                <th className="py-2.5 px-3">Estação</th>
                <th className="py-2.5 px-3 tabular-nums">Crescimento</th>
                <th className="py-2.5 px-3 tabular-nums">Custo Semente</th>
                <th className="py-2.5 px-3 tabular-nums">Preço Venda</th>
                <th className="py-2.5 px-3 tabular-nums">Margem Unitária</th>
                <th className="py-2.5 px-3">Origem Cultural</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#182330] text-slate-300">
              {CROPS_DATA.map((crop, idx) => {
                const profit = crop.sellPrice - crop.seedCost;
                return (
                  <tr key={idx} className="hover:bg-[#141d27] transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-slate-100 flex items-center gap-1.5">
                      <span>{crop.name}</span>
                      {crop.regrowthDays && (
                        <span className="text-[10px] text-amber-400 font-mono" title={`Rebrota a cada ${crop.regrowthDays} dias`}>
                          (Rebrota)
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="text-slate-300 font-medium">{crop.season}</span>
                    </td>
                    <td className="py-2.5 px-3 font-mono tabular-nums">{crop.growDays} dias</td>
                    <td className="py-2.5 px-3 font-mono tabular-nums">{crop.seedCost} MC$</td>
                    <td className="py-2.5 px-3 font-mono tabular-nums text-emerald-400">{crop.sellPrice} MC$</td>
                    <td className="py-2.5 px-3 font-mono tabular-nums font-semibold text-amber-300">+{profit} MC$</td>
                    <td className="py-2.5 px-3 text-slate-400 text-[11px]">
                      {crop.isBrazilianHeritage ? 'Patrimônio Nacional Brasileiro' : 'Comum'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
