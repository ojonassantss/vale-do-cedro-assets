import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import {
  Gamepad2,
  Sun,
  Moon,
  Flame,
  Sprout,
  Droplets,
  Heart,
  Info,
  Shield,
  Sword,
  Backpack,
  X,
  Sparkles,
  MousePointer,
  CheckCircle2,
  AlertTriangle,
  Shirt,
  Crown,
  Settings,
  Volume2,
  VolumeX,
  Sliders,
  Keyboard,
  Music,
  RotateCcw,
  Check,
  Play,
  Pause,
  Package,
  ClipboardList,
} from 'lucide-react';

interface PlotState {
  id: number;
  x: number;
  z: number;
  status: 'dry' | 'watered' | 'planted' | 'grown';
  cropType: string;
}

export interface GameItem {
  id: string;
  name: string;
  slotNumber: number;
  icon: string;
  count: number;
  weightKg: number;
  allowedHand: 'right_only' | 'left_only' | 'both' | 'armor_head' | 'armor_chest' | 'armor_legs' | 'armor_boots' | 'backpack';
  category: 'Ferramenta' | 'Consumível' | 'Combate' | 'Iluminação' | 'Semente' | 'Armadura' | 'Colheita' | 'Mochila';
  description: string;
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

export const PlayablePrototypeSection: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [health, setHealth] = useState<number>(100);
  const [isNight, setIsNight] = useState<boolean>(false);
  const [lanternOn, setLanternOn] = useState<boolean>(true);
  const [stamina, setStamina] = useState<number>(240);
  const [cornHarvested, setCornHarvested] = useState<number>(0);
  const [pipocaLove, setPipocaLove] = useState<number>(1);
  const [isMochilaOpen, setIsMochilaOpen] = useState<boolean>(false);
  const [isShieldRaised, setIsShieldRaised] = useState<boolean>(false);
  const [interactionMsg, setInteractionMsg] = useState<string>(
    'LMB: Mão Direita (Ataque/Ferramenta) | RMB: Mão Esquerda (Lanterna/Escudo/Comida) | WASD: Mover | Espaço: Pular'
  );

  // Settings & Audio state
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [settingsTab, setSettingsTab] = useState<'audio' | 'mouse' | 'controls'>('audio');
  const [sfxVolume, setSfxVolume] = useState<number>(80);
  const [musicVolume, setMusicVolume] = useState<number>(55);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(false);
  const [mouseSensitivity, setMouseSensitivity] = useState<number>(1.0);
  const [invertMouseY, setInvertMouseY] = useState<boolean>(false);

  // Mouse & View state (Pointer Lock e Visão Livre)
  const [isPointerLocked, setIsPointerLocked] = useState<boolean>(false);
  const [isFreeLookActive, setIsFreeLookActive] = useState<boolean>(false);

  // Equipment state: Itens em uso saem da mochila geral e ficam fixados no personagem!
  const [equippedRight, setEquippedRight] = useState<GameItem | null>({
    id: 'item-enxada',
    name: 'Enxada de Ferro',
    slotNumber: 1,
    icon: '⛏️',
    count: 1,
    weightKg: 2.5,
    allowedHand: 'right_only',
    category: 'Ferramenta',
    description: 'Obrigatória na MÃO DIREITA para arar a terra.',
  });

  const [equippedLeft, setEquippedLeft] = useState<GameItem | null>({
    id: 'item-lanterna',
    name: 'Lanterna de Latão',
    slotNumber: 5,
    icon: '🏮',
    count: 1,
    weightKg: 1.2,
    allowedHand: 'left_only',
    category: 'Iluminação',
    description: 'Lanterna a óleo acionada com o clique direito (RMB).',
  });

  const [equippedHead, setEquippedHead] = useState<GameItem | null>({
    id: 'armor-chapeu',
    name: 'Chapéu de Palha',
    slotNumber: 9,
    icon: '👒',
    count: 1,
    weightKg: 0.3,
    allowedHand: 'armor_head',
    category: 'Armadura',
    description: 'Protege contra o sol forte do sertão (+5% estamina e conforto térmico).',
  });

  const [equippedChest, setEquippedChest] = useState<GameItem | null>({
    id: 'armor-macacao',
    name: 'Camisa / Macacão',
    slotNumber: 10,
    icon: '👕',
    count: 1,
    weightKg: 1.2,
    allowedHand: 'armor_chest',
    category: 'Armadura',
    description: 'Vestimenta tradicional caipira de brim resistente (+10 Defesa corporal).',
  });

  const [equippedLegs, setEquippedLegs] = useState<GameItem | null>({
    id: 'armor-calca-jeans',
    name: 'Calça de Brim de Roça',
    slotNumber: 11,
    icon: '👖',
    count: 1,
    weightKg: 0.9,
    allowedHand: 'armor_legs',
    category: 'Armadura',
    description: 'Calça grossa que protege contra espinhos e picadas de cobra (+8 Defesa).',
  });

  const [equippedBoots, setEquippedBoots] = useState<GameItem | null>({
    id: 'armor-botina',
    name: 'Botina de Couro Caipira',
    slotNumber: 12,
    icon: '🥾',
    count: 1,
    weightKg: 1.4,
    allowedHand: 'armor_boots',
    category: 'Armadura',
    description: 'Botina tradicional para andar no barro e cascalho (+10% Velocidade na terra).',
  });

  // Espaço da Mochila: Sem mochila = 6 espaços livres. Com mochila equipada = +12 espaços extras (total 18 slots)!
  const [equippedBackpack, setEquippedBackpack] = useState<GameItem | null>({
    id: 'armor-mochila-couro',
    name: 'Mochila de Couro Rústica',
    slotNumber: 13,
    icon: '🎒',
    count: 1,
    weightKg: 1.2,
    allowedHand: 'backpack',
    category: 'Mochila',
    description: 'Mochila tradicional reforçada. Adiciona +12 espaços livres ao inventário (totalizando 18 slots)!',
  });

  const maxBackpackSlots = equippedBackpack ? 18 : 6;

  // Itens dropados flutuando no chão do mundo 3D (30 segundos de vida)
  const [droppedWorldItems, setDroppedWorldItems] = useState<DroppedWorldItem[]>([]);
  const droppedWorldItemsRef = useRef<DroppedWorldItem[]>([]);
  droppedWorldItemsRef.current = droppedWorldItems;
  const collectedDropIdsRef = useRef<Set<string>>(new Set());
  const [nearbyDrop, setNearbyDrop] = useState<{
    id: string;
    name: string;
    icon: string;
    remainingSec: number;
  } | null>(null);

  // Drag and drop state inside inventory
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [dragOverTarget, setDragOverTarget] = useState<string | null>(null);

  // Baú Rústico da Fazenda (Pilha máxima: 48 por slot)
  const [isChestOpen, setIsChestOpen] = useState<boolean>(false);
  const [chestItems, setChestItems] = useState<GameItem[]>([
    {
      id: 'chest-item-milho-1',
      name: 'Milho Crioulo',
      slotNumber: 1,
      icon: '🌽',
      count: 48, // Pilha máxima no baú = 48!
      weightKg: 0.15,
      allowedHand: 'both',
      category: 'Colheita',
      description: 'Espigas secas de milho crioulo. Pilha máxima no baú: 48 por slot.',
    },
    {
      id: 'chest-item-milho-2',
      name: 'Milho Crioulo',
      slotNumber: 2,
      icon: '🌽',
      count: 16, // Começou a empilhar no próximo espaço vazio ao atingir 48!
      weightKg: 0.15,
      allowedHand: 'both',
      category: 'Colheita',
      description: 'Espigas secas de milho crioulo. Pilha máxima no baú: 48 por slot.',
    },
    {
      id: 'chest-item-madeira',
      name: 'Tábuas de Cedro',
      slotNumber: 3,
      icon: '🪵',
      count: 32,
      weightKg: 1.2,
      allowedHand: 'both',
      category: 'Ferramenta',
      description: 'Tábuas de madeira de cedro para construção.',
    },
    {
      id: 'chest-item-semente-reserva',
      name: 'Sementes de Milho',
      slotNumber: 4,
      icon: '🌱',
      count: 48,
      weightKg: 0.5,
      allowedHand: 'both',
      category: 'Semente',
      description: 'Sementes crioulas reservadas no baú da fazenda.',
    },
  ]);

  // Placas de Animais do Mapa ('coop' = galinheiro | 'barn' = celeiro | null)
  const [activeSign, setActiveSign] = useState<'coop' | 'barn' | null>(null);

  // Mochila (Inventário Geral): contém apenas itens que NÃO estão sendo usados pelo personagem!
  const [inventory, setInventory] = useState<GameItem[]>([
    {
      id: 'item-regador',
      name: 'Regador de Cobre',
      slotNumber: 2,
      icon: '💧',
      count: 1,
      weightKg: 1.8,
      allowedHand: 'right_only',
      category: 'Ferramenta',
      description: 'Obrigatório na MÃO DIREITA para irrigar as leiras aradas.',
    },
    {
      id: 'item-sementes',
      name: 'Sementes de Milho',
      slotNumber: 3,
      icon: '🌽',
      count: 24,
      weightKg: 0.6,
      allowedHand: 'both',
      category: 'Semente',
      description: 'Obrigatória na MÃO (direita ou esquerda) para semear o solo.',
    },
    {
      id: 'item-espada',
      name: 'Espada Rústica',
      slotNumber: 4,
      icon: '⚔️',
      count: 1,
      weightKg: 3.2,
      allowedHand: 'right_only',
      category: 'Combate',
      description: 'Arma de ataque corpo a corpo usada na mão direita com clique esquerdo (LMB).',
    },
    {
      id: 'item-escudo',
      name: 'Escudo de Cedro',
      slotNumber: 6,
      icon: '🛡️',
      count: 1,
      weightKg: 3.8,
      allowedHand: 'left_only',
      category: 'Combate',
      description: 'Erguido na mão esquerda com RMB para bloquear ataques de monstros.',
    },
    {
      id: 'item-comida',
      name: 'Pão de Queijo',
      slotNumber: 7,
      icon: '🧀',
      count: 5,
      weightKg: 0.5,
      allowedHand: 'left_only',
      category: 'Consumível',
      description: 'Consumido na mão esquerda com RMB. Restaura +45 de estamina.',
    },
    {
      id: 'item-tocha',
      name: 'Tocha Rústica',
      slotNumber: 8,
      icon: '🔥',
      count: 4,
      weightKg: 0.8,
      allowedHand: 'left_only',
      category: 'Iluminação',
      description: 'Tocha de resina vegetal usada na mão esquerda com RMB.',
    },
  ]);

  // IDs convenientes para o Three.js e compatibilidade
  const rightHandItem = equippedRight?.id || '';
  const leftHandItem = equippedLeft?.id || '';
  const headArmor = equippedHead?.id || '';
  const chestArmor = equippedChest?.id || '';
  const legsArmor = equippedLegs?.id || '';
  const bootsArmor = equippedBoots?.id || '';

  const allPlayerItems = [
    ...inventory,
    equippedRight,
    equippedLeft,
    equippedHead,
    equippedChest,
    equippedLegs,
    equippedBoots,
    equippedBackpack,
  ].filter(Boolean) as GameItem[];

  const totalWeight = allPlayerItems.reduce((acc, it) => acc + it.weightKg * it.count, 0).toFixed(1);

  // References for mutable game loop state
  const gameStateRef = useRef<{
    keys: { w: boolean; a: boolean; s: boolean; d: boolean; space: boolean; e: boolean; q: boolean };
    playerPos: THREE.Vector3;
    playerVelocity: THREE.Vector3;
    isGrounded: boolean;
    cameraYaw: number;
    cameraPitch: number;
    isMouseDown: boolean;
    lastMouseX: number;
    lastMouseY: number;
    lanternOn: boolean;
    isNight: boolean;
    rightHandItem: string;
    leftHandItem: string;
    equippedBackpack: boolean;
    droppedWorldItems: DroppedWorldItem[];
    isMochilaOpen: boolean;
    isSettingsOpen: boolean;
    isChestOpen: boolean;
    isSignOpen: boolean;
    mouseSensitivity: number;
    invertMouseY: boolean;
    plots: PlotState[];
    isFreeLook: boolean;
    freeLookOriginYaw: number;
    freeLookOriginPitch: number;
    lockedPlayerYaw: number;
  }>({
    keys: { w: false, a: false, s: false, d: false, space: false, e: false, q: false },
    playerPos: new THREE.Vector3(0, 0, 5),
    playerVelocity: new THREE.Vector3(0, 0, 0),
    isGrounded: true,
    cameraYaw: 0,
    cameraPitch: 0.35,
    isMouseDown: false,
    lastMouseX: 0,
    lastMouseY: 0,
    lanternOn: true,
    isNight: false,
    rightHandItem: 'item-enxada',
    leftHandItem: 'item-lanterna',
    equippedBackpack: true,
    droppedWorldItems: [],
    isMochilaOpen: false,
    isSettingsOpen: false,
    isChestOpen: false,
    isSignOpen: false,
    mouseSensitivity: 1.0,
    invertMouseY: false,
    plots: [
      { id: 1, x: -3, z: 2, status: 'dry', cropType: 'Milho Crioulo' },
      { id: 2, x: -1, z: 2, status: 'watered', cropType: 'Milho Crioulo' },
      { id: 3, x: 1, z: 2, status: 'planted', cropType: 'Milho Crioulo' },
      { id: 4, x: 3, z: 2, status: 'grown', cropType: 'Milho Crioulo' },
    ],
    isFreeLook: false,
    freeLookOriginYaw: 0,
    freeLookOriginPitch: 0.35,
    lockedPlayerYaw: 0,
  });

  // Audio Context & Synthesizer for Game Sound & Music
  const audioCtxRef = useRef<AudioContext | null>(null);
  const musicIntervalRef = useRef<number | null>(null);

