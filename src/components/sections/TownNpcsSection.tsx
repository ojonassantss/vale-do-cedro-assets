import React, { useState } from 'react';
import { NPCS } from '../../data/gddContent';
import { NPCCharacter } from '../../types/gdd';
import { Users, Heart, Home, Store, Clock, Gift, ShieldAlert, Sparkles } from 'lucide-react';

export const TownNpcsSection: React.FC = () => {
  const [selectedNpc, setSelectedNpc] = useState<NPCCharacter>(NPCS[3]); // Dário da Floresta

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-amber-400 font-mono tracking-wide mb-1">
          <span>SEÇÃO 07 & 08</span>
          <span>·</span>
          <span>SOCIEDADE & VIZINHANÇA</span>
          <span>·</span>
          <span className="text-emerald-400">APROVADO</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          A Cidade, Fases Sociais & Moradores do Vale
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          A comunidade viva de Vale do Cedro, liderada pelo prefeito Dário da Floresta, seus serviços, rotinas diárias e candidatos a casamento.
        </p>
      </div>

      {/* As 5 Fases de Evolução da Cidade */}
      <section className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#1d2734] pb-3">
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Home className="w-4 h-4 text-amber-400" />
            As 5 Fases Sociais de Vale do Cedro
          </h2>
          <span className="text-xs px-2.5 py-0.5 rounded bg-amber-500/10 text-amber-300 font-mono">
            A Cidade Nunca Fica Deserta
          </span>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          Ao contrário de jogos de terror com cidades-fantasmas abandonadas, os moradores de Vale do Cedro continuam vivendo, trabalhando, abrindo seus comércios, fofocando e participando de festivais. O medo altera suas rotinas e conversas, mas não apaga a comunidade.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs pt-1">
          <div className="p-3 bg-[#141b25] rounded-lg border border-[#212c3b] space-y-1">
            <div className="font-mono text-amber-400 font-bold text-[11px]">FASE 1</div>
            <div className="font-semibold text-slate-100">Cidade Acolhedora</div>
            <p className="text-[11px] text-slate-400 leading-tight">Boas-vindas ao herdeiro, festas na praça e clima solar pacífico.</p>
          </div>

          <div className="p-3 bg-[#141b25] rounded-lg border border-[#212c3b] space-y-1">
            <div className="font-mono text-amber-400 font-bold text-[11px]">FASE 2</div>
            <div className="font-semibold text-slate-100">Primeiros Rumores</div>
            <p className="text-[11px] text-slate-400 leading-tight">Comentários tímidos sobre uivos estranhos e gado inquieto à noite.</p>
          </div>

          <div className="p-3 bg-[#141b25] rounded-lg border border-[#212c3b] space-y-1">
            <div className="font-mono text-amber-400 font-bold text-[11px]">FASE 3</div>
            <div className="font-semibold text-slate-100">Inquietação</div>
            <p className="text-[11px] text-slate-400 leading-tight">Trancas nas portas, tochas perimetrais na vila e reuniões na prefeitura.</p>
          </div>

          <div className="p-3 bg-[#141b25] rounded-lg border border-[#212c3b] space-y-1">
            <div className="font-mono text-amber-400 font-bold text-[11px]">FASE 4</div>
            <div className="font-semibold text-slate-100">Crise Sísmica</div>
            <p className="text-[11px] text-slate-400 leading-tight">Tremores de terra abrem fendas, refúgio na igreja e apoio mútuo solidário.</p>
          </div>

          <div className="p-3 bg-[#141b25] rounded-lg border border-[#212c3b] space-y-1">
            <div className="font-mono text-amber-400 font-bold text-[11px]">FASE 5</div>
            <div className="font-semibold text-slate-100">Reconstrução</div>
            <p className="text-[11px] text-slate-400 leading-tight">Alívio coletivo, sepultamento de Antônio e prosperidade renovada.</p>
          </div>
        </div>
      </section>

      {/* Moradores & NPCs Master-Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: NPC Selector */}
        <div className="lg:col-span-5 space-y-2 max-h-[560px] overflow-y-auto pr-1">
          <div className="text-xs font-semibold text-slate-400 px-1 uppercase tracking-wider font-mono">
            Moradores Principais do Vale ({NPCS.length})
          </div>
          {NPCS.map((npc) => {
            const isSelected = selectedNpc.id === npc.id;
            return (
              <button
                key={npc.id}
                onClick={() => setSelectedNpc(npc)}
                className={`w-full p-3 rounded-lg border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#192330] border-amber-400/80 shadow-sm'
                    : 'bg-[#11161e] border-[#1d2734] hover:bg-[#141c26]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-xs text-slate-100">{npc.name}</span>
                  {npc.isMarriageCandidate && (
                    <span className="text-[10px] text-rose-400 flex items-center gap-1">
                      <Heart className="w-3 h-3 fill-rose-500" /> Casamento
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-amber-300 font-medium truncate mt-0.5">{npc.role}</div>
                <div className="text-[10px] text-slate-400 truncate mt-1 flex items-center gap-1.5">
                  <Store className="w-3 h-3 shrink-0" />
                  <span>{npc.location}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Column: Detailed NPC Sheet */}
        <div className="lg:col-span-7">
          <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-5 sticky top-20">
            <div className="border-b border-[#1d2734] pb-4">
              <div className="flex items-center justify-between text-xs font-mono text-amber-400 mb-1">
                <span>{selectedNpc.archetype}</span>
                {selectedNpc.isMarriageCandidate ? (
                  <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[11px] font-semibold flex items-center gap-1">
                    <Heart className="w-3 h-3 fill-rose-500" /> Candidato a Casamento
                  </span>
                ) : (
                  <span className="text-slate-400 text-[11px]">Morador Comunitário</span>
                )}
              </div>
              <h2 className="text-xl font-bold text-slate-100">{selectedNpc.name}</h2>
              <div className="text-xs text-amber-300 font-medium mt-0.5">{selectedNpc.role}</div>
            </div>

            {/* Rotina & Localização */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-[#141b25] rounded-lg border border-[#1f2b3a] space-y-1">
                <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-amber-400" /> Local Principal
                </div>
                <p className="text-slate-300">{selectedNpc.location}</p>
              </div>

              <div className="p-3 bg-[#141b25] rounded-lg border border-[#1f2b3a] space-y-1">
                <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-cyan-400" /> Rotina Diária
                </div>
                <p className="text-slate-300">{selectedNpc.routine}</p>
              </div>
            </div>

            {/* Arco Narrativo */}
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-amber-300 uppercase font-mono">Arco Narrativo & Relação com Antônio</div>
              <p className="text-xs text-slate-300 leading-relaxed bg-[#141b25] p-3 rounded-lg border border-[#1f2b3a]">
                {selectedNpc.storyArc}
              </p>
            </div>

            {/* Presentes Favoritos */}
            <div className="p-3.5 bg-[#151c27] rounded-lg border border-[#233144] space-y-2 text-xs">
              <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                <Gift className="w-4 h-4 text-emerald-400" /> Sistema de Afinidade & Presentes:
              </div>
              <div className="space-y-1 text-slate-300">
                <div>
                  <strong className="text-emerald-400">Adora:</strong> {selectedNpc.favoriteGifts.join(', ')}
                </div>
                <div>
                  <strong className="text-rose-400">Detesta:</strong> {selectedNpc.dislikedGifts.join(', ')}
                </div>
              </div>
            </div>

            {/* Reação na Fase de Crise */}
            <div className="text-xs text-slate-400 border-t border-[#1d2734] pt-3">
              <strong className="text-slate-200">Comportamento na Crise (Fase 4):</strong> {selectedNpc.evolutionByPhase.phase4}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
