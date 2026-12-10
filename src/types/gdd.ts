export type ApprovalStatus = 'Aprovado' | 'Proposta Provisória';

export interface GDDSection {
  id: string;
  number: string;
  title: string;
  category: 'Conceito & Narrativa' | 'Mecânicas & Sistemas' | 'Progressão & Conteúdo' | 'Produção & Engenharia';
  status: ApprovalStatus;
  summary: string;
  tags: string[];
}

export interface MainQuest {
  id: string;
  index: number;
  chapter: number;
  chapterName: string;
  name: string;
  involvedNpc: string;
  prerequisites: string;
  location: string;
  narrativeContext: string;
  objectives: string[];
  steps: string[];
  rewards: string[];
  consequences: string;
  unlockedSystems: string[];
}

export interface SecondaryQuest {
  id: string;
  category: 'Histórias dos Moradores' | 'Exploração' | 'Fauna e Natureza' | 'Mistério' | 'Missões Recorrentes';
  title: string;
  npc: string;
  location: string;
  context: string;
  objectives: string[];
  rewards: string[];
  repeatable?: boolean;
}

export interface NPCCharacter {
  id: string;
  name: string;
  role: string;
  archetype: string;
  familyConnection?: string;
  location: string;
  routine: string;
  storyArc: string;
  favoriteGifts: string[];
  dislikedGifts: string[];
  isMarriageCandidate: boolean;
  evolutionByPhase: {
    phase1: string;
    phase2: string;
    phase3: string;
    phase4: string;
    phase5: string;
  };
}

export interface Creature {
  id: string;
  name: string;
  habitat: string;
  period: 'Diurno' | 'Noturno' | 'Subterrâneo / Cavernas' | 'Qualquer';
  type: 'Fauna Real' | 'Fauna Fantástica / Alterada' | 'Entidade / Guardião';
  behavior: string;
  lightReaction: 'Foge da luz' | 'Indiferente' | 'Atraído pela luz' | 'Apaga / Rouba lanterna';
  dangerLevel: 'Baixo' | 'Médio' | 'Alto' | 'Letal';
  drops: string[];
  notes: string;
}

export interface SkillSystem {
  id: string;
  name: string;
  description: string;
  iconName: string;
  progressionMethods: string[];
  levels: {
    level: number;
    title: string;
    unlocks: string;
  }[];
}

export interface FestivalEvent {
  day: number;
  season: 'Primavera' | 'Verão' | 'Outono' | 'Inverno';
  name: string;
  location: string;
  description: string;
  activities: string[];
  rewards: string[];
}

export interface MapRegion {
  id: string;
  name: string;
  threatLevel: 'Acolhedor' | 'Moderado' | 'Perigoso à Noite' | 'Extremo / Subterrâneo';
  unlockedAtChapter: number;
  travelTimeMinutes: number; // in-game minutes
  description: string;
  keyFeatures: string[];
  resources: string[];
  inhabitantsOrCreatures: string[];
}

export interface DevPhase {
  id: string;
  phaseNumber: number;
  phaseName: string;
  durationMonths: number;
  sprintCount: number;
  focus: string;
  deliverables: string[];
  primaryRoles: {
    role: string;
    tasks: string;
  }[];
  risksAndMitigations: string;
}

export interface CropInfo {
  name: string;
  season: 'Primavera' | 'Verão' | 'Outono' | 'Inverno' | 'Multiestação';
  growDays: number;
  regrowthDays?: number;
  seedCost: number;
  sellPrice: number;
  energyDrainPerWater: number;
  isBrazilianHeritage: boolean;
}

export interface PCSystemSpecs {
  tier: 'Mínimo' | 'Recomendado';
  os: string;
  cpu: string;
  gpu: string;
  ram: string;
  vram: string;
  storage: string;
  targetResolution: string;
  targetFramerate: string;
}

export interface PCControlMapping {
  action: string;
  keyboardMouse: string;
  gamepad: string;
  description: string;
}

export interface SteamAchievement {
  id: string;
  title: string;
  description: string;
  rarity: 'Comum' | 'Rara' | 'Secreta';
  category: 'Campanha' | 'Fazenda' | 'Exploração' | 'Horror / Cavernas';
}
