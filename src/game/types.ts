export type ToolRole =
  | 'machado'
  | 'picareta'
  | 'enxada'
  | 'ancinho'
  | 'foice'
  | 'regador'
  | 'espada';

export type ItemCategory =
  | 'Ferramenta'
  | 'Consumível'
  | 'Combate'
  | 'Iluminação'
  | 'Semente'
  | 'Armadura'
  | 'Colheita'
  | 'Mochila'
  | 'Recurso'
  | 'Fertilizante';

export interface GameItem {
  id: string;
  name: string;
  slotNumber: number;
  icon: string;
  count: number;
  weightKg: number;
  allowedHand:
    | 'right_only'
    | 'left_only'
    | 'both'
    | 'armor_head'
    | 'armor_chest'
    | 'armor_legs'
    | 'armor_boots'
    | 'backpack';
  category: ItemCategory;
  description: string;
  toolRole?: ToolRole;
  materialTier?: number; // 1 = Básico, preparado para futura expansão (2, 3, 4...)
  materialLabel?: string;
  sellValueOuros?: number;
  cropId?: string;
}

export interface DroppedWorldItem {
  id: string;
  item: GameItem;
  x: number;
  y: number;
  z: number;
  createdAt: number;
  expiresAt: number;
}

export interface PlotState {
  id: number;
  x: number;
  z: number;
  status: 'dry' | 'watered' | 'planted' | 'grown';
  cropType: string;
  fertilized: boolean;
  growthProgress: number; // 0 a 100
}

export type ObstacleKind =
  | 'weed'
  | 'cut_residue'
  | 'dry_branches'
  | 'fallen_log'
  | 'tree_small'
  | 'tree_medium'
  | 'tree_large'
  | 'rock_small'
  | 'rock_medium'
  | 'rock_large';

export interface FarmObstacle {
  id: string;
  kind: ObstacleKind;
  label: string;
  x: number;
  z: number;
  scale: number;
  rotationY: number;
  hp: number;
  maxHp: number;
  requiredTool: 'foice' | 'ancinho' | 'machado' | 'picareta';
  requiredTier: number; // 1 = acessível com ferramenta básica; 2+ exige melhoria futura
  yieldName: string;
  yieldIcon: string;
  yieldCategory: ItemCategory;
  yieldCount: number;
  yieldWeight: number;
  yieldSellOuros: number;
  leavesResidue?: boolean;
  removed: boolean;
}

export interface ShopCatalogItem {
  id: string;
  name: string;
  icon: string;
  category: ItemCategory;
  allowedHand: GameItem['allowedHand'];
  priceOuros: number; // Valores provisórios sujeitos a definição futura
  description: string;
  weightKg: number;
  cropId?: string;
  sellValueOuros?: number;
}
