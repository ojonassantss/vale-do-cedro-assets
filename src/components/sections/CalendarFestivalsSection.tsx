import React, { useState } from 'react';
import { FESTIVALS } from '../../data/gddContent';
import { Calendar, Sun, Snowflake, CloudRain, Wind, Sparkles, Award } from 'lucide-react';

export const CalendarFestivalsSection: React.FC = () => {
  const [selectedSeason, setSelectedSeason] = useState<'Todas' | 'Primavera' | 'Verão' | 'Outono' | 'Inverno'>('Todas');

  const seasons = [
    { name: 'Primavera', days: 'Dias 1 a 30', icon: <Sun className="w-4 h-4 text-emerald-400" />, desc: 'Brotamento de ipês, clima ameno, chuvas leves.' },
    { name: 'Verão', days: 'Dias 31 a 60', icon: <Sun className="w-4 h-4 text-amber-400" />, desc: 'Sol radiante, calor intenso, atividades fluviais e pesca abundante.' },
    { name: 'Outono', days: 'Dias 61 a 90', icon: <Wind className="w-4 h-4 text-orange-400" />, desc: 'Colheita do café, folhas douradas e ventos secos na serra.' },
    { name: 'Inverno', days: 'Dias 91 a 120', icon: <Snowflake className="w-4 h-4 text-cyan-400" />, desc: 'Neblina densa, noites longas e frias, geada nos vales e fogueiras.' },
  ];

  const filteredFestivals = FESTIVALS.filter((f) => {
    if (selectedSeason === 'Todas') return true;
    return f.season === selectedSeason;
  });

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-amber-400 font-mono tracking-wide mb-1">
          <span>SEÇÃO 17</span>
          <span>·</span>
          <span>TEMPORALIDADE & FOLCLORE</span>
          <span>·</span>
          <span className="text-emerald-400">120 DIAS / ANO</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Calendário de 120 Dias & Festivais Comunitários
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          O ano rural estruturado em exatamente 4 estações de 30 dias e a programação de grandes celebrações culturais brasileiras.
        </p>
      </div>

      {/* Season Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        {seasons.map((s) => (
          <div
            key={s.name}
            onClick={() => setSelectedSeason(s.name as any)}
            className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
              selectedSeason === s.name
                ? 'bg-[#192331] border-amber-400/80 shadow-sm'
                : 'bg-[#11161e] border-[#1d2734] hover:bg-[#151c27]'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-semibold text-slate-100 flex items-center gap-1.5">
                {s.icon} {s.name}
              </span>
              <span className="font-mono text-[11px] text-amber-400">{s.days}</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">{s.desc}</p>
          </div>
        ))}
      </div>

      {/* Filter Reset */}
      <div className="flex items-center justify-between">
        <div className="text-xs text-slate-400 font-mono">
          Exibindo {filteredFestivals.length} festivais {selectedSeason !== 'Todas' ? `em ${selectedSeason}` : 'no ano todo'}
        </div>
        {selectedSeason !== 'Todas' && (
          <button
            onClick={() => setSelectedSeason('Todas')}
            className="text-xs text-amber-400 hover:underline cursor-pointer"
          >
            Mostrar Todas as Estações
          </button>
        )}
      </div>

      {/* Festivals List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredFestivals.map((fest, idx) => (
          <div key={idx} className="bg-[#11161e] border border-[#1d2734] rounded-xl p-5 space-y-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="px-2 py-0.5 rounded bg-amber-400/10 text-amber-300 font-mono font-semibold">
                Dia {fest.day} · {fest.season}
              </span>
              <span className="text-slate-400 text-[11px]">{fest.location}</span>
            </div>

            <h3 className="text-base font-bold text-slate-100">{fest.name}</h3>

            <p className="text-xs text-slate-300 leading-relaxed bg-[#141b25] p-3 rounded-lg border border-[#1f2b3a]">
              {fest.description}
            </p>

            <div className="space-y-1.5 text-xs">
              <div className="font-semibold text-slate-200">Atividades & Mini-Games:</div>
              <ul className="space-y-1 text-slate-400 list-disc list-inside">
                {fest.activities.map((act, i) => (
                  <li key={i}>{act}</li>
                ))}
              </ul>
            </div>

            <div className="p-2.5 rounded bg-[#16202c] border border-[#243346] text-xs text-slate-300 flex items-start gap-2">
              <Award className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-100">Recompensas Especiais:</strong>{' '}
                <span className="text-amber-300">{fest.rewards.join(' · ')}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
