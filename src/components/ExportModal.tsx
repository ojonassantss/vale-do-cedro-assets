import React, { useState } from 'react';
import { MAIN_QUESTS, SECONDARY_QUESTS, NPCS, CREATURES, SKILLS, FESTIVALS, DEV_PHASES, MAP_REGIONS } from '../data/gddContent';
import { X, Copy, Check, Download, Printer, FileText } from 'lucide-react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const generateFullMarkdown = () => {
    return `# GAME DESIGN DOCUMENT (GDD) — PROJETO: VALE DO CEDRO
**Versão:** 1.0 Mestre (Completo e Aprovado)
**Plataforma Alvo:** PC Exclusivo (Windows 10/11, SteamOS / Linux, Steam Deck)
**Gênero:** 3D Low Poly Farm Simulator com RPG, Sobrevivência, Exploração, Construção, Relacionamentos e Horror Psicológico Moderado
**Ambientação:** Interior Rural Brasileiro (Arquitetura colonial, fauna tropical e mitologia ancestral)
**Público-Alvo:** Fãs de PC de Stardew Valley, DREDGE, Harvest Moon / Story of Seasons e Minecraft
**Ecossistema:** Steam (Conquistas, Steam Cloud Saves, Suporte a Mods / Workshop, Deck Verified)

---

## 1. CONCEITO GERAL, PLATAFORMA PC & PILARES
Vale do Cedro é projetado especificamente para a plataforma PC, aproveitando a precisão do mouse para manejo rápido de lavouras e mira de arco, teclas de atalho 1-9 para barra de ferramentas rápida e taxa de quadros destravada (144Hz+).
Equilibra dois sentimentos centrais:
1. **Aconchego Rural:** Administrar a fazenda herdada do avô Antônio, restaurar a casa, cultivar alimentos, cuidar dos animais, pescar e conviver com os moradores.
2. **Tensão Psicológica Moderada:** Fenômenos ecológicos estranhos, sons na madrugada, monstros com reações diegéticas à luz e o despertar gradual do Coração da Floresta.
*Regra Inegociável:* O horror é progressivo e jamais anula os momentos de paz do jogador. Plantações que ficam sem água NÃO morrem — seu crescimento apenas pausa até a próxima rega.

---

## 1.1 REQUISITOS TÉCNICOS DE PC (HARDWARE & CONTROLES)
### Requisitos Mínimos:
- **SO:** Windows 10/11 64-bit ou SteamOS 3.0+
- **CPU:** Intel Core i3-6100 ou AMD Ryzen 3 1200
- **GPU:** NVIDIA GeForce GTX 960 (4 GB) ou AMD Radeon RX 560
- **RAM:** 8 GB DDR4 | **Armazenamento:** 12 GB livre (SSD recomendado)
- **Meta:** 1080p @ 45-60 FPS (Médio)

### Requisitos Recomendados:
- **SO:** Windows 10/11 64-bit
- **CPU:** Intel Core i5-10400F ou AMD Ryzen 5 3600
- **GPU:** NVIDIA GeForce GTX 1660 Super (6 GB) ou AMD Radeon RX 6600
- **RAM:** 16 GB DDR4 | **Armazenamento:** 12 GB SSD NVMe
- **Meta:** 1080p/1440p @ 60-144 FPS (Alto/Ultra)

### Controles PC Padrão & Orientação do Personagem:
- **Movimento do Mouse:** Movimentação de tela / visão de câmera 360°. O personagem **sempre olha para a frente** na direção da mira/câmera (locked forward look com strafe).
- **W, A, S, D:** Movimentação do personagem pelo terreno (W avança, S recua, A/D strafe lateral mantendo a visão frontal fixa).
- **Barra de Espaço:** Pular (Jump vertical com simulação de gravidade física).
- **Tecla E:** Ação contextual de cenário (conversar com NPCs, recolher ovos, acariciar Pipoca, interagir com baús).
- **Botão Esquerdo do Mouse (LMB):** Ação da Mão Direita (Golpear com espada, arar terra com enxada, irrigar com regador ou semear).
- **Botão Direito do Mouse (RMB):** Ação da Mão Esquerda (Ativar/desativar lanterna ou lampião, erguer escudo de defesa, consumir comidas/bebidas ou semear).
- **Teclas 1 a 8 / Roda do Mouse (Scroll):** Barra de Inventário Rápida (Hotbar na tela).
- **Tecla B ou I:** Mochila e Painel de Equipamentos (Slots dedicados: Mão Direita, Mão Esquerda, Armadura de Cabeça e Armadura de Torso).
- **Tecla Tab:** Abrir o Diário Ilustrado de Antônio.
- **Tecla Esc:** Menu de Pausa e Configurações de PC.

### Sistema de Empunhadura Dupla, Armaduras & Regras Agrícolas Estritas:
- **Mão Direita (Ação no LMB):** Aceita qualquer ferramenta (enxada, espada, regador, machado, picareta) ou saco de sementes.
- **Mão Esquerda (Ação no RMB):** Restrita estritamente a sementes, escudos, fontes de luz (lanterna, lampião, tocha) e consumíveis (comidas e bebidas). Ferramentas pesadas como enxadas e espadas NÃO podem ser alocadas aqui.
- **Armadura de Cabeça & Torso:** Slots independentes que conferem bônus de defesa e conforto térmico (ex: Chapéu de Palha, Elmo de Cedro, Macacão Caipira, Peitoral de Couro).
- **Regra Estrita de Cultivo:** A terra só pode ser arada se o jogador estiver com uma enxada equipada na mão direita. O plantio só ocorre se o jogador estiver empunhando as sementes desejadas em uma das mãos (direita ou esquerda). As culturas não morrem por falta de água (o crescimento apenas pausa até a próxima rega).

---

## 2. IDENTIDADE VISUAL & AMBIENTAÇÃO
- **Estilo:** 3D Low Poly estilizado com geometria facetada limpa e texturas manuais.
- **Arquitetura Rural Brasileira:** Telhas coloniais cerâmicas curvas, varandas com pilares de madeira, fogão a lenha de alvenaria e bicas d’água de bambu.
- **Vegetação:** Ipês amarelos, cedros seculares, bananeiras, samambaias gigantes e fungos bioluminescentes subterrâneos.

---

## 3. PROTAGONISTA & FAMÍLIA SANTOS
- **Protagonista:** Escolha Masculina ou Feminina com prelúdio narrativo próprio, convergindo para a mesma campanha unificada.
- **Antônio Santos (Avô):** Falecido durante expedição às cavernas há cerca de 5 anos. Seus restos mortais são encontrados na câmara do Capítulo 7. Nunca reaparece vivo.
- **Roberto Santos (Pai):** Marceneiro traumatizado que presenciou o Guardião na juventude. Reconcilia-se com o passado e muda-se para a fazenda no Capítulo 6.
- **Helena Santos (Mãe):** Pesquisadora dos registros civis que descobre os laços da cidade com o Povo de Aramã. Cozinha refeições restauradoras.

---

## 4. O MUNDO, O CORAÇÃO DA FLORESTA & O GUARDIÃO
- **O Coração da Floresta:** Organismo biológico vivo monumental subterrâneo, anterior à humanidade, composto de raízes titânicas, tecidos lenhosos, órgãos de seiva e fungos.
- **O Guardião:** Sentinela física ligada ao Coração. Pode ser morto em combate direto OU apaziguado no Final Secreto (Pacto dos Antigos).
- **Povo de Aramã & Os Três Símbolos:** Raiz (vida subterrânea), Olho (vigilância) e Ciclo (equilíbrio e renovação).

---

## 5. CAMPANHA PRINCIPAL: AS 43 MISSÕES ESTRUTURADAS
${MAIN_QUESTS.map(
  (q) => `
