import React, { useState } from 'react';
import { TopBar } from './components/TopBar';
import { Sidebar, NAV_ITEMS } from './components/Sidebar';
import { ExportModal } from './components/ExportModal';

// Section components
import { OverviewArtSection } from './components/sections/OverviewArtSection';
import { NarrativeSection } from './components/sections/NarrativeSection';
import { FarmingRuralSection } from './components/sections/FarmingRuralSection';
import { SurvivalHorrorSection } from './components/sections/SurvivalHorrorSection';
import { CampaignQuestsSection } from './components/sections/CampaignQuestsSection';
import { TownNpcsSection } from './components/sections/TownNpcsSection';
import { CreaturesSection } from './components/sections/CreaturesSection';
import { SkillsEconomySection } from './components/sections/SkillsEconomySection';
import { CalendarFestivalsSection } from './components/sections/CalendarFestivalsSection';
import { MapPlanningSection } from './components/sections/MapPlanningSection';
import { ChronogramRoadmapSection } from './components/sections/ChronogramRoadmapSection';
import { PCTechnicalSection } from './components/sections/PCTechnicalSection';
import { PlayablePrototypeSection } from './components/sections/PlayablePrototypeSection';
import { PCTutorialGuideSection } from './components/sections/PCTutorialGuideSection';
import { InteractiveSimulatorsSection } from './components/sections/InteractiveSimulatorsSection';

export default function App() {
  const [currentSection, setCurrentSection] = useState<string>('overview');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);

  // Map high level top bar tab to default section
  const handleTopBarTabChange = (tabId: string) => {
    switch (tabId) {
      case 'overview':
        setCurrentSection('overview');
        break;
      case 'campaign':
        setCurrentSection('campaign');
        break;
      case 'playable':
        setCurrentSection('playable-3d');
        break;
      case 'pc-guide':
        setCurrentSection('pc-guide');
        break;
      case 'production':
        setCurrentSection('roadmap');
        break;
      default:
        setCurrentSection('overview');
    }
  };

  const getTopBarActiveTab = () => {
    if (['overview', 'narrative'].includes(currentSection)) return 'overview';
    if (['campaign', 'secondary-quests'].includes(currentSection)) return 'campaign';
    if (currentSection === 'playable-3d') return 'playable';
    if (currentSection === 'pc-guide') return 'pc-guide';
    if (['roadmap', 'map-spec', 'pc-tech'].includes(currentSection)) return 'production';
    return 'overview';
  };

  const currentItem = NAV_ITEMS.find((item) => item.id === currentSection) || NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#0a0d12] text-slate-200 flex flex-col font-sans selection:bg-amber-500/20 selection:text-amber-200">
      {/* Top Bar (Complies with Top Bar Contract) */}
      <TopBar
        activeTab={getTopBarActiveTab()}
        onTabChange={handleTopBarTabChange}
        onOpenExport={() => setIsExportOpen(true)}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Left Navigation Sidebar */}
        <Sidebar
          currentSection={currentSection}
          onSelectSection={setCurrentSection}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {/* Main Content Viewport */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-[#0a0d12]">
          {/* Breadcrumb Header */}
          <div className="flex items-center justify-between text-xs text-slate-400 mb-6 border-b border-[#18212c] pb-3">
            <div className="flex items-center gap-2">
              <span className="text-slate-300">Vale do Cedro GDD</span>
              <span>/</span>
              <span className="text-slate-300">{currentItem.category}</span>
              <span>/</span>
              <span className="text-amber-400 font-semibold">{currentItem.label}</span>
            </div>
            <div className="hidden sm:flex items-center gap-2 font-mono text-[11px] text-slate-300">
              <span>Seção {currentItem.number} de 13</span>
            </div>
          </div>

          {/* Section Dynamic Router */}
          {currentSection === 'overview' && <OverviewArtSection />}
          {currentSection === 'narrative' && <NarrativeSection />}
          {currentSection === 'farming' && <FarmingRuralSection />}
          {currentSection === 'survival' && <SurvivalHorrorSection />}
          {currentSection === 'campaign' && <CampaignQuestsSection />}
          {currentSection === 'secondary-quests' && <CampaignQuestsSection />}
          {currentSection === 'town-npcs' && <TownNpcsSection />}
          {currentSection === 'creatures' && <CreaturesSection />}
          {currentSection === 'skills-economy' && <SkillsEconomySection />}
          {currentSection === 'calendar' && <CalendarFestivalsSection />}
          {currentSection === 'map-spec' && <MapPlanningSection />}
          {currentSection === 'roadmap' && <ChronogramRoadmapSection />}
          {currentSection === 'pc-tech' && <PCTechnicalSection />}
          {currentSection === 'playable-3d' && <PlayablePrototypeSection />}
          {currentSection === 'pc-guide' && <PCTutorialGuideSection />}
          {currentSection === 'simulators' && <InteractiveSimulatorsSection />}
        </main>
      </div>

      {/* Export GDD Full Markdown Modal */}
      <ExportModal isOpen={isExportOpen} onClose={() => setIsExportOpen(false)} />
    </div>
  );
}
