import React, { useState } from 'react';
import { CREATURES } from '../../data/gddContent';
import { Eye, ShieldAlert, Moon, Sun, Flame, Sparkles } from 'lucide-react';

export const CreaturesSection: React.FC = () => {
  const [filterType, setFilterType] = useState<string>('all');

  const filteredCreatures = CREATURES.filter((c) => {
    if (filterType === 'all') return true;
    return c.type === filterType;
  });

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-amber-400 font-mono tracking-wide mb-1">
          <span>SEÇÃO 19</span>
          <span>·</span>
          <span>ECOLOGIA & BESTIÁRIO</span>
          <span>·</span>
          <span className="text-emerald-400">APROVADO</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Bestiário: Fauna Real & Criaturas Alteradas
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          A rica vida animal de Vale do Cedro, misturando animais típicos brasileiros a monstruosidades bio-orgânicas ligadas à raiz ancestral.
        </p>
      </div>

      {/* Regra de Caça e Sustentabilidade Ecológica */}
      <section className="bg-[#11161e] border border-[#1d2734] rounded-xl p-5 space-y-3">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-amber-400" />
          Sistema de Caça Ética & Consequências Ecológicas
        </h2>
        <p className="text-xs text-slate-300 leading-relaxed">
          O jogador tem liberdade para caçar, mas o ecossistema do jogo possui memória biológica: abates predatórios em massa de capivaras ou cervos alteram a cadeia alimentar, atraindo matilhas de lobos famintos para a borda da fazenda e enfurecendo o Guardião da Floresta. O manejo sustentável com cotas sazonais garante peles, carnes e prestígio com Gabriel.
        </p>
      </section>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {['all', 'Fauna Real', 'Fauna Fantástica / Alterada', 'Entidade / Guardião'].map((type) => (
          <button
            key={type}
            onClick={() => setFilterType(type)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              filterType === type
                ? 'bg-[#1e293b] text-amber-300 border border-[#334155]'
                : 'text-slate-400 hover:text-slate-200 bg-[#121822]'
            }`}
          >
            {type === 'all' ? 'Todas as Espécies' : type}
          </button>
        ))}
      </div>

      {/* Creatures Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredCreatures.map((creature) => {
          const getDangerColor = (danger: string) => {
            switch (danger) {
              case 'Baixo':
                return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
              case 'Médio':
                return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
              case 'Alto':
                return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
              case 'Letal':
                return 'text-purple-400 bg-purple-500/10 border-purple-500/20';
              default:
                return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
            }
          };

          return (
            <div key={creature.id} className="bg-[#11161e] border border-[#1d2734] rounded-xl p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-400 text-[11px]">{creature.type}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono border ${getDangerColor(creature.dangerLevel)}`}>
                    Perigo: {creature.dangerLevel}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-100">{creature.name}</h3>
                  <div className="text-xs text-amber-300 mt-0.5 font-mono flex items-center gap-2">
                    <span>{creature.habitat}</span>
                    <span>·</span>
                    <span className="text-slate-400">{creature.period}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed bg-[#141b25] p-3 rounded-lg border border-[#1f2b3a]">
                  {creature.behavior}
                </p>

                {/* Reação de Luz */}
                <div className="text-xs flex items-center gap-1.5 p-2 rounded bg-[#17202c] border border-[#233144]">
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-slate-300">Reação à Lanterna:</span>
                  <strong className="text-amber-300">{creature.lightReaction}</strong>
                </div>

                {/* Drops */}
                <div className="space-y-1 text-xs">
                  <div className="font-semibold text-slate-300 text-[11px]">Recursos / Materiais Coletados:</div>
                  <div className="flex flex-wrap gap-1">
                    {creature.drops.map((drop, i) => (
                      <span key={i} className="text-[10px] font-mono px-2 py-0.5 bg-[#172230] text-emerald-300 rounded border border-[#24354a]">
                        {drop}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="text-[11px] text-slate-400 border-t border-[#1d2734] pt-2 italic">
                {creature.notes}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