### Missão #${q.index.toString().padStart(2, '0')}: ${q.name} (ID: ${q.id})
- **Capítulo:** ${q.chapterName}
- **NPC Envolvido:** ${q.involvedNpc}
- **Local:** ${q.location}
- **Pré-requisitos:** ${q.prerequisites}
- **Contexto:** ${q.narrativeContext}
- **Objetivos:** ${q.objectives.join('; ')}
- **Recompensas:** ${q.rewards.join(', ')}
- **Consequências:** ${q.consequences}
- **Sistemas Desbloqueados:** ${q.unlockedSystems.join(', ')}
`
).join('\n')}

---

## 6. MISSÕES SECUNDÁRIAS (5 CATEGORIAS)
${SECONDARY_QUESTS.map(
  (sq) => `
- **[${sq.category}] ${sq.title} (${sq.id}):** Solicitante: ${sq.npc} em ${sq.location}. Contexto: ${sq.context} Recompensas: ${sq.rewards.join(', ')}
`
).join('\n')}

---

## 7. OS MORADORES DE VALE DO CEDRO
${NPCS.map(
  (npc) => `
### ${npc.name} (${npc.role})
- **Arquétipo:** ${npc.archetype}
- **Local & Rotina:** ${npc.location} — ${npc.routine}
- **Arco:** ${npc.storyArc}
- **Presentes:** Adora [${npc.favoriteGifts.join(', ')}] / Detesta [${npc.dislikedGifts.join(', ')}]
- **Casamento:** ${npc.isMarriageCandidate ? 'Sim (Candidato Oficial)' : 'Não'}
`
).join('\n')}

---

## 8. BESTIÁRIO & COMPORTAMENTO DE ILUMINAÇÃO
${CREATURES.map(
  (cr) => `