  const getAudioContext = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  const playSfx = useCallback(
    (type: 'click' | 'slash' | 'harvest' | 'hoe' | 'torch' | 'equip') => {
      if (isMuted || sfxVolume <= 0) return;
      try {
        const ctx = getAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const gain = ctx.createGain();
        const baseVol = (sfxVolume / 100) * 0.22;
        gain.gain.setValueAtTime(baseVol, now);
        gain.connect(ctx.destination);

        if (type === 'slash') {
          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(360, now);
          osc.frequency.exponentialRampToValueAtTime(70, now + 0.16);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
          osc.connect(gain);
          osc.start(now);
          osc.stop(now + 0.19);
        } else if (type === 'hoe') {
          const osc = ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(180, now);
          osc.frequency.exponentialRampToValueAtTime(50, now + 0.14);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
          osc.connect(gain);
          osc.start(now);
          osc.stop(now + 0.17);
        } else if (type === 'harvest') {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(440, now);
          osc.frequency.setValueAtTime(554.37, now + 0.07);
          osc.frequency.setValueAtTime(659.25, now + 0.14);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
          osc.connect(gain);
          osc.start(now);
          osc.stop(now + 0.33);
        } else if (type === 'equip') {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(320, now);
          osc.frequency.setValueAtTime(480, now + 0.05);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
          osc.connect(gain);
          osc.start(now);
          osc.stop(now + 0.15);
        } else {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(650, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
          osc.connect(gain);
          osc.start(now);
          osc.stop(now + 0.07);
        }
      } catch {
        // Audio error ignored
      }
    },
    [getAudioContext, isMuted, sfxVolume]
  );

  // Background Ambient Music Generator (Rustic Viola / Sertão Acoustic Folk)
  useEffect(() => {
    if (!isMusicPlaying || isMuted || musicVolume <= 0) {
      if (musicIntervalRef.current) {
        window.clearInterval(musicIntervalRef.current);
        musicIntervalRef.current = null;
      }
      return;
    }

    const chords = [
      [164.81, 246.94, 329.63, 392.0], // Em (E3, B3, E4, G4)
      [130.81, 196.0, 261.63, 329.63], // C (C3, G3, C4, E4)
      [196.0, 246.94, 293.66, 392.0], // G (G3, B3, D4, G4)
      [146.83, 220.0, 293.66, 369.99], // D (D3, A3, D4, F#4)
    ];

    let chordIndex = 0;
    let noteIndex = 0;

    const playNextNote = () => {
      try {
        const ctx = getAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const currentChord = chords[chordIndex];
        const freq = currentChord[noteIndex];

        const osc = ctx.createOscillator();
        const noteGain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, now);

        const currentVol = (musicVolume / 100) * 0.12;
        noteGain.gain.setValueAtTime(0.0001, now);
        noteGain.gain.linearRampToValueAtTime(currentVol, now + 0.04);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

        osc.connect(filter);
        filter.connect(noteGain);
        noteGain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.6);

        noteIndex = (noteIndex + 1) % currentChord.length;
        if (noteIndex === 0) {
          chordIndex = (chordIndex + 1) % chords.length;
        }
      } catch {
        // Ignore audio playback exceptions
      }
    };

    const intervalId = window.setInterval(playNextNote, 320);
    musicIntervalRef.current = intervalId;

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isMusicPlaying, isMuted, musicVolume, getAudioContext]);

  // Sync state refs
  useEffect(() => {
    gameStateRef.current.lanternOn = lanternOn;
  }, [lanternOn]);

  useEffect(() => {
    gameStateRef.current.isNight = isNight;
  }, [isNight]);

  useEffect(() => {
    gameStateRef.current.isMochilaOpen = isMochilaOpen;
  }, [isMochilaOpen]);

  useEffect(() => {
    gameStateRef.current.isSettingsOpen = isSettingsOpen;
  }, [isSettingsOpen]);

  useEffect(() => {
    gameStateRef.current.isChestOpen = isChestOpen;
  }, [isChestOpen]);

  useEffect(() => {
    gameStateRef.current.isSignOpen = activeSign !== null;
  }, [activeSign]);

  useEffect(() => {
    gameStateRef.current.mouseSensitivity = mouseSensitivity;
    gameStateRef.current.invertMouseY = invertMouseY;
  }, [mouseSensitivity, invertMouseY]);

  useEffect(() => {
    gameStateRef.current.rightHandItem = rightHandItem;
    gameStateRef.current.leftHandItem = leftHandItem;
    gameStateRef.current.equippedBackpack = !!equippedBackpack;
    gameStateRef.current.droppedWorldItems = droppedWorldItems;
  }, [rightHandItem, leftHandItem, equippedBackpack, droppedWorldItems]);

  // Libera o cursor do mouse automaticamente ao abrir Mochila, Baú, Placa ou Configurações
  useEffect(() => {
    if (isMochilaOpen || isChestOpen || isSettingsOpen || activeSign !== null) {
      if (document.pointerLockElement) {
        document.exitPointerLock();
      }
    }
  }, [isMochilaOpen, isChestOpen, isSettingsOpen, activeSign]);

  // Expiração automática dos itens dropados após 30 segundos no chão
  useEffect(() => {
    if (droppedWorldItems.length === 0) {
      setNearbyDrop(null);
      return;
    }
    const timerId = window.setInterval(() => {
      const now = Date.now();
      const expired = droppedWorldItemsRef.current.filter((d) => now >= d.expiresAt);
      if (expired.length > 0) {
        expired.forEach((d) => collectedDropIdsRef.current.add(d.id));
        const active = droppedWorldItemsRef.current.filter((d) => now < d.expiresAt);
        droppedWorldItemsRef.current = active;
        setDroppedWorldItems(active);
        const names = expired.map((e) => e.item.name).join(', ');
        setInteractionMsg(`⌛ Item perdido após 30 segundos sem ser pego: ${names}.`);
      }
    }, 500);
    return () => window.clearInterval(timerId);
  }, [droppedWorldItems.length]);

  // Helper para compactar itens nos slots 1..6 caso a mochila seja removida
  const compactItemsToBaseSlots = (items: GameItem[], limit: number = 6): GameItem[] => {
    const used = new Set<number>();
    const result: GameItem[] = [];
    // Primeiro mantém os que já estão dentro de 1..limit
    for (const it of items) {
      if (it.slotNumber >= 1 && it.slotNumber <= limit && !used.has(it.slotNumber)) {
        used.add(it.slotNumber);
        result.push(it);
      }
    }
    // Realoca os que estavam fora de 1..limit para os primeiros slots livres de 1..limit
    for (const it of items) {
      if (it.slotNumber < 1 || it.slotNumber > limit || result.every((r) => r.id !== it.id)) {
        let s = 1;
        while (used.has(s) && s <= limit) s++;
        used.add(s);
        result.push({ ...it, slotNumber: s });
      }
    }
    return result;
  };

  // Helper para achar slot livre no inventário (1 até maxLimit)
  const getNextFreeBackpackSlot = (inv: GameItem[], maxLimit: number = maxBackpackSlots) => {
    const used = new Set(inv.map((i) => i.slotNumber));
    let slot = 1;
    while (used.has(slot) && slot <= maxLimit) slot++;
    return slot <= maxLimit ? slot : maxLimit;
  };

  // Dropar item no mundo 3D na frente do jogador (flutua por 30 segundos)
  const dropItemAtPlayer = (itemToDrop: GameItem) => {
    const yaw = gameStateRef.current.cameraYaw;
    const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)).normalize();
    const pPos = gameStateRef.current.playerPos;
    const dropPos = new THREE.Vector3(
      pPos.x + forward.x * 1.5,
      0.35,
      pPos.z + forward.z * 1.5
    );

    const now = Date.now();
    const newDrop: DroppedWorldItem = {
      id: `drop-${itemToDrop.id}-${now}-${Math.random().toString(36).slice(2, 6)}`,
      item: { ...itemToDrop },
      x: dropPos.x,
      y: dropPos.y,
      z: dropPos.z,
      createdAt: now,
      expiresAt: now + 30000, // 30 segundos!
    };

    const nextDrops = [...droppedWorldItemsRef.current, newDrop];
    droppedWorldItemsRef.current = nextDrops;
    setDroppedWorldItems(nextDrops);
    playSfx('click');
    setInteractionMsg(`📦 "${itemToDrop.name}" dropado no chão! Flutuará por 30 segundos. Pressione [E] para recolher.`);
  };

  // Recolher item dropado do chão com a tecla E (apenas UMA vez; vai para mochila se a barra estiver cheia)
  const collectDroppedItem = (dropId: string) => {
    // Impede coleta duplicada
    if (collectedDropIdsRef.current.has(dropId)) return;

    const drop = droppedWorldItemsRef.current.find((d) => d.id === dropId);
    if (!drop) return;

    if (Date.now() >= drop.expiresAt) {
      collectedDropIdsRef.current.add(dropId);
      const filtered = droppedWorldItemsRef.current.filter((d) => d.id !== dropId);
      droppedWorldItemsRef.current = filtered;
      setDroppedWorldItems(filtered);
      setNearbyDrop(null);
      setInteractionMsg(`⌛ "${drop.item.name}" expirou após 30 segundos no chão.`);
      return;
    }

    // Verifica ocupação da barra de ferramentas (slots 1 a 8)
    const usedHotbarSlots = new Set<number>();
    if (equippedRight && equippedRight.slotNumber >= 1 && equippedRight.slotNumber <= 8) {
      usedHotbarSlots.add(equippedRight.slotNumber);
    }
    if (equippedLeft && equippedLeft.slotNumber >= 1 && equippedLeft.slotNumber <= 8) {
      usedHotbarSlots.add(equippedLeft.slotNumber);
    }
    inventory.forEach((i) => {
      if (i.slotNumber >= 1 && i.slotNumber <= 8) {
        usedHotbarSlots.add(i.slotNumber);
      }
    });

    let freeHotbarSlot: number | null = null;
    for (let s = 1; s <= 8; s++) {
      if (!usedHotbarSlots.has(s)) {
        freeHotbarSlot = s;
        break;
      }
    }
    const isHotbarFull = freeHotbarSlot === null;

    const markCollected = () => {
      collectedDropIdsRef.current.add(dropId);
      const nextDrops = droppedWorldItemsRef.current.filter((d) => d.id !== dropId);
      droppedWorldItemsRef.current = nextDrops;
      setDroppedWorldItems(nextDrops);
      setNearbyDrop(null);
    };

    // 1. Se a barra de ferramentas NÃO estiver cheia e a mão direita estiver vazia (e compatível)
    if (
      !isHotbarFull &&
      !equippedRight &&
      (drop.item.allowedHand === 'right_only' || drop.item.allowedHand === 'both')
    ) {
      const targetHotbarSlot =
        drop.item.slotNumber >= 1 && drop.item.slotNumber <= 8 && !usedHotbarSlots.has(drop.item.slotNumber)
          ? drop.item.slotNumber
          : freeHotbarSlot!;
      markCollected();
      setEquippedRight({ ...drop.item, slotNumber: targetHotbarSlot });
      playSfx('harvest');
      setInteractionMsg(`✋ Pegou "${drop.item.name}" do chão na Mão Direita (Atalho #${targetHotbarSlot})!`);
      return;
    }

    // 2. Se a barra de ferramentas NÃO estiver cheia e a mão esquerda estiver vazia (e compatível)
    if (!isHotbarFull && !equippedLeft && drop.item.allowedHand === 'left_only') {
      const targetHotbarSlot =
        drop.item.slotNumber >= 1 && drop.item.slotNumber <= 8 && !usedHotbarSlots.has(drop.item.slotNumber)
          ? drop.item.slotNumber
          : freeHotbarSlot!;
      markCollected();
      setEquippedLeft({ ...drop.item, slotNumber: targetHotbarSlot });
      playSfx('harvest');
      setInteractionMsg(`🛡️ Pegou "${drop.item.name}" do chão na Mão Esquerda (Atalho #${targetHotbarSlot})!`);
      return;
    }

    // 3. Tenta empilhar em slot já existente no inventário (caso empilhável e caiba no máx 24)
    const isStackable =
      drop.item.category === 'Colheita' ||
      drop.item.category === 'Semente' ||
      drop.item.category === 'Consumível' ||
      drop.item.category === 'Iluminação';

    if (isStackable) {
      const existingIdx = inventory.findIndex(
        (i) => i.name === drop.item.name && i.count + drop.item.count <= 24
      );
      if (existingIdx !== -1) {
        markCollected();
        setInventory((prev) =>
          prev.map((it, idx) => (idx === existingIdx ? { ...it, count: it.count + drop.item.count } : it))
        );
        playSfx('harvest');
        setInteractionMsg(`🎒 "${drop.item.name}" (x${drop.item.count}) empilhado no inventário!`);
        return;
      }
    }

    // 4. Verifica se há espaço no inventário (sem modificar maxBackpackSlots!)
    if (inventory.length >= maxBackpackSlots) {
      setInteractionMsg(
        `⚠️ Inventário lotado! (${inventory.length}/${maxBackpackSlots} espaços). Libere espaço ou equipe uma Mochila.`
      );
      return;
    }

    // Se a barra de ferramentas estiver cheia (ou for armadura/mochila), vai direto para os slots da mochila (9..18)
    const usedInvSlots = new Set(inventory.map((i) => i.slotNumber));
    let targetSlot: number | null = null;

    if (isHotbarFull || drop.item.category === 'Armadura' || drop.item.category === 'Mochila') {
      for (let s = 9; s <= maxBackpackSlots; s++) {
        if (!usedInvSlots.has(s)) {
          targetSlot = s;
          break;
        }
      }
    }

    // Caso ainda não tenha achado slot > 8 (ou barra de ferramentas não cheia), usa o primeiro livre dentro do limite
    if (targetSlot === null) {
      if (!isHotbarFull && freeHotbarSlot !== null && freeHotbarSlot <= maxBackpackSlots && !usedInvSlots.has(freeHotbarSlot)) {
        targetSlot = freeHotbarSlot;
      } else {
        for (let s = 1; s <= maxBackpackSlots; s++) {
          if (!usedInvSlots.has(s)) {
            targetSlot = s;
            break;
          }
        }
      }
    }

    if (targetSlot === null) {
      setInteractionMsg(`⚠️ Inventário lotado! (${inventory.length}/${maxBackpackSlots} espaços).`);
      return;
    }

    markCollected();
    setInventory((prev) => [...prev, { ...drop.item, slotNumber: targetSlot! }]);
    playSfx('harvest');
    if (isHotbarFull) {
      setInteractionMsg(
        `🎒 Barra de ferramentas cheia! "${drop.item.name}" foi direto para a mochila (Slot #${targetSlot}).`
      );
    } else {
      setInteractionMsg(`🎒 Pegou "${drop.item.name}" do chão e guardou no slot #${targetSlot} do inventário!`);
    }
  };

  // Descartar/Dropar item arrastando para fora do inventário
  const handleDropOutside = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverTarget(null);
    const itemId = e.dataTransfer.getData('text/plain') || draggedItemId;
    if (!itemId) return;

    if (equippedRight?.id === itemId) {
      dropItemAtPlayer(equippedRight);
      setEquippedRight(null);
      return;
    }
    if (equippedLeft?.id === itemId) {
      dropItemAtPlayer(equippedLeft);
      setEquippedLeft(null);
      return;
    }
    if (equippedHead?.id === itemId) {
      dropItemAtPlayer(equippedHead);
      setEquippedHead(null);
      return;
    }
    if (equippedChest?.id === itemId) {
      dropItemAtPlayer(equippedChest);
      setEquippedChest(null);
      return;
    }
    if (equippedLegs?.id === itemId) {
      dropItemAtPlayer(equippedLegs);
      setEquippedLegs(null);
      return;
    }
    if (equippedBoots?.id === itemId) {
      dropItemAtPlayer(equippedBoots);
      setEquippedBoots(null);
      return;
    }
    if (equippedBackpack?.id === itemId) {
      if (inventory.length > 6) {
        setInteractionMsg(
          `⚠️ Você tem ${inventory.length} itens no inventário. Deixe no máximo 6 itens para dropar a mochila (capacidade sem mochila: 6 espaços).`
        );
        return;
      }
      dropItemAtPlayer(equippedBackpack);
      setEquippedBackpack(null);
      setInventory((prev) => compactItemsToBaseSlots(prev, 6));
      return;
    }

    const invItem = inventory.find((i) => i.id === itemId);
    if (invItem) {
      dropItemAtPlayer(invItem);
      setInventory((prev) => prev.filter((i) => i.id !== itemId));
    }
  };

  // EQUIPAR / DESEQUIPAR: Itens em uso saem da mochila geral e ficam no personagem.
  // Ao desequipar, voltam para a mochila!
  const equipToRightHand = (itemId: string) => {
    const item = inventory.find((i) => i.id === itemId);
    if (!item) return;

    if (item.allowedHand === 'left_only') {
      setInteractionMsg(`⚠️ O item "${item.name}" não pode ir na mão direita! A mão esquerda é reservada para ele.`);
      return;
    }
    if (item.category === 'Armadura' || item.category === 'Mochila') {
      setInteractionMsg(`⚠️ "${item.name}" é um equipamento vestível, use nos slots corporais correspondentes.`);
      return;
    }

    setInventory((prev) => {
      let next = prev.filter((i) => i.id !== item.id);
      if (equippedRight) {
        next.push({ ...equippedRight, slotNumber: item.slotNumber });
      }
      return next;
    });

    setEquippedRight(item);
    playSfx('equip');
    setInteractionMsg(`⚔️ ${item.name} (${item.icon}) equipado na Mão Direita [LMB]. O item saiu da mochila e está em uso!`);
  };

  const unequipFromRightHand = () => {
    if (!equippedRight) return;
    if (inventory.length >= maxBackpackSlots) {
      setInteractionMsg(`⚠️ Inventário lotado (${inventory.length}/${maxBackpackSlots})! Não há slots livres para guardar o item.`);
      return;
    }
    const itemToReturn = { ...equippedRight };
    setInventory((prev) => {
      const freeSlot = getNextFreeBackpackSlot(prev, maxBackpackSlots);
      return [...prev, { ...itemToReturn, slotNumber: freeSlot }];
    });
    setEquippedRight(null);
    playSfx('equip');
    setInteractionMsg(`🎒 ${itemToReturn.name} retirado da mão e guardado no inventário.`);
  };

  const equipToLeftHand = (itemId: string) => {
    const item = inventory.find((i) => i.id === itemId);
    if (!item) return;

    const isAllowedInLeft =
      item.id === 'item-sementes' ||
      item.id === 'item-escudo' ||
      item.id === 'item-lanterna' ||
      item.id === 'item-tocha' ||
      item.id === 'item-comida';

    if (!isAllowedInLeft) {
      setInteractionMsg(
        `⚠️ A mão esquerda aceita apenas sementes, escudos, tochas/lanternas e comidas/bebidas! "${item.name}" pertence à mão direita.`
      );
      return;
    }

    setInventory((prev) => {
      let next = prev.filter((i) => i.id !== item.id);
      if (equippedLeft) {
        next.push({ ...equippedLeft, slotNumber: item.slotNumber });
      }
      return next;
    });

    setEquippedLeft(item);
    playSfx('equip');
    setInteractionMsg(`🛡️ ${item.name} (${item.icon}) equipado na Mão Esquerda [RMB]. O item saiu da mochila e está em uso!`);
  };

  const unequipFromLeftHand = () => {
    if (!equippedLeft) return;
    if (inventory.length >= maxBackpackSlots) {
      setInteractionMsg(`⚠️ Inventário lotado (${inventory.length}/${maxBackpackSlots})! Não há slots livres para guardar o item.`);
      return;
    }
    const itemToReturn = { ...equippedLeft };
    setInventory((prev) => {
      const freeSlot = getNextFreeBackpackSlot(prev, maxBackpackSlots);
      return [...prev, { ...itemToReturn, slotNumber: freeSlot }];
    });
    setEquippedLeft(null);
    playSfx('equip');
    setInteractionMsg(`🎒 ${itemToReturn.name} retirado da mão esquerda e guardado no inventário.`);
  };

  const equipArmorHead = (armorId: string) => {
    const item = inventory.find((i) => i.id === armorId);
    if (!item || item.allowedHand !== 'armor_head') return;

    setInventory((prev) => {
      let next = prev.filter((i) => i.id !== item.id);
      if (equippedHead) {
        next.push({ ...equippedHead, slotNumber: item.slotNumber });
      }
      return next;
    });
    setEquippedHead(item);
    playSfx('equip');
    setInteractionMsg(`👒 ${item.name} equipado na Cabeça!`);
  };

  const unequipArmorHead = () => {
    if (!equippedHead) return;
    if (inventory.length >= maxBackpackSlots) {
      setInteractionMsg(`⚠️ Inventário lotado (${inventory.length}/${maxBackpackSlots}) para desequipar o capacete.`);
      return;
    }
    const itemToReturn = { ...equippedHead };
    setInventory((prev) => [...prev, { ...itemToReturn, slotNumber: getNextFreeBackpackSlot(prev, maxBackpackSlots) }]);
    setEquippedHead(null);
    playSfx('equip');
    setInteractionMsg(`🎒 ${itemToReturn.name} guardado de volta na mochila.`);
  };

  const equipArmorChest = (armorId: string) => {
    const item = inventory.find((i) => i.id === armorId);
    if (!item || item.allowedHand !== 'armor_chest') return;

    setInventory((prev) => {
      let next = prev.filter((i) => i.id !== item.id);
      if (equippedChest) {
        next.push({ ...equippedChest, slotNumber: item.slotNumber });
      }
      return next;
    });
    setEquippedChest(item);
    playSfx('equip');
    setInteractionMsg(`👕 ${item.name} equipado no Torso!`);
  };

  const unequipArmorChest = () => {
    if (!equippedChest) return;
    if (inventory.length >= maxBackpackSlots) {
      setInteractionMsg(`⚠️ Inventário lotado (${inventory.length}/${maxBackpackSlots}) para desequipar a camisa.`);
      return;
    }
    const itemToReturn = { ...equippedChest };
    setInventory((prev) => [...prev, { ...itemToReturn, slotNumber: getNextFreeBackpackSlot(prev, maxBackpackSlots) }]);
    setEquippedChest(null);
    playSfx('equip');
    setInteractionMsg(`🎒 ${itemToReturn.name} guardado de volta na mochila.`);
  };

  const equipArmorLegs = (armorId: string) => {
    const item = inventory.find((i) => i.id === armorId);
    if (!item || item.allowedHand !== 'armor_legs') return;

    setInventory((prev) => {
      let next = prev.filter((i) => i.id !== item.id);
      if (equippedLegs) {
        next.push({ ...equippedLegs, slotNumber: item.slotNumber });
      }
      return next;
    });
    setEquippedLegs(item);
    playSfx('equip');
    setInteractionMsg(`👖 ${item.name} equipado nas Pernas!`);
  };

  const unequipArmorLegs = () => {
    if (!equippedLegs) return;
    if (inventory.length >= maxBackpackSlots) {
      setInteractionMsg(`⚠️ Inventário lotado (${inventory.length}/${maxBackpackSlots}) para desequipar a calça.`);
      return;
    }
    const itemToReturn = { ...equippedLegs };
    setInventory((prev) => [...prev, { ...itemToReturn, slotNumber: getNextFreeBackpackSlot(prev, maxBackpackSlots) }]);
    setEquippedLegs(null);
    playSfx('equip');
    setInteractionMsg(`🎒 ${itemToReturn.name} guardado de volta na mochila.`);
  };

  const equipArmorBoots = (armorId: string) => {
    const item = inventory.find((i) => i.id === armorId);
    if (!item || item.allowedHand !== 'armor_boots') return;

    setInventory((prev) => {
      let next = prev.filter((i) => i.id !== item.id);
      if (equippedBoots) {
        next.push({ ...equippedBoots, slotNumber: item.slotNumber });
      }
      return next;
    });
    setEquippedBoots(item);
    playSfx('equip');
    setInteractionMsg(`🥾 ${item.name} equipado nos Pés!`);
  };

  const unequipArmorBoots = () => {
    if (!equippedBoots) return;
    if (inventory.length >= maxBackpackSlots) {
      setInteractionMsg(`⚠️ Inventário lotado (${inventory.length}/${maxBackpackSlots}) para desequipar as botinas.`);
      return;
    }
    const itemToReturn = { ...equippedBoots };
    setInventory((prev) => [...prev, { ...itemToReturn, slotNumber: getNextFreeBackpackSlot(prev, maxBackpackSlots) }]);
    setEquippedBoots(null);
    playSfx('equip');
    setInteractionMsg(`🎒 ${itemToReturn.name} guardado de volta na mochila.`);
  };

  // Espaço da Mochila: equipar e desequipar (+12 espaços de inventário)
  const equipBackpack = (backpackId: string) => {
    const item = inventory.find((i) => i.id === backpackId);
    if (!item || item.allowedHand !== 'backpack') return;

    setInventory((prev) => {
      let next = prev.filter((i) => i.id !== item.id);
      if (equippedBackpack) {
        next.push({ ...equippedBackpack, slotNumber: item.slotNumber });
      }
      return next;
    });
    setEquippedBackpack(item);
    playSfx('equip');
    setInteractionMsg(`🎒 ${item.name} equipada! Espaço expandido com sucesso: +12 slots livres (Total: 18 espaços)!`);
  };

  const unequipBackpack = () => {
    if (!equippedBackpack) return;
    // Sem mochila, o jogador terá apenas 6 espaços livres.
    if (inventory.length > 5) {
      setInteractionMsg(
        `⚠️ Inventário muito cheio para retirar a mochila! Você tem ${inventory.length} itens. Deixe no máximo 5 itens para guardá-la (capacidade sem mochila: 6 espaços).`
      );
      return;
    }
    const itemToReturn = { ...equippedBackpack };
    setInventory((prev) => {
      const compacted = compactItemsToBaseSlots(prev, 6);
      const freeSlot = getNextFreeBackpackSlot(compacted, 6);
      return [...compacted, { ...itemToReturn, slotNumber: freeSlot }];
    });
    setEquippedBackpack(null);
    playSfx('equip');
    setInteractionMsg(`🎒 Mochila desequipada e guardada. Sua capacidade agora é de 6 espaços básicos.`);
  };

  // Drag and Drop handlers for inventory
  const handleDragStart = (e: React.DragEvent, itemId: string) => {
    setDraggedItemId(itemId);
    e.dataTransfer.setData('text/plain', itemId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggedItemId(null);
    setDragOverTarget(null);
  };

  const handleDragOver = (e: React.DragEvent, targetSlot: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverTarget !== targetSlot) {
      setDragOverTarget(targetSlot);
    }
  };

  const handleDragLeave = (e: React.DragEvent, targetSlot: string) => {
    e.preventDefault();
    if (dragOverTarget === targetSlot) {
      setDragOverTarget(null);
    }
  };

  const handleDropOnSlot = (e: React.DragEvent, targetSlot: string) => {
    e.preventDefault();
    setDragOverTarget(null);
    const itemId = e.dataTransfer.getData('text/plain') || draggedItemId;
    if (!itemId) return;

    if (targetSlot === 'right_hand') {
      equipToRightHand(itemId);
      return;
    }
    if (targetSlot === 'left_hand') {
      equipToLeftHand(itemId);
      return;
    }
    if (targetSlot === 'armor_head') {
      equipArmorHead(itemId);
      return;
    }
    if (targetSlot === 'armor_chest') {
      equipArmorChest(itemId);
      return;
    }
    if (targetSlot === 'armor_legs') {
      equipArmorLegs(itemId);
      return;
    }
    if (targetSlot === 'armor_boots') {
      equipArmorBoots(itemId);
      return;
    }
    if (targetSlot === 'backpack') {
      equipBackpack(itemId);
      return;
    }
  };

  // Reorganização livre da mochila com troca (swap) e desequipar diretamente no slot alvo
  const handleDropOnMochilaSlot = (e: React.DragEvent, targetSlotNumber: number) => {
    e.preventDefault();
    setDragOverTarget(null);
    const itemId = e.dataTransfer.getData('text/plain') || draggedItemId;
    if (!itemId) return;

    if (targetSlotNumber > maxBackpackSlots) {
      setInteractionMsg('🔒 Este slot requer uma Mochila equipada (+12 espaços)! Equipe a mochila no slot correspondente.');
      return;
    }

    // Se veio de um slot de equipamento:
    if (equippedRight?.id === itemId) {
      const itemToReturn = { ...equippedRight, slotNumber: targetSlotNumber };
      setInventory((prev) => {
        const existingAtTarget = prev.find((i) => i.slotNumber === targetSlotNumber);
        if (existingAtTarget) {
          const free = getNextFreeBackpackSlot(prev.filter((i) => i.id !== existingAtTarget.id), maxBackpackSlots);
          return [...prev.filter((i) => i.id !== existingAtTarget.id), { ...existingAtTarget, slotNumber: free }, itemToReturn];
        }
        return [...prev, itemToReturn];
      });
      setEquippedRight(null);
      playSfx('equip');
      setInteractionMsg(`🎒 ${itemToReturn.name} guardado no slot #${targetSlotNumber}.`);
      return;
    }
    if (equippedLeft?.id === itemId) {
      const itemToReturn = { ...equippedLeft, slotNumber: targetSlotNumber };
      setInventory((prev) => {
        const existingAtTarget = prev.find((i) => i.slotNumber === targetSlotNumber);
        if (existingAtTarget) {
          const free = getNextFreeBackpackSlot(prev.filter((i) => i.id !== existingAtTarget.id), maxBackpackSlots);
          return [...prev.filter((i) => i.id !== existingAtTarget.id), { ...existingAtTarget, slotNumber: free }, itemToReturn];
        }
        return [...prev, itemToReturn];
      });
      setEquippedLeft(null);
      playSfx('equip');
      setInteractionMsg(`🎒 ${itemToReturn.name} guardado no slot #${targetSlotNumber}.`);
      return;
    }
    if (equippedHead?.id === itemId) {
      const itemToReturn = { ...equippedHead, slotNumber: targetSlotNumber };
      setInventory((prev) => {
        const existingAtTarget = prev.find((i) => i.slotNumber === targetSlotNumber);
        if (existingAtTarget) {
          const free = getNextFreeBackpackSlot(prev.filter((i) => i.id !== existingAtTarget.id), maxBackpackSlots);
          return [...prev.filter((i) => i.id !== existingAtTarget.id), { ...existingAtTarget, slotNumber: free }, itemToReturn];
        }
        return [...prev, itemToReturn];
      });
      setEquippedHead(null);
      playSfx('equip');
      setInteractionMsg(`🎒 ${itemToReturn.name} guardado no slot #${targetSlotNumber}.`);
      return;
    }
    if (equippedChest?.id === itemId) {
      const itemToReturn = { ...equippedChest, slotNumber: targetSlotNumber };
      setInventory((prev) => {
        const existingAtTarget = prev.find((i) => i.slotNumber === targetSlotNumber);
        if (existingAtTarget) {
          const free = getNextFreeBackpackSlot(prev.filter((i) => i.id !== existingAtTarget.id), maxBackpackSlots);
          return [...prev.filter((i) => i.id !== existingAtTarget.id), { ...existingAtTarget, slotNumber: free }, itemToReturn];
        }
        return [...prev, itemToReturn];
      });
      setEquippedChest(null);
      playSfx('equip');
      setInteractionMsg(`🎒 ${itemToReturn.name} guardado no slot #${targetSlotNumber}.`);
      return;
    }
    if (equippedLegs?.id === itemId) {
      const itemToReturn = { ...equippedLegs, slotNumber: targetSlotNumber };
      setInventory((prev) => {
        const existingAtTarget = prev.find((i) => i.slotNumber === targetSlotNumber);
        if (existingAtTarget) {
          const free = getNextFreeBackpackSlot(prev.filter((i) => i.id !== existingAtTarget.id), maxBackpackSlots);
          return [...prev.filter((i) => i.id !== existingAtTarget.id), { ...existingAtTarget, slotNumber: free }, itemToReturn];
        }
        return [...prev, itemToReturn];
      });
      setEquippedLegs(null);
      playSfx('equip');
      setInteractionMsg(`🎒 ${itemToReturn.name} guardado no slot #${targetSlotNumber}.`);
      return;
    }
    if (equippedBoots?.id === itemId) {
      const itemToReturn = { ...equippedBoots, slotNumber: targetSlotNumber };
      setInventory((prev) => {
        const existingAtTarget = prev.find((i) => i.slotNumber === targetSlotNumber);
        if (existingAtTarget) {
          const free = getNextFreeBackpackSlot(prev.filter((i) => i.id !== existingAtTarget.id), maxBackpackSlots);
          return [...prev.filter((i) => i.id !== existingAtTarget.id), { ...existingAtTarget, slotNumber: free }, itemToReturn];
        }
        return [...prev, itemToReturn];
      });
      setEquippedBoots(null);
      playSfx('equip');
      setInteractionMsg(`🎒 ${itemToReturn.name} guardado no slot #${targetSlotNumber}.`);
      return;
    }
    if (equippedBackpack?.id === itemId) {
      if (inventory.length > 5) {
        setInteractionMsg('⚠️ Esvazie o inventário para no máximo 5 itens antes de desequipar a mochila!');
        return;
      }
      const itemToReturn = { ...equippedBackpack };
      setInventory((prev) => {
        const compacted = compactItemsToBaseSlots(prev, 6);
        const preferredValid =
          targetSlotNumber <= 6 && !compacted.some((i) => i.slotNumber === targetSlotNumber)
            ? targetSlotNumber
            : getNextFreeBackpackSlot(compacted, 6);
        return [...compacted, { ...itemToReturn, slotNumber: preferredValid }];
      });
      setEquippedBackpack(null);
      playSfx('equip');
      setInteractionMsg('🎒 Mochila desequipada! Sua capacidade voltou para 6 espaços básicos.');
      return;
    }

    // Reorganização livre dentro do inventário (troca / swap de slots):
    setInventory((prev) => {
      const draggedItem = prev.find((i) => i.id === itemId);
      if (!draggedItem) return prev;
      const targetItem = prev.find((i) => i.slotNumber === targetSlotNumber);
      if (!targetItem) {
        return prev.map((i) => (i.id === itemId ? { ...i, slotNumber: targetSlotNumber } : i));
      } else {
        const oldSlot = draggedItem.slotNumber;
        return prev.map((i) => {
          if (i.id === draggedItem.id) return { ...i, slotNumber: targetSlotNumber };
          if (i.id === targetItem.id) return { ...i, slotNumber: oldSlot };
          return i;
        });
      }
    });
    playSfx('click');
    setInteractionMsg(`🔄 Item movido para o slot #${targetSlotNumber}!`);
  };

  // Consume Food
  const eatFood = () => {
    // 1. Verifica na mão esquerda
    if (equippedLeft?.id === 'item-comida') {
      setStamina((st) => Math.min(250, st + 45));
      setHealth((hp) => Math.min(100, hp + 15));
      playSfx('harvest');
      if (equippedLeft.count > 1) {
        setEquippedLeft({ ...equippedLeft, count: equippedLeft.count - 1 });
      } else {
        setEquippedLeft(null);
      }
      setInteractionMsg('🧀 Você comeu um delicioso Pão de Queijo da mão esquerda! (+45 Estamina e +15 Vida)');
      return;
    }

    // 2. Verifica na mochila
    const food = inventory.find((i) => i.id === 'item-comida');
    if (food && food.count > 0) {
      setStamina((st) => Math.min(250, st + 45));
      setHealth((hp) => Math.min(100, hp + 15));
      playSfx('harvest');
      setInventory((prev) =>
        prev
          .map((it) => (it.id === 'item-comida' ? { ...it, count: it.count - 1 } : it))
          .filter((it) => it.count > 0)
      );
      setInteractionMsg('🧀 Você comeu um delicioso Pão de Queijo! (+45 Estamina e +15 Vida restauradas)');
    } else {
      setInteractionMsg('⚠️ Você não tem mais comida para consumir.');
    }
  };

  // Modificação da barra de ferramentas via arrasto com o mouse
  const handleDropOnHotbar = (e: React.DragEvent, targetSlotNumber: number) => {
    e.preventDefault();
    setDragOverTarget(null);
    const itemId = e.dataTransfer.getData('text/plain') || draggedItemId;
    if (!itemId) return;

    // Se estiver equipado
    if (equippedRight?.id === itemId) {
      setEquippedRight({ ...equippedRight, slotNumber: targetSlotNumber });
      playSfx('equip');
      setInteractionMsg(`🔄 Atalho #${targetSlotNumber} da barra atribuído a "${equippedRight.name}"!`);
      return;
    }
    if (equippedLeft?.id === itemId) {
      setEquippedLeft({ ...equippedLeft, slotNumber: targetSlotNumber });
      playSfx('equip');
      setInteractionMsg(`🔄 Atalho #${targetSlotNumber} da barra atribuído a "${equippedLeft.name}"!`);
      return;
    }

    // Se estiver na mochila
    setInventory((prev) => {
      const draggedItem = prev.find((i) => i.id === itemId);
      if (!draggedItem) return prev;

      const currentItemInHotbar = prev.find((i) => i.slotNumber === targetSlotNumber);
      if (draggedItem.id === currentItemInHotbar?.id) return prev;

      const oldSlotNumber = draggedItem.slotNumber;

      return prev.map((item) => {
        if (item.id === draggedItem.id) {
          return { ...item, slotNumber: targetSlotNumber };
        }
        if (currentItemInHotbar && item.id === currentItemInHotbar.id) {
          return { ...item, slotNumber: oldSlotNumber };
        }
        return item;
      });
    });

    playSfx('equip');
    setInteractionMsg(`🔄 Atalho #${targetSlotNumber} da barra de ferramentas atualizado!`);
  };

  // Colheita de Milho: Máximo de 24 milhos por slot na mochila
  const harvestCorn = () => {
    setInventory((prev) => {
      let added = false;
      const next = prev.map((item) => {
        if (!added && item.name === 'Milho Crioulo' && item.count < 24) {
          added = true;
          return { ...item, count: item.count + 1 };
        }
        return item;
      });

      if (added) {
        playSfx('harvest');
        setInteractionMsg('🌽 Espiga de Milho Crioulo colhida e guardada na mochila (máx 24/slot)!');
        return next;
      }

      if (prev.length < maxBackpackSlots) {
        const freeSlot = getNextFreeBackpackSlot(prev, maxBackpackSlots);
        const newCorn: GameItem = {
          id: `item-milho-${Date.now()}`,
          name: 'Milho Crioulo',
          slotNumber: freeSlot,
          icon: '🌽',
          count: 1,
          weightKg: 0.2,
          allowedHand: 'both',
          category: 'Colheita',
          description: 'Espiga de milho crioulo recém-colhida. Pilha máxima na mochila: 24.',
        };
        playSfx('harvest');
        setInteractionMsg(`🌽 Novo lote de Milho Crioulo iniciado no slot #${freeSlot} da mochila (1/24)!`);
        return [...prev, newCorn];
      }

      setInteractionMsg('⚠️ Mochila cheia! Limite de 24 milhos por slot atingido. Guarde sua colheita no Baú da Fazenda.');
      return prev;
    });
  };

  // Transferir quantidade específica de item da Mochila para o Baú
  const storeQuantityInChest = (itemId: string, amount: number) => {
    const item = inventory.find((i) => i.id === itemId);
    if (!item) return;

    const qty = Math.max(1, Math.min(item.count, amount));

    setChestItems((prevChest) => {
      let countToStore = qty;
      const nextChest = [...prevChest];

      for (let i = 0; i < nextChest.length; i++) {
        if (nextChest[i].name === item.name && nextChest[i].count < 48) {
          const space = 48 - nextChest[i].count;
          const add = Math.min(space, countToStore);
          nextChest[i] = { ...nextChest[i], count: nextChest[i].count + add };
          countToStore -= add;
          if (countToStore <= 0) break;
        }
      }

      while (countToStore > 0) {
        if (nextChest.length >= 24) {
          setInteractionMsg('⚠️ Baú da fazenda completamente lotado!');
          break;
        }
        const usedSlots = new Set(nextChest.map((c) => c.slotNumber));
        let freeSlot = 1;
        while (usedSlots.has(freeSlot)) freeSlot++;

        const chunk = Math.min(48, countToStore);
        nextChest.push({
          id: `chest-${item.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}-${freeSlot}`,
          name: item.name,
          slotNumber: freeSlot,
          icon: item.icon,
          count: chunk,
          weightKg: item.weightKg,
          allowedHand: item.allowedHand,
          category: item.category,
          description: item.description,
        });
        countToStore -= chunk;
      }

      return nextChest;
    });

    setInventory((prev) =>
      prev
        .map((i) => (i.id === itemId ? { ...i, count: i.count - qty } : i))
        .filter((i) => i.count > 0)
    );

    playSfx('equip');
    setInteractionMsg(`📦 Guardado x${qty} "${item.name}" no Baú da Fazenda (máx 48 por slot)!`);
  };

  // Guardar Todos os Itens da Mochila no Baú
  const storeAllInChest = () => {
    if (inventory.length === 0) {
      setInteractionMsg('⚠️ Sua mochila já está vazia.');
      return;
    }

    setChestItems((prevChest) => {
      let nextChest = [...prevChest];
      const remainingInv: GameItem[] = [];

      for (const item of inventory) {
        let countToStore = item.count;

        for (let i = 0; i < nextChest.length; i++) {
          if (nextChest[i].name === item.name && nextChest[i].count < 48) {
            const space = 48 - nextChest[i].count;
            const add = Math.min(space, countToStore);
            nextChest[i] = { ...nextChest[i], count: nextChest[i].count + add };
            countToStore -= add;
            if (countToStore <= 0) break;
          }
        }

        while (countToStore > 0 && nextChest.length < 24) {
          const usedSlots = new Set(nextChest.map((c) => c.slotNumber));
          let freeSlot = 1;
          while (usedSlots.has(freeSlot)) freeSlot++;

          const chunk = Math.min(48, countToStore);
          nextChest.push({
            id: `chest-${item.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}-${freeSlot}`,
            name: item.name,
            slotNumber: freeSlot,
            icon: item.icon,
            count: chunk,
            weightKg: item.weightKg,
            allowedHand: item.allowedHand,
            category: item.category,
            description: item.description,
          });
          countToStore -= chunk;
        }

        if (countToStore > 0) {
          remainingInv.push({ ...item, count: countToStore });
        }
      }

      setInventory(remainingInv);
      playSfx('equip');
      setInteractionMsg('📦 Todos os itens possíveis foram guardados no Baú da Fazenda!');
      return nextChest;
    });
  };

  // Pegar quantidade específica do Baú para a Mochila (máx 24 por slot na mochila)
  const takeQuantityFromChest = (chestItemId: string, amount: number) => {
    const chestItem = chestItems.find((i) => i.id === chestItemId);
    if (!chestItem) return;

    const qty = Math.max(1, Math.min(chestItem.count, amount));

    setInventory((prevInv) => {
      let countToTransfer = qty;
      let nextInv = [...prevInv];

      // Procura slots com o mesmo nome e count < 24
      for (let i = 0; i < nextInv.length; i++) {
        if (nextInv[i].name === chestItem.name && nextInv[i].count < 24) {
          const space = 24 - nextInv[i].count;
          const add = Math.min(space, countToTransfer);
          nextInv[i] = { ...nextInv[i], count: nextInv[i].count + add };
          countToTransfer -= add;
          if (countToTransfer <= 0) break;
        }
      }

      // Cria novos slots na mochila caso haja espaço (< maxBackpackSlots)
      while (countToTransfer > 0) {
        if (nextInv.length >= maxBackpackSlots) {
          setInteractionMsg(`⚠️ Mochila cheia! Limite de ${maxBackpackSlots} slots atingido.`);
          break;
        }
        const freeSlot = getNextFreeBackpackSlot(nextInv, maxBackpackSlots);
        const chunk = Math.min(24, countToTransfer);
        nextInv.push({
          id: `item-${chestItem.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}-${freeSlot}`,
          name: chestItem.name,
          slotNumber: freeSlot,
          icon: chestItem.icon,
          count: chunk,
          weightKg: chestItem.weightKg,
          allowedHand: chestItem.allowedHand,
          category: chestItem.category,
          description: chestItem.description,
        });
        countToTransfer -= chunk;
      }

      const transferred = qty - countToTransfer;
      if (transferred > 0) {
        setChestItems((prevChest) =>
          prevChest
            .map((c) => (c.id === chestItemId ? { ...c, count: c.count - transferred } : c))
            .filter((c) => c.count > 0)
        );
        playSfx('equip');
        setInteractionMsg(`🎒 Retirado x${transferred} "${chestItem.name}" do Baú para a Mochila!`);
      }

      return nextInv;
    });
  };

  // Pegar Todos os itens do Baú para a Mochila
  const takeAllFromChest = () => {
    if (chestItems.length === 0) {
      setInteractionMsg('⚠️ O baú já está vazio.');
      return;
    }

    setInventory((prevInv) => {
      let currentInv = [...prevInv];
      const remainingChest: GameItem[] = [];

      for (const chestItem of chestItems) {
        let countToTransfer = chestItem.count;

        for (let i = 0; i < currentInv.length; i++) {
          if (currentInv[i].name === chestItem.name && currentInv[i].count < 24) {
            const space = 24 - currentInv[i].count;
            const add = Math.min(space, countToTransfer);
            currentInv[i] = { ...currentInv[i], count: currentInv[i].count + add };
            countToTransfer -= add;
            if (countToTransfer <= 0) break;
          }
        }

        while (countToTransfer > 0 && currentInv.length < maxBackpackSlots) {
          const freeSlot = getNextFreeBackpackSlot(currentInv, maxBackpackSlots);
          const chunk = Math.min(24, countToTransfer);
          currentInv.push({
            id: `item-${chestItem.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}-${freeSlot}`,
            name: chestItem.name,
            slotNumber: freeSlot,
            icon: chestItem.icon,
            count: chunk,
            weightKg: chestItem.weightKg,
            allowedHand: chestItem.allowedHand,
            category: chestItem.category,
            description: chestItem.description,
          });
          countToTransfer -= chunk;
        }

        if (countToTransfer > 0) {
          remainingChest.push({ ...chestItem, count: countToTransfer });
        }
      }

      setChestItems(remainingChest);
      playSfx('harvest');
      if (remainingChest.length === 0) {
        setInteractionMsg('📦 Todos os itens do Baú foram transferidos com sucesso para a Mochila!');
      } else {
        setInteractionMsg('⚠️ Mochila cheia! Foram transferidos todos os itens possíveis, o excedente permaneceu no Baú.');
      }

      return currentInv;
    });
  };

  // Refs atualizadas para evitar closures obsoletas dentro do loop e listeners do Three.js
  const actionRefs = useRef({
    equippedRight,
    equippedLeft,
    inventory,
    dropItemAtPlayer,
    setEquippedRight,
    setEquippedLeft,
    collectDroppedItem,
    equipToRightHand,
    equipToLeftHand,
    unequipFromRightHand,
    unequipFromLeftHand,
    eatFood,
    harvestCorn,
  });
  actionRefs.current = {
    equippedRight,
    equippedLeft,
    inventory,
    dropItemAtPlayer,
    setEquippedRight,
    setEquippedLeft,
    collectDroppedItem,
    equipToRightHand,
    equipToLeftHand,
    unequipFromRightHand,
    unequipFromLeftHand,
    eatFood,
    harvestCorn,
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isNight ? 0x070b12 : 0xd8e8f8);
    scene.fog = new THREE.FogExp2(isNight ? 0x070b12 : 0xd8e8f8, 0.025);

    const width = container.clientWidth || 800;
    const height = 480;

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lights
    const hemiLight = new THREE.HemisphereLight(0xfff3e0, 0x3d4a36, 0.6);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xfffaed, 1.2);
    dirLight.position.set(12, 18, 10);
    dirLight.castShadow = !isSoftwareGl;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    const d = 15;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    scene.add(dirLight);

    // Ground
    const groundGeo = new THREE.PlaneGeometry(60, 60, 32, 32);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x475f32, roughness: 0.9, flatShading: true });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = !isSoftwareGl;
    scene.add(ground);

    // Dirt Path
    const pathGeo = new THREE.PlaneGeometry(3.5, 30);
    const pathMat = new THREE.MeshStandardMaterial({ color: 0xa87948, roughness: 0.95, flatShading: true });
    const dirtRoad = new THREE.Mesh(pathGeo, pathMat);
    dirtRoad.rotation.x = -Math.PI / 2;
    dirtRoad.position.set(0, 0.02, 5);
    dirtRoad.receiveShadow = !isSoftwareGl;
    scene.add(dirtRoad);

    // Farmhouse Group
    const houseGroup = new THREE.Group();
    const wallGeo = new THREE.BoxGeometry(7, 3.2, 5);
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf3ede2, roughness: 0.8, flatShading: true });
    const walls = new THREE.Mesh(wallGeo, wallMat);
    walls.position.y = 1.6;
    walls.castShadow = !isSoftwareGl;
    walls.receiveShadow = !isSoftwareGl;
    houseGroup.add(walls);

    const roofGeo = new THREE.ConeGeometry(5.2, 2.0, 4);
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xc85a32, roughness: 0.7, flatShading: true });
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.y = 4.2;
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.1, 1, 1.4);
    roof.castShadow = !isSoftwareGl;
    houseGroup.add(roof);

    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x6e4a2a, roughness: 0.85 });
    for (let i = -2.5; i <= 2.5; i += 2.5) {
      const pillarGeo = new THREE.CylinderGeometry(0.12, 0.12, 2.8, 6);
      const pillar = new THREE.Mesh(pillarGeo, pillarMat);
      pillar.position.set(i, 1.4, 3.2);
      pillar.castShadow = !isSoftwareGl;
      houseGroup.add(pillar);
    }
    const porchFloorGeo = new THREE.BoxGeometry(6.5, 0.2, 1.6);
    const porchFloor = new THREE.Mesh(porchFloorGeo, pillarMat);
    porchFloor.position.set(0, 0.1, 3.2);
    porchFloor.receiveShadow = !isSoftwareGl;
    houseGroup.add(porchFloor);

    houseGroup.position.set(-6, 0, -5);
    scene.add(houseGroup);

    // Trees
    const cedarMat = new THREE.MeshStandardMaterial({ color: 0x1f442b, roughness: 0.85, flatShading: true });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3320, roughness: 0.9, flatShading: true });

    const createCedarTree = (x: number, z: number, scale = 1) => {
      const tree = new THREE.Group();
      const trunkGeo = new THREE.CylinderGeometry(0.3 * scale, 0.45 * scale, 3 * scale, 6);
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 1.5 * scale;
      trunk.castShadow = !isSoftwareGl;
      tree.add(trunk);

      for (let i = 0; i < 3; i++) {
        const foliageGeo = new THREE.ConeGeometry((2.2 - i * 0.4) * scale, 2.5 * scale, 6);
        const foliage = new THREE.Mesh(foliageGeo, cedarMat);
        foliage.position.y = (3 + i * 1.5) * scale;
        foliage.castShadow = !isSoftwareGl;
        tree.add(foliage);
      }
      tree.position.set(x, 0, z);
      return tree;
    };

    scene.add(createCedarTree(-14, -8, 1.3));
    scene.add(createCedarTree(-16, 2, 1.1));
    scene.add(createCedarTree(12, -7, 1.4));
    scene.add(createCedarTree(15, 3, 1.2));
    scene.add(createCedarTree(14, 12, 1.0));

    // Ancient Cedar Tree with Bioluminescent Root & Carved Eye
    const ancientTree = createCedarTree(8, -12, 1.8);
    const eyeRingGeo = new THREE.TorusGeometry(0.5, 0.08, 6, 12);
    const eyeRingMat = new THREE.MeshBasicMaterial({ color: 0x38ef7d });
    const eyeRing = new THREE.Mesh(eyeRingGeo, eyeRingMat);
    eyeRing.position.set(0, 2.8, 0.9);
    eyeRing.rotation.x = 0.2;
    ancientTree.add(eyeRing);

    const rootGeo = new THREE.TorusGeometry(2.5, 0.35, 6, 16, Math.PI);
    const rootMat = new THREE.MeshStandardMaterial({ color: 0x3d2817, roughness: 0.9, flatShading: true });
    const ancientRoot = new THREE.Mesh(rootGeo, rootMat);
    ancientRoot.rotation.x = Math.PI / 2;
    ancientRoot.rotation.z = 0.4;
    ancientRoot.position.set(8, 0.2, -10);
    scene.add(ancientRoot);
    scene.add(ancientTree);

    // Garden Plots Meshes
    gameStateRef.current.plots.forEach((p) => {
      const plotGroup = new THREE.Group();
      const soilGeo = new THREE.BoxGeometry(1.6, 0.15, 1.6);
      const soilMat = new THREE.MeshStandardMaterial({
        color: p.status === 'watered' ? 0x2e1a0b : 0x5a3b20,
        roughness: 0.95,
      });
      const soil = new THREE.Mesh(soilGeo, soilMat);
      soil.position.y = 0.08;
      plotGroup.add(soil);

      if (p.status === 'planted' || p.status === 'grown') {
        const stalkHeight = p.status === 'grown' ? 1.8 : 0.7;
        const stalkGeo = new THREE.CylinderGeometry(0.05, 0.08, stalkHeight, 5);
        const stalkMat = new THREE.MeshStandardMaterial({ color: 0x5fa829, roughness: 0.8 });
        const stalk = new THREE.Mesh(stalkGeo, stalkMat);
        stalk.position.y = stalkHeight / 2 + 0.1;
        plotGroup.add(stalk);

        if (p.status === 'grown') {
          const cobGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.45, 6);
          const cobMat = new THREE.MeshStandardMaterial({ color: 0xf5b700, roughness: 0.5 });
          const cob = new THREE.Mesh(cobGeo, cobMat);
          cob.position.set(0.15, 1.2, 0.1);
          cob.rotation.z = -0.3;
          plotGroup.add(cob);
        }
      }

      plotGroup.position.set(p.x, 0, p.z);
      scene.add(plotGroup);
    });

    // Chicken "Pipoca"
    const chickenGroup = new THREE.Group();
    const chBodyGeo = new THREE.SphereGeometry(0.35, 7, 7);
    const chWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
    const chBody = new THREE.Mesh(chBodyGeo, chWhiteMat);
    chBody.position.y = 0.4;
    chickenGroup.add(chBody);
    const combGeo = new THREE.BoxGeometry(0.08, 0.15, 0.2);
    const combMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 });
    const comb = new THREE.Mesh(combGeo, combMat);
    comb.position.set(0, 0.75, 0.2);
    chickenGroup.add(comb);
    const beakGeo = new THREE.ConeGeometry(0.08, 0.18, 4);
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b });
    const beak = new THREE.Mesh(beakGeo, beakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.55, 0.45);
    chickenGroup.add(beak);

    chickenGroup.position.set(-2, 0, -2);
    scene.add(chickenGroup);

    // Baú Rústico da Fazenda (na varanda da casa)
    const chestGroup = new THREE.Group();
    const chestBaseGeo = new THREE.BoxGeometry(0.9, 0.45, 0.55);
    const chestBaseMat = new THREE.MeshStandardMaterial({ color: 0x4a2e18, roughness: 0.85 });
    const chestBase = new THREE.Mesh(chestBaseGeo, chestBaseMat);
    chestBase.position.y = 0.225;
    chestBase.castShadow = !isSoftwareGl;
    chestGroup.add(chestBase);

    // Tampa arqueada do baú
    const lidGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.9, 10, 1, false, 0, Math.PI);
    const lidMat = new THREE.MeshStandardMaterial({ color: 0x3d2513, roughness: 0.85 });
    const chestLid = new THREE.Mesh(lidGeo, lidMat);
    chestLid.rotation.z = Math.PI / 2;
    chestLid.position.set(0, 0.45, 0);
    chestLid.castShadow = !isSoftwareGl;
    chestGroup.add(chestLid);

    // Fecho e detalhes metálicos
    const ironBandGeo = new THREE.BoxGeometry(0.92, 0.47, 0.08);
    const ironBandMat = new THREE.MeshStandardMaterial({ color: 0x22262c, roughness: 0.4, metalness: 0.6 });
    const ironBand = new THREE.Mesh(ironBandGeo, ironBandMat);
    ironBand.position.y = 0.23;
    chestGroup.add(ironBand);

    const latchGeo = new THREE.BoxGeometry(0.12, 0.12, 0.08);
    const latchMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.3, metalness: 0.8 });
    const latch = new THREE.Mesh(latchGeo, latchMat);
    latch.position.set(0, 0.35, 0.28);
    chestGroup.add(latch);

    chestGroup.position.set(-3.5, 0.1, -1.8);
    scene.add(chestGroup);

    // Placa do Galinheiro (próximo à Pipoca)
    const poleGeo = new THREE.CylinderGeometry(0.05, 0.06, 1.4, 6);
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5a3d28, roughness: 0.9 });
    const signBoardGeo = new THREE.BoxGeometry(0.75, 0.4, 0.05);
    const signBoardMat = new THREE.MeshStandardMaterial({ color: 0x9b6b43, roughness: 0.85 });

    const coopSignGroup = new THREE.Group();
    const coopPole = new THREE.Mesh(poleGeo, woodMat);
    coopPole.position.y = 0.7;
    coopSignGroup.add(coopPole);
    const coopBoard = new THREE.Mesh(signBoardGeo, signBoardMat);
    coopBoard.position.set(0, 1.1, 0.03);
    coopSignGroup.add(coopBoard);
    coopSignGroup.position.set(-2.8, 0, -2.5);
    scene.add(coopSignGroup);

    // Celeiro da Fazenda e Placa do Celeiro
    const barnGroup = new THREE.Group();
    const barnWalls = new THREE.Mesh(
      new THREE.BoxGeometry(5.5, 3.4, 4.5),
      new THREE.MeshStandardMaterial({ color: 0x8b3a2b, roughness: 0.8 })
    );
    barnWalls.position.y = 1.7;
    barnWalls.castShadow = !isSoftwareGl;
    barnGroup.add(barnWalls);
    const barnRoof = new THREE.Mesh(
      new THREE.ConeGeometry(4.2, 1.8, 4),
      new THREE.MeshStandardMaterial({ color: 0x4a2a1b, roughness: 0.85 })
    );
    barnRoof.rotation.y = Math.PI / 4;
    barnRoof.position.y = 4.2;
    barnRoof.scale.set(1.1, 1, 1.3);
    barnGroup.add(barnRoof);
    barnGroup.position.set(7.5, 0, -5.5);
    scene.add(barnGroup);

    // Placa do Celeiro
    const barnSignGroup = new THREE.Group();
    const barnPole = new THREE.Mesh(poleGeo, woodMat);
    barnPole.position.y = 0.7;
    barnSignGroup.add(barnPole);
    const barnBoard = new THREE.Mesh(signBoardGeo, signBoardMat);
    barnBoard.position.set(0, 1.1, 0.03);
    barnSignGroup.add(barnBoard);
    barnSignGroup.position.set(5.5, 0, -3.5);
    scene.add(barnSignGroup);

    // Player Character Group
    const playerGroup = new THREE.Group();

    // Torso (Reacts to Chest Armor)
    const torsoGeo = new THREE.BoxGeometry(0.6, 0.8, 0.4);
    const torsoMat = new THREE.MeshStandardMaterial({
      color: chestArmor === 'armor-peitoral' ? 0x654321 : 0x224870,
      roughness: 0.8,
    });
    const torso = new THREE.Mesh(torsoGeo, torsoMat);
    torso.position.y = 0.8;
    torso.castShadow = !isSoftwareGl;
    playerGroup.add(torso);

    // Legs (Calça)
    const legsGeo = new THREE.BoxGeometry(0.52, 0.45, 0.35);
    const legsMat = new THREE.MeshStandardMaterial({
      color: legsArmor === 'armor-calca-jeans' ? 0x243b53 : 0x47321e,
      roughness: 0.9,
    });
    const legsMesh = new THREE.Mesh(legsGeo, legsMat);
    legsMesh.position.y = 0.28;
    legsMesh.castShadow = !isSoftwareGl;
    playerGroup.add(legsMesh);

    // Boots (Sapato / Botina)
    const bootGeo = new THREE.BoxGeometry(0.2, 0.14, 0.3);
    const bootMat = new THREE.MeshStandardMaterial({
      color: bootsArmor === 'armor-botina' ? 0x2b1d12 : 0x1f2937,
      roughness: 0.8,
    });
    const leftBoot = new THREE.Mesh(bootGeo, bootMat);
    leftBoot.position.set(-0.14, 0.07, -0.04);
    leftBoot.castShadow = !isSoftwareGl;
    playerGroup.add(leftBoot);

    const rightBoot = new THREE.Mesh(bootGeo, bootMat);
    rightBoot.position.set(0.14, 0.07, -0.04);
    rightBoot.castShadow = !isSoftwareGl;
    playerGroup.add(rightBoot);

    // Head
    const headGeo = new THREE.SphereGeometry(0.28, 8, 8);
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xdeb887, roughness: 0.7 });
    const head = new THREE.Mesh(headGeo, skinMat);
    head.position.y = 1.4;
    head.castShadow = !isSoftwareGl;
    playerGroup.add(head);

    // Head Armor / Hat Group (Reacts to Head Armor)
    const hatGroup = new THREE.Group();
    if (headArmor === 'armor-chapeu') {
      const hatBrimGeo = new THREE.CylinderGeometry(0.65, 0.65, 0.05, 12);
      const hatMat = new THREE.MeshStandardMaterial({ color: 0xd9a84e, roughness: 0.9, flatShading: true });
      const hatBrim = new THREE.Mesh(hatBrimGeo, hatMat);
      hatBrim.position.y = 1.62;
      hatGroup.add(hatBrim);

      const hatTopGeo = new THREE.CylinderGeometry(0.3, 0.35, 0.3, 8);
      const hatTop = new THREE.Mesh(hatTopGeo, hatMat);
      hatTop.position.y = 1.78;
      hatGroup.add(hatTop);
    } else {
      // Elmo de Cedro
      const helmetGeo = new THREE.CylinderGeometry(0.32, 0.35, 0.45, 8);
      const helmetMat = new THREE.MeshStandardMaterial({ color: 0x3d2817, roughness: 0.6 });
      const helmet = new THREE.Mesh(helmetGeo, helmetMat);
      helmet.position.y = 1.68;
      hatGroup.add(helmet);
    }
    playerGroup.add(hatGroup);

    // 3D BACKPACK MOUNTED ON CHARACTER'S BACK (+Z is the back, facing the camera / player)
    const backpackGroup = new THREE.Group();
    const backpackBodyGeo = new THREE.BoxGeometry(0.44, 0.52, 0.22);
    const backpackBodyMat = new THREE.MeshStandardMaterial({ color: 0x784a24, roughness: 0.85 }); // Couro / Lona caipira
    const backpackBody = new THREE.Mesh(backpackBodyGeo, backpackBodyMat);
    backpackBody.position.set(0, 0.82, 0.24);
    backpackBody.castShadow = !isSoftwareGl;
    backpackGroup.add(backpackBody);

    const pocketGeo = new THREE.BoxGeometry(0.32, 0.22, 0.1);
    const pocketMat = new THREE.MeshStandardMaterial({ color: 0x543217, roughness: 0.9 });
    const pocket = new THREE.Mesh(pocketGeo, pocketMat);
    pocket.position.set(0, 0.74, 0.36);
    backpackGroup.add(pocket);

    const strapMat = new THREE.MeshStandardMaterial({ color: 0x331f0e });
    for (const sx of [-0.15, 0.15]) {
      const strapGeo = new THREE.BoxGeometry(0.06, 0.54, 0.04);
      const strap = new THREE.Mesh(strapGeo, strapMat);
      strap.position.set(sx, 0.84, 0.18);
      backpackGroup.add(strap);
    }
    playerGroup.add(backpackGroup);

    // RIGHT HAND ATTACHMENT (Mão Direita: Ferramenta, Espada, Regador ou Semente — Voltada para a frente: -Z)
    const rightHandGroup = new THREE.Group();
    rightHandGroup.position.set(0.48, 0.7, -0.2);

    // Meshes for right hand items
    const swordMeshGroup = new THREE.Group();
    const bladeGeo = new THREE.BoxGeometry(0.08, 0.9, 0.04);
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.8, roughness: 0.2 });
    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    blade.position.y = 0.45;
    swordMeshGroup.add(blade);
    const hiltGeo = new THREE.BoxGeometry(0.25, 0.05, 0.08);
    const hilt = new THREE.Mesh(hiltGeo, new THREE.MeshStandardMaterial({ color: 0x6e4a2a }));
    swordMeshGroup.add(hilt);
    swordMeshGroup.rotation.x = -Math.PI / 4;
    rightHandGroup.add(swordMeshGroup);

    const hoeMeshGroup = new THREE.Group();
    const hoeHandleGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.2, 5);
    const hoeHandle = new THREE.Mesh(hoeHandleGeo, new THREE.MeshStandardMaterial({ color: 0x8b5a2b }));
    hoeHandle.position.y = 0.4;
    hoeMeshGroup.add(hoeHandle);
    const hoeBladeGeo = new THREE.BoxGeometry(0.25, 0.15, 0.04);
    const hoeBlade = new THREE.Mesh(hoeBladeGeo, new THREE.MeshStandardMaterial({ color: 0x555555, metalness: 0.7 }));
    hoeBlade.position.set(0, 0.95, -0.08);
    hoeBlade.rotation.x = -Math.PI / 3;
    hoeMeshGroup.add(hoeBlade);
    hoeMeshGroup.rotation.x = -Math.PI / 6;
    rightHandGroup.add(hoeMeshGroup);

    const wateringCanMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 0.35, 0.4),
      new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.5 })
    );
    wateringCanMesh.position.set(0, 0.1, -0.1);
    rightHandGroup.add(wateringCanMesh);

    const seedBagMeshRight = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 6, 6),
      new THREE.MeshStandardMaterial({ color: 0xd4a373 })
    );
    seedBagMeshRight.position.set(0, 0.1, -0.1);
    rightHandGroup.add(seedBagMeshRight);

    playerGroup.add(rightHandGroup);

    // LEFT HAND ATTACHMENT (Mão Esquerda: Lanterna, Escudo, Tocha, Semente ou Pão — Voltada para a frente: -Z)
    const leftHandGroup = new THREE.Group();
    leftHandGroup.position.set(-0.48, 0.75, -0.2);

    const lanternBoxGeo = new THREE.CylinderGeometry(0.1, 0.12, 0.28, 6);
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xcc9933, metalness: 0.7, roughness: 0.3 });
    const lanternCase = new THREE.Mesh(lanternBoxGeo, brassMat);
    leftHandGroup.add(lanternCase);

    const lanternLight = new THREE.PointLight(0xffaa44, 2.8, 15, 1.2);
    lanternLight.position.set(0, 0, -0.2);
    leftHandGroup.add(lanternLight);

    const shieldMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.4, 0.06, 8),
      new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.7 })
    );
    shieldMesh.rotation.x = -Math.PI / 2;
    shieldMesh.position.set(-0.1, 0, -0.15);
    leftHandGroup.add(shieldMesh);

    const torchMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.05, 0.7, 5),
      new THREE.MeshStandardMaterial({ color: 0x6e4a2a })
    );
    torchMesh.position.set(0, 0.2, -0.1);
    leftHandGroup.add(torchMesh);

    const breadMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 6, 6),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.8 })
    );
    breadMesh.position.set(0, 0, -0.1);
    leftHandGroup.add(breadMesh);

    const seedBagMeshLeft = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 6, 6),
      new THREE.MeshStandardMaterial({ color: 0xd4a373 })
    );
    seedBagMeshLeft.position.set(0, 0, -0.1);
    leftHandGroup.add(seedBagMeshLeft);

    playerGroup.add(leftHandGroup);

    // Attack Slash Arc Mesh (Dispara para a frente: -Z)
    const slashGeo = new THREE.RingGeometry(0.6, 1.4, 8, 1, 0, Math.PI * 0.75);
    const slashMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9, side: THREE.DoubleSide, transparent: true, opacity: 0 });
    const slashArc = new THREE.Mesh(slashGeo, slashMat);
    slashArc.rotation.x = -Math.PI / 2;
    slashArc.position.set(0, 0.8, -0.8);
    playerGroup.add(slashArc);

    playerGroup.position.copy(gameStateRef.current.playerPos);
    scene.add(playerGroup);

    // Mouse Movement: Rotates Camera & Character Body
    const canvas = renderer.domElement;

    let isMouseOverCanvas = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let hasMousePos = false;

    const handleCanvasMouseEnter = (e: MouseEvent) => {
      isMouseOverCanvas = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
      hasMousePos = true;
    };

    const handleCanvasMouseLeave = () => {
      isMouseOverCanvas = false;
      hasMousePos = false;
    };

    const handleMouseDown = (e: MouseEvent) => {
      e.preventDefault();

      if (
        gameStateRef.current.isMochilaOpen ||
        gameStateRef.current.isSettingsOpen ||
        gameStateRef.current.isChestOpen ||
        gameStateRef.current.isSignOpen
      ) {
        return;
      }

      // Trava o mouse no centro da tela ao clicar no canvas (Pointer Lock)
      if (document.pointerLockElement !== canvas) {
        canvas.requestPointerLock();
      }

      // INVERTIDO CONFORME SOLICITADO:
      // LMB (Botão Esquerdo): MÃO DIREITA (Ataque com espada, ou arar com enxada, ou regar, ou semear)
      if (e.button === 0) {
        handleRightHandAction();
      }

      // RMB (Botão Direito): MÃO ESQUERDA (Lanterna/Lampião, Escudo, Semear ou Comer Pão)
      if (e.button === 2) {
        handleLeftHandAction();
      }

      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const handleMouseUp = () => {
      gameStateRef.current.isMouseDown = false;
    };

    // MOVIMENTAÇÃO LIVRE DO MOUSE SEM PRECISAR CLICAR:
    // Sempre que o mouse se movimentar sobre a tela/canvas, gira a visão e orienta o personagem
    const handleMouseMove = (e: MouseEvent) => {
      if (
        gameStateRef.current.isMochilaOpen ||
        gameStateRef.current.isSettingsOpen ||
        gameStateRef.current.isChestOpen ||
        gameStateRef.current.isSignOpen
      ) {
        return;
      }

      // Se o mouse estiver sobre o canvas ou se estiver em Pointer Lock:
      if (!isMouseOverCanvas && document.pointerLockElement !== canvas) {
        return;
      }

      let deltaX = 0;
      let deltaY = 0;

      if (document.pointerLockElement === canvas) {
        deltaX = e.movementX || 0;
        deltaY = e.movementY || 0;
      } else {
        if (!hasMousePos) {
          prevMouseX = e.clientX;
          prevMouseY = e.clientY;
          hasMousePos = true;
          return;
        }
        deltaX = e.clientX - prevMouseX;
        deltaY = e.clientY - prevMouseY;
        prevMouseX = e.clientX;
        prevMouseY = e.clientY;
      }

      // Amortecimento contra saltos bruscos se o cursor reentrar rápido
      if (Math.abs(deltaX) > 70) deltaX = Math.sign(deltaX) * 6;
      if (Math.abs(deltaY) > 70) deltaY = Math.sign(deltaY) * 6;

      const sens = gameStateRef.current.mouseSensitivity || 1.0;
      const yMult = gameStateRef.current.invertMouseY ? -1 : 1;

      gameStateRef.current.cameraYaw -= deltaX * 0.0035 * sens;
      gameStateRef.current.cameraPitch = Math.max(
        0.05,
        Math.min(1.2, gameStateRef.current.cameraPitch + deltaY * 0.0035 * sens * yMult)
      );
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const handlePointerLockChange = () => {
      const locked = document.pointerLockElement === canvas;
      setIsPointerLocked(locked);
    };

    canvas.addEventListener('mouseenter', handleCanvasMouseEnter);
    canvas.addEventListener('mouseleave', handleCanvasMouseLeave);
    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('pointerlockchange', handlePointerLockChange);

    // LMB: Ação da Mão Direita (Ataque ou Uso de Ferramenta)
    const handleRightHandAction = () => {
      const activeRight = gameStateRef.current.rightHandItem;

      if (activeRight === 'item-espada') {
        // Ataque com Espada (golpe frontal projetado para a frente)
        slashMat.opacity = 0.85;
        swordMeshGroup.rotation.x = -Math.PI / 1.5;
        setInteractionMsg('⚔️ Golpe de Espada executado com o Botão Esquerdo (LMB)!');
        setTimeout(() => {
          slashMat.opacity = 0;
          swordMeshGroup.rotation.x = -Math.PI / 4;
        }, 220);
        return;
      }

      if (activeRight === 'item-enxada') {
        // Arar terra: verifica se está perto de uma leira
        const pPos = gameStateRef.current.playerPos;
        let plotFound = false;
        gameStateRef.current.plots.forEach((p) => {
          const plotVec = new THREE.Vector3(p.x, 0, p.z);
          if (pPos.distanceTo(plotVec) < 1.8) {
            plotFound = true;
            if (p.status === 'dry') {
              p.status = 'watered'; // arada e preparada
              setStamina((st) => Math.max(0, st - 2));
              setInteractionMsg('⛏️ Leira de terra arada com a Enxada de Ferro na Mão Direita (-2 Estamina)!');
            } else {
              setInteractionMsg('A leira já está preparada para semeadura.');
            }
          }
        });
        if (!plotFound) {
          setInteractionMsg('⛏️ Você golpeou a terra com a enxada. Aproxime-se de uma leira para arar.');
        }
        return;
      }

      if (activeRight === 'item-regador') {
        const pPos = gameStateRef.current.playerPos;
        let plotFound = false;
        gameStateRef.current.plots.forEach((p) => {
          const plotVec = new THREE.Vector3(p.x, 0, p.z);
          if (pPos.distanceTo(plotVec) < 1.8) {
            plotFound = true;
            p.status = 'watered';
            setStamina((st) => Math.max(0, st - 1.5));
            setInteractionMsg('💧 Leira regada com o Regador de Cobre na Mão Direita!');
          }
        });
        if (!plotFound) {
          setInteractionMsg('💧 Regador usado. Aproxime-se de uma leira para irrigar.');
        }
        return;
      }

      if (activeRight === 'item-sementes') {
        plantSeedAction();
        return;
      }
    };

    // RMB: Ação da Mão Esquerda (Lanterna, Escudo, Semente ou Comida)
    const handleLeftHandAction = () => {
      const activeLeft = gameStateRef.current.leftHandItem;

      if (activeLeft === 'item-lanterna' || activeLeft === 'item-tocha') {
        setLanternOn((prev) => {
          const next = !prev;
          setInteractionMsg(next ? '🏮 Lanterna a óleo/lampião ligada (RMB)!' : 'Lanterna apagada.');
          return next;
        });
        return;
      }

      if (activeLeft === 'item-escudo') {
        setIsShieldRaised(true);
        setInteractionMsg('🛡️ Escudo de Cedro erguido para bloquear ataques! (RMB)');
        setTimeout(() => setIsShieldRaised(false), 500);
        return;
      }

      if (activeLeft === 'item-comida') {
        actionRefs.current.eatFood();
        return;
      }

      if (activeLeft === 'item-sementes') {
        plantSeedAction();
        return;
      }
    };

    // Semeia se tiver sementes na mão
    const plantSeedAction = () => {
      const pPos = gameStateRef.current.playerPos;
      let plotFound = false;
      gameStateRef.current.plots.forEach((p) => {
        const plotVec = new THREE.Vector3(p.x, 0, p.z);
        if (pPos.distanceTo(plotVec) < 1.8) {
          plotFound = true;
          if (p.status === 'watered' || p.status === 'dry') {
            p.status = 'planted';
            setStamina((st) => Math.max(0, st - 1));
            setInteractionMsg('🌽 Sementes de Milho semeadas com sucesso na leira!');
          } else if (p.status === 'grown') {
            setInteractionMsg('O milho já está pronto para ser colhido com a tecla E!');
          }
        }
      });
      if (!plotFound) {
        setInteractionMsg('🌽 Sementes equipadas nas mãos. Aproxime-se de uma leira para semear.');
      }
    };

    // Teclado
    const handleKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();

      // Tecla ESC: Fecha Placas, Baú, Mochila ou Alterna Configurações
      if (e.key === 'Escape') {
        e.preventDefault();
        if (gameStateRef.current.isSignOpen) {
          setActiveSign(null);
          playSfx('click');
        } else if (gameStateRef.current.isChestOpen) {
          setIsChestOpen(false);
          playSfx('click');
        } else if (gameStateRef.current.isMochilaOpen) {
          setIsMochilaOpen(false);
          playSfx('click');
        } else {
          setIsSettingsOpen((prev) => {
            const next = !prev;
            playSfx('click');
            return next;
          });
        }
        return;
      }

      // Se janelas de menu/baú/placas estiverem abertas:
      if (
        gameStateRef.current.isMochilaOpen ||
        gameStateRef.current.isSettingsOpen ||
        gameStateRef.current.isChestOpen ||
        gameStateRef.current.isSignOpen
      ) {
        if (k === 'b' || k === 'i') {
          setIsMochilaOpen(false);
          playSfx('click');
        }
        if (k === 'e') {
          setActiveSign(null);
          setIsChestOpen(false);
          playSfx('click');
        }
        return;
      }

      if (k === 'w' || k === 'arrowup') gameStateRef.current.keys.w = true;
      if (k === 's' || k === 'arrowdown') gameStateRef.current.keys.s = true;
      if (k === 'a' || k === 'arrowleft') gameStateRef.current.keys.a = true;
      if (k === 'd' || k === 'arrowright') gameStateRef.current.keys.d = true;

      // Espaço: PULAR
      if (e.code === 'Space') {
        e.preventDefault();
        if (gameStateRef.current.isGrounded) {
          gameStateRef.current.playerVelocity.y = 6.2;
          gameStateRef.current.isGrounded = false;
          playSfx('click');
          setInteractionMsg('Pulou! (Barra de Espaço)');
        }
      }

      // Q: Dropar item da mão no chão (flutuará por 30s)
      if (k === 'q') {
        const { equippedRight: er, equippedLeft: el, dropItemAtPlayer: dropFn, setEquippedRight: setEr, setEquippedLeft: setEl } = actionRefs.current;
        if (er) {
          dropFn(er);
          setEr(null);
          return;
        }
        if (el) {
          dropFn(el);
          setEl(null);
          return;
        }
        setInteractionMsg('⚠️ Nenhuma ferramenta ou item equipado na mão para dropar com a tecla [Q].');
        return;
      }

      // E: Ação contextual / Colher / Placas / Baú / Pipoca / Pegar item do chão
      if (k === 'e') {
        handleContextAction();
      }

      // B ou I: Mochila
      if (k === 'b' || k === 'i') {
        setIsMochilaOpen((prev) => !prev);
        playSfx('click');
      }

      // Tecla V: Visão Livre ao jogador (pressionar para mover a visão sem virar o personagem)
      if (k === 'v' && !e.repeat) {
        if (!gameStateRef.current.isFreeLook) {
          gameStateRef.current.isFreeLook = true;
          gameStateRef.current.freeLookOriginYaw = gameStateRef.current.cameraYaw;
          gameStateRef.current.freeLookOriginPitch = gameStateRef.current.cameraPitch;
          gameStateRef.current.lockedPlayerYaw = playerGroup.rotation.y;
          setIsFreeLookActive(true);
          setInteractionMsg('👀 Visão Livre [V] ativada! Mova o mouse para girar a câmera sem virar o personagem.');
        }
      }

      // Hotbar 1 a 8 rápida: se já estiver em uso, desequipa e volta para a mochila!
      if (['1', '2', '3', '4', '5', '6', '7', '8'].includes(k)) {
        const slot = Number(k);
        const {
          equippedRight: er,
          equippedLeft: el,
          inventory: inv,
          unequipFromRightHand: unRight,
          unequipFromLeftHand: unLeft,
          equipToLeftHand: eqLeft,
          equipToRightHand: eqRight,
        } = actionRefs.current;
        if (er?.slotNumber === slot) {
          unRight();
        } else if (el?.slotNumber === slot) {
          unLeft();
        } else {
          const item = inv.find((i) => i.slotNumber === slot);
          if (item) {
            playSfx('equip');
            if (item.allowedHand === 'left_only') {
              eqLeft(item.id);
            } else {
              eqRight(item.id);
            }
          }
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || k === 'arrowup') gameStateRef.current.keys.w = false;
      if (k === 's' || k === 'arrowdown') gameStateRef.current.keys.s = false;
      if (k === 'a' || k === 'arrowleft') gameStateRef.current.keys.a = false;
      if (k === 'd' || k === 'arrowright') gameStateRef.current.keys.d = false;

      // Ao soltar a tecla V, a visão volta à posição originalmente iniciada!
      if (k === 'v') {
        if (gameStateRef.current.isFreeLook) {
          gameStateRef.current.isFreeLook = false;
          gameStateRef.current.cameraYaw = gameStateRef.current.freeLookOriginYaw;
          gameStateRef.current.cameraPitch = gameStateRef.current.freeLookOriginPitch;
          setIsFreeLookActive(false);
          setInteractionMsg('Visão retornou à posição original do personagem.');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // Ação E contextual
    const handleContextAction = () => {
      const pPos = gameStateRef.current.playerPos;

      // 0. Recolher item dropado no chão próximo (distância < 2.4m) - apenas UMA vez!
      const drops = droppedWorldItemsRef.current || [];
      const nearDrop = drops.find(
        (drop) =>
          !collectedDropIdsRef.current.has(drop.id) &&
          pPos.distanceTo(new THREE.Vector3(drop.x, drop.y, drop.z)) < 2.4 &&
          Date.now() < drop.expiresAt
      );
      if (nearDrop) {
        actionRefs.current.collectDroppedItem(nearDrop.id);
        return;
      }

      // 1. Baú Rústico da Fazenda (na varanda da casa)
      if (pPos.distanceTo(new THREE.Vector3(-3.5, 0.1, -1.8)) < 2.2) {
        setIsChestOpen((prev) => !prev);
        playSfx('click');
        return;
      }

      // 2. Placa do Galinheiro (próximo à Pipoca)
      if (pPos.distanceTo(new THREE.Vector3(-2.8, 0, -2.5)) < 2.0) {
        setActiveSign((prev) => (prev === 'coop' ? null : 'coop'));
        playSfx('click');
        return;
      }

      // 3. Placa do Celeiro & Curral
      if (pPos.distanceTo(new THREE.Vector3(5.5, 0, -3.5)) < 2.2) {
        setActiveSign((prev) => (prev === 'barn' ? null : 'barn'));
        playSfx('click');
        return;
      }

      // 4. Pipoca (Galinha)
      if (pPos.distanceTo(chickenGroup.position) < 2.0) {
        setPipocaLove((prev) => prev + 1);
        playSfx('harvest');
        setInteractionMsg('🐔 Pipoca cocoricou feliz! Carinho realizado.');
        return;
      }

      // 5. Leiras de terra (colheita ou preparação)
      let plotFound = false;
      gameStateRef.current.plots.forEach((p) => {
        const plotVec = new THREE.Vector3(p.x, 0, p.z);
        if (pPos.distanceTo(plotVec) < 1.8) {
          plotFound = true;
          if (p.status === 'grown') {
            p.status = 'dry';
            actionRefs.current.harvestCorn();
          } else if (p.status === 'dry') {
            // Verifica se tem enxada na mão direita
            if (gameStateRef.current.rightHandItem === 'item-enxada') {
              p.status = 'watered';
              setStamina((st) => Math.max(0, st - 2));
              setInteractionMsg('⛏️ Leira arada com a Enxada de Ferro na mão direita!');
            } else {
              setInteractionMsg('⚠️ Solo seco e duro. Você precisa equipar a ENXADA na mão direita para arar a terra!');
            }
          } else if (p.status === 'watered') {
            // Verifica se tem sementes na mão direita ou esquerda
            const hasSeeds =
              gameStateRef.current.rightHandItem === 'item-sementes' ||
              gameStateRef.current.leftHandItem === 'item-sementes';
            if (hasSeeds) {
              p.status = 'planted';
              setInteractionMsg('🌽 Sementes de Milho semeadas no solo úmido!');
            } else {
              setInteractionMsg('⚠️ Você precisa equipar as SEMENTES DE MILHO na mão (direita ou esquerda) para semear!');
            }
          } else if (p.status === 'planted') {
            p.status = 'grown';
            setInteractionMsg('🌽 O milho cresceu e está pronto para colheita!');
          }
        }
      });

      if (!plotFound) {
        setInteractionMsg('Pressione E perto das leiras para colher ou perto da Pipoca.');
      }
    };

    // Grupo para renderizar itens dropados flutuando no chão (30s)
    const droppedItemsGroup = new THREE.Group();
    scene.add(droppedItemsGroup);
    const droppedMeshesMap = new Map<string, THREE.Group>();
    let lastNearbyKey = '';

    // Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();
      const keys = gameStateRef.current.keys;
      const moveSpeed = 5.2 * delta;
      const yaw = gameStateRef.current.cameraYaw;

      // Se a tecla V (Visão Livre) estiver ativa: o personagem NÃO vira, apenas a câmera gira em órbita
      if (gameStateRef.current.isFreeLook) {
        playerGroup.rotation.y = gameStateRef.current.lockedPlayerYaw;
      } else {
        // O PERSONAGEM OLHA PARA ONDE O MOUSE ESTIVER APONTANDO
        playerGroup.rotation.y = yaw;
      }

      // WASD movimenta relativo à direção em que o personagem está virado
      const moveYaw = gameStateRef.current.isFreeLook ? gameStateRef.current.lockedPlayerYaw : yaw;
      const forward = new THREE.Vector3(-Math.sin(moveYaw), 0, -Math.cos(moveYaw)).normalize();
      const right = new THREE.Vector3(Math.cos(moveYaw), 0, -Math.sin(moveYaw)).normalize();

      const moveDir = new THREE.Vector3();
      if (keys.w) moveDir.add(forward);
      if (keys.s) moveDir.sub(forward);
      if (keys.d) moveDir.add(right);
      if (keys.a) moveDir.sub(right);

      if (moveDir.lengthSq() > 0) {
        moveDir.normalize();
        gameStateRef.current.playerPos.x += moveDir.x * moveSpeed;
        gameStateRef.current.playerPos.z += moveDir.z * moveSpeed;
      }

      // Jump & Gravity Physics
      if (!gameStateRef.current.isGrounded) {
        gameStateRef.current.playerVelocity.y -= 18.0 * delta;
        gameStateRef.current.playerPos.y += gameStateRef.current.playerVelocity.y * delta;

        if (gameStateRef.current.playerPos.y <= 0) {
          gameStateRef.current.playerPos.y = 0;
          gameStateRef.current.playerVelocity.y = 0;
          gameStateRef.current.isGrounded = true;
        }
      }

      playerGroup.position.copy(gameStateRef.current.playerPos);

      // Visibilidade da mochila 3D nas costas do personagem
      backpackGroup.visible = gameStateRef.current.equippedBackpack;

      // Third Person Camera Orbit with Mouse
      const pitch = gameStateRef.current.cameraPitch;
      const camDist = 8.5;
      const camX = playerGroup.position.x + Math.sin(yaw) * Math.cos(pitch) * camDist;
      const camY = playerGroup.position.y + Math.sin(pitch) * camDist + 1.2;
      const camZ = playerGroup.position.z + Math.cos(yaw) * Math.cos(pitch) * camDist;

      camera.position.set(camX, camY, camZ);
      camera.lookAt(playerGroup.position.x, playerGroup.position.y + 1.2, playerGroup.position.z);

      // Visibility of Right Hand meshes based on rightHandItem state
      const rh = gameStateRef.current.rightHandItem;
      swordMeshGroup.visible = rh === 'item-espada';
      hoeMeshGroup.visible = rh === 'item-enxada';
      wateringCanMesh.visible = rh === 'item-regador';
      seedBagMeshRight.visible = rh === 'item-sementes';

      // Visibility of Left Hand meshes based on leftHandItem state
      const lh = gameStateRef.current.leftHandItem;
      lanternCase.visible = lh === 'item-lanterna';
      lanternLight.visible = (lh === 'item-lanterna' || lh === 'item-tocha') && gameStateRef.current.lanternOn;
      shieldMesh.visible = lh === 'item-escudo';
      torchMesh.visible = lh === 'item-tocha';
      breadMesh.visible = lh === 'item-comida';
      seedBagMeshLeft.visible = lh === 'item-sementes';

      // Shield Raised animation (ergue para a frente para bloquear)
      if (lh === 'item-escudo') {
        shieldMesh.position.z = isShieldRaised ? -0.35 : -0.15;
        shieldMesh.position.x = isShieldRaised ? -0.2 : -0.1;
      }

      // Renderização e flutuação dos itens dropados no chão (30 segundos)
      const nowMs = Date.now();
      const activeDrops = (droppedWorldItemsRef.current || []).filter(
        (d) => nowMs < d.expiresAt && !collectedDropIdsRef.current.has(d.id)
      );
      const activeIds = new Set(activeDrops.map((d) => d.id));

      for (const [id, meshGroup] of droppedMeshesMap.entries()) {
        if (!activeIds.has(id)) {
          droppedItemsGroup.remove(meshGroup);
          droppedMeshesMap.delete(id);
        }
      }

      let closestDrop: { id: string; name: string; icon: string; remainingSec: number } | null = null;
      let closestDist = 2.4;

      for (const d of activeDrops) {
        let meshGroup = droppedMeshesMap.get(d.id);
        if (!meshGroup) {
          meshGroup = new THREE.Group();
          const colorHex =
            d.item.category === 'Combate'
              ? 0xef4444
              : d.item.category === 'Iluminação'
              ? 0xf59e0b
              : d.item.category === 'Mochila'
              ? 0x8b5a2b
              : d.item.category === 'Semente' || d.item.category === 'Colheita'
              ? 0x22c55e
              : 0x38bdf8;
          const itemBox = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.24, 0),
            new THREE.MeshStandardMaterial({
              color: colorHex,
              emissive: colorHex,
              emissiveIntensity: 0.45,
              roughness: 0.3,
              metalness: 0.4,
            })
          );
          itemBox.name = 'floatingCore';
          meshGroup.add(itemBox);

          const haloRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.32, 0.03, 6, 16),
            new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.75 })
          );
          haloRing.rotation.x = Math.PI / 2;
          haloRing.position.y = 0.04;
          meshGroup.add(haloRing);

          meshGroup.position.set(d.x, 0, d.z);
          droppedItemsGroup.add(meshGroup);
          droppedMeshesMap.set(d.id, meshGroup);
        }

        const core = meshGroup.getObjectByName('floatingCore');
        if (core) {
          core.position.y = 0.55 + Math.sin(elapsed * 3.2 + d.x) * 0.12;
          core.rotation.y += delta * 2.1;
        }

        const dist = gameStateRef.current.playerPos.distanceTo(new THREE.Vector3(d.x, d.y, d.z));
        if (dist < closestDist) {
          closestDist = dist;
          closestDrop = {
            id: d.id,
            name: d.item.name,
            icon: d.item.icon,
            remainingSec: Math.max(1, Math.ceil((d.expiresAt - nowMs) / 1000)),
          };
        }
      }

      const nextNearbyKey = closestDrop ? `${closestDrop.id}:${closestDrop.remainingSec}` : '';
      if (nextNearbyKey !== lastNearbyKey) {
        lastNearbyKey = nextNearbyKey;
        setNearbyDrop(closestDrop);
      }

      // Pipoca animation
      const chTime = elapsed * 2;
      chickenGroup.position.x = -2 + Math.sin(chTime * 0.5) * 0.6;
      chickenGroup.rotation.y = Math.sin(chTime * 0.3) * 0.8;

      // Day / Night
      const night = gameStateRef.current.isNight;
      const targetBg = night ? new THREE.Color(0x070b14) : new THREE.Color(0xdceaf8);
      scene.background = targetBg;
      scene.fog = new THREE.FogExp2(night ? 0x070b14 : 0xdceaf8, night ? 0.04 : 0.02);
      dirLight.intensity = night ? 0.15 : 1.3;
      hemiLight.intensity = night ? 0.2 : 0.6;

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      canvas.removeEventListener('mouseenter', handleCanvasMouseEnter);
      canvas.removeEventListener('mouseleave', handleCanvasMouseLeave);
      canvas.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      renderer.dispose();
    };
  }, [chestArmor, headArmor, legsArmor, bootsArmor, isShieldRaised]);

  const activeRightItemObj = equippedRight;
  const activeLeftItemObj = equippedLeft;
  const activeHeadObj = equippedHead;
  const activeChestObj = equippedChest;
  const activeLegsObj = equippedLegs;
  const activeBootsObj = equippedBoots;

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-amber-400 font-mono tracking-wide mb-1">
          <span>PROTÓTIPO 3D PC</span>
          <span>·</span>
          <span>SISTEMA DUAL-HAND & ARMADURAS</span>
          <span>·</span>
          <span className="text-emerald-400">OLHAR FIXO PARA FRENTE</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Protótipo 3D: Sistema de Mão Direita, Mão Esquerda & Armadura
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          O personagem <strong>sempre olha para a frente</strong> na direção da câmera. Mova o mouse livremente sobre a tela para direcionar a visão (sem precisar clicar). <strong>LMB</strong> aciona a mão direita (ataque/ferramenta) e <strong>RMB</strong> aciona a mão esquerda (lanterna/escudo/comida).
        </p>
      </div>

      {/* 3D Canvas Box */}
      <div className="relative rounded-2xl overflow-hidden border border-[#233144] bg-[#0c1017] shadow-2xl select-none">
        {/* Top HUD Overlay — Clean & Minimalista */}
        <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
          {/* Status Left — Clean: Apenas Vida e Estamina */}
          <div className="flex items-center gap-2 pointer-events-auto bg-[#0f1520]/85 backdrop-blur-md px-3.5 py-1.5 rounded-lg border border-[#223043] text-xs font-mono">
            {/* Health / Vida: 100 */}
            <div className="flex items-center gap-1 text-rose-400 font-bold">
              <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
              <span>Vida: {health} / 100</span>
            </div>
            <span className="text-slate-500">·</span>
            <span className="text-slate-300">Estamina:</span>
            <span className="text-amber-400 font-bold">{stamina} / 250</span>
          </div>

          {/* Controls Right */}
          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              onClick={() => {
                setIsSettingsOpen(true);
                playSfx('click');
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#131b26]/90 hover:bg-[#1a2535] text-slate-200 border border-[#27374b] hover:border-amber-400/60 transition-all flex items-center gap-1.5 cursor-pointer backdrop-blur-md shadow-sm"
              title="Configurações do Jogo (Som, Música, Sensibilidade, Controles) [ESC]"
            >
              <Settings className="w-3.5 h-3.5 text-amber-400" />
              <span>Configurações</span>
            </button>
            <button
              onClick={() => {
                setIsNight((prev) => !prev);
                playSfx('click');
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#131b26]/90 hover:bg-[#1a2535] text-slate-200 border border-[#27374b] transition-all flex items-center gap-1.5 cursor-pointer backdrop-blur-md"
            >
              {isNight ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-cyan-400" />}
              <span>{isNight ? 'Manhã' : 'Noite'}</span>
            </button>
          </div>
        </div>

        {/* WebGL Canvas Container */}
        <div
          ref={mountRef}
          onClick={() => {
            const canvas = mountRef.current?.querySelector('canvas');
            if (canvas && document.pointerLockElement !== canvas) {
              canvas.requestPointerLock();
            }
          }}
          className="w-full h-[490px] bg-[#0c1017] cursor-crosshair relative"
          title="Clique na tela para travar o mouse no centro e controlar a visão livremente. Segure [V] para Visão Livre sem mover o personagem."
        />

        {/* Mira Central / Crosshair quando o mouse está fixado no centro */}
        {isPointerLocked && !isMochilaOpen && !isChestOpen && !activeSign && !isSettingsOpen && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-30 flex items-center justify-center">
            <div className="w-1.5 h-1.5 bg-amber-400 rounded-full shadow-lg ring-2 ring-black/50" />
            <div className="absolute w-4 h-0.5 bg-white/70" />
            <div className="absolute h-4 w-0.5 bg-white/70" />
          </div>
        )}

        {/* Indicador de Trava de Mouse se não estiver travado */}
        {!isPointerLocked && !isMochilaOpen && !isChestOpen && !activeSign && !isSettingsOpen && (
          <div
            onClick={() => {
              const canvas = mountRef.current?.querySelector('canvas');
              if (canvas) canvas.requestPointerLock();
            }}
            className="absolute top-4 left-1/2 -translate-x-1/2 z-30 bg-black/85 hover:bg-black text-amber-300 border border-amber-500/50 px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold cursor-pointer shadow-xl backdrop-blur-md flex items-center gap-2 animate-pulse"
          >
            <MousePointer className="w-3.5 h-3.5 text-amber-400" />
            <span>Clique na tela para travar o mouse no centro [ESC para liberar cursor]</span>
          </div>
        )}

        {/* Indicador de Visão Livre [V] */}
        {isFreeLookActive && (
          <div className="absolute top-12 left-1/2 -translate-x-1/2 z-30 bg-cyan-950/95 text-cyan-200 border border-cyan-400/80 px-4 py-1.5 rounded-full text-xs font-mono font-bold shadow-xl backdrop-blur-md flex items-center gap-2 animate-bounce">
            <span>👀 VISÃO LIVRE ATIVA [V]</span>
            <span className="text-[10px] text-cyan-300/80 font-normal">• Solte V para retornar à posição original</span>
          </div>
        )}

        {/* Aviso de Item Dropado no Chão (30s) */}
        {nearbyDrop && !isMochilaOpen && !isChestOpen && !activeSign && !isSettingsOpen && (
          <div className="absolute bottom-32 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
            <div className="bg-amber-950/95 border border-amber-400/80 text-amber-100 px-3.5 py-1.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-mono animate-pulse">
              <span className="text-base">{nearbyDrop.icon}</span>
              <span>
                Pressione <strong className="text-amber-300 font-black">[E]</strong> para pegar{' '}
                <strong className="text-white">{nearbyDrop.name}</strong>
              </span>
              <span className="text-[10px] bg-black/50 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/40">
                {nearbyDrop.remainingSec}s
              </span>
            </div>
          </div>
        )}

        {/* Feedback Banner Minimalista */}
        <div className="absolute bottom-20 left-4 right-4 z-20 pointer-events-none">
          <div className="bg-[#0e141e]/90 backdrop-blur-md px-4 py-2 rounded-xl border border-[#243346] text-xs text-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{interactionMsg}</span>
            </div>
            <div className="hidden sm:flex items-center gap-2 font-mono text-[11px] text-slate-300">
              <span className="text-amber-400 font-bold">LMB:</span> Mão Direita
              <span className="text-slate-500">·</span>
              <span className="text-cyan-400 font-bold">RMB:</span> Mão Esquerda
              <span className="text-slate-500">·</span>
              <span className="text-rose-400 font-bold">[Q]:</span> Dropar
              <span className="text-slate-500">·</span>
              <span className="text-purple-400 font-bold">[V]:</span> Visão Livre
              <span className="text-slate-500">·</span>
              <span className="text-slate-200 font-bold">Espaço:</span> Pular
              <span className="text-slate-500">·</span>
              <span className="text-emerald-400 font-bold">E:</span> Interagir / Pegar
              <span className="text-slate-500">·</span>
              <span className="text-amber-400 font-bold">B:</span> Mochila
            </div>
          </div>
        </div>

        {/* Interactive Hotbar Fixada: sempre fixada na tela com 8 slots, mesmo vazia! */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-1.5 bg-[#0b0f16]/95 backdrop-blur-md p-1.5 rounded-xl border border-[#243346] shadow-2xl">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((slotNumber) => {
            // Verifica se o item com este slotNumber está em uso na mão ou na mochila
            const isEquippedInRight = equippedRight?.slotNumber === slotNumber;
            const isEquippedInLeft = equippedLeft?.slotNumber === slotNumber;
            const equippedItem = isEquippedInRight ? equippedRight : isEquippedInLeft ? equippedLeft : null;
            const invItem = inventory.find((i) => i.slotNumber === slotNumber);
            const item = equippedItem || invItem;

            const isHotbarDropTarget = dragOverTarget === `hotbar_${slotNumber}`;

            if (!item) {
              // Slot vazio fixado na tela!
              return (
                <div
                  key={`hotbar-empty-${slotNumber}`}
                  onDragOver={(e) => handleDragOver(e, `hotbar_${slotNumber}`)}
                  onDragLeave={(e) => handleDragLeave(e, `hotbar_${slotNumber}`)}
                  onDrop={(e) => handleDropOnHotbar(e, slotNumber)}
                  className={`relative w-11 h-11 rounded-lg flex flex-col items-center justify-center transition-all border border-dashed select-none ${
                    isHotbarDropTarget
                      ? 'bg-amber-950/80 border-amber-300 scale-105 shadow ring-2 ring-amber-400/50'
                      : 'bg-[#0d121a]/70 border-[#223145] hover:border-slate-500'
                  }`}
                  title={`[Atalho ${slotNumber}] Vazio — Arraste uma ferramenta ou semente da mochila aqui`}
                >
                  <span className="absolute top-0.5 left-1 text-[8.5px] font-mono text-slate-500 font-bold">
                    {slotNumber}
                  </span>
                  <span className="text-[10px] text-slate-600 font-mono">···</span>
                </div>
              );
            }

            const isRightEquipped = equippedRight?.id === item.id;
            const isLeftEquipped = equippedLeft?.id === item.id;
            const isEquipped = isRightEquipped || isLeftEquipped;

            return (
              <div
                key={item.id}
                draggable={true}
                onDragStart={(e) => handleDragStart(e, item.id)}
                onDragEnd={handleDragEnd}
                onDragOver={(e) => handleDragOver(e, `hotbar_${slotNumber}`)}
                onDragLeave={(e) => handleDragLeave(e, `hotbar_${slotNumber}`)}
                onDrop={(e) => handleDropOnHotbar(e, slotNumber)}
                onClick={() => {
                  if (isEquipped) {
                    // Já está em uso: ao clicar, guarda de volta na mochila (mãos vazias)
                    if (isRightEquipped) unequipFromRightHand();
                    if (isLeftEquipped) unequipFromLeftHand();
                  } else {
                    // Está na mochila: equipa na mão e sai da mochila!
                    if (item.allowedHand === 'left_only') {
                      equipToLeftHand(item.id);
                    } else {
                      equipToRightHand(item.id);
                    }
                  }
                }}
                className={`relative w-11 h-11 rounded-lg flex flex-col items-center justify-center transition-all cursor-grab active:cursor-grabbing select-none ${
                  isHotbarDropTarget
                    ? 'bg-amber-950/80 border-2 border-amber-300 scale-110 shadow-lg ring-2 ring-amber-400/50'
                    : isRightEquipped
                    ? 'bg-[#26170d] border-2 border-amber-400 shadow-md scale-105 ring-1 ring-amber-400/60'
                    : isLeftEquipped
                    ? 'bg-[#0e222d] border-2 border-cyan-400 shadow-md scale-105 ring-1 ring-cyan-400/60'
                    : 'bg-[#121822] border border-[#1e2837] hover:bg-[#16202c]'
                }`}
                title={`[Atalho ${slotNumber}] ${item.name} ${
                  isEquipped ? '— EM USO NO PERSONAGEM (Clique para guardar na mochila)' : '— NA MOCHILA (Clique para equipar)'
                }`}
              >
                <span className="text-lg leading-none">{item.icon}</span>
                <span className="absolute top-0.5 left-1 text-[8.5px] font-mono text-slate-400 font-bold">
                  {slotNumber}
                </span>
                {isEquipped ? (
                  <span className="absolute bottom-0.5 right-0.5 text-[6.5px] font-mono text-amber-300 font-bold bg-black/85 px-1 rounded leading-tight border border-amber-500/40">
                    EM USO
                  </span>
                ) : item.count > 1 ? (
                  <span className="absolute bottom-0.5 right-1 text-[7.5px] font-mono text-amber-300 font-bold bg-black/70 px-0.5 rounded leading-none">
                    {item.count}
                  </span>
                ) : null}
              </div>
            );
          })}

          {/* Divisor vertical sutil */}
          <div className="w-px h-8 bg-[#223145] mx-0.5" />

          {/* Ícone da Mochila ao Lado da Barra de Ferramentas */}
          <button
            onClick={() => {
              setIsMochilaOpen((prev) => !prev);
              playSfx('click');
            }}
            className={`relative w-11 h-11 rounded-lg flex flex-col items-center justify-center transition-all cursor-pointer shadow-md group ${
              isMochilaOpen
                ? 'bg-amber-400 border-2 border-amber-300 text-slate-950 scale-105'
                : 'bg-[#151f2b] hover:bg-[#1f2d3d] border-2 border-amber-400 hover:border-amber-300'
            }`}
            title="Abrir Mochila & Inventário [Tecla B ou I]"
          >
            <Backpack className={`w-5 h-5 ${isMochilaOpen ? 'text-slate-950' : 'text-amber-400'} group-hover:scale-110 transition-transform`} />
            <span className="absolute -top-1.5 -right-1.5 text-[8px] font-mono font-bold px-1 rounded bg-amber-500 text-slate-950 shadow">
              B
            </span>
            <span className={`text-[7.5px] font-mono font-semibold leading-none mt-0.5 ${isMochilaOpen ? 'text-slate-900 font-bold' : 'text-slate-300'}`}>
              {totalWeight}kg
            </span>
          </button>
        </div>
      </div>

      {/* Modal / Painel de Inventário & Equipamentos — Posicionado para manter a barra de ferramentas visível */}
      {isMochilaOpen && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            if (dragOverTarget !== 'drop_outside') {
              setDragOverTarget('drop_outside');
            }
          }}
          onDrop={handleDropOutside}
          className={`fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-3 pb-20 backdrop-blur-md animate-in fade-in duration-150 select-none transition-colors ${
            dragOverTarget === 'drop_outside' ? 'bg-rose-950/60' : 'bg-black/75'
          }`}
        >
          {draggedItemId && (
            <div
              className={`fixed top-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full text-xs font-mono font-bold pointer-events-none border shadow-xl transition-all ${
                dragOverTarget === 'drop_outside'
                  ? 'bg-rose-600 text-white border-rose-300 scale-105'
                  : 'bg-black/85 text-amber-300 border-amber-500/50'
              }`}
            >
              📦 Solte fora da janela para dropar no chão (flutua por 30s)
            </div>
          )}
          <div
            onDragOver={(e) => e.stopPropagation()}
            onDrop={(e) => e.stopPropagation()}
            className="bg-[#120709] border-2 border-[#541620] rounded-xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Header do Painel */}
            <div className="flex items-center justify-between px-4 py-2 border-b border-[#3d1017] bg-[#1a0b0e]">
              <div className="flex items-center gap-2">
                <Backpack className="w-4 h-4 text-amber-400" />
                <h2 className="text-xs sm:text-sm font-bold text-slate-100 tracking-wide font-mono uppercase">
                  Inventário & Equipamento do Personagem
                </h2>
              </div>
              <button
                onClick={() => {
                  setIsMochilaOpen(false);
                  playSfx('click');
                }}
                className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#331118] transition-colors cursor-pointer"
                title="Fechar [ESC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Corpo do Inventário: Estrutura 1:1 compacta sem rolagem */}
            <div className="p-2 sm:p-2.5 bg-[#0f0608] space-y-2 overflow-hidden">
              {/* SEÇÃO SUPERIOR: Coluna de Armaduras (Esq), Personagem (Centro), Mãos Direita/Esquerda (Dir) */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-stretch">
                {/* COLUNA ESQUERDA: 4 SLOTS DE ARMADURA EMPILHADOS VERTICALMENTE */}
                <div className="md:col-span-3 flex flex-col gap-1.5 justify-between">
                  {/* Slot 1: capacete / chapeu */}
                  <div
                    onDragOver={(e) => handleDragOver(e, 'armor_head')}
                    onDragLeave={(e) => handleDragLeave(e, 'armor_head')}
                    onDrop={(e) => handleDropOnSlot(e, 'armor_head')}
                    draggable={!!equippedHead}
                    onDragStart={(e) => equippedHead && handleDragStart(e, equippedHead.id)}
                    onDragEnd={handleDragEnd}
                    className={`h-[46px] px-2 py-1 rounded-lg transition-all border flex items-center justify-between ${
                      dragOverTarget === 'armor_head'
                        ? 'bg-[#40121a] border-amber-400 ring-2 ring-amber-400/50 scale-[1.01]'
                        : 'bg-[#5c1a24] hover:bg-[#681d29] border-[#852735]'
                    }`}
                  >
                    <div className="min-w-0 pr-1">
                      <div className="text-[8.5px] font-bold text-white uppercase tracking-wider leading-tight">
                        capacete / chapeu
                      </div>
                      <div className="text-[9.5px] font-semibold text-slate-100 truncate max-w-[85px] leading-tight">
                        {equippedHead?.name || 'Vazio'}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-xl drop-shadow">{equippedHead?.icon || '👒'}</span>
                      {equippedHead ? (
                        <button
                          onClick={unequipArmorHead}
                          className="text-[7.5px] font-mono bg-rose-950 hover:bg-rose-800 text-rose-200 px-1 py-0.5 rounded border border-rose-500/40 cursor-pointer"
                          title="Desequipar para a mochila"
                        >
                          ✕
                        </button>
                      ) : (
                        <span className="text-[8px] font-mono bg-black/40 text-amber-300 px-1 py-0.2 rounded">
                          Cabeça
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Slot 2: camisa / peitoral */}
                  <div
                    onDragOver={(e) => handleDragOver(e, 'armor_chest')}
                    onDragLeave={(e) => handleDragLeave(e, 'armor_chest')}
                    onDrop={(e) => handleDropOnSlot(e, 'armor_chest')}
                    draggable={!!equippedChest}
                    onDragStart={(e) => equippedChest && handleDragStart(e, equippedChest.id)}
                    onDragEnd={handleDragEnd}
                    className={`h-[46px] px-2 py-1 rounded-lg transition-all border flex items-center justify-between ${
                      dragOverTarget === 'armor_chest'
                        ? 'bg-[#40121a] border-amber-400 ring-2 ring-amber-400/50 scale-[1.01]'
                        : 'bg-[#5c1a24] hover:bg-[#681d29] border-[#852735]'
                    }`}
                  >
                    <div className="min-w-0 pr-1">
                      <div className="text-[8.5px] font-bold text-white uppercase tracking-wider leading-tight">
                        camisa / peitoral
                      </div>
                      <div className="text-[9.5px] font-semibold text-slate-100 truncate max-w-[85px] leading-tight">
                        {equippedChest?.name || 'Vazio'}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-xl drop-shadow">{equippedChest?.icon || '👕'}</span>
                      {equippedChest ? (
                        <button
                          onClick={unequipArmorChest}
                          className="text-[7.5px] font-mono bg-rose-950 hover:bg-rose-800 text-rose-200 px-1 py-0.5 rounded border border-rose-500/40 cursor-pointer"
                          title="Desequipar para a mochila"
                        >
                          ✕
                        </button>
                      ) : (
                        <span className="text-[8px] font-mono bg-black/40 text-emerald-300 px-1 py-0.2 rounded">
                          Torso
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Slot 3: calça / */}
                  <div
                    onDragOver={(e) => handleDragOver(e, 'armor_legs')}
                    onDragLeave={(e) => handleDragLeave(e, 'armor_legs')}
                    onDrop={(e) => handleDropOnSlot(e, 'armor_legs')}
                    draggable={!!equippedLegs}
                    onDragStart={(e) => equippedLegs && handleDragStart(e, equippedLegs.id)}
                    onDragEnd={handleDragEnd}
                    className={`h-[46px] px-2 py-1 rounded-lg transition-all border flex items-center justify-between ${
                      dragOverTarget === 'armor_legs'
                        ? 'bg-[#40121a] border-amber-400 ring-2 ring-amber-400/50 scale-[1.01]'
                        : 'bg-[#5c1a24] hover:bg-[#681d29] border-[#852735]'
                    }`}
                  >
                    <div className="min-w-0 pr-1">
                      <div className="text-[8.5px] font-bold text-white uppercase tracking-wider leading-tight">
                        calça /
                      </div>
                      <div className="text-[9.5px] font-semibold text-slate-100 truncate max-w-[85px] leading-tight">
                        {equippedLegs?.name || 'Vazio'}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-xl drop-shadow">{equippedLegs?.icon || '👖'}</span>
                      {equippedLegs ? (
                        <button
                          onClick={unequipArmorLegs}
                          className="text-[7.5px] font-mono bg-rose-950 hover:bg-rose-800 text-rose-200 px-1 py-0.5 rounded border border-rose-500/40 cursor-pointer"
                          title="Desequipar para a mochila"
                        >
                          ✕
                        </button>
                      ) : (
                        <span className="text-[8px] font-mono bg-black/40 text-cyan-300 px-1 py-0.2 rounded">
                          Pernas
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Slot 4: sapato / tenis */}
                  <div
                    onDragOver={(e) => handleDragOver(e, 'armor_boots')}
                    onDragLeave={(e) => handleDragLeave(e, 'armor_boots')}
                    onDrop={(e) => handleDropOnSlot(e, 'armor_boots')}
                    draggable={!!equippedBoots}
                    onDragStart={(e) => equippedBoots && handleDragStart(e, equippedBoots.id)}
                    onDragEnd={handleDragEnd}
                    className={`h-[46px] px-2 py-1 rounded-lg transition-all border flex items-center justify-between ${
                      dragOverTarget === 'armor_boots'
                        ? 'bg-[#40121a] border-amber-400 ring-2 ring-amber-400/50 scale-[1.01]'
                        : 'bg-[#5c1a24] hover:bg-[#681d29] border-[#852735]'
                    }`}
                  >
                    <div className="min-w-0 pr-1">
                      <div className="text-[8.5px] font-bold text-white uppercase tracking-wider leading-tight">
                        sapato / tenis
                      </div>
                      <div className="text-[9.5px] font-semibold text-slate-100 truncate max-w-[85px] leading-tight">
                        {equippedBoots?.name || 'Vazio'}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-xl drop-shadow">{equippedBoots?.icon || '🥾'}</span>
                      {equippedBoots ? (
                        <button
                          onClick={unequipArmorBoots}
                          className="text-[7.5px] font-mono bg-rose-950 hover:bg-rose-800 text-rose-200 px-1 py-0.5 rounded border border-rose-500/40 cursor-pointer"
                          title="Desequipar para a mochila"
                        >
                          ✕
                        </button>
                      ) : (
                        <span className="text-[8px] font-mono bg-black/40 text-purple-300 px-1 py-0.2 rounded">
                          Pés
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* COLUNA CENTRAL: RETÂNGULO DO PERSONAGEM COMPACTO */}
                <div className="md:col-span-6 bg-[#5c1a24] border-2 border-[#852735] rounded-xl p-2 flex flex-col justify-between items-center relative overflow-hidden shadow-inner h-[196px]">
                  {/* Rótulo superior */}
                  <div className="w-full flex items-center justify-between border-b border-white/10 pb-1 leading-none">
                    <span className="text-xs font-bold text-white tracking-widest uppercase font-mono">
                      personagem
                    </span>
                    <span className="text-[9px] font-mono text-amber-200 bg-black/30 px-1.5 py-0.5 rounded-full">
                      Antônio Santos
                    </span>
                  </div>

                  {/* Visual Paperdoll / Boneco do Protagonista com Roupas Equipadas */}
                  <div className="relative my-auto flex flex-col items-center justify-center py-0.5">
                    {/* Cabeça & Chapéu */}
                    <div className="relative flex flex-col items-center">
                      <div className="text-2xl filter drop-shadow z-20 -mb-2">
                        {equippedHead?.icon || '👒'}
                      </div>
                      <div className="w-9 h-9 rounded-full bg-[#e0b084] border-2 border-[#b07d52] shadow flex items-center justify-center text-[10px]">
                        🙂
                      </div>
                    </div>

                    {/* Torso & Mãos laterais */}
                    <div className="relative flex items-center gap-2 -mt-1 z-10">
                      {/* Mão Esquerda (visualmente à esquerda da tela) */}
                      <div
                        className="w-7 h-7 rounded-md bg-black/40 border border-cyan-400/60 flex flex-col items-center justify-center shadow"
                        title="Item na Mão Esquerda"
                      >
                        <span className="text-xs">{equippedLeft?.icon || '✋'}</span>
                      </div>

                      {/* Torso / Camisa */}
                      <div className="w-16 h-12 rounded-lg bg-[#2b4c6f] border border-[#1c324a] shadow flex flex-col items-center justify-center text-center text-white">
                        <span className="text-base drop-shadow leading-none">{equippedChest?.icon || '👕'}</span>
                        <span className="text-[7.5px] font-semibold tracking-tight truncate max-w-[55px] leading-tight">
                          {equippedChest?.name || 'Camisa'}
                        </span>
                      </div>

                      {/* Mão Direita (visualmente à direita da tela) */}
                      <div
                        className="w-7 h-7 rounded-md bg-black/40 border border-amber-400/60 flex flex-col items-center justify-center shadow"
                        title="Item na Mão Direita"
                      >
                        <span className="text-xs">{equippedRight?.icon || '✋'}</span>
                      </div>
                    </div>

                    {/* Pernas / Calça */}
                    <div className="w-12 h-8 rounded-b bg-[#1f3044] border-x border-b border-[#14202e] shadow flex items-center justify-center text-white -mt-0.5">
                      <span className="text-xs leading-none">{equippedLegs?.icon || '👖'}</span>
                    </div>

                    {/* Pés / Sapatos */}
                    <div className="flex items-center gap-1.5 -mt-0.5">
                      <div className="w-5 h-2.5 rounded bg-[#3b2314] text-[8px] flex items-center justify-center">
                        {equippedBoots?.icon || '🥾'}
                      </div>
                      <div className="w-5 h-2.5 rounded bg-[#3b2314] text-[8px] flex items-center justify-center">
                        {equippedBoots?.icon || '🥾'}
                      </div>
                    </div>
                  </div>

                  {/* Status Bar do Personagem */}
                  <div className="w-full bg-black/40 rounded-lg p-1 border border-white/10 grid grid-cols-3 gap-1 text-center text-[8.5px] font-mono leading-tight">
                    <div>
                      <span className="text-slate-400 block text-[7.5px]">Vida:</span>
                      <span className="text-rose-400 font-bold">100 / 100</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[7.5px]">Estamina:</span>
                      <span className="text-amber-400 font-bold">{stamina} / 250</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[7.5px]">Defesa:</span>
                      <span className="text-emerald-400 font-bold">+28 Def</span>
                    </div>
                  </div>
                </div>

                {/* COLUNA DIREITA: SLOTS DE MÃO DIREITA, MÃO ESQUERDA E MOCHILA (+12 SLOTS) */}
                <div className="md:col-span-3 flex flex-col gap-1.5 justify-between">
                  {/* Slot: item da mão DIREITA */}
                  <div
                    onDragOver={(e) => handleDragOver(e, 'right_hand')}
                    onDragLeave={(e) => handleDragLeave(e, 'right_hand')}
                    onDrop={(e) => handleDropOnSlot(e, 'right_hand')}
                    draggable={!!equippedRight}
                    onDragStart={(e) => equippedRight && handleDragStart(e, equippedRight.id)}
                    onDragEnd={handleDragEnd}
                    className={`h-[63px] p-1.5 rounded-lg transition-all border flex flex-col justify-between ${
                      dragOverTarget === 'right_hand'
                        ? 'bg-[#40121a] border-amber-400 ring-2 ring-amber-400/50 scale-[1.01]'
                        : 'bg-[#5c1a24] hover:bg-[#681d29] border-[#852735]'
                    }`}
                  >
                    <div className="flex items-center justify-between leading-none">
                      <span className="text-[8px] font-bold text-white uppercase tracking-wider">
                        MÃO DIREITA
                      </span>
                      <span className="text-[8.5px] font-black text-amber-300 uppercase font-mono">
                        [LMB]
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-1 bg-black/30 px-1.5 py-1 rounded border border-white/10">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-lg leading-none drop-shadow">{equippedRight?.icon || '✋'}</span>
                        <div className="min-w-0 leading-tight">
                          <div className="text-[9.5px] font-bold text-white truncate">
                            {equippedRight?.name || 'Mão Vazia'}
                          </div>
                          <div className="text-[7.5px] text-slate-300 truncate">
                            {equippedRight ? `${equippedRight.category} (x${equippedRight.count})` : 'Ferramenta/Arma'}
                          </div>
                        </div>
                      </div>
                      {equippedRight && (
                        <button
                          onClick={unequipFromRightHand}
                          className="text-[7.5px] font-mono bg-rose-950 hover:bg-rose-800 text-rose-200 px-1 py-0.5 rounded border border-rose-500/40 cursor-pointer shrink-0"
                          title="Guardar de volta no inventário"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Slot: item da mão ESQUERDA */}
                  <div
                    onDragOver={(e) => handleDragOver(e, 'left_hand')}
                    onDragLeave={(e) => handleDragLeave(e, 'left_hand')}
                    onDrop={(e) => handleDropOnSlot(e, 'left_hand')}
                    draggable={!!equippedLeft}
                    onDragStart={(e) => equippedLeft && handleDragStart(e, equippedLeft.id)}
                    onDragEnd={handleDragEnd}
                    className={`h-[63px] p-1.5 rounded-lg transition-all border flex flex-col justify-between ${
                      dragOverTarget === 'left_hand'
                        ? 'bg-[#1b3d4a] border-cyan-400 ring-2 ring-cyan-400/60 scale-[1.01]'
                        : 'bg-[#5c1a24] hover:bg-[#681d29] border-[#852735]'
                    }`}
                  >
                    <div className="flex items-center justify-between leading-none">
                      <span className="text-[8px] font-bold text-white uppercase tracking-wider">
                        MÃO ESQUERDA
                      </span>
                      <span className="text-[8.5px] font-black text-cyan-300 uppercase font-mono">
                        [RMB]
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-1 bg-black/30 px-1.5 py-1 rounded border border-white/10">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-lg leading-none drop-shadow">{equippedLeft?.icon || '✋'}</span>
                        <div className="min-w-0 leading-tight">
                          <div className="text-[9.5px] font-bold text-white truncate">
                            {equippedLeft?.name || 'Mão Vazia'}
                          </div>
                          <div className="text-[7.5px] text-slate-300 truncate">
                            {equippedLeft ? `${equippedLeft.category} (x${equippedLeft.count})` : 'Arraste item aqui'}
                          </div>
                        </div>
                      </div>
                      {equippedLeft && (
                        <button
                          onClick={unequipFromLeftHand}
                          className="text-[7.5px] font-mono bg-rose-950 hover:bg-rose-800 text-rose-200 px-1 py-0.5 rounded border border-rose-500/40 cursor-pointer shrink-0"
                          title="Guardar de volta no inventário"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Slot: MOCHILA (+12 espaços extras no inventário) */}
                  <div
                    onDragOver={(e) => handleDragOver(e, 'backpack')}
                    onDragLeave={(e) => handleDragLeave(e, 'backpack')}
                    onDrop={(e) => handleDropOnSlot(e, 'backpack')}
                    draggable={!!equippedBackpack}
                    onDragStart={(e) => equippedBackpack && handleDragStart(e, equippedBackpack.id)}
                    onDragEnd={handleDragEnd}
                    className={`h-[63px] p-1.5 rounded-lg transition-all border flex flex-col justify-between ${
                      dragOverTarget === 'backpack'
                        ? 'bg-[#462f12] border-amber-300 ring-2 ring-amber-400/60 scale-[1.01]'
                        : equippedBackpack
                        ? 'bg-[#4d2015] hover:bg-[#5b2618] border-amber-500/60'
                        : 'bg-[#3b1219]/80 hover:bg-[#4b1720] border-dashed border-amber-500/40'
                    }`}
                  >
                    <div className="flex items-center justify-between leading-none">
                      <span className="text-[8px] font-bold text-amber-200 uppercase tracking-wider">
                        MOCHILA
                      </span>
                      <span className="text-[8px] font-black text-emerald-300 uppercase font-mono">
                        {equippedBackpack ? '+12 SLOTS' : '6 SLOTS'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-1 bg-black/30 px-1.5 py-1 rounded border border-white/10">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-lg leading-none drop-shadow">{equippedBackpack?.icon || '🎒'}</span>
                        <div className="min-w-0 leading-tight">
                          <div className="text-[9.5px] font-bold text-white truncate">
                            {equippedBackpack?.name || 'Sem Mochila'}
                          </div>
                          <div className="text-[7.5px] text-amber-200/80 truncate">
                            {equippedBackpack ? '18 espaços ativos' : 'Arraste mochila aqui'}
                          </div>
                        </div>
                      </div>
                      {equippedBackpack && (
                        <button
                          onClick={unequipBackpack}
                          className="text-[7.5px] font-mono bg-rose-950 hover:bg-rose-800 text-rose-200 px-1 py-0.5 rounded border border-rose-500/40 cursor-pointer shrink-0"
                          title="Desequipar mochila (requer máx. 5 itens no inventário)"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* SEÇÃO INFERIOR: INVENTÁRIO / MOCHILA (6 base + 12 da mochila = 18 slots em 6x3) */}
              <div className="space-y-1 pt-1.5 border-t border-[#3a1016]">
                <div className="flex items-center justify-between leading-none">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-black text-white tracking-widest uppercase font-mono">
                      INVENTÁRIO
                    </h3>
                    <span className="text-[9px] text-slate-400 hidden sm:inline">
                      Reorganize livremente arrastando entre slots ou solte fora da janela para dropar
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[9px] font-mono">
                    <span className="text-emerald-300 bg-[#132b1c] px-2 py-0.5 rounded border border-emerald-700/50">
                      Espaços: <strong>{inventory.length}</strong> / {maxBackpackSlots}
                    </span>
                    <span className="text-amber-300 bg-[#3d1117] px-2 py-0.5 rounded border border-[#6b1e2a]">
                      Peso: <strong>{totalWeight} kg</strong>
                    </span>
                  </div>
                </div>

                {/* Grid 6 colunas x 3 linhas = 18 slots (slots 1..6 base + slots 7..18 desbloqueados pela mochila) */}
                <div className="grid grid-cols-6 gap-1.5">
                  {Array.from({ length: 18 }, (_, idx) => {
                    const slotNumber = idx + 1;
                    const isLocked = slotNumber > maxBackpackSlots;
                    const item = inventory.find((i) => i.slotNumber === slotNumber);
                    const isSlotTarget = dragOverTarget === `mochila_${slotNumber}`;

                    if (isLocked) {
                      return (
                        <div
                          key={`mochila-locked-${slotNumber}`}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => handleDropOnMochilaSlot(e, slotNumber)}
                          className="h-[43px] p-1 rounded-lg border border-dashed border-[#3a151d] bg-[#1e090d]/70 flex flex-col justify-center items-center text-center opacity-55 select-none"
                          title={`Slot #${slotNumber} bloqueado — Equipe uma Mochila no slot correspondente para liberar +12 espaços`}
                        >
                          <span className="text-[11px] leading-none">🔒</span>
                          <span className="text-[7px] font-mono text-rose-300/60 mt-0.5">#{slotNumber} Mochila</span>
                        </div>
                      );
                    }

                    if (!item) {
                      return (
                        <div
                          key={`mochila-empty-${slotNumber}`}
                          onDragOver={(e) => handleDragOver(e, `mochila_${slotNumber}`)}
                          onDragLeave={(e) => handleDragLeave(e, `mochila_${slotNumber}`)}
                          onDrop={(e) => handleDropOnMochilaSlot(e, slotNumber)}
                          className={`h-[43px] p-1 rounded-lg border border-dashed flex flex-col justify-center items-center text-center transition-all select-none ${
                            isSlotTarget
                              ? 'bg-[#40121a] border-amber-400 scale-105'
                              : 'bg-[#3b1219]/60 border-[#5a1c27] text-stone-600'
                          }`}
                        >
                          <span className="text-[7.5px] font-mono font-bold text-amber-500/40">#{slotNumber}</span>
                          <span className="text-[7.5px] font-mono font-semibold uppercase tracking-wider text-rose-300/40">
                            LIVRE
                          </span>
                        </div>
                      );
                    }

                    const isDraggingThis = draggedItemId === item.id;

                    return (
                      <div
                        key={item.id}
                        draggable={true}
                        onDragStart={(e) => handleDragStart(e, item.id)}
                        onDragEnd={handleDragEnd}
                        onDragOver={(e) => handleDragOver(e, `mochila_${slotNumber}`)}
                        onDragLeave={(e) => handleDragLeave(e, `mochila_${slotNumber}`)}
                        onDrop={(e) => handleDropOnMochilaSlot(e, slotNumber)}
                        onClick={() => {
                          if (item.allowedHand === 'left_only') {
                            equipToLeftHand(item.id);
                          } else if (item.allowedHand === 'armor_head') {
                            equipArmorHead(item.id);
                          } else if (item.allowedHand === 'armor_chest') {
                            equipArmorChest(item.id);
                          } else if (item.allowedHand === 'armor_legs') {
                            equipArmorLegs(item.id);
                          } else if (item.allowedHand === 'armor_boots') {
                            equipArmorBoots(item.id);
                          } else if (item.allowedHand === 'backpack') {
                            equipBackpack(item.id);
                          } else {
                            equipToRightHand(item.id);
                          }
                        }}
                        className={`h-[43px] p-1 rounded-lg border flex flex-col justify-between items-center text-center cursor-grab active:cursor-grabbing transition-all select-none group ${
                          isDraggingThis
                            ? 'opacity-40 scale-95 border-amber-400'
                            : isSlotTarget
                            ? 'bg-[#6c1e2b] border-amber-400 ring-1 ring-amber-400'
                            : 'bg-[#5c1a24] hover:bg-[#6c1e2b] border-[#852735] hover:border-[#a83344]'
                        }`}
                        title={`${item.name} — ${item.description} (Clique para equipar ou arraste para reorganizar / dropar fora)`}
                      >
                        {/* Indicador superior */}
                        <div className="w-full flex items-center justify-between text-[7.5px] font-mono text-slate-300 leading-none">
                          <span className="font-bold text-amber-200">#{item.slotNumber}</span>
                          {item.count > 1 ? (
                            <span className="bg-black/60 text-white font-bold px-0.5 rounded text-[7px]">x{item.count}</span>
                          ) : (
                            <span className="text-[7px] text-slate-400">{item.weightKg}k</span>
                          )}
                        </div>

                        {/* Ícone principal */}
                        <div className="text-base leading-none group-hover:scale-110 transition-transform drop-shadow">
                          {item.icon}
                        </div>

                        {/* Nome do item */}
                        <div className="text-[7.5px] font-bold text-white leading-none truncate w-full">
                          {item.name}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer compacto sem rolagem */}
            <div className="px-3.5 py-1.5 border-t border-[#3d1017] bg-[#1a0b0e] flex justify-between items-center text-[10px]">
              <div className="text-slate-300 flex items-center gap-1.5 text-[9.5px]">
                <span className="text-amber-400 font-bold">Dica:</span>
                <span>Arraste entre slots para organizar, para a Mochila/Mãos para equipar, ou fora da janela para dropar (30s).</span>
              </div>
              <button
                onClick={() => {
                  setIsMochilaOpen(false);
                  playSfx('click');
                }}
                className="px-3 py-1 rounded text-[10px] font-semibold bg-amber-400 hover:bg-amber-300 text-slate-950 transition-colors cursor-pointer shadow font-mono shrink-0"
              >
                Fechar [ESC]
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Configurações: Som, Música, Sensibilidade do Mouse e Controles */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-150 select-none">
          <div className="bg-[#0f141d] border-2 border-[#22344c] rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col">
            {/* Header do Modal */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#1f2d3f] bg-[#0c1017]">
              <div className="flex items-center gap-2.5">
                <Settings className="w-5 h-5 text-amber-400 animate-spin-slow" />
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-white tracking-wide font-mono uppercase">
                    Configurações do Jogo
                  </h2>
                  <div className="text-[10px] text-slate-400">
                    Ajustes de som, música, sensibilidade do mouse e guia de controles
                  </div>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsSettingsOpen(false);
                  playSfx('click');
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1a2536] transition-colors cursor-pointer"
                title="Fechar Configurações [ESC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Abas de Navegação */}
            <div className="flex items-center border-b border-[#1f2d3f] bg-[#121924] px-4 pt-2 gap-1.5">
              <button
                onClick={() => {
                  setSettingsTab('audio');
                  playSfx('click');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-t-lg text-xs font-semibold transition-all cursor-pointer ${
                  settingsTab === 'audio'
                    ? 'bg-[#1b2535] text-amber-400 border-t-2 border-amber-400 border-x border-[#28384f]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#16202e]'
                }`}
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Som & Música</span>
              </button>

              <button
                onClick={() => {
                  setSettingsTab('mouse');
                  playSfx('click');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-t-lg text-xs font-semibold transition-all cursor-pointer ${
                  settingsTab === 'mouse'
                    ? 'bg-[#1b2535] text-amber-400 border-t-2 border-amber-400 border-x border-[#28384f]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#16202e]'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Sensibilidade</span>
              </button>

              <button
                onClick={() => {
                  setSettingsTab('controls');
                  playSfx('click');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-t-lg text-xs font-semibold transition-all cursor-pointer ${
                  settingsTab === 'controls'
                    ? 'bg-[#1b2535] text-amber-400 border-t-2 border-amber-400 border-x border-[#28384f]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#16202e]'
                }`}
              >
                <Keyboard className="w-3.5 h-3.5" />
                <span>Controles</span>
              </button>
            </div>

            {/* Conteúdo das Configurações */}
            <div className="p-4 sm:p-5 bg-[#0d121a] min-h-[290px] flex flex-col justify-between">
              {/* ABA 1: SOM E MÚSICA */}
              {settingsTab === 'audio' && (
                <div className="space-y-4 animate-in fade-in duration-100">
                  {/* Som do Jogo (SFX) */}
                  <div className="bg-[#141d2a] p-3.5 rounded-xl border border-[#223146] space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Volume2 className="w-4 h-4 text-amber-400" />
                        <span className="text-xs font-bold text-white uppercase font-mono">
                          Som do Jogo (SFX)
                        </span>
                      </div>
                      <span className="text-xs font-mono font-bold text-amber-400">
                        {isMuted ? 'Mudo (0%)' : `${sfxVolume}%`}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={isMuted ? 0 : sfxVolume}
                        disabled={isMuted}
                        onChange={(e) => setSfxVolume(Number(e.target.value))}
                        className="w-full accent-amber-400 cursor-pointer h-2 bg-[#202c3e] rounded-lg"
                      />
                      <button
                        onClick={() => playSfx('slash')}
                        disabled={isMuted || sfxVolume === 0}
                        className="px-2.5 py-1 rounded bg-[#1e2c3e] hover:bg-[#28394f] text-[11px] font-semibold text-slate-200 transition-colors shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed border border-[#2e405a]"
                      >
                        Testar Som
                      </button>
                    </div>

                    <p className="text-[10px] text-slate-400">
                      Controla o volume de ataques de espada, arar terra, regar, colher e passos.
                    </p>
                  </div>

                  {/* Música do Jogo */}
                  <div className="bg-[#141d2a] p-3.5 rounded-xl border border-[#223146] space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Music className="w-4 h-4 text-emerald-400" />
                        <span className="text-xs font-bold text-white uppercase font-mono">
                          Música Ambiente
                        </span>
                      </div>
                      <span className="text-xs font-mono font-bold text-emerald-400">
                        {isMuted ? 'Mudo (0%)' : `${musicVolume}%`}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={isMuted ? 0 : musicVolume}
                        disabled={isMuted}
                        onChange={(e) => setMusicVolume(Number(e.target.value))}
                        className="w-full accent-emerald-400 cursor-pointer h-2 bg-[#202c3e] rounded-lg"
                      />
                      <button
                        onClick={() => {
                          setIsMusicPlaying((prev) => !prev);
                          playSfx('click');
                        }}
                        className={`px-3 py-1 rounded text-[11px] font-bold flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer border ${
                          isMusicPlaying
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400'
                            : 'bg-[#1e2c3e] hover:bg-[#28394f] text-slate-200 border-[#2e405a]'
                        }`}
                      >
                        {isMusicPlaying ? (
                          <>
                            <Pause className="w-3 h-3" />
                            <span>Pausar</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3 h-3" />
                            <span>Tocar</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>Trilha Rústica: Viola Caipira & Vento Sertanejo (Sintetizador Web Audio)</span>
                      <span className={`font-mono font-semibold ${isMusicPlaying ? 'text-emerald-400' : 'text-slate-500'}`}>
                        {isMusicPlaying ? '● Tocando' : '○ Parada'}
                      </span>
                    </div>
                  </div>

                  {/* Silenciar Tudo */}
                  <div className="flex items-center justify-between px-2 pt-1">
                    <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isMuted}
                        onChange={(e) => {
                          setIsMuted(e.target.checked);
                          playSfx('click');
                        }}
                        className="w-4 h-4 rounded accent-rose-500 cursor-pointer"
                      />
                      <span>Silenciar todo o áudio (Modo Silencioso)</span>
                    </label>

                    {isMuted && (
                      <span className="text-[10px] text-rose-400 font-mono flex items-center gap-1">
                        <VolumeX className="w-3 h-3" /> Áudio Mutado
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* ABA 2: SENSIBILIDADE DO MOUSE */}
              {settingsTab === 'mouse' && (
                <div className="space-y-4 animate-in fade-in duration-100">
                  <div className="bg-[#141d2a] p-3.5 rounded-xl border border-[#223146] space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sliders className="w-4 h-4 text-amber-400" />
                        <span className="text-xs font-bold text-white uppercase font-mono">
                          Sensibilidade da Câmera & Visão
                        </span>
                      </div>
                      <span className="text-xs font-mono font-bold text-amber-400 bg-black/40 px-2 py-0.5 rounded border border-amber-400/30">
                        {mouseSensitivity.toFixed(2)}x
                      </span>
                    </div>

                    <div>
                      <input
                        type="range"
                        min="0.2"
                        max="3.0"
                        step="0.05"
                        value={mouseSensitivity}
                        onChange={(e) => setMouseSensitivity(Number(e.target.value))}
                        className="w-full accent-amber-400 cursor-pointer h-2 bg-[#202c3e] rounded-lg"
                      />
                      <div className="flex justify-between text-[9px] font-mono text-slate-500 mt-1">
                        <span>0.2x (Lenta)</span>
                        <span>1.0x (Padrão)</span>
                        <span>2.0x (Rápida)</span>
                        <span>3.0x (Máxima)</span>
                      </div>
                    </div>

                    {/* Predefinições Rápidas */}
                    <div>
                      <span className="text-[10px] text-slate-400 block mb-1.5 font-medium">
                        Predefinições Rápidas:
                      </span>
                      <div className="grid grid-cols-4 gap-1.5">
                        {[
                          { label: 'Lenta', val: 0.5 },
                          { label: 'Padrão', val: 1.0 },
                          { label: 'Ágil', val: 1.6 },
                          { label: 'Rápida', val: 2.4 },
                        ].map((preset) => (
                          <button
                            key={preset.label}
                            onClick={() => {
                              setMouseSensitivity(preset.val);
                              playSfx('click');
                            }}
                            className={`py-1 text-[11px] font-mono rounded border transition-colors cursor-pointer ${
                              Math.abs(mouseSensitivity - preset.val) < 0.05
                                ? 'bg-amber-400 text-slate-950 font-bold border-amber-300'
                                : 'bg-[#1b2636] hover:bg-[#223145] text-slate-300 border-[#27384e]'
                            }`}
                          >
                            {preset.label} ({preset.val}x)
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Inverter Eixo Y */}
                    <div className="pt-2 border-t border-[#1f2d3f] flex items-center justify-between">
                      <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={invertMouseY}
                          onChange={(e) => {
                            setInvertMouseY(e.target.checked);
                            playSfx('click');
                          }}
                          className="w-4 h-4 rounded accent-amber-400 cursor-pointer"
                        />
                        <span>Inverter eixo vertical da câmera (Invert Y-Axis)</span>
                      </label>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {invertMouseY ? 'Eixo Invertido' : 'Normal'}
                      </span>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400 bg-[#121924] p-3 rounded-xl border border-[#1f2d3f]">
                    💡 <strong>Como funciona:</strong> Ao mover o mouse sobre o canvas, a câmera e o tronco do personagem giram suavemente na velocidade multiplicada por este valor, sem precisar de cliques.
                  </div>
                </div>
              )}

              {/* ABA 3: CONTROLES DO JOGO (GUIA VISUAL COMPLETO PC) */}
              {settingsTab === 'controls' && (
                <div className="space-y-2 animate-in fade-in duration-100">
                  <div className="text-[11px] text-slate-300 font-mono mb-1 flex items-center justify-between">
                    <span className="font-bold text-amber-400 uppercase">Mapeamento de Teclas & Mouse:</span>
                    <span className="text-[10px] text-slate-500">PC / Teclado e Mouse</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs max-h-[235px] overflow-y-auto pr-1">
                    {/* W A S D */}
                    <div className="bg-[#141d2a] p-2 rounded-lg border border-[#223146] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white text-[11px]">Movimentação</div>
                        <div className="text-[10px] text-slate-400">Frente, ré e laterais fixas</div>
                      </div>
                      <div className="flex gap-1 font-mono font-bold text-amber-300 text-xs bg-black/40 px-2 py-1 rounded border border-white/10">
                        W A S D
                      </div>
                    </div>

                    {/* Mouse Look */}
                    <div className="bg-[#141d2a] p-2 rounded-lg border border-[#223146] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white text-[11px]">Girar Visão & Câmera</div>
                        <div className="text-[10px] text-slate-400">Câmera 3ª pessoa e rotação</div>
                      </div>
                      <div className="font-mono font-bold text-cyan-300 text-xs bg-black/40 px-2 py-1 rounded border border-white/10">
                        Mover Mouse
                      </div>
                    </div>

                    {/* LMB */}
                    <div className="bg-[#141d2a] p-2 rounded-lg border border-[#223146] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-amber-400 text-[11px]">Ação da Mão Direita</div>
                        <div className="text-[10px] text-slate-400">Ataque com espada, enxada, regador</div>
                      </div>
                      <div className="font-mono font-bold text-amber-300 text-xs bg-black/40 px-2 py-1 rounded border border-white/10">
                        LMB (Esq)
                      </div>
                    </div>

                    {/* RMB */}
                    <div className="bg-[#141d2a] p-2 rounded-lg border border-[#223146] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-cyan-400 text-[11px]">Ação da Mão Esquerda</div>
                        <div className="text-[10px] text-slate-400">Lanterna, escudo, comida, semente</div>
                      </div>
                      <div className="font-mono font-bold text-cyan-300 text-xs bg-black/40 px-2 py-1 rounded border border-white/10">
                        RMB (Dir)
                      </div>
                    </div>

                    {/* Espaço */}
                    <div className="bg-[#141d2a] p-2 rounded-lg border border-[#223146] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white text-[11px]">Pulo</div>
                        <div className="text-[10px] text-slate-400">Salto físico com gravidade</div>
                      </div>
                      <div className="font-mono font-bold text-slate-200 text-xs bg-black/40 px-2 py-1 rounded border border-white/10">
                        Espaço
                      </div>
                    </div>

                    {/* E */}
                    <div className="bg-[#141d2a] p-2 rounded-lg border border-[#223146] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white text-[11px]">Interação & Pegar Item</div>
                        <div className="text-[10px] text-slate-400">Colher, placas, baú ou pegar do chão</div>
                      </div>
                      <div className="font-mono font-bold text-emerald-400 text-xs bg-black/40 px-2 py-1 rounded border border-white/10">
                        Tecla E
                      </div>
                    </div>

                    {/* Q */}
                    <div className="bg-[#141d2a] p-2 rounded-lg border border-[#223146] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white text-[11px]">Dropar Item da Mão</div>
                        <div className="text-[10px] text-slate-400">Solta item no chão por 30 segundos</div>
                      </div>
                      <div className="font-mono font-bold text-rose-400 text-xs bg-black/40 px-2 py-1 rounded border border-white/10">
                        Tecla Q
                      </div>
                    </div>

                    {/* B ou I */}
                    <div className="bg-[#141d2a] p-2 rounded-lg border border-[#223146] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white text-[11px]">Mochila & Inventário</div>
                        <div className="text-[10px] text-slate-400">Abre grade de itens e armaduras</div>
                      </div>
                      <div className="font-mono font-bold text-amber-300 text-xs bg-black/40 px-2 py-1 rounded border border-white/10">
                        B ou I
                      </div>
                    </div>

                    {/* Drag & Drop */}
                    <div className="bg-[#141d2a] p-2 rounded-lg border border-[#223146] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white text-[11px]">Equipar Mão Esquerda / Armadura</div>
                        <div className="text-[10px] text-slate-400">Arraste itens do inventário com o cursor</div>
                      </div>
                      <div className="font-mono font-bold text-cyan-300 text-xs bg-black/40 px-2 py-1 rounded border border-white/10">
                        Arrastar
                      </div>
                    </div>

                    {/* 1 a 8 */}
                    <div className="bg-[#141d2a] p-2 rounded-lg border border-[#223146] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white text-[11px]">Atalhos da Hotbar</div>
                        <div className="text-[10px] text-slate-400">Equipa item rápido na mão</div>
                      </div>
                      <div className="font-mono font-bold text-slate-200 text-xs bg-black/40 px-2 py-1 rounded border border-white/10">
                        1 até 8
                      </div>
                    </div>

                    {/* ESC */}
                    <div className="bg-[#141d2a] p-2 rounded-lg border border-[#223146] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white text-[11px]">Configurações / Fechar</div>
                        <div className="text-[10px] text-slate-400">Abre este menu ou fecha janelas</div>
                      </div>
                      <div className="font-mono font-bold text-rose-300 text-xs bg-black/40 px-2 py-1 rounded border border-white/10">
                        ESC
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Botões do Rodapé de Configurações */}
              <div className="pt-3 border-t border-[#1f2d3f] flex items-center justify-between">
                <button
                  onClick={() => {
                    setSfxVolume(80);
                    setMusicVolume(55);
                    setIsMuted(false);
                    setMouseSensitivity(1.0);
                    setInvertMouseY(false);
                    playSfx('click');
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-[#1a2536] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restaurar Padrões</span>
                </button>

                <button
                  onClick={() => {
                    setIsSettingsOpen(false);
                    playSfx('click');
                  }}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 transition-colors cursor-pointer shadow font-mono"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Salvar & Fechar [ESC]</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal do Baú Rústico da Fazenda (Pilhagem máx: 48 no baú, 24 na mochila) */}
      {isChestOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-150 select-none">
          <div className="bg-[#120d09] border-2 border-[#5c3e23] rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col">
            {/* Header do Baú */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#3b2413] bg-[#1d120a]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#3d2412] border border-[#7d4e28] flex items-center justify-center text-amber-400">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-amber-200 tracking-wide font-mono uppercase flex items-center gap-2">
                    <span>Baú Rústico da Fazenda</span>
                    <span className="text-[10px] bg-amber-950/80 text-amber-300 border border-amber-700/50 px-2 py-0.5 rounded font-sans font-normal">
                      Capacidade Máx: 48 por slot
                    </span>
                  </h2>
                  <div className="text-[11px] text-amber-400/70">
                    Armazene colheitas de milho, ferramentas e mantimentos com segurança na varanda
                  </div>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsChestOpen(false);
                  playSfx('click');
                }}
                className="p-1.5 rounded-lg text-amber-400/80 hover:text-white hover:bg-[#3d2412] transition-colors cursor-pointer"
                title="Fechar Baú [ESC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Conteúdo: Mochila (Esq) vs Baú (Dir) */}
            <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[75vh] overflow-y-auto">
              {/* Coluna 1: Mochila do Jogador */}
              <div className="bg-[#1a120c] p-3.5 rounded-xl border border-[#4a2e18] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#382010]">
                    <div className="flex items-center gap-2">
                      <Backpack className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-bold text-amber-100 uppercase font-mono">
                        Sua Mochila
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={storeAllInChest}
                        disabled={inventory.length === 0}
                        className="px-2 py-0.5 text-[10px] font-bold rounded bg-amber-700/80 hover:bg-amber-600 disabled:opacity-40 disabled:cursor-not-allowed text-white shadow font-mono cursor-pointer transition-colors"
                        title="Guardar todos os itens da mochila no Baú"
                      >
                        🎒 Guardar Tudo
                      </button>
                      <span className="text-[10px] text-amber-400/80 font-mono bg-black/40 px-2 py-0.5 rounded border border-amber-900/50">
                        ({inventory.length}/{maxBackpackSlots} slots)
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
                    {inventory.length === 0 ? (
                      <div className="text-center py-8 text-xs text-amber-500/50 italic">
                        Mochila vazia no momento.
                      </div>
                    ) : (
                      inventory.map((item) => (
                        <div
                          key={item.id}
                          className="bg-[#24170f] hover:bg-[#311f15] border border-[#52331b] p-2 rounded-lg flex items-center justify-between transition-colors gap-2"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-xl shrink-0">{item.icon}</span>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white flex items-center gap-1.5 truncate">
                                <span>{item.name}</span>
                                <span className="text-[10px] text-amber-300 font-mono font-semibold bg-black/40 px-1.5 py-0.2 rounded shrink-0">
                                  x{item.count}
                                </span>
                              </div>
                              <div className="text-[10px] text-amber-400/60 truncate">
                                {item.category} • Slot #{item.slotNumber}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() => storeQuantityInChest(item.id, 1)}
                              className="px-2 py-1 text-[10px] font-mono font-bold rounded bg-amber-800/80 hover:bg-amber-700 text-amber-100 border border-amber-600/40 cursor-pointer transition-colors"
                              title="Guardar 1 unidade no Baú"
                            >
                              -1
                            </button>
                            {item.count > 1 && (
                              <button
                                onClick={() => storeQuantityInChest(item.id, Math.min(5, item.count))}
                                className="px-2 py-1 text-[10px] font-mono font-bold rounded bg-amber-800/80 hover:bg-amber-700 text-amber-100 border border-amber-600/40 cursor-pointer transition-colors"
                                title="Guardar 5 unidades no Baú"
                              >
                                -5
                              </button>
                            )}
                            <button
                              onClick={() => storeQuantityInChest(item.id, item.count)}
                              className="px-2.5 py-1 text-[11px] font-bold rounded bg-amber-600/90 hover:bg-amber-500 text-white shadow transition-all cursor-pointer flex items-center gap-1"
                              title="Guardar tudo deste item no Baú"
                            >
                              <span>Tudo</span>
                              <span className="text-xs">➔</span>
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-[#382010] text-[10.5px] text-amber-400/70">
                  🎒 <em>Limite de transporte:</em> Milho é agrupado até 24 espigas por slot.
                </div>
              </div>

              {/* Coluna 2: Conteúdo do Baú da Fazenda */}
              <div className="bg-[#1a120c] p-3.5 rounded-xl border border-[#4a2e18] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#382010]">
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-bold text-amber-100 uppercase font-mono">
                        Baú da Varanda
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={takeAllFromChest}
                        disabled={chestItems.length === 0}
                        className="px-2.5 py-0.5 text-[10px] font-bold rounded bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed text-white shadow font-mono cursor-pointer transition-colors"
                        title="Pegar todos os itens do Baú para a Mochila"
                      >
                        📦 Pegar Todos
                      </button>
                      <span className="text-[10px] text-amber-400/80 font-mono bg-black/40 px-2 py-0.5 rounded border border-amber-900/50">
                        ({chestItems.length}/24)
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
                    {chestItems.length === 0 ? (
                      <div className="text-center py-8 text-xs text-amber-500/50 italic">
                        O baú está vazio. Guarde aqui o excedente da sua colheita!
                      </div>
                    ) : (
                      chestItems.map((chestItem) => (
                        <div
                          key={chestItem.id}
                          className="bg-[#24170f] hover:bg-[#311f15] border border-[#52331b] p-2 rounded-lg flex items-center justify-between transition-colors gap-2"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-xl shrink-0">{chestItem.icon}</span>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white flex items-center gap-1.5 truncate">
                                <span>{chestItem.name}</span>
                                <span className="text-[10px] text-emerald-300 font-mono font-semibold bg-black/40 px-1.5 py-0.2 rounded shrink-0">
                                  {chestItem.count}/48
                                </span>
                              </div>
                              <div className="text-[10px] text-amber-400/60 truncate">
                                {chestItem.category} • Slot #{chestItem.slotNumber}
                              </div>
                            </div>
                          </div>

                          {/* Seletor de quantidade e botões de retirada */}
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() => takeQuantityFromChest(chestItem.id, 1)}
                              className="px-2 py-1 text-[10px] font-mono font-bold rounded bg-emerald-950/80 hover:bg-emerald-800 text-emerald-300 border border-emerald-600/40 cursor-pointer transition-colors"
                              title="Retirar 1 unidade para a Mochila"
                            >
                              +1
                            </button>
                            {chestItem.count > 5 && (
                              <button
                                onClick={() => takeQuantityFromChest(chestItem.id, 5)}
                                className="px-2 py-1 text-[10px] font-mono font-bold rounded bg-emerald-950/80 hover:bg-emerald-800 text-emerald-300 border border-emerald-600/40 cursor-pointer transition-colors"
                                title="Retirar 5 unidades para a Mochila"
                              >
                                +5
                              </button>
                            )}
                            {chestItem.count > 24 && (
                              <button
                                onClick={() => takeQuantityFromChest(chestItem.id, 24)}
                                className="px-2 py-1 text-[10px] font-mono font-bold rounded bg-emerald-950/80 hover:bg-emerald-800 text-emerald-300 border border-emerald-600/40 cursor-pointer transition-colors"
                                title="Retirar 24 unidades (1 pilha cheia)"
                              >
                                +24
                              </button>
                            )}
                            <button
                              onClick={() => takeQuantityFromChest(chestItem.id, chestItem.count)}
                              className="px-2.5 py-1 text-[11px] font-bold rounded bg-emerald-700 hover:bg-emerald-600 text-white shadow transition-all cursor-pointer flex items-center gap-1"
                              title="Retirar tudo deste item (máx 24 por slot)"
                            >
                              <span className="text-xs">⬅</span>
                              <span>Tudo</span>
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-[#382010] text-[10.5px] text-amber-400/70">
                  📦 <em>Regra de empilhamento:</em> Ao acumular 48 itens no mesmo slot, o excedente inicia um novo slot automaticamente.
                </div>
              </div>
            </div>

            {/* Rodapé do Baú */}
            <div className="px-5 py-3 border-t border-[#3b2413] bg-[#170e08] flex items-center justify-between">
              <span className="text-xs text-amber-300/80">
                Pressione <strong className="font-mono text-amber-200">ESC</strong> para fechar o baú.
              </span>
              <button
                onClick={() => {
                  setIsChestOpen(false);
                  playSfx('click');
                }}
                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-400 text-stone-950 font-mono shadow transition-colors cursor-pointer"
              >
                Fechar Baú [ESC]
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal da Placa do Galinheiro (Informações de Animais no Campo) */}
      {activeSign === 'coop' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-150 select-none">
          <div className="bg-[#101721] border-2 border-[#294263] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col">
            {/* Header da Placa */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#1c2e47] bg-[#0c131c]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#18273c] border border-[#2b4b75] flex items-center justify-center text-amber-400">
                  <ClipboardList className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-white tracking-wide font-mono uppercase">
                    Placa Informativa: Galinheiro da Fazenda
                  </h2>
                  <div className="text-[11px] text-slate-400">
                    Registro de aves e produção avícola da propriedade
                  </div>
                </div>
              </div>
              <button
                onClick={() => {
                  setActiveSign(null);
                  playSfx('click');
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1a293d] transition-colors cursor-pointer"
                title="Fechar [ESC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Ficha dos Animais */}
            <div className="p-5 space-y-4">
              <div className="bg-[#15202e] border border-[#233852] rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="text-3xl">🐔</span>
                    <div>
                      <div className="font-bold text-amber-300 text-sm">Pipoca</div>
                      <div className="text-[11px] text-slate-400">Galinha Caipira Poedeira</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-700/50 px-2 py-0.5 rounded">
                    Saúde: 100% Excelente
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-[#1e3046]">
                  <div className="bg-[#0e1622] p-2.5 rounded-lg border border-[#1b2b3f]">
                    <div className="text-[10px] text-slate-400 uppercase font-mono">Humor</div>
                    <div className="font-semibold text-pink-400 mt-0.5">💖 Muito Feliz</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Recebe carinho frequente</div>
                  </div>

                  <div className="bg-[#0e1622] p-2.5 rounded-lg border border-[#1b2b3f]">
                    <div className="text-[10px] text-slate-400 uppercase font-mono">Produção Diária</div>
                    <div className="font-semibold text-amber-300 mt-0.5">🥚 1x Ovo Fresco</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Colhido todas as manhãs</div>
                  </div>
                </div>

                <div className="text-[11px] text-slate-300 bg-[#0c121c] p-2.5 rounded-lg border border-[#1c2c42]">
                  🌽 <strong>Alimentação:</strong> Espigas frescas de milho crioulo da horta e sementes de girassol.
                </div>
              </div>

              <div className="text-[11px] text-slate-400 bg-[#0d141f] p-3 rounded-xl border border-[#1f3047] flex items-center gap-2">
                <span className="text-amber-400 text-base">💡</span>
                <span>
                  Para interagir diretamente com a Pipoca, aproxime-se dela e pressione a tecla <strong className="font-mono text-emerald-400">E</strong> para fazer carinho.
                </span>
              </div>
            </div>

            {/* Rodapé da Placa */}
            <div className="px-5 py-3 border-t border-[#1c2e47] bg-[#0c131c] flex items-center justify-between">
              <span className="text-xs text-slate-400">
                Pressione <strong className="font-mono text-slate-300">ESC</strong> ou clique para fechar.
              </span>
              <button
                onClick={() => {
                  setActiveSign(null);
                  playSfx('click');
                }}
                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono shadow transition-colors cursor-pointer"
              >
                Concluir Leitura [ESC]
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal da Placa do Celeiro (Informações de Gado e Cavalos) */}
      {activeSign === 'barn' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-150 select-none">
          <div className="bg-[#101721] border-2 border-[#294263] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col">
            {/* Header da Placa */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#1c2e47] bg-[#0c131c]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#18273c] border border-[#2b4b75] flex items-center justify-center text-amber-400">
                  <ClipboardList className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-white tracking-wide font-mono uppercase">
                    Placa Informativa: Celeiro & Curral
                  </h2>
                  <div className="text-[11px] text-slate-400">
                    Registro geral dos animais de médio e grande porte da fazenda
                  </div>
                </div>
              </div>
              <button
                onClick={() => {
                  setActiveSign(null);
                  playSfx('click');
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1a293d] transition-colors cursor-pointer"
                title="Fechar [ESC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Lista dos Animais do Celeiro */}
            <div className="p-5 space-y-3 max-h-[65vh] overflow-y-auto">
              {/* Vaca */}
              <div className="bg-[#15202e] border border-[#233852] rounded-xl p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🐮</span>
                  <div>
                    <div className="font-bold text-white text-xs">Mimosa (Vaca Holandesa)</div>
                    <div className="text-[10px] text-slate-400">Produz 1 balde de leite fresco por ordenha</div>
                  </div>
                </div>
                <span className="text-[10px] font-mono font-semibold text-emerald-400 bg-[#0e1622] px-2 py-0.5 rounded border border-emerald-900/50">
                  Leiteira Pronta
                </span>
              </div>

              {/* Cavalo */}
              <div className="bg-[#15202e] border border-[#233852] rounded-xl p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🐴</span>
                  <div>
                    <div className="font-bold text-white text-xs">Ventania (Cavalo Campeiro)</div>
                    <div className="text-[10px] text-slate-400">Equipado com sela de couro curtido</div>
                  </div>
                </div>
                <span className="text-[10px] font-mono font-semibold text-cyan-400 bg-[#0e1622] px-2 py-0.5 rounded border border-cyan-900/50">
                  Pronto p/ Galope
                </span>
              </div>

              {/* Ovelha */}
              <div className="bg-[#15202e] border border-[#233852] rounded-xl p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🐑</span>
                  <div>
                    <div className="font-bold text-white text-xs">Floquinho (Ovelha da Serra)</div>
                    <div className="text-[10px] text-slate-400">Lã pura e volumosa pronta para tosquia</div>
                  </div>
                </div>
                <span className="text-[10px] font-mono font-semibold text-amber-300 bg-[#0e1622] px-2 py-0.5 rounded border border-amber-900/50">
                  Lã 100%
                </span>
              </div>

              {/* Porco */}
              <div className="bg-[#15202e] border border-[#233852] rounded-xl p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🐷</span>
                  <div>
                    <div className="font-bold text-white text-xs">Torresmo (Porco Piau)</div>
                    <div className="text-[10px] text-slate-400">Descansando na palha do chiqueiro coberto</div>
                  </div>
                </div>
                <span className="text-[10px] font-mono font-semibold text-rose-300 bg-[#0e1622] px-2 py-0.5 rounded border border-rose-900/50">
                  Saciado
                </span>
              </div>

              <div className="text-[11px] text-slate-300 bg-[#0e1622] p-3 rounded-xl border border-[#1b2b3f] space-y-1">
                <div className="font-bold text-amber-400 flex items-center gap-1.5 font-mono text-xs">
                  <span>🌾 Infraestrutura do Celeiro:</span>
                </div>
                <div className="text-[10.5px] text-slate-400">
                  • Manjedouras: 100% abastecidas com feno e sal mineral<br />
                  • Bebedouro: Água corrente cristalina da nascente da fazenda
                </div>
              </div>
            </div>

            {/* Rodapé da Placa */}
            <div className="px-5 py-3 border-t border-[#1c2e47] bg-[#0c131c] flex items-center justify-between">
              <span className="text-xs text-slate-400">
                Pressione <strong className="font-mono text-slate-300">ESC</strong> ou clique para fechar.
              </span>
              <button
                onClick={() => {
                  setActiveSign(null);
                  playSfx('click');
                }}
                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono shadow transition-colors cursor-pointer"
              >
                Concluir Leitura [ESC]
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

