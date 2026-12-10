import React from 'react';
import { Download, Sparkles } from 'lucide-react';

interface TopBarProps {
  activeTab: string;
  onTabChange: (tabId: string) => void;
  onOpenExport: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ activeTab, onTabChange, onOpenExport }) => {
  return (
    <header className="flex items-center justify-between gap-8 px-6 py-3.5 bg-[#0e1319] border-b border-[#1c2430] sticky top-0 z-40">
      {/* Zone 1: Single text element wordmark */}
      <a
        href="#"
        onClick={(e) => {
          e.preventDefault();
          onTabChange('overview');
        }}
        className="text-base font-bold tracking-tight text-[#f1f5f9] whitespace-nowrap shrink-0 flex items-center gap-2 hover:text-amber-400 transition-colors"
      >
        <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block" />
        Vale do Cedro
      </a>

      {/* Zone 2: 4–5 clean single-line text navigation links */}
      <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-300">
        <button
          onClick={() => onTabChange('overview')}
          className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'overview' ? 'text-amber-400 font-semibold' : ''
          }`}
        >
          Documento
        </button>
        <button
          onClick={() => onTabChange('campaign')}
          className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'campaign' ? 'text-amber-400 font-semibold' : ''
          }`}
        >
          Campanha
        </button>
        <button
          onClick={() => onTabChange('playable')}
          className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'playable' ? 'text-amber-400 font-semibold' : ''
          }`}
        >
          Jogar 3D
        </button>
        <button
          onClick={() => onTabChange('pc-guide')}
          className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'pc-guide' ? 'text-amber-400 font-semibold' : ''
          }`}
        >
          Criar .EXE
        </button>
        <button
          onClick={() => onTabChange('production')}
          className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'production' ? 'text-amber-400 font-semibold' : ''
          }`}
        >
          Produção
        </button>
      </nav>

      {/* Zone 3: 1 primary action */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={onOpenExport}
          className="px-3.5 py-1.5 text-xs font-semibold text-slate-900 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer shadow-sm"
        >
          <Download className="w-3.5 h-3.5" />
          Exportar GDD
        </button>
      </div>
    </header>
  );
};
