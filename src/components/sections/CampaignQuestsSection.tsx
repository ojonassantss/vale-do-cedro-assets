import React, { useState } from 'react';
import { MAIN_QUESTS, SECONDARY_QUESTS } from '../../data/gddContent';
import { MainQuest, SecondaryQuest } from '../../types/gdd';
import { Scroll, Search, Filter, CheckCircle2, ChevronRight, Award, Compass, MapPin } from 'lucide-react';

export const CampaignQuestsSection: React.FC = () => {
  const [selectedChapter, setSelectedChapter] = useState<number | 'all'>('all');
  const [activeTab, setActiveTab] = useState<'main' | 'secondary'>('main');
  const [secondaryCategory, setSecondaryCategory] = useState<string>('all');
  const [searchQuest, setSearchQuest] = useState('');
  const [selectedQuest, setSelectedQuest] = useState<MainQuest | null>(MAIN_QUESTS[0]);

  const chapters = [
    { num: 1, title: 'Cap. 1: O Retorno' },
    { num: 2, title: 'Cap. 2: Algo na Escuridão' },
    { num: 3, title: 'Cap. 3: O Segredo da Casa' },
    { num: 4, title: 'Cap. 4: A Floresta Observa' },
    { num: 5, title: 'Cap. 5: Sob as Montanhas' },
    { num: 6, title: 'Cap. 6: O Passado dos Santos' },
    { num: 7, title: 'Cap. 7: O Coração Vivo' },
  ];

  const secondaryCategories = [
    'Histórias dos Moradores',
    'Exploração',
    'Fauna e Natureza',
    'Mistério',
    'Missões Recorrentes',
  ];

  const filteredMainQuests = MAIN_QUESTS.filter((q) => {
    const matchChapter = selectedChapter === 'all' || q.chapter === selectedChapter;
    const matchSearch =
      q.name.toLowerCase().includes(searchQuest.toLowerCase()) ||
      q.id.toLowerCase().includes(searchQuest.toLowerCase()) ||
      q.narrativeContext.toLowerCase().includes(searchQuest.toLowerCase()) ||
      q.involvedNpc.toLowerCase().includes(searchQuest.toLowerCase());
    return matchChapter && matchSearch;
  });

  const filteredSecondaryQuests = SECONDARY_QUESTS.filter((q) => {
    const matchCat = secondaryCategory === 'all' || q.category === secondaryCategory;
    const matchSearch =
      q.title.toLowerCase().includes(searchQuest.toLowerCase()) ||
      q.npc.toLowerCase().includes(searchQuest.toLowerCase()) ||
      q.context.toLowerCase().includes(searchQuest.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-amber-400 font-mono tracking-wide mb-1">
          <span>SEÇÃO 05 & 06</span>
          <span>·</span>
          <span>SISTEMA DE MISSÕES</span>
          <span>·</span>
          <span className="text-emerald-400">43 PRINCIPAIS + SECUNDÁRIAS</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Campanha Principal & Missões Secundárias
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          Estrutura completa das 43 missões principais da jornada dos Santos (20 a 30 horas) e catálogo ramificado de missões paralelas.
        </p>
      </div>

      {/* Main vs Secondary Tab Switcher */}
      <div className="flex items-center gap-2 border-b border-[#1c2532] pb-3">
        <button
          onClick={() => setActiveTab('main')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'main'
              ? 'bg-amber-400 text-slate-950 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#141b25]'
          }`}
        >
          Campanha Principal (43 Missões / Cap. 1 a 7)
        </button>
        <button
          onClick={() => setActiveTab('secondary')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'secondary'
              ? 'bg-amber-400 text-slate-950 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#141b25]'
          }`}
        >
          Missões Secundárias (5 Categorias)
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchQuest}
          onChange={(e) => setSearchQuest(e.target.value)}
          placeholder="Filtrar por nome de missão, NPC, local ou palavra-chave..."
          className="w-full bg-[#121822] border border-[#202c3c] rounded-lg pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-amber-400"
        />
      </div>

      {activeTab === 'main' ? (
        <div className="space-y-4">
          {/* Chapter Filter Bar */}
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#10151d] rounded-lg border border-[#1b2533]">
            <button
              onClick={() => setSelectedChapter('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                selectedChapter === 'all'
                  ? 'bg-[#1e293b] text-amber-300 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Todos ({MAIN_QUESTS.length})
            </button>
            {chapters.map((ch) => (
              <button
                key={ch.num}
                onClick={() => setSelectedChapter(ch.num)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  selectedChapter === ch.num
                    ? 'bg-[#1e293b] text-amber-300 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {ch.title}
              </button>
            ))}
          </div>

          {/* Master-Detail Split Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Column: Quest List */}
            <div className="lg:col-span-5 space-y-2 max-h-[640px] overflow-y-auto pr-1">
              {filteredMainQuests.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400 bg-[#11161e] rounded-xl border border-[#1e2734]">
                  Nenhuma missão principal encontrada para os filtros atuais.
                </div>
              ) : (
                filteredMainQuests.map((quest) => {
                  const isSelected = selectedQuest?.id === quest.id;
                  return (
                    <div
                      key={quest.id}
                      onClick={() => setSelectedQuest(quest)}
                      className={`p-3.5 rounded-lg border transition-all cursor-pointer text-left ${
                        isSelected
                          ? 'bg-[#192230] border-amber-400/70 shadow-sm'
                          : 'bg-[#11161e] border-[#1d2734] hover:bg-[#151c27] hover:border-[#273547]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="font-mono text-amber-400 font-semibold">
                          #{quest.index.toString().padStart(2, '0')} · {quest.id}
                        </span>
                        <span className="text-slate-400 font-mono text-[10px]">
                          Capítulo {quest.chapter}
                        </span>
                      </div>
                      <div className="font-semibold text-sm text-slate-100 flex items-center justify-between">
                        <span>{quest.name}</span>
                        <ChevronRight className={`w-3.5 h-3.5 ${isSelected ? 'text-amber-400' : 'text-slate-400'}`} />
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-2">
                        <span className="truncate">{quest.involvedNpc}</span>
                        <span>·</span>
                        <span className="truncate">{quest.location}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Right Column: Detailed Quest Card */}
            <div className="lg:col-span-7">
              {selectedQuest ? (
                <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-5 sticky top-20">
                  <div className="border-b border-[#1d2734] pb-4">
                    <div className="flex items-center justify-between text-xs text-amber-400 font-mono mb-1.5">
                      <span>{selectedQuest.chapterName}</span>
                      <span className="px-2 py-0.5 rounded bg-amber-400/10 text-amber-300 font-semibold">
                        {selectedQuest.id}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-slate-100">
                      {selectedQuest.index}. {selectedQuest.name}
                    </h2>
                    <div className="grid grid-cols-2 gap-2 mt-3 text-xs text-slate-400">
                      <div>
                        <strong className="text-slate-300">Envolvidos:</strong> {selectedQuest.involvedNpc}
                      </div>
                      <div>
                        <strong className="text-slate-300">Local:</strong> {selectedQuest.location}
                      </div>
                      <div className="col-span-2">
                        <strong className="text-slate-300">Pré-requisito:</strong> {selectedQuest.prerequisites}
                      </div>
                    </div>
                  </div>

                  {/* Contexto Narrativo */}
                  <div>
                    <h3 className="text-xs font-semibold text-amber-300 uppercase tracking-wide font-mono mb-1">
                      Contexto Narrativo & Lore
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed bg-[#141b25] p-3 rounded-lg border border-[#1f2b3a]">
                      {selectedQuest.narrativeContext}
                    </p>
                  </div>

                  {/* Objetivos & Passos */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="space-y-1.5">
                      <div className="font-semibold text-slate-200">Objetivos do Jogador:</div>
                      <ul className="space-y-1 text-slate-300">
                        {selectedQuest.objectives.map((obj, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{obj}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-1.5">
                      <div className="font-semibold text-slate-200">Etapas de Execução:</div>
                      <ul className="space-y-1 text-slate-300 list-disc list-inside">
                        {selectedQuest.steps.map((st, i) => (
                          <li key={i} className="text-slate-300">{st}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Recompensas & Desbloqueios */}
                  <div className="p-3.5 rounded-lg bg-[#151d29] border border-[#243346] space-y-2 text-xs">
                    <div className="flex items-center gap-1.5 font-semibold text-amber-300">
                      <Award className="w-4 h-4" />
                      Recompensas & Consequências no Mundo:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedQuest.rewards.map((rew, i) => (
                        <span key={i} className="px-2 py-0.5 bg-[#1b2636] text-amber-200 rounded text-[11px] border border-[#2f4258]">
                          {rew}
                        </span>
                      ))}
                    </div>
                    <div className="text-[11px] text-slate-300 pt-1">
                      <strong className="text-slate-200">Impacto Narrativo:</strong> {selectedQuest.consequences}
                    </div>
                    <div className="text-[11px] text-emerald-400 font-mono pt-1">
                      Sistemas Desbloqueados: {selectedQuest.unlockedSystems.join(', ')}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : (
        /* Secondary Quests View */
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5 p-1.5 bg-[#10151d] rounded-lg border border-[#1b2533]">
            <button
              onClick={() => setSecondaryCategory('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                secondaryCategory === 'all'
                  ? 'bg-[#1e293b] text-amber-300 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Todas ({SECONDARY_QUESTS.length})
            </button>
            {secondaryCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSecondaryCategory(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  secondaryCategory === cat
                    ? 'bg-[#1e293b] text-amber-300 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredSecondaryQuests.map((q) => (
              <div key={q.id} className="bg-[#11161e] border border-[#1d2734] rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-amber-400 font-semibold">{q.id}</span>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-[#182330] text-slate-300 border border-[#25364b]">
                    {q.category}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-100">{q.title}</h3>
                <div className="text-xs text-slate-400 flex items-center gap-2">
                  <span><strong>NPC:</strong> {q.npc}</span>
                  <span>·</span>
                  <span><strong>Local:</strong> {q.location}</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed bg-[#141b25] p-2.5 rounded border border-[#1e2938]">
                  {q.context}
                </p>
                <div className="text-xs text-slate-300 space-y-1">
                  <div className="font-semibold text-slate-200">Objetivo:</div>
                  <ul className="list-disc list-inside text-slate-400">
                    {q.objectives.map((ob, i) => (
                      <li key={i}>{ob}</li>
                    ))}
                  </ul>
                </div>
                <div className="pt-2 border-t border-[#1d2734] flex flex-wrap gap-1">
                  {q.rewards.map((r, i) => (
                    <span key={i} className="text-[10px] font-mono px-2 py-0.5 bg-[#172230] text-amber-300 rounded border border-[#27394f]">
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
