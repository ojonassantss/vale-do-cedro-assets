import React, { useState } from 'react';
import { DEV_PHASES } from '../../data/gddContent';
import { Clock, CheckSquare, Users, AlertTriangle, Calendar, Layers, ShieldCheck } from 'lucide-react';

export const ChronogramRoadmapSection: React.FC = () => {
  const [selectedPhase, setSelectedPhase] = useState(DEV_PHASES[0]);

  const totalMonths = DEV_PHASES.reduce((acc, p) => acc + p.durationMonths, 0);
  const totalSprints = DEV_PHASES.reduce((acc, p) => acc + p.sprintCount, 0);

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-amber-400 font-mono tracking-wide mb-1">
          <span>SEÇÃO 21 & PRODUÇÃO EXECUTIVA</span>
          <span>·</span>
          <span>CRONOGRAMA & MILESTONES</span>
          <span>·</span>
          <span className="text-emerald-400">PLANO COMPLETO DE DESENVOLVIMENTO</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Cronograma Detalhado de Desenvolvimento por Fases
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          Planejamento estratégico de produção para Vale do Cedro da pré-produção ao live-ops, estruturado em sprints quinzenais e papéis multidisciplinares.
        </p>
      </div>

      {/* High Level Metrics Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-slate-400 font-medium">Duração Total Estimada</div>
            <div className="text-xl font-bold text-slate-100 font-mono mt-0.5">{totalMonths} Meses (23 Meses)</div>
          </div>
          <Calendar className="w-6 h-6 text-amber-400" />
        </div>

        <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-slate-400 font-medium">Ciclo de Produção</div>
            <div className="text-xl font-bold text-slate-100 font-mono mt-0.5">{totalSprints} Sprints Quinzenais</div>
          </div>
          <Layers className="w-6 h-6 text-cyan-400" />
        </div>

        <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-slate-400 font-medium">Marcos Principais</div>
            <div className="text-xl font-bold text-slate-100 font-mono mt-0.5">6 Grandes Fases</div>
          </div>
          <ShieldCheck className="w-6 h-6 text-emerald-400" />
        </div>
      </div>

      {/* Timeline Visual Bar */}
      <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-5 space-y-3">
        <div className="text-xs font-semibold text-slate-300 font-mono uppercase">
          Linha do Tempo Visual de Produção
        </div>
        <div className="grid grid-cols-6 gap-1 h-3 rounded-md overflow-hidden bg-[#182331]">
          <div className="bg-amber-500" title="Fase 1: Pré-Produção (3m)" />
          <div className="bg-cyan-500" title="Fase 2: Vertical Slice (4m)" />
          <div className="bg-emerald-500 col-span-2" title="Fase 3: Alpha (6m)" />
          <div className="bg-purple-500" title="Fase 4: Beta (3m)" />
          <div className="bg-rose-500" title="Fase 5: Lançamento (1m)" />
        </div>
        <div className="flex justify-between text-[10px] text-slate-400 font-mono">
          <span>Mês 01: Pré-Prod</span>
          <span>Mês 04: Slice</span>
          <span>Mês 08: Alpha</span>
          <span>Mês 14: Beta</span>
          <span>Mês 17: Gold</span>
          <span>Mês 18-23: Live-Ops</span>
        </div>
      </div>

      {/* Phase Cards Selector & Detailed Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Phase Selector Buttons */}
        <div className="lg:col-span-5 space-y-2">
          <div className="text-xs font-semibold text-slate-400 font-mono uppercase px-1">
            Selecione uma Fase de Produção
          </div>
          {DEV_PHASES.map((phase) => {
            const isSelected = selectedPhase.id === phase.id;
            return (
              <button
                key={phase.id}
                onClick={() => setSelectedPhase(phase)}
                className={`w-full p-3.5 rounded-lg border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#192330] border-amber-400/80 shadow-sm'
                    : 'bg-[#11161e] border-[#1d2734] hover:bg-[#141c26]'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-100">{phase.phaseName}</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-2 font-mono">
                  <span className="text-amber-400 font-semibold">{phase.durationMonths} Meses</span>
                  <span>·</span>
                  <span>{phase.sprintCount} Sprints</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Column: Detailed Phase Deliverables & Team Breakdown */}
        <div className="lg:col-span-7">
          <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-5 sticky top-20">
            <div className="border-b border-[#1d2734] pb-4">
              <div className="flex items-center justify-between text-xs font-mono text-amber-400 mb-1">
                <span>MARCO #{selectedPhase.phaseNumber}</span>
                <span className="px-2 py-0.5 rounded bg-[#192330] text-slate-300 border border-[#26374a]">
                  {selectedPhase.durationMonths} meses ({selectedPhase.sprintCount} sprints)
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-100">{selectedPhase.phaseName}</h2>
              <p className="text-xs text-slate-300 mt-2 bg-[#141b25] p-3 rounded-lg border border-[#1f2b3a]">
                <strong>Foco Estratégico:</strong> {selectedPhase.focus}
              </p>
            </div>

            {/* Entregáveis Concretos */}
            <div className="space-y-2 text-xs">
              <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                <CheckSquare className="w-4 h-4 text-emerald-400" />
                Entregáveis Principais do Marco:
              </div>
              <ul className="space-y-1.5 text-slate-300">
                {selectedPhase.deliverables.map((del, i) => (
                  <li key={i} className="flex items-start gap-2 bg-[#141b25] p-2 rounded border border-[#1d2735]">
                    <span className="text-emerald-400 font-bold shrink-0">✓</span>
                    <span>{del}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Atribuição Multidisciplinar de Papéis */}
            <div className="space-y-2 text-xs">
              <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-amber-400" />
                Papéis & Atribuições da Equipe:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selectedPhase.primaryRoles.map((roleInfo, i) => (
                  <div key={i} className="p-2.5 rounded bg-[#151d28] border border-[#222e3e] space-y-1">
                    <div className="font-semibold text-amber-300">{roleInfo.role}</div>
                    <p className="text-slate-400 text-[11px] leading-tight">{roleInfo.tasks}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Riscos & Mitigações */}
            <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-500/20 text-xs text-slate-300 space-y-1">
              <div className="font-semibold text-amber-400 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" /> Análise de Risco & Mitigação:
              </div>
              <p className="text-[11px] leading-relaxed">{selectedPhase.risksAndMitigations}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
