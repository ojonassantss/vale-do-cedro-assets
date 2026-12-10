import React, { useState } from 'react';
import { GDD_IMAGES } from '../../data/assets';
import { Compass, Book, Users, Eye, Sparkles, Feather, AlertCircle } from 'lucide-react';

export const NarrativeSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'santos' | 'coracao' | 'guardiao' | 'arama' | 'diario'>('santos');

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Section Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-amber-400 font-mono tracking-wide mb-1">
          <span>SEÇÃO 02</span>
          <span>·</span>
          <span>LORE & NARRATIVE DESIGN</span>
          <span>·</span>
          <span className="text-emerald-400">APROVADO</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          História Principal, Mitologia & Família Santos
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          A tapeçaria narrativa que une o legado de pioneiros do interior brasileiro a uma entidade biológica pré-histórica adormecida.
        </p>
      </div>

      {/* Narrative Sub-Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-[#10151c] border border-[#1e2734] rounded-lg">
        {[
          { id: 'santos', label: 'Família Santos & Protagonista' },
          { id: 'coracao', label: 'O Coração da Floresta' },
          { id: 'guardiao', label: 'O Guardião das Raízes' },
          { id: 'arama', label: 'Povo de Aramã & Símbolos' },
          { id: 'diario', label: 'O Diário de Antônio' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#1e293b] text-amber-300 shadow-sm border border-[#334155]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Família Santos */}
      {activeTab === 'santos' && (
        <div className="space-y-6">
          <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-100 flex items-center justify-between border-b border-[#1d2734] pb-3">
              <span>Protagonista (Escolha Masculina / Feminina)</span>
              <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-mono">Regra Canônica</span>
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              O jogador pode escolher entre um protagonista masculino ou feminino. Cada escolha apresenta um prelúdio narrativo único (história de origem e motivos para deixar a metrópole), porém ambos convergem rigorosamente para a mesma campanha principal, sem variações mecânicas arbitrárias de atributos.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
              <div className="p-4 bg-[#141b25] rounded-lg border border-[#212c3b]">
                <div className="font-semibold text-amber-300 mb-1">Relação Afetiva com Antônio</div>
                <p className="text-slate-300">Passava as férias de infância na fazenda. Aprendeu com Antônio a tirar leite, pescar no rio e ouvir os sons da floresta.</p>
              </div>
              <div className="p-4 bg-[#141b25] rounded-lg border border-[#212c3b]">
                <div className="font-semibold text-amber-300 mb-1">A Conexão com a Terra</div>
                <p className="text-slate-300">Não existe qualquer misticismo de sangue herdado. O protagonista atrai a atenção do organismo unicamente pelo ato físico de reativar a terra da fazenda sobre a raiz secundária.</p>
              </div>
            </div>
          </div>

          {/* Os 3 Membros da Família Santos */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Antônio */}
            <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-amber-400">PATRIARCA (FALECIDO)</span>
                <span className="text-[11px] text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded">Morte Confirmada</span>
              </div>
              <h3 className="text-base font-bold text-slate-100">Antônio Santos</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Homem simples, profundamente ligado aos ciclos naturais. Começou a registrar tremores e desenhos estranhos no solo há 15 anos. Desapareceu durante uma descida às fendas da serra. Seus restos mortais são encontrados no Capítulo 7; Antônio <strong>jamais reaparece vivo</strong>.
              </p>
              <div className="text-[11px] text-slate-400 border-t border-[#1d2734] pt-2">
                Legado: O Diário Ilustrado com mapas topográficos e a bússola de precisão.
              </div>
            </div>

            {/* Roberto */}
            <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-amber-400">PAI (VIVO)</span>
                <span className="text-[11px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">Evolução Contínua</span>
              </div>
              <h3 className="text-base font-bold text-slate-100">Roberto Santos</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Marceneiro pragmático. Aos 20 anos, desceu com Antônio em uma expedição e presenciou a manifestação colossal do Guardião, reprimindo o choque e rompendo com o pai. Ao ver a determinação do filho, vence o trauma e muda-se para a fazenda no Capítulo 6.
              </p>
              <div className="text-[11px] text-slate-400 border-t border-[#1d2734] pt-2">
                Papel: Auxilia nos reparos estruturais da propriedade e entrega a chave do esconderijo secreto.
              </div>
            </div>

            {/* Helena */}
            <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-amber-400">MÃE (VIVA)</span>
                <span className="text-[11px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">Pesquisadora Civil</span>
              </div>
              <h3 className="text-base font-bold text-slate-100">Helena Santos</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Mãe carinhosa, de raciocínio afiado e culinária afetuosa. No início, encara as anotações do sogro como delírios senis. Quando o filho envia cópias dos fragmentos cerâmicos, ela pesquisa certidões civis e descobre que as famílias do vale descendem do Povo de Aramã.
              </p>
              <div className="text-[11px] text-slate-400 border-t border-[#1d2734] pt-2">
                Papel: Reativa o fogão a lenha da fazenda e prepara pratos de resistência estamínica diária.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: O Coração da Floresta */}
      {activeTab === 'coracao' && (
        <div className="space-y-6">
          <div className="rounded-xl overflow-hidden border border-[#222e3d] bg-[#111720]">
            <div className="h-64 sm:h-72 w-full overflow-hidden relative">
              <img
                src={GDD_IMAGES.heartRoots}
                alt="O Coração da Floresta - Caverna Subterrânea com Raízes Vivas"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0e141c] via-[#0e141c]/40 to-transparent" />
              <div className="absolute bottom-4 left-6 right-6">
                <span className="text-xs font-mono text-cyan-400">ENTIDADE BIOLÓGICA SUBTERRÂNEA</span>
                <h3 className="text-xl font-bold text-white">O Coração da Floresta</h3>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-300 leading-relaxed">
                O Coração não é uma relíquia mágica, cristal mágico ou artefato talhado por humanos. É um <strong>organismo biológico colossal, vivo e ancestral</strong>, anterior à ocupação humana de todo o continente sul-americano. Sua anatomia mescla tecidos lenhosos maciços, órgãos pulsantes com circulação de seiva nutritiva, redes densas de fungos micorrízicos e depósitos minerais fosforescentes.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
                <div className="bg-[#141b25] p-3.5 rounded-lg border border-[#1f2b3a]">
                  <div className="font-semibold text-amber-300 mb-1">Mecanismo Sensorial Biológico</div>
                  <p className="text-slate-300">Não possui cognição humana. Percebe o mundo exterior exclusivamente por meio de vibrações na terra (passos, arados, cavalos), flutuações de temperatura e alterações químicas do lençol freático.</p>
                </div>
                <div className="bg-[#141b25] p-3.5 rounded-lg border border-[#1f2b3a]">
                  <div className="font-semibold text-amber-300 mb-1">A Raiz da Fazenda Santos</div>
                  <p className="text-slate-300">A fazenda Santos situa-se exatamente sobre uma raiz condutora secundária. A agricultura não é punida pelo jogo; o despertar do organismo decorre da retomada da vida e das vibrações na terra abandonada.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: O Guardião */}
      {activeTab === 'guardiao' && (
        <div className="space-y-6">
          <div className="rounded-xl overflow-hidden border border-[#222e3d] bg-[#111720]">
            <div className="h-64 sm:h-72 w-full overflow-hidden relative">
              <img
                src={GDD_IMAGES.guardianCreature}
                alt="O Guardião do Cedro na Floresta Noturna"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0e141c] via-[#0e141c]/40 to-transparent" />
              <div className="absolute bottom-4 left-6 right-6">
                <span className="text-xs font-mono text-amber-400">PROTETOR FÍSICO DO ORGANISMO</span>
                <h3 className="text-xl font-bold text-white">O Guardião do Cedro</h3>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-300 leading-relaxed">
                O Guardião é a manifestação física do sistema imunológico do Coração. Não é um vilão convencional sedento de sangue. Ele protege as câmaras vitais e reage instintivamente contra incêndios, detonações de minas e agressões. Comunica-se unicamente por presença corporal, vibrações graves e olhares fixos.
              </p>

              <div className="space-y-2 pt-2">
                <div className="text-xs font-semibold text-slate-200">Arco de Relacionamento com o Protagonista:</div>
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center text-xs">
                  {['1. Vigilância', '2. Rejeição', '3. Hostilidade', '4. Observação', '5. Reconhecimento', '6. Confronto / Pacto'].map((step, idx) => (
                    <div key={idx} className="p-2.5 rounded bg-[#141b25] border border-[#222e3d] font-mono text-[11px] text-amber-300">
                      {step}
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-[#171d27] rounded-lg border border-[#243346] text-xs text-slate-300">
                <strong className="text-amber-400">Regra de Morte e Pacto:</strong> Todas as criaturas do jogo são mortais, incluindo o Guardião. O jogador tem plena liberdade de matá-lo em combate mortal OU de restabelecer o Pacto de Coexistência de Aramã, poupando sua vida.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Povo de Aramã & Símbolos */}
      {activeTab === 'arama' && (
        <div className="space-y-6">
          <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-100 flex items-center justify-between border-b border-[#1d2734] pb-3">
              <span>O Povo de Aramã e a Tríade Simbólica</span>
              <span className="text-xs px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-mono">Arqueologia do Vale</span>
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Séculos antes dos imigrantes e tropeiros fundarem a cidade colonial de Vale do Cedro, a comunidade de <strong>Aramã</strong> habitava o vale. Eles descobriram o Coração subterrâneo e construíram um sistema ético de coexistência: não queimar raízes mestras, não minerar salões vitais e respeitar o território do Guardião.
            </p>

            {/* Os 3 Símbolos */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3">
              <div className="p-4 bg-[#141b25] rounded-lg border border-[#232f3f] text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400 font-bold text-lg font-mono">
                  🌱
                </div>
                <h4 className="text-sm font-bold text-slate-100">O Símbolo da Raiz</h4>
                <p className="text-xs text-slate-400">Representa o Coração da Floresta, a vida biológica subterrânea e o solo que nutre todas as coisas.</p>
              </div>

              <div className="p-4 bg-[#141b25] rounded-lg border border-[#232f3f] text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mx-auto text-cyan-400 font-bold text-lg font-mono">
                  👁️
                </div>
                <h4 className="text-sm font-bold text-slate-100">O Símbolo do Olho</h4>
                <p className="text-xs text-slate-400">Representa o Guardião, a sentinela atenta e o princípio da vigilância respeitosa na floresta.</p>
              </div>

              <div className="p-4 bg-[#141b25] rounded-lg border border-[#232f3f] text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400 font-bold text-lg font-mono">
                  🔄
                </div>
                <h4 className="text-sm font-bold text-slate-100">O Símbolo do Ciclo</h4>
                <p className="text-xs text-slate-400">Representa a harmonia, a renovação das 4 estações e o equilíbrio inquebrável entre homem e natureza.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Diário de Antônio */}
      {activeTab === 'diario' && (
        <div className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#1d2734] pb-3">
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Book className="w-4 h-4 text-amber-400" />
              O Diário de Antônio (Mecânica Diegética de Lore)
            </h2>
            <span className="text-xs text-slate-400 font-mono">40 Páginas Colecionáveis</span>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">
            Escondido atrás de uma parede falsa na casa da fazenda (descoberto na Missão MQ-14), o diário serve como caderneta de campo do jogador. Possui mapas feitos à mão, rascunhos anatômicos de animais, medições sísmicas e páginas arrancadas espalhadas pelo mundo.
          </p>

          <div className="p-4 bg-[#141b25] rounded-lg border border-[#222e3d] text-xs text-slate-300 space-y-2 font-serif italic">
            <div className="text-amber-400 font-sans font-semibold not-italic">Trecho da Última Anotação de Antônio Santos:</div>
            <p>
              “...Se alguém encontrar estes papéis quando eu já não estiver, compreenda: a criatura lá embaixo não é o inimigo. Ela é o coração batendo sob nossas casas. Se ferirmos a raiz principal, todo o Vale secará junto. O segredo nunca foi guerrear contra a terra, mas aprender a pisar nela sem esmagá-la.”
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
