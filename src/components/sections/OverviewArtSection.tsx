import React from 'react';
import { GDD_IMAGES } from '../../data/assets';
import { CheckCircle2, Shield, Heart, Compass, Mountain, Sparkles } from 'lucide-react';

export const OverviewArtSection: React.FC = () => {
  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header Banner */}
      <div className="relative rounded-xl overflow-hidden border border-[#222e3d] bg-[#111720]">
        <div className="h-64 sm:h-80 w-full overflow-hidden relative">
          <img
            src={GDD_IMAGES.heroFarm}
            alt="Conceito 3D Low Poly da Fazenda Santos em Vale do Cedro"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d1218] via-[#0d1218]/40 to-transparent" />
          <div className="absolute bottom-5 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-amber-400 font-mono tracking-wide mb-1.5">
                <span>DOCUMENTO DE DESIGN DE JOGO (GDD)</span>
                <span>·</span>
                <span className="text-cyan-400 font-semibold">PLATAFORMA: PC (WINDOWS / STEAM DECK)</span>
                <span>·</span>
                <span className="text-emerald-400">STATUS: APROVADO</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Vale do Cedro
              </h1>
              <p className="text-sm text-slate-300 mt-1 max-w-2xl">
                Simulação de fazenda 3D Low Poly desenvolvida nativamente para PC com RPG, sobrevivência, construção, relacionamentos e horror psicológico moderado no interior rural brasileiro.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 01. Conceito Geral do Jogo */}
      <section className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#1d2734] pb-3">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <span className="text-amber-400 font-mono text-sm">01.</span>
            Conceito Geral e Pitch Executivo
          </h2>
          <span className="text-xs px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
            Decisão Aprovada
          </span>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed">
          <strong className="text-slate-100">Vale do Cedro</strong> inicia-se apresentando uma experiência acolhedora de vida no campo. O jogador herda uma antiga propriedade rural de seu falecido avô, Antônio Santos, e tem como objetivo restaurá-la, cultivar alimentos, criar animais, fazer amizade com os moradores e construir uma nova vida.
        </p>

        <p className="text-sm text-slate-300 leading-relaxed">
          Entretanto, conforme a propriedade é recuperada e a atividade humana retorna à terra, estranhos fenômenos ecológicos e sobrenaturais começam a emergir: animais desaparecem, silhuetas são avistadas na borda dos bosques de cedro, minas coloniais abandonadas escondem túneis pré-históricos e registros deixados por Antônio revelam a existência de um colossal organismo vivo sob a região — o <strong className="text-amber-300">Coração da Floresta</strong>.
        </p>

        {/* Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="bg-[#151c27] p-4 rounded-lg border border-[#243142]">
            <div className="flex items-center gap-2 text-amber-400 text-sm font-semibold mb-2">
              <Heart className="w-4 h-4" />
              Pilar Cozy: Tranquilidade e Vida Rural
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Administrar a fazenda, restaurar a casa colonial de alvenaria e telha cerâmica, cuidar da primeira galinha (Pipoca), regar plantações sem medo de morte por sede, cozinhar receitas típicas brasileiras e participar de 11 festivais comunitários.
            </p>
          </div>

          <div className="bg-[#151c27] p-4 rounded-lg border border-[#243142]">
            <div className="flex items-center gap-2 text-rose-400 text-sm font-semibold mb-2">
              <Shield className="w-4 h-4" />
              Pilar Horror: Tensão Psicológica Progressiva
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              O horror é progressivo e moderado. Jamais se transforma em survival horror opressivo ininterrupto. O jogador gerencia o óleo da lanterna, enfrenta perigos noturnos e desvenda os mistérios subterrâneos no seu próprio ritmo, sem prazos forçados de missão.
            </p>
          </div>
        </div>
      </section>

      {/* Referências de Inspiração */}
      <section className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2 border-b border-[#1d2734] pb-3">
          <span className="text-amber-400 font-mono text-sm">02.</span>
          Referências de Inspiração & Anti-Plágio
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3 bg-[#141b25] rounded-lg border border-[#202c3c]">
            <div className="font-semibold text-slate-200 mb-1">Stardew Valley</div>
            <p className="text-slate-400">Agricultura, habilidades, amizade com moradores, calendário anual e progressão comunitária.</p>
          </div>
          <div className="p-3 bg-[#141b25] rounded-lg border border-[#202c3c]">
            <div className="font-semibold text-slate-200 mb-1">Harvest Moon / SoS</div>
            <p className="text-slate-400">Rotina diária acolhedora, cuidados carinhosos com o gado e vínculos afetivos rurais.</p>
          </div>
          <div className="p-3 bg-[#141b25] rounded-lg border border-[#202c3c]">
            <div className="font-semibold text-slate-200 mb-1">DREDGE</div>
            <p className="text-slate-400">Contraste magistral entre atividades bucólicas de dia e perigos ecológicos misteriosos à noite.</p>
          </div>
          <div className="p-3 bg-[#141b25] rounded-lg border border-[#202c3c]">
            <div className="font-semibold text-slate-200 mb-1">Minecraft</div>
            <p className="text-slate-400">Coleta de materiais, fabricação livre de estruturas e liberdade de exploração de cavernas.</p>
          </div>
        </div>
      </section>

      {/* 02. Identidade Visual e Ambientação */}
      <section className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#1d2734] pb-3">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <span className="text-amber-400 font-mono text-sm">03.</span>
            Direção Artística & Ambientação Brasileira
          </h2>
          <span className="text-xs px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
            Decisão Aprovada
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="space-y-2">
            <div className="font-semibold text-amber-300 text-sm">Estilo Visual 3D Low Poly</div>
            <ul className="space-y-1.5 text-slate-300 list-disc list-inside">
              <li>Modelagem facetada intencional com geometria limpa.</li>
              <li>Texturas estilizadas com gradientes pintados à mão.</li>
              <li>Paleta solar quente no amanhecer e tardes douradas.</li>
              <li>Transição para tons ciano, âmbar e névoa profunda ao anoitecer.</li>
            </ul>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-amber-300 text-sm">Arquitetura Rural Brasileira</div>
            <ul className="space-y-1.5 text-slate-300 list-disc list-inside">
              <li>Casas com telhado de telha cerâmica curva (colonial).</li>
              <li>Varandas amplas com pilares de madeira e redes de descanso.</li>
              <li>Fogão a lenha de alvenaria e bica d’água corrente de bambu.</li>
              <li>Cercas de lasca de peroba e porteiras de fazenda tradicionais.</li>
            </ul>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-amber-300 text-sm">Bioma e Vegetação Tropical</div>
            <ul className="space-y-1.5 text-slate-300 list-disc list-inside">
              <li>Bananeiras, ipês amarelos, samambaias gigantes e cedros seculares.</li>
              <li>Rios de água doce com praias de cascalho e cachoeiras.</li>
              <li>Fauna híbrida: capivaras, tucanos e lobos-guará convivendo com espécies fantásticas.</li>
              <li>Fungos bioluminescentes brotando em raízes antigas.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Regras de Design Inegociáveis */}
      <section className="bg-[#11161e] border border-[#1d2734] rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2 border-b border-[#1d2734] pb-3">
          <span className="text-amber-400 font-mono text-sm">04.</span>
          Mandamentos Inegociáveis de Design (Regras Aprovadas)
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {[
            {
              title: 'Não punir por cultivar',
              desc: 'Plantações que ficam sem água NÃO morrem; apenas pausam seu crescimento até serem regadas.',
            },
            {
              title: 'Plataforma Foco: PC & Steam',
              desc: 'Jogo projetado nativamente para PC com controles de precisão de Teclado/Mouse, Ultrawide e Steam Deck.',
            },
            {
              title: 'Antônio está morto',
              desc: 'Antônio Santos faleceu em sua expedição. Seus ossos são achados na câmara; nunca reaparece vivo.',
            },
            {
              title: 'Sem maldição de sangue',
              desc: 'Os Santos não possuem vínculo sobrenatural de sangue com o Coração; a conexão é territorial da fazenda sobre a raiz.',
            },
            {
              title: 'Cidade viva durante a crise',
              desc: 'Vale do Cedro nunca se torna cidade fantasma abandonada. Moradores continuam trabalhando e interagindo.',
            },
            {
              title: 'Guardião vencível e apaziguável',
              desc: 'O Guardião pode ser derrotado em batalha direta, mas existe alternativa de pacificação pacífica (Pacto).',
            },
            {
              title: 'Horror moderado não-invasivo',
              desc: 'Sem jumpscares baratos repetitivos. O horror é atmosférico e o jogador sempre pode voltar à paz da fazenda.',
            },
            {
              title: 'Sem prazos artificiais',
              desc: 'Nenhuma missão principal impõe contagem regressiva de dias para expirar, preservando a tranquilidade.',
            },
            {
              title: 'Continuidade pós-final',
              desc: 'Após encerrar a campanha (20-30 horas), o jogador continua no modo livre para casar, construir e explorar.',
            },
          ].map((rule, idx) => (
            <div key={idx} className="flex items-start gap-2.5 p-3 rounded-lg bg-[#141a24] border border-[#1f2b3a]">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-slate-200">{rule.title}</div>
                <div className="text-slate-400 mt-0.5 leading-relaxed">{rule.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
