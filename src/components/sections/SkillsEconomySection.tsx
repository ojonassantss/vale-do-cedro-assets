import React, { useState } from 'react';
import { SKILLS } from '../../data/gddContent';
import { Award, Coins, Utensils, Hammer, CheckCircle2, AlertCircle } from 'lucide-react';

export const SkillsEconomySection: React.FC = () => {
  const [selectedSkill, setSelectedSkill] = useState(SKILLS[0]);

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-amber-400 font-mono tracking-wide mb-1">
          <span>SEÇÃO 14 & 15</span>
          <span>·</span>
          <span>SISTEMAS DE RPG & ECONOMIA</span>
          <span>·</span>
          <span className="text-emerald-400">APROVADO</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          As 8 Habilidades & Economia do Vale
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          A progressão orgânica de 10 níveis para cada uma das oito competências rurais e o balanço financeiro em Moedas de Cedro (MC$).
        </p>
      </div>

      {/* 8 Skills Master-Detail Selector */}
      <section className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-[#1d2734] pb-3">
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            Árvore das 8 Habilidades (Nível 1 ao 10)
          </h2>
          <span className="text-xs text-slate-400 font-mono">80 Marcos de Desbloqueio</span>
        </div>

        {/* Skill Selector Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {SKILLS.map((skill) => {
            const isSelected = selectedSkill.id === skill.id;
            return (
              <button
                key={skill.id}
                onClick={() => setSelectedSkill(skill)}
                className={`p-2.5 rounded-lg border text-center transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#1e293b] border-amber-400 text-amber-300 font-semibold shadow-sm'
                    : 'bg-[#131923] border-[#202c3c] text-slate-400 hover:text-slate-200 hover:bg-[#161e2b]'
                }`}
              >
                <div className="text-xs truncate">{skill.name}</div>
              </button>
            );
          })}
        </div>

        {/* Detailed Skill Breakdown */}
        <div className="bg-[#141b25] border border-[#202c3c] rounded-lg p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#202c3c] pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-100">{selectedSkill.name}</h3>
              <p className="text-xs text-slate-400 mt-0.5">{selectedSkill.description}</p>
            </div>
            <div className="text-xs font-mono text-amber-300 bg-[#192331] px-2.5 py-1 rounded border border-[#27374b]">
              Como Upar: {selectedSkill.progressionMethods.join(', ')}
            </div>
          </div>

          {/* 10 Levels Timeline */}
          <div className="space-y-2">
            {selectedSkill.levels.map((lvl) => (
              <div
                key={lvl.level}
                className="flex items-start gap-3 p-2.5 rounded bg-[#111721] border border-[#1b2533] text-xs hover:border-[#2a3a4e] transition-colors"
              >
                <span className="font-mono text-amber-400 font-bold px-1.5 py-0.5 bg-[#172230] rounded shrink-0">
                  Nv. {lvl.level.toString().padStart(2, '0')}
                </span>
                <div className="flex-1">
                  <span className="font-semibold text-slate-200 mr-2">{lvl.title}:</span>
                  <span className="text-slate-400">{lvl.unlocks}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Economia & Balanço Provisório */}
      <section className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#1d2734] pb-3">
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Coins className="w-4 h-4 text-amber-400" />
            Economia & Precificação (Balanço Provisório)
          </h2>
          <span className="text-xs px-2.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-medium">
            Proposta Provisória
          </span>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          A moeda corrente é a <strong>Moeda de Cedro (MC$)</strong>. O dinheiro é obtido vendendo colheitas na Caixa de Remessa da fazenda (apurada na manhã seguinte) ou em negociações diretas com os lojistas da cidade. As margens abaixo são propositalmente balanceadas para exigir entre 15 a 20 dias de trabalho diligente para cada grande expansão da propriedade:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 bg-[#141b25] rounded-lg border border-[#202c3c] space-y-2">
            <div className="font-semibold text-slate-200">Custos de Ferramentas (Seu Tião)</div>
            <ul className="space-y-1 text-slate-400">
              <li>Upgrade Cobre: <span className="font-mono text-slate-200">2.000 MC$ + 5 Barras</span></li>
              <li>Upgrade Aço: <span className="font-mono text-slate-200">5.000 MC$ + 5 Barras</span></li>
              <li>Upgrade Ouro do Vale: <span className="font-mono text-slate-200">10.000 MC$ + 5 Barras</span></li>
              <li>Upgrade Ancestral de Cedro: <span className="font-mono text-slate-200">25.000 MC$ + Raiz</span></li>
            </ul>
          </div>

          <div className="p-3.5 bg-[#141b25] rounded-lg border border-[#202c3c] space-y-2">
            <div className="font-semibold text-slate-200">Construções Rurais (Bento)</div>
            <ul className="space-y-1 text-slate-400">
              <li>Galinheiro Inicial: <span className="font-mono text-slate-200">4.000 MC$ + 100 Madeiras</span></li>
              <li>Galinheiro Reforçado: <span className="font-mono text-slate-200">8.000 MC$ + 150 Madeiras</span></li>
              <li>Estábulo / Celeiro: <span className="font-mono text-slate-200">10.000 MC$ + 200 Madeiras</span></li>
              <li>Reforma da Casa (Cozinha): <span className="font-mono text-slate-200">12.000 MC$ + 250 Madeiras</span></li>
            </ul>
          </div>

          <div className="p-3.5 bg-[#141b25] rounded-lg border border-[#202c3c] space-y-2">
            <div className="font-semibold text-slate-200">Valores de Venda Médios</div>
            <ul className="space-y-1 text-slate-400">
              <li>Ovo Caipira Fresco: <span className="font-mono text-emerald-400">50 MC$</span></li>
              <li>Queijo Minas Curado: <span className="font-mono text-emerald-400">230 MC$</span></li>
              <li>Peixe Dourado do Rio: <span className="font-mono text-emerald-400">180 MC$</span></li>
              <li>Barra de Ferro Fundido: <span className="font-mono text-emerald-400">120 MC$</span></li>
            </ul>
          </div>
        </div>
      </section>

      {/* Culinária e Buffs Rurais */}
      <section className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2 border-b border-[#1d2734] pb-3">
          <Utensils className="w-4 h-4 text-amber-400" />
          Livro de Receitas da Cozinha Caipira & Buffs Funcionais
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 bg-[#141b25] rounded-lg border border-[#202c3c] space-y-1.5">
            <div className="font-semibold text-slate-200">Bolo de Fubá Cremoso</div>
            <p className="text-[11px] text-slate-400">Ingredientes: Milho moído + Ovo caipira + Leite de vaca.</p>
            <div className="text-amber-300 font-mono text-[11px]">+45 Energia · +10% Velocidade por 4 min</div>
          </div>

          <div className="p-3 bg-[#141b25] rounded-lg border border-[#202c3c] space-y-1.5">
            <div className="font-semibold text-slate-200">Feijão Tropeiro Completo</div>
            <p className="text-[11px] text-slate-400">Ingredientes: Feijão preto + Farinha de mandioca + Couve + Carne seca.</p>
            <div className="text-emerald-300 font-mono text-[11px]">+80 Energia · +2 Defesa contra monstros</div>
          </div>

          <div className="p-3 bg-[#141b25] rounded-lg border border-[#202c3c] space-y-1.5">
            <div className="font-semibold text-slate-200">Chá de Camomila & Própolis</div>
            <p className="text-[11px] text-slate-400">Ingredientes: Erva fresca + Própolis de abelha jataí.</p>
            <div className="text-cyan-300 font-mono text-[11px]">Restaura 25 HP · Elimina pânico no escuro</div>
          </div>
        </div>
      </section>
    </div>
  );
};
