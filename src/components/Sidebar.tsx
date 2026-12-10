import React from 'react';
import {
  BookOpen,
  Compass,
  Tractor,
  Flame,
  Scroll,
  Users,
  Eye,
  Award,
  Calendar,
  MapPin,
  Clock,
  Calculator,
  Search,
  Monitor,
  Gamepad2,
  Laptop,
} from 'lucide-react';

export interface NavItem {
  id: string;
  number: string;
  label: string;
  icon: React.ReactNode;
  category: string;
}

interface SidebarProps {
  currentSection: string;
  onSelectSection: (sectionId: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'overview', number: '01', label: 'Visão Geral & Arte Low Poly', icon: <BookOpen className="w-4 h-4" />, category: 'Fundamentos' },
  { id: 'narrative', number: '02', label: 'História, Mitologia & Família', icon: <Compass className="w-4 h-4" />, category: 'Fundamentos' },
  { id: 'farming', number: '03', label: 'Fazenda, Agricultura & Pecuária', icon: <Tractor className="w-4 h-4" />, category: 'Mecânicas' },
  { id: 'survival', number: '04', label: 'Sobrevivência, Horror & Iluminação', icon: <Flame className="w-4 h-4" />, category: 'Mecânicas' },
  { id: 'campaign', number: '05', label: 'Campanha: As 43 Missões', icon: <Scroll className="w-4 h-4" />, category: 'Narrativa' },
  { id: 'secondary-quests', number: '06', label: 'Missões Secundárias (5 Áreas)', icon: <Scroll className="w-4 h-4" />, category: 'Narrativa' },
  { id: 'town-npcs', number: '07', label: 'Cidade, Fases Sociais & Moradores', icon: <Users className="w-4 h-4" />, category: 'Mundo' },
  { id: 'creatures', number: '08', label: 'Bestiário & Reações de Luz', icon: <Eye className="w-4 h-4" />, category: 'Mundo' },
  { id: 'skills-economy', number: '09', label: 'Habilidades (8x10) & Economia', icon: <Award className="w-4 h-4" />, category: 'Progressão' },
  { id: 'calendar', number: '10', label: 'Calendário (120 Dias) & Festivais', icon: <Calendar className="w-4 h-4" />, category: 'Progressão' },
  { id: 'map-spec', number: '11', label: 'Diretrizes & Preparação do Mapa', icon: <MapPin className="w-4 h-4" />, category: 'Produção' },
  { id: 'roadmap', number: '12', label: 'Cronograma por Fases (1 a 6)', icon: <Clock className="w-4 h-4" />, category: 'Produção' },
  { id: 'playable-3d', number: '13', label: 'Protótipo 3D Jogável (PC Web)', icon: <Gamepad2 className="w-4 h-4" />, category: 'Jogar no PC' },
  { id: 'pc-guide', number: '14', label: 'Como Criar o .EXE no PC (Guia)', icon: <Laptop className="w-4 h-4" />, category: 'Jogar no PC' },
  { id: 'pc-tech', number: '15', label: 'Diretrizes Técnicas PC & Steam', icon: <Monitor className="w-4 h-4" />, category: 'Produção' },
  { id: 'simulators', number: '16', label: 'Calculadoras & Simuladores', icon: <Calculator className="w-4 h-4" />, category: 'Ferramentas' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  currentSection,
  onSelectSection,
  searchQuery,
  onSearchChange,
}) => {
  const categories = Array.from(new Set(NAV_ITEMS.map((item) => item.category)));

  const filteredItems = NAV_ITEMS.filter((item) =>
    item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.number.includes(searchQuery)
  );

  return (
    <aside className="w-72 bg-[#0c1015] border-r border-[#1a232e] flex flex-col h-[calc(100vh-53px)] sticky top-[53px] shrink-0">
      {/* Search Input */}
      <div className="p-3.5 border-b border-[#1a232e]">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar no GDD..."
            className="w-full bg-[#131922] border border-[#222e3d] rounded-md pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-amber-500/60 transition-colors"
          />
        </div>
      </div>

      {/* Nav list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {categories.map((category) => {
          const itemsInCategory = filteredItems.filter((i) => i.category === category);
          if (itemsInCategory.length === 0) return null;

          return (
            <div key={category} className="space-y-1">
              <div className="px-2.5 py-1 text-[11px] font-semibold text-slate-400 tracking-wider uppercase">
                {category}
              </div>
              {itemsInCategory.map((item) => {
                const isActive = currentSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectSection(item.id)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs transition-all text-left group cursor-pointer ${
                      isActive
                        ? 'bg-[#1e293b] text-amber-300 font-medium'
                        : 'text-slate-300 hover:bg-[#131a24] hover:text-slate-100'
                    }`}
                  >
                    <span className={`text-[10px] font-mono tabular-nums shrink-0 ${isActive ? 'text-amber-400 font-semibold' : 'text-slate-400'}`}>
                      {item.number}
                    </span>
                    <span className={`shrink-0 ${isActive ? 'text-amber-400' : 'text-slate-400 group-hover:text-slate-300'}`}>
                      {item.icon}
                    </span>
                    <span className="truncate flex-1">{item.label}</span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Footer Info Box */}
      <div className="p-3 border-t border-[#1a232e] text-[11px] text-slate-400 bg-[#090d11]">
        <div className="flex items-center justify-between text-slate-400 mb-1">
          <span>Versão do GDD: 1.0 Mestre</span>
          <span className="font-mono tabular-nums text-slate-300">43 Quests</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-400 text-[10px]">
          <span>Decisões Aprovadas: 20</span>
          <span>·</span>
          <span>Propostas: 1</span>
        </div>
      </div>
    </aside>
  );
};
