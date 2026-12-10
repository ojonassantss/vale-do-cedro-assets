import React, { useState } from 'react';
import { PC_SYSTEM_SPECS, PC_CONTROL_MAPPINGS, STEAM_ACHIEVEMENTS } from '../../data/gddContent';
import { Monitor, Cpu, HardDrive, Keyboard, Gamepad2, Trophy, Settings, ShieldCheck, Sparkles, Sliders } from 'lucide-react';

export const PCTechnicalSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'specs' | 'controls' | 'pcFeatures' | 'achievements'>('specs');

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-amber-400 font-mono tracking-wide mb-1">
          <span>PLATAFORMA DEFINIDA</span>
          <span>·</span>
          <span>ARQUITETURA TÉCNICA PC</span>
          <span>·</span>
          <span className="text-emerald-400">PC / STEAM / STEAM DECK</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Diretrizes Técnicas, Requisitos & Controles para PC
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          Vale do Cedro é desenvolvido nativamente para PC (Windows / Linux / SteamOS), priorizando alta precisão de teclado e mouse, suporte total a gamepads, taxas de quadros elevadas e ecossistema Steam.
        </p>
      </div>

      {/* PC Focus Banner */}
      <div className="bg-[#111722] border border-[#233347] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
            <Monitor className="w-4 h-4 text-amber-400" />
            <span>Plataforma Principal de Lançamento: PC Desktop & Laptops</span>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Desenvolvido para proporcionar a melhor experiência tátil e imersiva com teclado e mouse em alta resolução, aproveitando a precisão do cursor para plantio, mira livre de arco contra monstros e navegação ágil no diário de campo.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="px-3 py-1 rounded bg-[#182332] text-slate-200 border border-[#2b3d54] text-xs font-mono">
            Steam Deck Verified
          </span>
          <span className="px-3 py-1 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20 text-xs font-mono">
            DirectX 11 / 12 / Vulkan
          </span>
        </div>
      </div>

      {/* Sub Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-[#10151c] border border-[#1e2734] rounded-lg">
        {[
          { id: 'specs', label: 'Requisitos de Sistema (Mínimo vs Recomendado)' },
          { id: 'controls', label: 'Mapeamento de Teclado & Mouse / Gamepad' },
          { id: 'pcFeatures', label: 'Recursos Exclusivos de PC & Gráficos' },
          { id: 'achievements', label: 'Conquistas Steam (10 Principais)' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#1e293b] text-amber-300 shadow-sm border border-[#334155]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: System Specs */}
      {activeTab === 'specs' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {PC_SYSTEM_SPECS.map((spec) => (
              <div
                key={spec.tier}
                className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-[#1d2734] pb-3">
                    <span className="text-sm font-bold text-slate-100 flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-amber-400" />
                      Requisitos {spec.tier}s
                    </span>
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded font-mono ${
                        spec.tier === 'Recomendado'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}
                    >
                      {spec.targetResolution} @ {spec.targetFramerate}
                    </span>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[11px]">Sistema Operacional:</span>
                      <span className="text-slate-200 font-medium">{spec.os}</span>
                    </div>

                    <div>
                      <span className="text-slate-400 block text-[11px]">Processador (CPU):</span>
                      <span className="text-slate-200 font-medium">{spec.cpu}</span>
                    </div>

                    <div>
                      <span className="text-slate-400 block text-[11px]">Placa de Vídeo (GPU):</span>
                      <span className="text-slate-200 font-medium">{spec.gpu}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px]">
                      <div className="p-2 bg-[#141b25] rounded border border-[#202c3c]">
                        <span className="text-slate-400 block text-[10px]">Memória RAM:</span>
                        <span className="text-slate-200 font-bold">{spec.ram}</span>
                      </div>
                      <div className="p-2 bg-[#141b25] rounded border border-[#202c3c]">
                        <span className="text-slate-400 block text-[10px]">Armazenamento:</span>
                        <span className="text-slate-200 font-bold">{spec.storage}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 border-t border-[#1d2734] pt-3 italic">
                  {spec.tier === 'Mínimo'
                    ? 'Garante jogabilidade fluida em laptops comuns e placas integradas modernas.'
                    : 'Permite visibilidade máxima da neblina volumétrica e renderização em 144Hz sem engasgos.'}
                </div>
              </div>
            ))}
          </div>

          {/* Steam Deck Specifics */}
          <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Gamepad2 className="w-4 h-4 text-cyan-400" />
              Certificação Steam Deck (Alvo: "Deck Verified")
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              O jogo conta com perfil nativo para a tela 16:10 (1280x800) do Steam Deck com consumo limitado a 12-14W, garantindo mais de 3,5 horas de autonomia de bateria. Todos os textos da interface e do Diário de Antônio possuem escalabilidade de tamanho para leitura confortável na tela portátil de 7 polegadas.
            </p>
          </div>
        </div>
      )}

      {/* Tab: Controls */}
      {activeTab === 'controls' && (
        <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#1d2734] pb-3">
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Keyboard className="w-4 h-4 text-amber-400" />
              Mapeamento de Controles para Teclado, Mouse & Gamepad
            </h2>
            <span className="text-xs text-slate-400 font-mono">100% Remapeável no Menu</span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            No PC, o jogador conta com seleção precisa via cursor do mouse para interagir com leiras específicas de plantio, além de atalhos rápidos nas teclas numéricas de 1 a 9 e roda do mouse (scroll) para a barra de ferramentas:
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#222e3d] text-slate-400 font-mono text-[11px]">
                  <th className="py-2.5 px-3">Ação do Jogo</th>
                  <th className="py-2.5 px-3 font-semibold text-amber-300">Teclado & Mouse (Padrão PC)</th>
                  <th className="py-2.5 px-3 font-semibold text-cyan-300">Controle / Gamepad (Steam Input)</th>
                  <th className="py-2.5 px-3">Descrição Funcional</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#182330] text-slate-300">
                {PC_CONTROL_MAPPINGS.map((ctrl, idx) => (
                  <tr key={idx} className="hover:bg-[#141d27] transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-slate-100">{ctrl.action}</td>
                    <td className="py-2.5 px-3 font-mono text-amber-300">{ctrl.keyboardMouse}</td>
                    <td className="py-2.5 px-3 font-mono text-cyan-300">{ctrl.gamepad}</td>
                    <td className="py-2.5 px-3 text-slate-400 text-[11px]">{ctrl.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: PC Features & Graphics */}
      {activeTab === 'pcFeatures' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 font-semibold text-sm text-slate-100">
              <Sliders className="w-4 h-4 text-amber-400" />
              Taxa de Quadros & Monitores de Alta Frequência
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Taxa de quadros completamente destravada (sem trava de 60 FPS no PC). Suporte pleno a monitores de 144Hz, 165Hz e 240Hz, com suporte integrado a NVIDIA G-Sync e AMD FreeSync para máxima fluidez na movimentação em terceira pessoa e combate ágil.
            </p>
          </div>

          <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 font-semibold text-sm text-slate-100">
              <Monitor className="w-4 h-4 text-cyan-400" />
              Suporte a Monitores Ultrawide (21:9 & 32:9)
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              O campo de visão (FOV) e o render viewport se adaptam organicamente a proporções cinematográficas ultrawide sem barras pretas laterais (*pillarboxing*). O HUD de estamina e a barra de itens permanecem ancorados na zona central de foco do jogador para ergonomia visual.
            </p>
          </div>

          <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 font-semibold text-sm text-slate-100">
              <HardDrive className="w-4 h-4 text-emerald-400" />
              Saves Locais & Nuvem (Steam Cloud)
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Saves automáticos a cada alvorada na cama da fazenda, além de múltiplos slots de salvamento manual. Os dados são salvos localmente em formato JSON legível em <code className="text-amber-300">%LOCALAPPDATA%/ValeDoCedro/Saves/</code> e sincronizados automaticamente com o Steam Cloud para alternar entre PC e Steam Deck.
            </p>
          </div>

          <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 font-semibold text-sm text-slate-100">
              <Sparkles className="w-4 h-4 text-purple-400" />
              Suporte a Mods & Steam Workshop
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Arquitetura de dados aberta para a comunidade de PC: pastas modulares para traduções de idiomas, texturas customizadas para as construções coloniais, novas paletas de cores para as galinhas e ferramentas personalizadas via Steam Workshop.
            </p>
          </div>
        </div>
      )}

      {/* Tab: Steam Achievements */}
      {activeTab === 'achievements' && (
        <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#1d2734] pb-3">
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" />
              Conquistas Steam do Projeto (Steam Achievements)
            </h2>
            <span className="text-xs text-slate-400 font-mono">10 Conquistas Principais</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {STEAM_ACHIEVEMENTS.map((ach) => (
              <div key={ach.id} className="p-3.5 bg-[#141b25] rounded-lg border border-[#212c3b] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-100">{ach.title}</span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                      ach.rarity === 'Secreta'
                        ? 'text-purple-300 bg-purple-500/10 border-purple-500/20'
                        : ach.rarity === 'Rara'
                        ? 'text-amber-300 bg-amber-500/10 border-amber-500/20'
                        : 'text-slate-300 bg-slate-500/10 border-slate-500/20'
                    }`}
                  >
                    {ach.rarity}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">{ach.description}</p>
                <div className="text-[10px] text-slate-400 font-mono pt-1">Categoria: {ach.category}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
