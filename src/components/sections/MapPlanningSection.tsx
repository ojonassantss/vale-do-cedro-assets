import React, { useState } from 'react';
import { MAP_REGIONS } from '../../data/gddContent';
import { MapPin, Navigation, Clock, ShieldAlert, Mountain, Compass, CheckCircle2 } from 'lucide-react';

export const MapPlanningSection: React.FC = () => {
  const [selectedRegion, setSelectedRegion] = useState(MAP_REGIONS[0]);

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-amber-400 font-mono tracking-wide mb-1">
          <span>SEÇÃO 21 & PRÓXIMA ETAPA</span>
          <span>·</span>
          <span>LEVEL DESIGN & TOPOGRAFIA</span>
          <span>·</span>
          <span className="text-emerald-400">DOCUMENTAÇÃO PREPARATÓRIA</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Diretrizes & Preparação para a Construção do Mapa
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          Especificações geográficas, zonas de perigo, tempos de viagem e grafo de conectividade para orientar os level designers na criação do mapa definitivo de Vale do Cedro.
        </p>
      </div>

      {/* Nota de Governança de Design */}
      <div className="p-4 bg-[#141b26] border border-[#233144] rounded-xl text-xs text-slate-300 space-y-1.5">
        <div className="font-semibold text-amber-300 flex items-center gap-2">
          <Compass className="w-4 h-4 text-amber-400" />
          Protocolo Aprovado: O Mapa Definitivo Será Construído na Etapa Seguinte
        </div>
        <p className="leading-relaxed">
          Conforme diretriz aprovada no briefing mestre, o mapa estético definitivo não é desenhado aleatoriamente nesta etapa. Esta documentação estabelece as <strong>8 macro-regiões geográficas</strong>, matriz de acessibilidade por capítulo, cálculo de tempos de caminhada e pontos de interesse que garantirão total coerência com o ritmo da campanha.
        </p>
      </div>

      {/* Matriz de Zonas Geográficas e Grafo de Acesso */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Region List */}
        <div className="lg:col-span-5 space-y-2">
          <div className="text-xs font-semibold text-slate-400 font-mono uppercase px-1">
            As 8 Macro-Regiões Planejadas
          </div>
          {MAP_REGIONS.map((region) => {
            const isSelected = selectedRegion.id === region.id;
            return (
              <button
                key={region.id}
                onClick={() => setSelectedRegion(region)}
                className={`w-full p-3.5 rounded-lg border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#192330] border-amber-400/80 shadow-sm'
                    : 'bg-[#11161e] border-[#1d2734] hover:bg-[#141c26]'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-100">{region.name}</span>
                  <span className="text-[10px] font-mono text-amber-300">
                    Desbloqueio: Cap. {region.unlockedAtChapter}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-2">
                  <span className="font-mono">{region.travelTimeMinutes} min de caminhada</span>
                  <span>·</span>
                  <span className="text-amber-400/90">{region.threatLevel}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Column: Region Spec Card */}
        <div className="lg:col-span-7">
          <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-5 sticky top-20">
            <div className="border-b border-[#1d2734] pb-4">
              <div className="flex items-center justify-between text-xs font-mono mb-1">
                <span className="text-amber-400">DESBLOQUEIO NO CAPÍTULO {selectedRegion.unlockedAtChapter}</span>
                <span className="px-2 py-0.5 rounded bg-[#182330] text-slate-300 border border-[#27384c]">
                  Nível de Ameaça: {selectedRegion.threatLevel}
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-100">{selectedRegion.name}</h2>
              <div className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                <span>Tempo de Deslocamento a partir da Fazenda: <strong>{selectedRegion.travelTimeMinutes} minutos in-game</strong></span>
              </div>
            </div>

            {/* Descrição Topográfica */}
            <div className="space-y-1">
              <div className="text-xs font-semibold text-slate-200">Descrição Topográfica & Visual:</div>
              <p className="text-xs text-slate-300 leading-relaxed bg-[#141b25] p-3 rounded-lg border border-[#1f2b3a]">
                {selectedRegion.description}
              </p>
            </div>

            {/* Pontos de Interesse */}
            <div className="space-y-1.5 text-xs">
              <div className="font-semibold text-slate-200">Pontos de Interesse (POIs):</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selectedRegion.keyFeatures.map((feat, i) => (
                  <div key={i} className="p-2 rounded bg-[#151d28] border border-[#212c3b] text-slate-300 flex items-center gap-1.5">
                    <MapPin className="w-3 h-3 text-amber-400 shrink-0" />
                    <span className="truncate">{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recursos & Habitantes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
              <div className="p-3 bg-[#141b25] rounded-lg border border-[#1f2b3a] space-y-1">
                <div className="font-semibold text-emerald-400">Recursos Extraíveis:</div>
                <p className="text-slate-300 text-[11px]">{selectedRegion.resources.join(', ')}</p>
              </div>

              <div className="p-3 bg-[#141b25] rounded-lg border border-[#1f2b3a] space-y-1">
                <div className="font-semibold text-amber-300">Habitantes / Criaturas:</div>
                <p className="text-slate-300 text-[11px]">{selectedRegion.inhabitantsOrCreatures.join(', ')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Checklist Técnico para os Level Designers */}
      <section className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2 border-b border-[#1d2734] pb-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          Checklist Técnico para o Desenvolvimento do Mapa na Etapa 2
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {[
            'Escala contínua sem telas de carregamento entre a Fazenda e a Cidade.',
            'Caminho das Pedras como atalho desbloqueável por quests para encurtar deslocamentos.',
            'Entrada da mina e cavernas com iluminação natural volumétrica no portal.',
            'Rio navegável por pequenas pontes de madeira e áreas rasas para travessia a pé.',
            'Zonas de transição sutil onde a vegetação verdejante cede espaço a raízes expostas e líquens.',
            'Sinalização diegética com cruzes de madeira, placas rústicas e pedras talhadas com glifos.',
          ].map((item, idx) => (
            <div key={idx} className="flex items-start gap-2 p-2.5 rounded bg-[#141a24] border border-[#1f2b3a] text-slate-300">
              <span className="text-amber-400 font-mono font-bold shrink-0">{idx + 1}.</span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