- **${cr.name} (${cr.type}):** Perigo: ${cr.dangerLevel} | Habitat: ${cr.habitat} (${cr.period}) | Reação à Lanterna: **${cr.lightReaction}** | Drops: ${cr.drops.join(', ')} | Notas: ${cr.notes}
`
).join('\n')}

---

## 9. AS 8 HABILIDADES & 10 NÍVEIS
${SKILLS.map(
  (sk) => `
### Habilidade: ${sk.name}
${sk.description} (Progressão: ${sk.progressionMethods.join(', ')})
${sk.levels.map((l) => `  - Nível ${l.level} (${l.title}): ${l.unlocks}`).join('\n')}
`
).join('\n')}

---

## 10. CALENDÁRIO DE 120 DIAS & FESTIVAIS
- **Primavera:** Dias 1 a 30 (Festival das Flores de Ipê no Dia 10; Grande Feira Agrícola no Dia 24)
- **Verão:** Dias 31 a 60 (Festival do Rio Claro no Dia 42; Torneio de Pesca no Dia 55)
- **Outono:** Dias 61 a 90 (Feira da Colheita e Café no Dia 70; Festival Gastronômico da Panela de Barro no Dia 85)
- **Inverno:** Dias 91 a 120 (Festa da Fogueira de São Cedro no Dia 98; Noite das Máscaras no Dia 110; Virada dos Ciclos no Dia 120)

---

## 11. CRONOGRAMA DE PRODUÇÃO & FASES
${DEV_PHASES.map(
  (dp) => `
### ${dp.phaseName}
- **Duração:** ${dp.durationMonths} Meses (${dp.sprintCount} Sprints)
- **Foco:** ${dp.focus}
- **Entregáveis:** ${dp.deliverables.join('; ')}
- **Risco & Mitigação:** ${dp.risksAndMitigations}
`
).join('\n')}

---
*Fim do Documento Oficial de Game Design de Vale do Cedro.*`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generateFullMarkdown());
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownload = () => {
    const text = generateFullMarkdown();
    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'GDD_Vale_do_Cedro_Mestre.md');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#0f141c] border border-[#233144] rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1c2736] bg-[#0c1017]">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-base font-bold text-slate-100">Exportar Game Design Document (GDD) Completo</h2>
              <div className="text-xs text-slate-400">Compilação integral de todas as 21 seções, 43 missões, balanceamento e cronogramas</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#192330] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / Markdown Preview */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#0a0d12]">
          <pre className="text-xs font-mono text-slate-300 leading-relaxed whitespace-pre-wrap selection:bg-amber-500/30">
            {generateFullMarkdown()}
          </pre>
        </div>

        {/* Modal Footer Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 border-t border-[#1c2736] bg-[#0c1017]">
          <div className="text-xs text-slate-400 font-mono">
            Formato: Markdown (.md) UTF-8 · Pronto para Git / Confluence / Notion
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleCopy}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#1a2433] hover:bg-[#223145] text-slate-200 border border-[#2b3d54] transition-all flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copiado para a Área de Transferência!' : 'Copiar Markdown'}
            </button>
            <button
              onClick={handleDownload}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-400 hover:bg-amber-300 text-slate-950 transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Baixar Arquivo .md
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
