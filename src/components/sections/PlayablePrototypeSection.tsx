import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Sun,
  Moon,
  Heart,
  Info,
  Backpack,
  X,
  MousePointer,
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
  Coins,
  Store,
  Hammer,
} from 'lucide-react';
import {
  FarmObstacle,
  GameItem,
  DroppedWorldItem,
  PlotState,
  ShopCatalogItem,
} from '../../game/types';
import {
  INITIAL_ANTONIO_CHEST_ITEMS,
  INITIAL_FARM_OBSTACLES,
  INITIAL_GOLD_OUROS,
  INITIAL_PLOTS,
  VILLAGE_SHOP_ITEMS,
} from '../../game/farmInitialState';
import {
  createAntoniosChest,
  createBrokenFenceSegments,
  createDeterioratedBarn,
  createObstacleMesh,
  createPlotMesh,
  createProceduralTextures,
  createRealisticFarmhouse,
  createRightHandToolMeshes,
  createVillageSupplyStall,
  createWaterWell,
} from '../../game/proceduralThreeAssets';
import {
  buildAmbientFarmNature,
  EnvGltfPack,
  loadEnvironmentGltfPack,
} from '../../game/gltfEnvironmentAssets';

export type { GameItem, DroppedWorldItem };

export const PlayablePrototypeSection: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [health, setHealth] = useState<number>(100);
  const [goldOuros, setGoldOuros] = useState<number>(INITIAL_GOLD_OUROS);
  const [isNight, setIsNight] = useState<boolean>(false);
  const [lanternOn, setLanternOn] = useState<boolean>(true);
  const [stamina, setStamina] = useState<number>(240);
  const [cornHarvested, setCornHarvested] = useState<number>(0);
  const [pipocaLove, setPipocaLove] = useState<number>(1);
  const [isMochilaOpen, setIsMochilaOpen] = useState<boolean>(false);
  const [isShopOpen, setIsShopOpen] = useState<boolean>(false);
  const [shopTab, setShopTab] = useState<'buy' | 'sell'>('buy');
  const [isShieldRaised, setIsShieldRaised] = useState<boolean>(false);
  const [interactionMsg, setInteractionMsg] = useState<string>(
    'Fazenda Santos deteriorada: abra o Baú de Antônio na varanda [E] para pegar suas ferramentas básicas.'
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

  // Equipment state: Luca começa com as mãos vazias e busca as ferramentas no Baú de Antônio Santos
  const [equippedRight, setEquippedRight] = useState<GameItem | null>(null);
  const [equippedLeft, setEquippedLeft] = useState<GameItem | null>(null);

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

  // Baú Inicial de Antônio Santos (Pilha máxima: 48 por slot)
  const [isChestOpen, setIsChestOpen] = useState<boolean>(false);
  const [chestItems, setChestItems] = useState<GameItem[]>(INITIAL_ANTONIO_CHEST_ITEMS);

  // Placas de Animais do Mapa ('coop' = galinheiro | 'barn' = celeiro | null)
  const [activeSign, setActiveSign] = useState<'coop' | 'barn' | null>(null);

  // Obstáculos da Fazenda Abandonada e Progresso de Limpeza
  const [obstaclesCount, setObstaclesCount] = useState<{ cleared: number; total: number }>({
    cleared: 0,
    total: INITIAL_FARM_OBSTACLES.length,
  });
  const [nearbyPrompt, setNearbyPrompt] = useState<string | null>(null);

  // Mochila (Inventário Geral): começa vazia — o jogador pega suas ferramentas iniciais no Baú de Antônio!
  const [inventory, setInventory] = useState<GameItem[]>([]);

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
    headArmor: string;
    chestArmor: string;
    legsArmor: string;
    bootsArmor: string;
    isShieldRaised: boolean;
    equippedBackpack: boolean;
    droppedWorldItems: DroppedWorldItem[];
    isMochilaOpen: boolean;
    isSettingsOpen: boolean;
    isChestOpen: boolean;
    isShopOpen: boolean;
    isSignOpen: boolean;
    mouseSensitivity: number;
    invertMouseY: boolean;
    plots: PlotState[];
    plotsVersion: number;
    obstacles: FarmObstacle[];
    obstaclesVersion: number;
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
    rightHandItem: '',
    leftHandItem: '',
    headArmor: 'armor-chapeu',
    chestArmor: 'armor-macacao',
    legsArmor: 'armor-calca-jeans',
    bootsArmor: 'armor-botina',
    isShieldRaised: false,
    equippedBackpack: true,
    droppedWorldItems: [],
    isMochilaOpen: false,
    isSettingsOpen: false,
    isChestOpen: false,
    isShopOpen: false,
    isSignOpen: false,
    mouseSensitivity: 1.0,
    invertMouseY: false,
    plots: INITIAL_PLOTS.map((p) => ({ ...p })),
    plotsVersion: 0,
    obstacles: INITIAL_FARM_OBSTACLES.map((o) => ({ ...o })),
    obstaclesVersion: 0,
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

  const inventoryRef = useRef<GameItem[]>(inventory);
  inventoryRef.current = inventory;
  const equippedRightRef = useRef<GameItem | null>(equippedRight);
  equippedRightRef.current = equippedRight;
  const equippedLeftRef = useRef<GameItem | null>(equippedLeft);
  equippedLeftRef.current = equippedLeft;
  const maxBackpackSlotsRef = useRef<number>(maxBackpackSlots);
  maxBackpackSlotsRef.current = maxBackpackSlots;

  useEffect(() => {
    gameStateRef.current.isSettingsOpen = isSettingsOpen;
  }, [isSettingsOpen]);

  useEffect(() => {
    gameStateRef.current.isChestOpen = isChestOpen;
  }, [isChestOpen]);

  useEffect(() => {
    gameStateRef.current.isShopOpen = isShopOpen;
  }, [isShopOpen]);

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
    gameStateRef.current.headArmor = headArmor;
    gameStateRef.current.chestArmor = chestArmor;
    gameStateRef.current.legsArmor = legsArmor;
    gameStateRef.current.bootsArmor = bootsArmor;
    gameStateRef.current.isShieldRaised = isShieldRaised;
    gameStateRef.current.equippedBackpack = !!equippedBackpack;
    gameStateRef.current.droppedWorldItems = droppedWorldItems;
  }, [
    rightHandItem,
    leftHandItem,
    headArmor,
    chestArmor,
    legsArmor,
    bootsArmor,
    isShieldRaised,
    equippedBackpack,
    droppedWorldItems,
  ]);

  // Libera o cursor do mouse automaticamente ao abrir Mochila, Baú, Banca, Placa ou Configurações
  useEffect(() => {
    if (isMochilaOpen || isChestOpen || isShopOpen || isSettingsOpen || activeSign !== null) {
      if (document.pointerLockElement) {
        document.exitPointerLock();
      }
    }
  }, [isMochilaOpen, isChestOpen, isShopOpen, isSettingsOpen, activeSign]);

  // Crescimento progressivo das plantações irrigadas (Regra Zero Morte: seca apenas pausa o crescimento)
  useEffect(() => {
    const growthTimer = window.setInterval(() => {
      let changed = false;
      for (const plot of gameStateRef.current.plots) {
        if (plot.status === 'planted' && plot.growthProgress > 0) {
          const speed = plot.fertilized ? 22 : 12;
          plot.growthProgress = Math.min(100, plot.growthProgress + speed);
          if (plot.growthProgress >= 100) {
            plot.status = 'grown';
          }
          changed = true;
        }
      }
      if (changed) {
        gameStateRef.current.plotsVersion += 1;
      }
    }, 1000);
    return () => window.clearInterval(growthTimer);
  }, []);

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
      item.allowedHand === 'left_only' ||
      item.category === 'Semente' ||
      item.category === 'Fertilizante';

    if (!isAllowedInLeft) {
      setInteractionMsg(
        `⚠️ A mão esquerda aceita apenas sementes, fertilizantes, escudos, tochas/lanternas e comidas! "${item.name}" pertence à mão direita.`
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
    const isFood = (item: GameItem | null) =>
      !!item && (item.id === 'item-comida' || item.name === 'Pão de Queijo' || item.category === 'Consumível');

    if (isFood(equippedLeftRef.current)) {
      const current = equippedLeftRef.current!;
      setStamina((st) => Math.min(250, st + 45));
      setHealth((hp) => Math.min(100, hp + 15));
      playSfx('harvest');
      if (current.count > 1) {
        setEquippedLeft({ ...current, count: current.count - 1 });
      } else {
        setEquippedLeft(null);
      }
      setInteractionMsg(`🧀 Você comeu ${current.name} da mão esquerda! (+45 Estamina e +15 Vida)`);
      return;
    }

    const food = inventoryRef.current.find((i) => isFood(i) && i.count > 0);
    if (food) {
      setStamina((st) => Math.min(250, st + 45));
      setHealth((hp) => Math.min(100, hp + 15));
      playSfx('harvest');
      setInventory((prev) =>
        prev
          .map((it) => (it.id === food.id ? { ...it, count: it.count - 1 } : it))
          .filter((it) => it.count > 0)
      );
      setInteractionMsg(`🧀 Você comeu ${food.name}! (+45 Estamina e +15 Vida restauradas)`);
    } else {
      setInteractionMsg('⚠️ Você não tem mais comida para consumir.');
    }
  };

  // Adiciona recurso/colheita/semente ao inventário (máx 24/slot, sem alterar capacidade; excedente cai como drop 30s)
  const addItemToInventoryOrDrop = (
    template: Omit<GameItem, 'id' | 'slotNumber' | 'count'>,
    qty: number
  ): { stored: number; dropped: number } => {
    const limitSlots = maxBackpackSlotsRef.current;
    let remaining = qty;
    const nextInv = [...inventoryRef.current];
    const isStackable =
      template.category === 'Colheita' ||
      template.category === 'Recurso' ||
      template.category === 'Semente' ||
      template.category === 'Fertilizante' ||
      template.category === 'Consumível' ||
      template.category === 'Iluminação';

    if (isStackable) {
      for (let i = 0; i < nextInv.length && remaining > 0; i++) {
        if (nextInv[i].name === template.name && nextInv[i].count < 24) {
          const space = 24 - nextInv[i].count;
          const add = Math.min(space, remaining);
          nextInv[i] = { ...nextInv[i], count: nextInv[i].count + add };
          remaining -= add;
        }
      }
    }

    while (remaining > 0 && nextInv.length < limitSlots) {
      const freeSlot = getNextFreeBackpackSlot(nextInv, limitSlots);
      const chunk = isStackable ? Math.min(24, remaining) : 1;
      nextInv.push({
        ...template,
        id: `item-${template.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}-${freeSlot}-${Math.random().toString(36).slice(2, 5)}`,
        slotNumber: freeSlot,
        count: chunk,
      });
      remaining -= chunk;
    }

    inventoryRef.current = nextInv;
    setInventory(nextInv);

    if (remaining > 0) {
      dropItemAtPlayer({
        ...template,
        id: `drop-overflow-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        slotNumber: 1,
        count: remaining,
      });
    }

    return { stored: qty - remaining, dropped: remaining };
  };

  // Consome 1 unidade do item equipado na mão (sementes / fertilizantes)
  const consumeOneFromHand = (hand: 'right' | 'left') => {
    const target = hand === 'right' ? equippedRightRef.current : equippedLeftRef.current;
    if (!target) return;
    if (target.count > 1) {
      const updated = { ...target, count: target.count - 1 };
      if (hand === 'right') {
        equippedRightRef.current = updated;
        setEquippedRight(updated);
      } else {
        equippedLeftRef.current = updated;
        setEquippedLeft(updated);
      }
    } else {
      if (hand === 'right') {
        equippedRightRef.current = null;
        setEquippedRight(null);
      } else {
        equippedLeftRef.current = null;
        setEquippedLeft(null);
      }
    }
  };

  // Modificação da barra de ferramentas via arrasto com o mouse
  const handleDropOnHotbar = (e: React.DragEvent, targetSlotNumber: number) => {
    e.preventDefault();
    setDragOverTarget(null);
    const itemId = e.dataTransfer.getData('text/plain') || draggedItemId;
    if (!itemId) return;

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

  // Colheita genérica de canteiro (Milho, Feijão ou Mandioca; fertilizante rende o dobro)
  const harvestPlot = (plotId: number) => {
    const plot = gameStateRef.current.plots.find((p) => p.id === plotId);
    if (!plot || plot.status !== 'grown') return;

    const cropName = plot.cropType || 'Milho Crioulo';
    const isBean = cropName.includes('Feijão');
    const isCassava = cropName.includes('Mandioca');
    const icon = isBean ? '🫘' : isCassava ? '🥔' : '🌽';
    const sellValue = isBean ? 28 : isCassava ? 34 : 24;
    const yieldQty = plot.fertilized ? 2 : 1;

    const { stored, dropped } = addItemToInventoryOrDrop(
      {
        name: cropName,
        icon,
        weightKg: 0.25,
        allowedHand: 'both',
        category: 'Colheita',
        sellValueOuros: sellValue,
        description: `Colheita fresca de ${cropName}. Valor na banca: ${sellValue} Ouros (provisório).`,
      },
      yieldQty
    );

    plot.status = 'dry';
    plot.cropType = '';
    plot.fertilized = false;
    plot.growthProgress = 0;
    gameStateRef.current.plotsVersion += 1;

    setCornHarvested((c) => c + yieldQty);
    playSfx('harvest');
    if (dropped > 0) {
      setInteractionMsg(
        `${icon} Colheu ${yieldQty}x ${cropName}! (${stored} na mochila, ${dropped} caiu no chão por 30s).`
      );
    } else {
      setInteractionMsg(
        `${icon} Colheu ${yieldQty}x ${cropName} e guardou na mochila (máx 24/slot)!`
      );
    }
  };

  // Economia Inicial: Comprar item na Banca Rural usando OUROS (nunca reais)
  const buyShopItem = (shopItem: ShopCatalogItem) => {
    if (goldOuros < shopItem.priceOuros) {
      playSfx('click');
      setInteractionMsg(
        `⚠️ Ouros insuficientes! "${shopItem.name}" custa ${shopItem.priceOuros} Ouros (você tem ${goldOuros} Ouros).`
      );
      return;
    }

    const canStack = inventoryRef.current.some(
      (i) => i.name === shopItem.name && i.count < 24
    );
    if (!canStack && inventoryRef.current.length >= maxBackpackSlotsRef.current) {
      playSfx('click');
      setInteractionMsg(
        `⚠️ Mochila lotada (${inventoryRef.current.length}/${maxBackpackSlotsRef.current})! Libere espaço antes de comprar.`
      );
      return;
    }

    setGoldOuros((g) => g - shopItem.priceOuros);
    addItemToInventoryOrDrop(
      {
        name: shopItem.name,
        icon: shopItem.icon,
        weightKg: shopItem.weightKg,
        allowedHand: shopItem.allowedHand,
        category: shopItem.category,
        cropId: shopItem.cropId,
        sellValueOuros: shopItem.sellValueOuros,
        description: shopItem.description,
      },
      1
    );
    playSfx('harvest');
    setInteractionMsg(
      `🪙 Comprou 1x "${shopItem.name}" por ${shopItem.priceOuros} Ouros!`
    );
  };

  // Vender colheitas e recursos obtidos na fazenda por OUROS
  const sellInventoryItem = (itemId: string, amount: number) => {
    const item = inventoryRef.current.find((i) => i.id === itemId);
    if (!item || !item.sellValueOuros || item.sellValueOuros <= 0) return;

    const qty = Math.max(1, Math.min(item.count, amount));
    const earned = qty * item.sellValueOuros;

    setInventory((prev) =>
      prev
        .map((i) => (i.id === itemId ? { ...i, count: i.count - qty } : i))
        .filter((i) => i.count > 0)
    );
    setGoldOuros((g) => g + earned);
    playSfx('harvest');
    setInteractionMsg(`🪙 Vendeu ${qty}x "${item.name}" por +${earned} Ouros!`);
  };

  // Transferir quantidade específica de item da Mochila para o Baú (preservando metadados das ferramentas)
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
          ...item,
          id:
            item.toolRole || item.id.startsWith('item-')
              ? item.id
              : `chest-${item.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}-${freeSlot}`,
          slotNumber: freeSlot,
          count: chunk,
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
    setInteractionMsg(`📦 Guardado x${qty} "${item.name}" no Baú de Antônio (máx 48 por slot)!`);
  };

  // Guardar Todos os Itens da Mochila no Baú
  const storeAllInChest = () => {
    if (inventory.length === 0) {
      setInteractionMsg('⚠️ Sua mochila já está vazia.');
      return;
    }

    setChestItems((prevChest) => {
      const nextChest = [...prevChest];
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
            ...item,
            id:
              item.toolRole || item.id.startsWith('item-')
                ? item.id
                : `chest-${item.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}-${freeSlot}`,
            slotNumber: freeSlot,
            count: chunk,
          });
          countToStore -= chunk;
        }

        if (countToStore > 0) {
          remainingInv.push({ ...item, count: countToStore });
        }
      }

      setInventory(remainingInv);
      playSfx('equip');
      setInteractionMsg('📦 Todos os itens possíveis foram guardados no Baú de Antônio!');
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
      const nextInv = [...prevInv];

      for (let i = 0; i < nextInv.length; i++) {
        if (nextInv[i].name === chestItem.name && nextInv[i].count < 24) {
          const space = 24 - nextInv[i].count;
          const add = Math.min(space, countToTransfer);
          nextInv[i] = { ...nextInv[i], count: nextInv[i].count + add };
          countToTransfer -= add;
          if (countToTransfer <= 0) break;
        }
      }

      while (countToTransfer > 0) {
        if (nextInv.length >= maxBackpackSlots) {
          setInteractionMsg(`⚠️ Mochila cheia! Limite de ${maxBackpackSlots} slots atingido.`);
          break;
        }
        const freeSlot = getNextFreeBackpackSlot(nextInv, maxBackpackSlots);
        const chunk = Math.min(24, countToTransfer);
        nextInv.push({
          ...chestItem,
          id:
            chestItem.toolRole || chestItem.id.startsWith('item-')
              ? chestItem.id
              : `item-${chestItem.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}-${freeSlot}`,
          slotNumber: freeSlot,
          count: chunk,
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
        setInteractionMsg(`🎒 Retirado x${transferred} "${chestItem.name}" do Baú de Antônio para a Mochila!`);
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
      const currentInv = [...prevInv];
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
            ...chestItem,
            id:
              chestItem.toolRole || chestItem.id.startsWith('item-')
                ? chestItem.id
                : `item-${chestItem.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}-${freeSlot}`,
            slotNumber: freeSlot,
            count: chunk,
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
        setInteractionMsg('📦 Todas as ferramentas e itens do Baú de Antônio foram transferidos para a Mochila!');
      } else {
        setInteractionMsg('⚠️ Mochila cheia! Foram transferidos os itens possíveis, o restante permaneceu no Baú.');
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
    harvestPlot,
    addItemToInventoryOrDrop,
    consumeOneFromHand,
    setObstaclesCount,
    setNearbyPrompt,
    playSfx,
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
    harvestPlot,
    addItemToInventoryOrDrop,
    consumeOneFromHand,
    setObstaclesCount,
    setNearbyPrompt,
    playSfx,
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
    scene.background = new THREE.Color(isNight ? 0x070b12 : 0xcbe0f2);
    scene.fog = new THREE.FogExp2(isNight ? 0x070b12 : 0xcbe0f2, 0.02);

    const width = container.clientWidth || 800;
    const height = 490;

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 140);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Iluminação IBL + Luz Natural do Vale
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;

    const hemiLight = new THREE.HemisphereLight(0xfff5e4, 0x3b4932, 0.65);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xfff7e2, 1.35);
    dirLight.position.set(14, 22, 12);
    dirLight.castShadow = !isSoftwareGl;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    const d = 20;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    scene.add(dirLight);

    const maxAnisotropy = isSoftwareGl ? 1 : Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const textures = createProceduralTextures(maxAnisotropy);
    const castShadow = !isSoftwareGl;

    // Solo natural irregular com textura procedural
    const groundGeo = new THREE.PlaneGeometry(76, 76, 36, 36);
    const posAttr = groundGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const gx = posAttr.getX(i);
      const gy = posAttr.getY(i); // será -Z após rotacionar
      const distCenter = Math.hypot(gx, gy);
      if (distCenter > 15) {
        const wave = Math.sin(gx * 0.18) * Math.cos(gy * 0.18) * 0.8 + (distCenter - 15) * 0.08;
        posAttr.setZ(i, Math.min(3.5, wave));
      }
    }
    groundGeo.computeVertexNormals();
    const groundMat = new THREE.MeshStandardMaterial({
      map: textures.ground,
      roughness: 0.94,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = castShadow;
    scene.add(ground);

    // Estrada de terra gasta pelo tempo
    const pathGeo = new THREE.PlaneGeometry(3.2, 28);
    const pathMat = new THREE.MeshStandardMaterial({
      map: textures.dirtPath,
      roughness: 0.95,
    });
    const dirtRoad = new THREE.Mesh(pathGeo, pathMat);
    dirtRoad.rotation.x = -Math.PI / 2;
    dirtRoad.position.set(0, 0.02, 5.5);
    dirtRoad.receiveShadow = castShadow;
    scene.add(dirtRoad);

    // Estruturas antigas e rústicas da Fazenda Santos
    scene.add(createRealisticFarmhouse(textures, castShadow));
    scene.add(createDeterioratedBarn(textures, castShadow));
    scene.add(createBrokenFenceSegments(textures, castShadow));
    scene.add(createWaterWell(textures, castShadow));
    scene.add(createAntoniosChest(textures, castShadow));
    scene.add(createVillageSupplyStall(textures, castShadow));

    // Grupo de árvores placeholder (removido automaticamente quando os modelos .gltf terminam de carregar)
    const placeholderTreesGroup = new THREE.Group();
    scene.add(placeholderTreesGroup);

    // Cedro Ancestral ao fundo com marca luminosa (identidade do Vale do Cedro)
    const ancientTree = new THREE.Group();
    const barkMat = new THREE.MeshStandardMaterial({ map: textures.bark, roughness: 0.92 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x163a22, roughness: 0.86, flatShading: true });
    const ancTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.8, 5.6, 8), barkMat);
    ancTrunk.position.y = 2.8;
    ancTrunk.castShadow = castShadow;
    ancientTree.add(ancTrunk);
    for (let i = 0; i < 3; i++) {
      const foliage = new THREE.Mesh(new THREE.ConeGeometry(3.8 - i * 0.75, 4.0, 7), leafMat);
      foliage.position.y = 5.4 + i * 2.5;
      foliage.castShadow = castShadow;
      ancientTree.add(foliage);
    }
    const eyeRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.52, 0.08, 6, 12),
      new THREE.MeshBasicMaterial({ color: 0x38ef7d })
    );
    eyeRing.position.set(0, 3.1, 0.95);
    eyeRing.rotation.x = 0.2;
    ancientTree.add(eyeRing);
    ancientTree.position.set(8, 0, -13);
    placeholderTreesGroup.add(ancientTree);

    // Árvores distantes de borda para sensação de vale florestal
    for (const [tx, tz, sc] of [
      [-15, -10, 1.3],
      [-16, 2, 1.15],
      [14, -9, 1.35],
      [16, 4, 1.2],
      [15, 13, 1.05],
      [-13, 13, 1.2],
    ] as const) {
      const bgTree = new THREE.Group();
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * sc, 0.42 * sc, 3.0 * sc, 6), barkMat);
      tr.position.y = 1.5 * sc;
      tr.castShadow = castShadow;
      bgTree.add(tr);
      for (let i = 0; i < 3; i++) {
        const fl = new THREE.Mesh(new THREE.ConeGeometry((2.0 - i * 0.38) * sc, 2.3 * sc, 6), leafMat);
        fl.position.y = (3.0 + i * 1.45) * sc;
        fl.castShadow = castShadow;
        bgTree.add(fl);
      }
      bgTree.position.set(tx, 0, tz);
      placeholderTreesGroup.add(bgTree);
    }

    // Natureza ambiente 3D (.gltf): preenchida assim que o pacote terminar de carregar
    const ambientNatureGroup = new THREE.Group();
    scene.add(ambientNatureGroup);

    // Grupos Dinâmicos: Obstáculos da Fazenda Abandonada e Canteiros Criados pelo Jogador
    const obstaclesGroup = new THREE.Group();
    scene.add(obstaclesGroup);
    const obstacleMeshesMap = new Map<string, THREE.Group>();
    let lastObstaclesVersion = -1;

    let envGltfPack: EnvGltfPack | null = null;
    let isSceneDisposed = false;

    loadEnvironmentGltfPack(maxAnisotropy).then((pack) => {
      if (isSceneDisposed) {
        pack.dispose();
        return;
      }
      envGltfPack = pack;
      if (pack.templates.size > 0) {
        scene.remove(placeholderTreesGroup);
        ambientNatureGroup.clear();
        ambientNatureGroup.add(buildAmbientFarmNature(pack, castShadow));
        // Atualiza os obstáculos já presentes na cena com os modelos .gltf reais
        obstacleMeshesMap.clear();
        obstaclesGroup.clear();
        gameStateRef.current.obstaclesVersion += 1;
      }
    });

    const plotsGroup = new THREE.Group();
    scene.add(plotsGroup);
    let lastPlotsVersion = -1;

    // Galinha "Pipoca"
    const chickenGroup = new THREE.Group();
    const chBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78 })
    );
    chBody.position.y = 0.38;
    chBody.castShadow = castShadow;
    chickenGroup.add(chBody);
    const comb = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.14, 0.2),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 })
    );
    comb.position.set(0, 0.72, 0.18);
    chickenGroup.add(comb);
    const beak = new THREE.Mesh(
      new THREE.ConeGeometry(0.07, 0.16, 4),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b })
    );
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.52, 0.42);
    chickenGroup.add(beak);
    chickenGroup.position.set(-2, 0, -2);
    scene.add(chickenGroup);

    // Placa do Galinheiro e Placa do Celeiro
    const poleGeo = new THREE.CylinderGeometry(0.05, 0.06, 1.4, 6);
    const signWoodMat = new THREE.MeshStandardMaterial({ map: textures.woodWeathered, roughness: 0.9 });
    const signBoardGeo = new THREE.BoxGeometry(0.8, 0.42, 0.06);
    const signBoardMat = new THREE.MeshStandardMaterial({ color: 0x9b6b43, roughness: 0.85 });

    const coopSignGroup = new THREE.Group();
    const coopPole = new THREE.Mesh(poleGeo, signWoodMat);
    coopPole.position.y = 0.7;
    coopSignGroup.add(coopPole);
    const coopBoard = new THREE.Mesh(signBoardGeo, signBoardMat);
    coopBoard.position.set(0, 1.1, 0.03);
    coopSignGroup.add(coopBoard);
    coopSignGroup.position.set(-2.8, 0, -2.5);
    scene.add(coopSignGroup);

    const barnSignGroup = new THREE.Group();
    const barnPole = new THREE.Mesh(poleGeo, signWoodMat);
    barnPole.position.y = 0.7;
    barnSignGroup.add(barnPole);
    const barnBoard = new THREE.Mesh(signBoardGeo, signBoardMat);
    barnBoard.position.set(0, 1.1, 0.03);
    barnSignGroup.add(barnBoard);
    barnSignGroup.position.set(5.5, 0, -3.5);
    scene.add(barnSignGroup);

    // Personagem Luca Santos (cores e chapéu atualizam dinamicamente no loop sem recriar WebGL)
    const playerGroup = new THREE.Group();

    const torsoMat = new THREE.MeshStandardMaterial({ color: 0x224870, roughness: 0.8 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 0.4), torsoMat);
    torso.position.y = 0.8;
    torso.castShadow = castShadow;
    playerGroup.add(torso);

    const legsMat = new THREE.MeshStandardMaterial({ color: 0x243b53, roughness: 0.9 });
    const legsMesh = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.45, 0.35), legsMat);
    legsMesh.position.y = 0.28;
    legsMesh.castShadow = castShadow;
    playerGroup.add(legsMesh);

    const bootMat = new THREE.MeshStandardMaterial({ color: 0x2b1d12, roughness: 0.8 });
    const bootGeo = new THREE.BoxGeometry(0.2, 0.14, 0.3);
    const leftBoot = new THREE.Mesh(bootGeo, bootMat);
    leftBoot.position.set(-0.14, 0.07, -0.04);
    leftBoot.castShadow = castShadow;
    playerGroup.add(leftBoot);
    const rightBoot = new THREE.Mesh(bootGeo, bootMat);
    rightBoot.position.set(0.14, 0.07, -0.04);
    rightBoot.castShadow = castShadow;
    playerGroup.add(rightBoot);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xdeb887, roughness: 0.7 })
    );
    head.position.y = 1.4;
    head.castShadow = castShadow;
    playerGroup.add(head);

    const strawHatGroup = new THREE.Group();
    const hatMat = new THREE.MeshStandardMaterial({ color: 0xd9a84e, roughness: 0.9, flatShading: true });
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 14), hatMat);
    hatBrim.position.y = 1.62;
    strawHatGroup.add(hatBrim);
    const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.35, 0.3, 10), hatMat);
    hatTop.position.y = 1.78;
    strawHatGroup.add(hatTop);
    playerGroup.add(strawHatGroup);

    const cedarHelmetMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.35, 0.42, 8),
      new THREE.MeshStandardMaterial({ color: 0x3d2817, roughness: 0.6 })
    );
    cedarHelmetMesh.position.y = 1.68;
    cedarHelmetMesh.visible = false;
    playerGroup.add(cedarHelmetMesh);

    // Mochila 3D nas costas
    const backpackGroup = new THREE.Group();
    const backpackBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.52, 0.22),
      new THREE.MeshStandardMaterial({ color: 0x784a24, roughness: 0.85 })
    );
    backpackBody.position.set(0, 0.82, 0.24);
    backpackBody.castShadow = castShadow;
    backpackGroup.add(backpackBody);
    const pocket = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.22, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x543217, roughness: 0.9 })
    );
    pocket.position.set(0, 0.74, 0.36);
    backpackGroup.add(pocket);
    playerGroup.add(backpackGroup);

    // MÃO DIREITA (-Z é frente): todas as ferramentas do Módulo 02
    const rightHandGroup = new THREE.Group();
    rightHandGroup.position.set(0.48, 0.72, -0.2);
    const toolMeshes = createRightHandToolMeshes(rightHandGroup);
    playerGroup.add(rightHandGroup);

    // MÃO ESQUERDA
    const leftHandGroup = new THREE.Group();
    leftHandGroup.position.set(-0.48, 0.75, -0.2);
    const lanternCase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.12, 0.28, 6),
      new THREE.MeshStandardMaterial({ color: 0xcc9933, metalness: 0.7, roughness: 0.3 })
    );
    leftHandGroup.add(lanternCase);

    const lanternLight = new THREE.PointLight(0xffaa44, 3.0, 16, 1.2);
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
      new THREE.SphereGeometry(0.17, 7, 7),
      new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.9 })
    );
    seedBagMeshLeft.position.set(0, 0, -0.1);
    leftHandGroup.add(seedBagMeshLeft);

    const fertilizerBagMeshLeft = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 7, 7),
      new THREE.MeshStandardMaterial({ color: 0x4b7733, roughness: 0.92 })
    );
    fertilizerBagMeshLeft.position.set(0, 0, -0.1);
    leftHandGroup.add(fertilizerBagMeshLeft);

    playerGroup.add(leftHandGroup);

    // Arco visual de golpe / ação frontal
    const slashMat = new THREE.MeshBasicMaterial({
      color: 0x67e8f9,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
    });
    const slashArc = new THREE.Mesh(
      new THREE.RingGeometry(0.6, 1.35, 8, 1, 0, Math.PI * 0.75),
      slashMat
    );
    slashArc.rotation.x = -Math.PI / 2;
    slashArc.position.set(0, 0.8, -0.8);
    playerGroup.add(slashArc);

    playerGroup.position.copy(gameStateRef.current.playerPos);
    scene.add(playerGroup);

    const triggerHandSwing = () => {
      rightHandGroup.rotation.x = -0.95;
      slashMat.opacity = 0.65;
      window.setTimeout(() => {
        rightHandGroup.rotation.x = 0;
        slashMat.opacity = 0;
      }, 190);
    };

    const syncObstacleCount = () => {
      const obsList = gameStateRef.current.obstacles;
      const totalInitial = INITIAL_FARM_OBSTACLES.length;
      const clearedInitial = INITIAL_FARM_OBSTACLES.filter((initObs) => {
        const current = obsList.find((o) => o.id === initObs.id);
        return !current || current.removed;
      }).length;
      actionRefs.current.setObstaclesCount({ cleared: clearedInitial, total: totalInitial });
    };

    // Controles de Mouse + Pointer Lock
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
        gameStateRef.current.isShopOpen ||
        gameStateRef.current.isSignOpen
      ) {
        return;
      }

      if (document.pointerLockElement !== canvas) {
        canvas.requestPointerLock();
      }

      if (e.button === 0) {
        handleRightHandAction();
      }
      if (e.button === 2) {
        handleLeftHandAction();
      }

      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const handleMouseUp = () => {
      gameStateRef.current.isMouseDown = false;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (
        gameStateRef.current.isMochilaOpen ||
        gameStateRef.current.isSettingsOpen ||
        gameStateRef.current.isChestOpen ||
        gameStateRef.current.isShopOpen ||
        gameStateRef.current.isSignOpen
      ) {
        return;
      }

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
      setIsPointerLocked(document.pointerLockElement === canvas);
    };

    canvas.addEventListener('mouseenter', handleCanvasMouseEnter);
    canvas.addEventListener('mouseleave', handleCanvasMouseLeave);
    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('pointerlockchange', handlePointerLockChange);

    // Encontra obstáculo mais próximo do jogador
    const findNearestObstacle = (maxDist = 2.6): FarmObstacle | null => {
      const pPos = gameStateRef.current.playerPos;
      let best: FarmObstacle | null = null;
      let bestDist = maxDist;
      for (const obs of gameStateRef.current.obstacles) {
        if (obs.removed) continue;
        const dist = Math.hypot(pPos.x - obs.x, pPos.z - obs.z);
        if (dist < bestDist) {
          bestDist = dist;
          best = obs;
        }
      }
      return best;
    };

    const findNearestPlot = (maxDist = 2.1): PlotState | null => {
      const pPos = gameStateRef.current.playerPos;
      let best: PlotState | null = null;
      let bestDist = maxDist;
      for (const plot of gameStateRef.current.plots) {
        const dist = Math.hypot(pPos.x - plot.x, pPos.z - plot.z);
        if (dist < bestDist) {
          bestDist = dist;
          best = plot;
        }
      }
      return best;
    };

    const plantSeedAction = (hand: 'right' | 'left', seedItem: GameItem) => {
      const plot = findNearestPlot(2.1);
      if (!plot) {
        setInteractionMsg(
          '⚠️ Nenhum canteiro preparado aqui! Limpe o terreno e use a Enxada Básica para preparar o solo.'
        );
        return;
      }
      if (plot.status === 'planted') {
        setInteractionMsg(`🌱 Este canteiro já está plantado com ${plot.cropType || 'cultivo'}.`);
        return;
      }
      if (plot.status === 'grown') {
        setInteractionMsg(`🌾 ${plot.cropType || 'Colheita'} está pronta! Pressione [E] para colher.`);
        return;
      }

      const wasWatered = plot.status === 'watered';
      plot.status = 'planted';
      plot.cropType = seedItem.cropId || 'Milho Crioulo';
      plot.growthProgress = wasWatered ? 12 : 0;
      gameStateRef.current.plotsVersion += 1;

      actionRefs.current.consumeOneFromHand(hand);
      setStamina((st) => Math.max(0, st - 1));
      actionRefs.current.playSfx('harvest');
      setInteractionMsg(
        wasWatered
          ? `🌱 ${seedItem.name} plantadas em solo irrigado! O cultivo já começou a crescer.`
          : `🌱 ${seedItem.name} plantadas em solo seco. Regue com o Regador Básico para iniciar o crescimento!`
      );
    };

    const applyFertilizerAction = (hand: 'right' | 'left', fertItem: GameItem) => {
      const plot = findNearestPlot(2.1);
      if (!plot) {
        setInteractionMsg('⚠️ Aproxime-se de um canteiro preparado para aplicar o fertilizante.');
        return;
      }
      if (plot.fertilized) {
        setInteractionMsg('🌿 Este canteiro já recebeu fertilizante orgânico.');
        return;
      }
      plot.fertilized = true;
      gameStateRef.current.plotsVersion += 1;
      actionRefs.current.consumeOneFromHand(hand);
      actionRefs.current.playSfx('harvest');
      setInteractionMsg(
        `🌿 ${fertItem.name} aplicado! O cultivo crescerá mais rápido e renderá o dobro na colheita.`
      );
    };

    // LMB: Ação da Mão Direita (Ferramentas do Módulo 02, Espada, Sementes e Fertilizante)
    const handleRightHandAction = () => {
      const activeItem = equippedRightRef.current;
      if (!activeItem) {
        actionRefs.current.playSfx('click');
        setInteractionMsg(
          '✋ Mão direita vazia. Pegue as ferramentas básicas no Baú de Antônio [E] na varanda ou equipe pela barra (1–8).'
        );
        return;
      }

      const role = activeItem.toolRole;
      const toolTier = activeItem.materialTier ?? 1;

      if (role === 'espada') {
        triggerHandSwing();
        actionRefs.current.playSfx('slash');
        setInteractionMsg('⚔️ Golpe de Espada Rústica executado (LMB)!');
        return;
      }

      // 1. FOICE: Cortar mato alto e vegetação rasteira
      if (role === 'foice') {
        triggerHandSwing();
        const obs = findNearestObstacle(2.6);
        if (!obs) {
          actionRefs.current.playSfx('slash');
          setInteractionMsg('🪝 Você balançou a Foice Básica. Aproxime-se de mato alto ou ervas daninhas.');
          return;
        }
        if (obs.requiredTool !== 'foice') {
          actionRefs.current.playSfx('click');
          setInteractionMsg(
            `⚠️ A Foice não remove "${obs.label}". Use ${obs.requiredTool.toUpperCase()} para este obstáculo.`
          );
          return;
        }

        obs.removed = true;
        actionRefs.current.playSfx('slash');
        setStamina((st) => Math.max(0, st - 1.5));

        actionRefs.current.addItemToInventoryOrDrop(
          {
            name: obs.yieldName,
            icon: obs.yieldIcon,
            weightKg: obs.yieldWeight,
            allowedHand: 'both',
            category: obs.yieldCategory,
            sellValueOuros: obs.yieldSellOuros,
            description: 'Vegetação cortada na limpeza do terreno.',
          },
          obs.yieldCount
        );

        if (obs.leavesResidue) {
          const residue: FarmObstacle = {
            id: `obs-res-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            kind: 'cut_residue',
            label: 'Vegetação Cortada',
            x: obs.x + 0.14,
            z: obs.z + 0.12,
            scale: 1.0,
            rotationY: obs.rotationY + 0.5,
            hp: 1,
            maxHp: 1,
            requiredTool: 'ancinho',
            requiredTier: 1,
            yieldName: 'Composto Vegetal',
            yieldIcon: '🍂',
            yieldCategory: 'Recurso',
            yieldCount: 1,
            yieldWeight: 0.25,
            yieldSellOuros: 8,
            removed: false,
          };
          gameStateRef.current.obstacles.push(residue);
        }

        gameStateRef.current.obstaclesVersion += 1;
        syncObstacleCount();
        setInteractionMsg(
          obs.leavesResidue
            ? `🪝 ${obs.label} cortado! Use o Ancinho Básico para recolher os resíduos deixados no chão.`
            : `🪝 ${obs.label} limpo! +${obs.yieldCount}x ${obs.yieldName} na mochila.`
        );
        return;
      }

      // 2. ANCINHO: Recolher vegetação cortada e galhos acumulados
      if (role === 'ancinho') {
        triggerHandSwing();
        const obs = findNearestObstacle(2.6);
        if (!obs) {
          actionRefs.current.playSfx('hoe');
          setInteractionMsg('🔱 Aproxime-se de vegetação cortada ou galhos secos para recolher com o Ancinho.');
          return;
        }
        if (obs.requiredTool !== 'ancinho') {
          actionRefs.current.playSfx('click');
          setInteractionMsg(
            `⚠️ O Ancinho recolhe apenas resíduos e galhos soltos, não "${obs.label}".`
          );
          return;
        }

        obs.removed = true;
        actionRefs.current.playSfx('harvest');
        setStamina((st) => Math.max(0, st - 1.5));
        actionRefs.current.addItemToInventoryOrDrop(
          {
            name: obs.yieldName,
            icon: obs.yieldIcon,
            weightKg: obs.yieldWeight,
            allowedHand: 'both',
            category: obs.yieldCategory,
            sellValueOuros: obs.yieldSellOuros,
            description: 'Matéria orgânica recolhida com ancinho.',
          },
          obs.yieldCount
        );
        gameStateRef.current.obstaclesVersion += 1;
        syncObstacleCount();
        setInteractionMsg(
          `🔱 ${obs.label} recolhido! Terreno liberado (+${obs.yieldCount}x ${obs.yieldName}).`
        );
        return;
      }

      // 3. MACHADO: Cortar árvores pequenas e troncos caídos (bloqueia níveis superiores!)
      if (role === 'machado') {
        triggerHandSwing();
        const obs = findNearestObstacle(2.7);
        if (!obs) {
          actionRefs.current.playSfx('hoe');
          setInteractionMsg('🪓 Aproxime-se de uma árvore ou tronco caído para cortar com o Machado.');
          return;
        }
        if (obs.requiredTool !== 'machado') {
          actionRefs.current.playSfx('click');
          setInteractionMsg(
            `⚠️ O Machado não serve para "${obs.label}". Ferramenta indicada: ${obs.requiredTool.toUpperCase()}.`
          );
          return;
        }
        if (obs.requiredTier > toolTier) {
          actionRefs.current.playSfx('click');
          setInteractionMsg(
            `🔒 "${obs.label}" é resistente demais para o ${activeItem.name}! É necessário um Machado de nível ${obs.requiredTier} ou superior.`
          );
          return;
        }

        obs.hp -= 1;
        setStamina((st) => Math.max(0, st - 2.5));
        if (obs.hp <= 0) {
          obs.removed = true;
          actionRefs.current.addItemToInventoryOrDrop(
            {
              name: obs.yieldName,
              icon: obs.yieldIcon,
              weightKg: obs.yieldWeight,
              allowedHand: 'both',
              category: obs.yieldCategory,
              sellValueOuros: obs.yieldSellOuros,
              description: 'Madeira bruta obtida na limpeza da propriedade.',
            },
            obs.yieldCount
          );
          gameStateRef.current.obstaclesVersion += 1;
          syncObstacleCount();
          actionRefs.current.playSfx('harvest');
          setInteractionMsg(
            `🪓 ${obs.label} derrubado! Você obteve +${obs.yieldCount}x ${obs.yieldName}.`
          );
        } else {
          actionRefs.current.playSfx('hoe');
          setInteractionMsg(`🪓 Golpe em ${obs.label} (Resistência restante: ${obs.hp}/${obs.maxHp}).`);
        }
        return;
      }

      // 4. PICARETA: Quebrar pedras (bloqueia rochas médias/grandes!)
      if (role === 'picareta') {
        triggerHandSwing();
        const obs = findNearestObstacle(2.7);
        if (!obs) {
          actionRefs.current.playSfx('hoe');
          setInteractionMsg('⛏️ Aproxime-se de uma pedra para quebrar com a Picareta.');
          return;
        }
        if (obs.requiredTool !== 'picareta') {
          actionRefs.current.playSfx('click');
          setInteractionMsg(
            `⚠️ A Picareta não serve para "${obs.label}". Ferramenta indicada: ${obs.requiredTool.toUpperCase()}.`
          );
          return;
        }
        if (obs.requiredTier > toolTier) {
          actionRefs.current.playSfx('click');
          setInteractionMsg(
            `🔒 "${obs.label}" exige uma Picareta melhor (Nível ${obs.requiredTier})! Sua ${activeItem.name} não consegue quebrá-la.`
          );
          return;
        }

        obs.hp -= 1;
        setStamina((st) => Math.max(0, st - 2.5));
        if (obs.hp <= 0) {
          obs.removed = true;
          actionRefs.current.addItemToInventoryOrDrop(
            {
              name: obs.yieldName,
              icon: obs.yieldIcon,
              weightKg: obs.yieldWeight,
              allowedHand: 'both',
              category: obs.yieldCategory,
              sellValueOuros: obs.yieldSellOuros,
              description: 'Pedra bruta extraída da propriedade.',
            },
            obs.yieldCount
          );
          gameStateRef.current.obstaclesVersion += 1;
          syncObstacleCount();
          actionRefs.current.playSfx('harvest');
          setInteractionMsg(
            `⛏️ ${obs.label} quebrada! Você coletou +${obs.yieldCount}x ${obs.yieldName}.`
          );
        } else {
          actionRefs.current.playSfx('hoe');
          setInteractionMsg(`⛏️ Impacto em ${obs.label} (Resistência restante: ${obs.hp}/${obs.maxHp}).`);
        }
        return;
      }

      // 5. ENXADA: Preparar canteiro apenas em solo natural já limpo
      if (role === 'enxada') {
        triggerHandSwing();
        const pPos = gameStateRef.current.playerPos;
        const yaw = gameStateRef.current.cameraYaw;
        const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)).normalize();
        const rawX = pPos.x + forward.x * 1.4;
        const rawZ = pPos.z + forward.z * 1.4;
        const gx = Math.round(rawX / 1.8) * 1.8;
        const gz = Math.round(rawZ / 1.8) * 1.8;

        // Bloqueia perto das construções
        const nearStructure =
          Math.hypot(gx - -6, gz - -5) < 4.5 ||
          Math.hypot(gx - 7.5, gz - -5.5) < 4.2 ||
          Math.hypot(gx - -5.8, gz - 5.5) < 1.8 ||
          Math.hypot(gx - 4.5, gz - 7.8) < 2.2;
        if (nearStructure) {
          actionRefs.current.playSfx('click');
          setInteractionMsg('⚠️ Não é possível abrir canteiros muito perto das construções.');
          return;
        }

        // Verifica se ainda existe obstáculo não limpo no local
        const blockingObs = gameStateRef.current.obstacles.find(
          (o) => !o.removed && Math.hypot(o.x - gx, o.z - gz) < 1.75
        );
        if (blockingObs) {
          actionRefs.current.playSfx('click');
          setInteractionMsg(
            `⚠️ Terreno obstruído por "${blockingObs.label}"! Limpe esta área antes de cavar com a Enxada.`
          );
          return;
        }

        // Verifica se já há canteiro ali
        const existingPlot = gameStateRef.current.plots.find(
          (p) => Math.hypot(p.x - gx, p.z - gz) < 1.25
        );
        if (existingPlot) {
          actionRefs.current.playSfx('click');
          setInteractionMsg('⚒️ Já existe um canteiro preparado neste ponto. Regue ou plante suas sementes!');
          return;
        }

        const newPlot: PlotState = {
          id: Date.now() + Math.floor(Math.random() * 1000),
          x: gx,
          z: gz,
          status: 'dry',
          cropType: '',
          fertilized: false,
          growthProgress: 0,
        };
        gameStateRef.current.plots.push(newPlot);
        gameStateRef.current.plotsVersion += 1;
        setStamina((st) => Math.max(0, st - 2));
        actionRefs.current.playSfx('hoe');
        setInteractionMsg(
          '⚒️ Solo preparado com a Enxada Básica! Novo canteiro aberto — use o Regador e plante sementes.'
        );
        return;
      }

      // 6. REGADOR: Irrigar canteiros preparados ou plantados
      if (role === 'regador') {
        triggerHandSwing();
        const plot = findNearestPlot(2.1);
        if (!plot) {
          actionRefs.current.playSfx('click');
          setInteractionMsg('💧 Aproxime-se de um canteiro preparado com a enxada para irrigar.');
          return;
        }
        if (plot.status === 'grown') {
          setInteractionMsg(`🌾 ${plot.cropType || 'Cultivo'} já cresceu! Pressione [E] para colher.`);
          return;
        }
        if (plot.status === 'dry') {
          plot.status = 'watered';
        } else if (plot.status === 'planted') {
          plot.growthProgress = Math.max(12, plot.growthProgress);
        }
        gameStateRef.current.plotsVersion += 1;
        setStamina((st) => Math.max(0, st - 1.5));
        actionRefs.current.playSfx('click');
        setInteractionMsg('💧 Canteiro irrigado com o Regador Básico! (-1.5 Estamina)');
        return;
      }

      if (activeItem.category === 'Semente') {
        plantSeedAction('right', activeItem);
        return;
      }

      if (activeItem.category === 'Fertilizante') {
        applyFertilizerAction('right', activeItem);
        return;
      }
    };

    // RMB: Ação da Mão Esquerda (Lanterna, Escudo, Semente, Fertilizante ou Comida)
    const handleLeftHandAction = () => {
      const activeLeft = equippedLeftRef.current;
      if (!activeLeft) return;

      if (activeLeft.id === 'item-lanterna' || activeLeft.id === 'item-tocha') {
        setLanternOn((prev) => {
          const next = !prev;
          setInteractionMsg(next ? '🏮 Lanterna acesa (RMB)!' : 'Lanterna apagada.');
          return next;
        });
        return;
      }

      if (activeLeft.id === 'item-escudo') {
        setIsShieldRaised(true);
        setInteractionMsg('🛡️ Escudo de Cedro erguido para bloqueio (RMB)!');
        window.setTimeout(() => setIsShieldRaised(false), 500);
        return;
      }

      if (activeLeft.category === 'Consumível') {
        actionRefs.current.eatFood();
        return;
      }

      if (activeLeft.category === 'Semente') {
        plantSeedAction('left', activeLeft);
        return;
      }

      if (activeLeft.category === 'Fertilizante') {
        applyFertilizerAction('left', activeLeft);
      }
    };

    // Teclado
    const handleKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();

      if (e.key === 'Escape') {
        e.preventDefault();
        if (gameStateRef.current.isSignOpen) {
          setActiveSign(null);
          actionRefs.current.playSfx('click');
        } else if (gameStateRef.current.isShopOpen) {
          setIsShopOpen(false);
          actionRefs.current.playSfx('click');
        } else if (gameStateRef.current.isChestOpen) {
          setIsChestOpen(false);
          actionRefs.current.playSfx('click');
        } else if (gameStateRef.current.isMochilaOpen) {
          setIsMochilaOpen(false);
          actionRefs.current.playSfx('click');
        } else {
          setIsSettingsOpen((prev) => {
            actionRefs.current.playSfx('click');
            return !prev;
          });
        }
        return;
      }

      if (
        gameStateRef.current.isMochilaOpen ||
        gameStateRef.current.isSettingsOpen ||
        gameStateRef.current.isChestOpen ||
        gameStateRef.current.isShopOpen ||
        gameStateRef.current.isSignOpen
      ) {
        if (k === 'b' || k === 'i') {
          setIsMochilaOpen(false);
          actionRefs.current.playSfx('click');
        }
        if (k === 'e') {
          setActiveSign(null);
          setIsChestOpen(false);
          setIsShopOpen(false);
          actionRefs.current.playSfx('click');
        }
        return;
      }

      if (k === 'w' || k === 'arrowup') gameStateRef.current.keys.w = true;
      if (k === 's' || k === 'arrowdown') gameStateRef.current.keys.s = true;
      if (k === 'a' || k === 'arrowleft') gameStateRef.current.keys.a = true;
      if (k === 'd' || k === 'arrowright') gameStateRef.current.keys.d = true;

      if (e.code === 'Space') {
        e.preventDefault();
        if (gameStateRef.current.isGrounded) {
          gameStateRef.current.playerVelocity.y = 6.2;
          gameStateRef.current.isGrounded = false;
          actionRefs.current.playSfx('click');
        }
      }

      if (k === 'q') {
        const {
          equippedRight: er,
          equippedLeft: el,
          dropItemAtPlayer: dropFn,
          setEquippedRight: setEr,
          setEquippedLeft: setEl,
        } = actionRefs.current;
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
        setInteractionMsg('⚠️ Nenhuma ferramenta ou item equipado na mão para dropar com [Q].');
        return;
      }

      if (k === 'e') {
        handleContextAction();
      }

      if (k === 'b' || k === 'i') {
        setIsMochilaOpen((prev) => !prev);
        actionRefs.current.playSfx('click');
      }

      if (k === 'v' && !e.repeat) {
        if (!gameStateRef.current.isFreeLook) {
          gameStateRef.current.isFreeLook = true;
          gameStateRef.current.freeLookOriginYaw = gameStateRef.current.cameraYaw;
          gameStateRef.current.freeLookOriginPitch = gameStateRef.current.cameraPitch;
          gameStateRef.current.lockedPlayerYaw = playerGroup.rotation.y;
          setIsFreeLookActive(true);
          setInteractionMsg('👀 Visão Livre [V] ativada! Solte V para voltar à direção original.');
        }
      }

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
            actionRefs.current.playSfx('equip');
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

      if (k === 'v' && gameStateRef.current.isFreeLook) {
        gameStateRef.current.isFreeLook = false;
        gameStateRef.current.cameraYaw = gameStateRef.current.freeLookOriginYaw;
        gameStateRef.current.cameraPitch = gameStateRef.current.freeLookOriginPitch;
        setIsFreeLookActive(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // Ação contextual [E]
    const handleContextAction = () => {
      const pPos = gameStateRef.current.playerPos;

      // 0. Recolher item dropado no chão (apenas UMA vez)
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

      // 1. Baú Inicial de Antônio Santos (na varanda)
      if (pPos.distanceTo(new THREE.Vector3(-3.5, 0.1, -1.8)) < 2.3) {
        setIsChestOpen((prev) => !prev);
        actionRefs.current.playSfx('click');
        return;
      }

      // 2. Banca Rural de Suprimentos & Venda (Ouros)
      if (pPos.distanceTo(new THREE.Vector3(4.5, 0, 7.8)) < 2.8) {
        setIsShopOpen((prev) => !prev);
        actionRefs.current.playSfx('click');
        return;
      }

      // 3. Poço Antigo da Fazenda
      if (pPos.distanceTo(new THREE.Vector3(-5.8, 0, 5.5)) < 2.4) {
        actionRefs.current.playSfx('click');
        setInteractionMsg('🪣 Poço de água limpa da Fazenda Santos. Água fresca disponível para seu regador.');
        return;
      }

      // 4. Placa do Galinheiro
      if (pPos.distanceTo(new THREE.Vector3(-2.8, 0, -2.5)) < 2.0) {
        setActiveSign((prev) => (prev === 'coop' ? null : 'coop'));
        actionRefs.current.playSfx('click');
        return;
      }

      // 5. Placa do Celeiro
      if (pPos.distanceTo(new THREE.Vector3(5.5, 0, -3.5)) < 2.2) {
        setActiveSign((prev) => (prev === 'barn' ? null : 'barn'));
        actionRefs.current.playSfx('click');
        return;
      }

      // 6. Galinha Pipoca
      if (pPos.distanceTo(chickenGroup.position) < 2.0) {
        setPipocaLove((prev) => prev + 1);
        actionRefs.current.playSfx('harvest');
        setInteractionMsg('🐔 Pipoca cocoricou feliz! Carinho realizado.');
        return;
      }

      // 7. Colher plantação madura no canteiro
      const nearPlot = findNearestPlot(2.1);
      if (nearPlot) {
        if (nearPlot.status === 'grown') {
          actionRefs.current.harvestPlot(nearPlot.id);
        } else if (nearPlot.status === 'planted') {
          setInteractionMsg(
            nearPlot.growthProgress > 0
              ? `🌱 ${nearPlot.cropType} crescendo (${Math.round(nearPlot.growthProgress)}%).`
              : `⚠️ ${nearPlot.cropType} está em solo seco. Regue com o Regador Básico [LMB]!`
          );
        } else {
          setInteractionMsg('🌱 Canteiro pronto para receber sementes [LMB ou RMB com semente equipada].');
        }
        return;
      }

      // 8. Dica contextual sobre obstáculo próximo
      const nearObs = findNearestObstacle(2.4);
      if (nearObs) {
        setInteractionMsg(
          `🪵 ${nearObs.label}: equipe ${nearObs.requiredTool.toUpperCase()} (Nível ${nearObs.requiredTier}) na Mão Direita e clique LMB para limpar.`
        );
        return;
      }

      setInteractionMsg(
        'Explore a Fazenda Santos: abra o Baú de Antônio na varanda, limpe o mato ou visite a Banca Rural (Ouros).'
      );
    };

    // Grupo para renderizar itens dropados flutuando no chão (30s)
    const droppedItemsGroup = new THREE.Group();
    scene.add(droppedItemsGroup);
    const droppedMeshesMap = new Map<string, THREE.Group>();
    let lastNearbyKey = '';
    let lastPromptStr = '';
    let promptAccum = 0;

    let animationFrameId = 0;
    let swTimeoutId = 0;
    const clock = new THREE.Clock();
    const _forward = new THREE.Vector3();
    const _right = new THREE.Vector3();
    const _moveDir = new THREE.Vector3();
    const _dropCheckVec = new THREE.Vector3();
    const _skyDayColor = new THREE.Color(0xcbe0f2);
    const _skyNightColor = new THREE.Color(0x070b14);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (isSceneDisposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          swTimeoutId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          swTimeoutId = window.setTimeout(cb, 80);
        }
      };
      swTimeoutId = window.setTimeout(poll, 5);
    }

    const animate = () => {
      if (isSceneDisposed) return;
      const delta = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();
      const keys = gameStateRef.current.keys;
      const moveSpeed = 5.2 * delta;
      const yaw = gameStateRef.current.cameraYaw;

      if (gameStateRef.current.isFreeLook) {
        playerGroup.rotation.y = gameStateRef.current.lockedPlayerYaw;
      } else {
        playerGroup.rotation.y = yaw;
      }

      const moveYaw = gameStateRef.current.isFreeLook ? gameStateRef.current.lockedPlayerYaw : yaw;
      _forward.set(-Math.sin(moveYaw), 0, -Math.cos(moveYaw)).normalize();
      _right.set(Math.cos(moveYaw), 0, -Math.sin(moveYaw)).normalize();

      _moveDir.set(0, 0, 0);
      if (keys.w) _moveDir.add(_forward);
      if (keys.s) _moveDir.sub(_forward);
      if (keys.d) _moveDir.add(_right);
      if (keys.a) _moveDir.sub(_right);

      if (_moveDir.lengthSq() > 0) {
        _moveDir.normalize();
        const nextX = Math.max(-24, Math.min(24, gameStateRef.current.playerPos.x + _moveDir.x * moveSpeed));
        const nextZ = Math.max(-24, Math.min(24, gameStateRef.current.playerPos.z + _moveDir.z * moveSpeed));
        gameStateRef.current.playerPos.x = nextX;
        gameStateRef.current.playerPos.z = nextZ;
      }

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

      // Atualiza aparência de armaduras e mochila ao vivo sem reconstruir WebGL
      torsoMat.color.setHex(gameStateRef.current.chestArmor === 'armor-peitoral' ? 0x654321 : 0x224870);
      legsMat.color.setHex(gameStateRef.current.legsArmor === 'armor-calca-jeans' ? 0x243b53 : 0x47321e);
      bootMat.color.setHex(gameStateRef.current.bootsArmor === 'armor-botina' ? 0x2b1d12 : 0x1f2937);
      strawHatGroup.visible = gameStateRef.current.headArmor === 'armor-chapeu';
      cedarHelmetMesh.visible = !!gameStateRef.current.headArmor && gameStateRef.current.headArmor !== 'armor-chapeu';
      backpackGroup.visible = gameStateRef.current.equippedBackpack;

      // Câmera em 3ª pessoa
      const pitch = gameStateRef.current.cameraPitch;
      const camDist = 8.5;
      camera.position.set(
        playerGroup.position.x + Math.sin(yaw) * Math.cos(pitch) * camDist,
        playerGroup.position.y + Math.sin(pitch) * camDist + 1.2,
        playerGroup.position.z + Math.cos(yaw) * Math.cos(pitch) * camDist
      );
      camera.lookAt(playerGroup.position.x, playerGroup.position.y + 1.2, playerGroup.position.z);

      // Visibilidade das ferramentas da Mão Direita
      const rhItem = equippedRightRef.current;
      toolMeshes.sword.visible = rhItem?.toolRole === 'espada';
      toolMeshes.axe.visible = rhItem?.toolRole === 'machado';
      toolMeshes.pickaxe.visible = rhItem?.toolRole === 'picareta';
      toolMeshes.hoe.visible = rhItem?.toolRole === 'enxada';
      toolMeshes.rake.visible = rhItem?.toolRole === 'ancinho';
      toolMeshes.sickle.visible = rhItem?.toolRole === 'foice';
      toolMeshes.wateringCan.visible = rhItem?.toolRole === 'regador';
      toolMeshes.seedBag.visible = rhItem?.category === 'Semente';
      toolMeshes.fertilizerBag.visible = rhItem?.category === 'Fertilizante';

      // Visibilidade da Mão Esquerda
      const lhItem = equippedLeftRef.current;
      lanternCase.visible = lhItem?.id === 'item-lanterna';
      lanternLight.visible =
        (lhItem?.id === 'item-lanterna' || lhItem?.id === 'item-tocha') &&
        gameStateRef.current.lanternOn;
      shieldMesh.visible = lhItem?.id === 'item-escudo';
      torchMesh.visible = lhItem?.id === 'item-tocha';
      breadMesh.visible = lhItem?.category === 'Consumível';
      seedBagMeshLeft.visible = lhItem?.category === 'Semente';
      fertilizerBagMeshLeft.visible = lhItem?.category === 'Fertilizante';

      if (lhItem?.id === 'item-escudo') {
        const raised = gameStateRef.current.isShieldRaised;
        shieldMesh.position.z = raised ? -0.35 : -0.15;
        shieldMesh.position.x = raised ? -0.2 : -0.1;
      }

      // Sincroniza obstáculos 3D removidos e recém-gerados (resíduos)
      if (lastObstaclesVersion !== gameStateRef.current.obstaclesVersion) {
        lastObstaclesVersion = gameStateRef.current.obstaclesVersion;
        const activeIds = new Set<string>();
        for (const obs of gameStateRef.current.obstacles) {
          if (obs.removed) continue;
          activeIds.add(obs.id);
          if (!obstacleMeshesMap.has(obs.id)) {
            const mesh = createObstacleMesh(obs, textures, castShadow, envGltfPack);
            obstaclesGroup.add(mesh);
            obstacleMeshesMap.set(obs.id, mesh);
          }
        }
        for (const [id, mesh] of obstacleMeshesMap.entries()) {
          if (!activeIds.has(id)) {
            obstaclesGroup.remove(mesh);
            obstacleMeshesMap.delete(id);
          }
        }
      }

      // Sincroniza canteiros preparados pelo jogador
      if (lastPlotsVersion !== gameStateRef.current.plotsVersion) {
        lastPlotsVersion = gameStateRef.current.plotsVersion;
        plotsGroup.clear();
        for (const plot of gameStateRef.current.plots) {
          plotsGroup.add(createPlotMesh(plot, textures, castShadow));
        }
      }

      // Prompt contextual próximo (throttled ~150ms)
      promptAccum += delta;
      if (promptAccum >= 0.15) {
        promptAccum = 0;
        const pPos = gameStateRef.current.playerPos;
        let nextPrompt: string | null = null;

        if (pPos.distanceTo(new THREE.Vector3(-3.5, 0.1, -1.8)) < 2.3) {
          nextPrompt = '[E] Abrir Baú Inicial de Antônio Santos (Legado do Avô)';
        } else if (pPos.distanceTo(new THREE.Vector3(4.5, 0, 7.8)) < 2.8) {
          nextPrompt = '[E] Abrir Banca Rural de Suprimentos & Venda (Ouros)';
        } else if (pPos.distanceTo(new THREE.Vector3(-5.8, 0, 5.5)) < 2.4) {
          nextPrompt = '[E] Inspecionar Poço Antigo da Fazenda';
        } else if (pPos.distanceTo(new THREE.Vector3(-2.8, 0, -2.5)) < 2.0) {
          nextPrompt = '[E] Ler Placa do Galinheiro';
        } else if (pPos.distanceTo(new THREE.Vector3(5.5, 0, -3.5)) < 2.2) {
          nextPrompt = '[E] Ler Placa do Celeiro & Curral';
        } else {
          const nearPlot = findNearestPlot(2.1);
          if (nearPlot) {
            if (nearPlot.status === 'grown') {
              nextPrompt = `[E] Colher ${nearPlot.cropType}`;
            } else if (nearPlot.status === 'planted') {
              nextPrompt =
                nearPlot.growthProgress > 0
                  ? `🌱 ${nearPlot.cropType} (${Math.round(nearPlot.growthProgress)}%)`
                  : `⚠️ ${nearPlot.cropType} em solo seco — regue com o Regador [LMB]`;
            } else if (nearPlot.status === 'watered') {
              nextPrompt = '💧 Canteiro irrigado — plante sementes com [LMB/RMB]';
            } else {
              nextPrompt = '⚒️ Canteiro seco — regue com Regador ou plante sementes';
            }
          } else {
            const nearObs = findNearestObstacle(2.3);
            if (nearObs) {
              const reqLabel =
                nearObs.requiredTool === 'foice'
                  ? 'Foice Básica'
                  : nearObs.requiredTool === 'ancinho'
                  ? 'Ancinho Básico'
                  : nearObs.requiredTool === 'machado'
                  ? `Machado Nv.${nearObs.requiredTier}`
                  : `Picareta Nv.${nearObs.requiredTier}`;
              nextPrompt = `${nearObs.label} (${nearObs.hp}/${nearObs.maxHp}) • Requer: ${reqLabel} [LMB]`;
            }
          }
        }

        const keyStr = nextPrompt || '';
        if (keyStr !== lastPromptStr) {
          lastPromptStr = keyStr;
          actionRefs.current.setNearbyPrompt(nextPrompt);
        }
      }

      // Itens dropados flutuando no chão (30s)
      const nowMs = Date.now();
      const activeDrops = (droppedWorldItemsRef.current || []).filter(
        (d) => nowMs < d.expiresAt && !collectedDropIdsRef.current.has(d.id)
      );
      const activeDropIds = new Set(activeDrops.map((d) => d.id));

      for (const [id, meshGroup] of droppedMeshesMap.entries()) {
        if (!activeDropIds.has(id)) {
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
              : d.item.category === 'Semente' || d.item.category === 'Colheita' || d.item.category === 'Fertilizante'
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

        _dropCheckVec.set(d.x, d.y, d.z);
        const dist = gameStateRef.current.playerPos.distanceTo(_dropCheckVec);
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

      // Animação da galinha Pipoca
      const chTime = elapsed * 2;
      chickenGroup.position.x = -2 + Math.sin(chTime * 0.5) * 0.6;
      chickenGroup.rotation.y = Math.sin(chTime * 0.3) * 0.8;

      // Ciclo Dia / Noite
      const night = gameStateRef.current.isNight;
      scene.background = night ? _skyNightColor : _skyDayColor;
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(night ? _skyNightColor : _skyDayColor);
        scene.fog.density = night ? 0.038 : 0.018;
      }
      dirLight.intensity = night ? 0.18 : 1.35;
      hemiLight.intensity = night ? 0.22 : 0.65;

      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(animate);
      } else {
        animationFrameId = requestAnimationFrame(animate);
      }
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
      isSceneDisposed = true;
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
      window.clearTimeout(swTimeoutId);
      envGltfPack?.dispose();
      envTexture.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
    };
  }, []);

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
          <span>VALE DO CEDRO — MÓDULO 02</span>
          <span>·</span>
          <span>FAZENDA ABANDONADA & RECONSTRUÇÃO</span>
          <span>·</span>
          <span className="text-emerald-400">LEGADO DE ANTÔNIO SANTOS</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Protótipo 3D: Fazenda Santos Deteriorada & Primeiras Atividades
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          Luca Santos assume a propriedade tomada pelo mato, pedras e árvores. Comece abrindo o{' '}
          <strong>Baú de Antônio</strong> na varanda (<kbd className="px-1 bg-slate-800 rounded">E</kbd>) para pegar suas
          6 ferramentas básicas e utilize seus <strong>1.000 Ouros</strong> iniciais na Banca Rural.
        </p>
      </div>

      {/* 3D Canvas Box */}
      <div className="relative rounded-2xl overflow-hidden border border-[#233144] bg-[#0c1017] shadow-2xl select-none">
        {/* Top HUD Overlay — Clean & Minimalista */}
        <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
          {/* Status Left — Clean: Vida, Estamina e Ouros */}
          <div className="flex items-center gap-2 pointer-events-auto bg-[#0f1520]/95 px-3.5 py-1.5 rounded-lg border border-[#223043] text-xs font-mono shadow-lg">
            <div className="flex items-center gap-1 text-rose-400 font-bold">
              <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
              <span>Vida: {health} / 100</span>
            </div>
            <span className="text-slate-500">·</span>
            <span className="text-slate-300">Estamina:</span>
            <span className="text-amber-400 font-bold">{Math.round(stamina)} / 250</span>
            <span className="text-slate-500">·</span>
            <div className="flex items-center gap-1 text-amber-300 font-bold" title="Moeda oficial de Vale do Cedro">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span>{goldOuros.toLocaleString('pt-BR')} Ouros</span>
            </div>
          </div>

          {/* Controls Right */}
          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              onClick={() => {
                setIsSettingsOpen(true);
                playSfx('click');
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#131b26]/95 hover:bg-[#1a2535] text-slate-200 border border-[#27374b] hover:border-amber-400/60 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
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
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#131b26]/95 hover:bg-[#1a2535] text-slate-200 border border-[#27374b] transition-all flex items-center gap-1.5 cursor-pointer"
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
        {isPointerLocked && !isMochilaOpen && !isChestOpen && !isShopOpen && !activeSign && !isSettingsOpen && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-30 flex items-center justify-center">
            <div className="w-1.5 h-1.5 bg-amber-400 rounded-full shadow-lg ring-2 ring-black/50" />
            <div className="absolute w-4 h-0.5 bg-white/70" />
            <div className="absolute h-4 w-0.5 bg-white/70" />
          </div>
        )}

        {/* Indicador de Trava de Mouse se não estiver travado */}
        {!isPointerLocked && !isMochilaOpen && !isChestOpen && !isShopOpen && !activeSign && !isSettingsOpen && (
          <div
            onClick={() => {
              const canvas = mountRef.current?.querySelector('canvas');
              if (canvas) canvas.requestPointerLock();
            }}
            className="absolute top-4 left-1/2 -translate-x-1/2 z-30 bg-[#0d121a]/95 hover:bg-black text-amber-300 border border-amber-500/50 px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold cursor-pointer shadow-xl flex items-center gap-2"
          >
            <MousePointer className="w-3.5 h-3.5 text-amber-400" />
            <span>Clique na tela para travar o mouse [ESC libera cursor]</span>
          </div>
        )}

        {/* Indicador de Visão Livre [V] */}
        {isFreeLookActive && (
          <div className="absolute top-12 left-1/2 -translate-x-1/2 z-30 bg-cyan-950/95 text-cyan-200 border border-cyan-400/80 px-4 py-1.5 rounded-full text-xs font-mono font-bold shadow-xl flex items-center gap-2">
            <span>👀 VISÃO LIVRE ATIVA [V]</span>
            <span className="text-[10px] text-cyan-300/80 font-normal">• Solte V para retornar à posição original</span>
          </div>
        )}

        {/* Prompt Contextual de Proximidade (Baú, Banca, Obstáculo, Canteiro ou Placa) */}
        {nearbyPrompt && !nearbyDrop && !isMochilaOpen && !isChestOpen && !isShopOpen && !activeSign && !isSettingsOpen && (
          <div className="absolute bottom-32 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
            <div className="bg-[#0e1722]/95 border border-emerald-500/60 text-emerald-100 px-3.5 py-1.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-mono">
              <Hammer className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>{nearbyPrompt}</span>
            </div>
          </div>
        )}

        {/* Aviso de Item Dropado no Chão (30s) */}
        {nearbyDrop && !isMochilaOpen && !isChestOpen && !isShopOpen && !activeSign && !isSettingsOpen && (
          <div className="absolute bottom-32 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
            <div className="bg-amber-950/95 border border-amber-400/80 text-amber-100 px-3.5 py-1.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-mono">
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
          <div className="bg-[#0e141e]/95 px-4 py-2 rounded-xl border border-[#243346] text-xs text-slate-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Info className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="truncate">{interactionMsg}</span>
            </div>
            <div className="hidden lg:flex items-center gap-2 font-mono text-[11px] text-slate-300 shrink-0">
              <span className="text-amber-400 font-bold">LMB:</span> Mão Direita
              <span className="text-slate-500">·</span>
              <span className="text-cyan-400 font-bold">RMB:</span> Mão Esquerda
              <span className="text-slate-500">·</span>
              <span className="text-rose-400 font-bold">[Q]:</span> Dropar
              <span className="text-slate-500">·</span>
              <span className="text-purple-400 font-bold">[V]:</span> Visão Livre
              <span className="text-slate-500">·</span>
              <span className="text-emerald-400 font-bold">E:</span> Interagir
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
                      Luca Santos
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
                    <span className="text-[9px] text-emerald-300 bg-[#132b1c] px-2 py-0.5 rounded border border-emerald-700/50 font-mono">
                      Terreno limpo: <strong>{obstaclesCount.cleared}</strong> / {obstaclesCount.total}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[9px] font-mono">
                    <span className="text-amber-300 bg-[#3a280a] px-2 py-0.5 rounded border border-amber-600/50">
                      🪙 <strong>{goldOuros.toLocaleString('pt-BR')}</strong> Ouros
                    </span>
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
                        <div className="text-[10px] text-slate-400">Foice, ancinho, machado, picareta, enxada, regador</div>
                      </div>
                      <div className="font-mono font-bold text-amber-300 text-xs bg-black/40 px-2 py-1 rounded border border-white/10">
                        LMB (Esq)
                      </div>
                    </div>

                    {/* RMB */}
                    <div className="bg-[#141d2a] p-2 rounded-lg border border-[#223146] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-cyan-400 text-[11px]">Ação da Mão Esquerda</div>
                        <div className="text-[10px] text-slate-400">Lanterna, escudo, comida, semente/adubo</div>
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
                        <div className="text-[10px] text-slate-400">Baú, Banca (Ouros), placas, colher, chão</div>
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
                    <span>Baú Inicial de Antônio Santos</span>
                    <span className="text-[10px] bg-amber-950/80 text-amber-300 border border-amber-700/50 px-2 py-0.5 rounded font-sans font-normal">
                      Legado do Avô · Máx 48/slot
                    </span>
                  </h2>
                  <div className="text-[11px] text-amber-400/70">
                    Retire as 6 ferramentas básicas iniciais deixadas pelo avô e armazene recursos com segurança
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

      {/* Modal da Banca Rural de Suprimentos & Venda (Economia em OUROS) */}
      {isShopOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 animate-in fade-in duration-150 select-none">
          <div className="bg-[#0e1512] border-2 border-[#2a4a38] rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#1f3729] bg-[#0a100d]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#162b20] border border-[#2f5a42] flex items-center justify-center text-amber-400">
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-emerald-100 tracking-wide font-mono uppercase flex items-center gap-2">
                    <span>Banca Rural de Suprimentos</span>
                    <span className="text-[10px] bg-amber-950/90 text-amber-300 border border-amber-600/50 px-2 py-0.5 rounded font-mono">
                      Saldo: {goldOuros.toLocaleString('pt-BR')} Ouros
                    </span>
                  </h2>
                  <div className="text-[11px] text-emerald-300/75">
                    Compre sementes, adubo opcional e suprimentos com Ouros, ou venda colheitas e recursos (valores provisórios)
                  </div>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsShopOpen(false);
                  playSfx('click');
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#193024] transition-colors cursor-pointer"
                title="Fechar Banca [ESC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Abas Comprar / Vender */}
            <div className="flex items-center justify-between border-b border-[#1f3729] bg-[#111b16] px-5 pt-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setShopTab('buy');
                    playSfx('click');
                  }}
                  className={`px-3.5 py-1.5 rounded-t-lg text-xs font-bold font-mono cursor-pointer transition-all ${
                    shopTab === 'buy'
                      ? 'bg-[#172820] text-amber-300 border-t-2 border-amber-400 border-x border-[#2a4a38]'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  🌱 Comprar Suprimentos
                </button>
                <button
                  onClick={() => {
                    setShopTab('sell');
                    playSfx('click');
                  }}
                  className={`px-3.5 py-1.5 rounded-t-lg text-xs font-bold font-mono cursor-pointer transition-all ${
                    shopTab === 'sell'
                      ? 'bg-[#172820] text-emerald-300 border-t-2 border-emerald-400 border-x border-[#2a4a38]'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  🪙 Vender Colheita & Recursos
                </button>
              </div>
              <span className="text-[10px] font-mono text-slate-400 pb-1">
                Mochila: {inventory.length}/{maxBackpackSlots} slots
              </span>
            </div>

            {/* Conteúdo */}
            <div className="p-4 sm:p-5 max-h-[60vh] overflow-y-auto space-y-2.5 bg-[#0c120f]">
              {shopTab === 'buy' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {VILLAGE_SHOP_ITEMS.map((shopItem) => {
                    const canAfford = goldOuros >= shopItem.priceOuros;
                    return (
                      <div
                        key={shopItem.id}
                        className="bg-[#131e19] border border-[#243d30] rounded-xl p-3 flex items-center justify-between gap-2.5"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span className="text-2xl shrink-0">{shopItem.icon}</span>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">{shopItem.name}</div>
                            <div className="text-[10px] text-emerald-300/75 font-mono">{shopItem.category}</div>
                            <div className="text-[10.5px] text-slate-400 line-clamp-2 mt-0.5">
                              {shopItem.description}
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => buyShopItem(shopItem)}
                          disabled={!canAfford}
                          className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold shrink-0 transition-all cursor-pointer border ${
                            canAfford
                              ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-300 shadow'
                              : 'bg-slate-800/60 text-slate-500 border-slate-700 cursor-not-allowed'
                          }`}
                        >
                          {shopItem.priceOuros} Ouros
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2">
                  {inventory.filter((i) => (i.sellValueOuros || 0) > 0).length === 0 ? (
                    <div className="text-center py-10 text-xs text-slate-400 italic">
                      Nenhum item vendável na mochila no momento. Colha plantações ou limpe recursos da fazenda!
                    </div>
                  ) : (
                    inventory
                      .filter((i) => (i.sellValueOuros || 0) > 0)
                      .map((item) => (
                        <div
                          key={item.id}
                          className="bg-[#131e19] border border-[#243d30] rounded-xl p-3 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-2xl shrink-0">{item.icon}</span>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white flex items-center gap-2">
                                <span>{item.name}</span>
                                <span className="text-[10px] font-mono bg-black/50 text-amber-300 px-1.5 py-0.5 rounded">
                                  x{item.count}
                                </span>
                              </div>
                              <div className="text-[10px] text-emerald-300 font-mono">
                                Valor unitário: {item.sellValueOuros} Ouros
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              onClick={() => sellInventoryItem(item.id, 1)}
                              className="px-2.5 py-1 rounded text-[11px] font-mono font-bold bg-emerald-700 hover:bg-emerald-600 text-white cursor-pointer"
                            >
                              Vender 1 (+{item.sellValueOuros})
                            </button>
                            {item.count > 1 && (
                              <button
                                onClick={() => sellInventoryItem(item.id, item.count)}
                                className="px-2.5 py-1 rounded text-[11px] font-mono font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer"
                              >
                                Tudo (+{item.count * (item.sellValueOuros || 0)})
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-[#1f3729] bg-[#0a100d] flex items-center justify-between">
              <span className="text-xs text-slate-400">
                Moeda oficial: <strong className="text-amber-300 font-mono">Ouros</strong> · Colheitas registradas: {cornHarvested}
              </span>
              <button
                onClick={() => {
                  setIsShopOpen(false);
                  playSfx('click');
                }}
                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono shadow transition-colors cursor-pointer"
              >
                Fechar Banca [ESC]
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

