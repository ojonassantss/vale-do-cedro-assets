import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export type EnvModelKey =
  | 'CommonTree_1'
  | 'CommonTree_2'
  | 'CommonTree_3'
  | 'CommonTree_4'
  | 'CommonTree_5'
  | 'DeadTree_1'
  | 'DeadTree_2'
  | 'DeadTree_3'
  | 'DeadTree_4'
  | 'DeadTree_5'
  | 'Bush_Common'
  | 'Bush_Common_Flowers'
  | 'Grass_Common_Short'
  | 'Grass_Common_Tall'
  | 'Grass_Wispy_Short'
  | 'Grass_Wispy_Tall'
  | 'Clover_1'
  | 'Clover_2'
  | 'Fern_1'
  | 'Flower_3_Group'
  | 'Flower_3_Single'
  | 'Flower_4_Group'
  | 'Flower_4_Single'
  | 'Mushroom_Common'
  | 'Mushroom_Laetiporus';

export const ENV_MODEL_KEYS: EnvModelKey[] = [
  'CommonTree_1',
  'CommonTree_2',
  'CommonTree_3',
  'CommonTree_4',
  'CommonTree_5',
  'DeadTree_1',
  'DeadTree_2',
  'DeadTree_3',
  'DeadTree_4',
  'DeadTree_5',
  'Bush_Common',
  'Bush_Common_Flowers',
  'Grass_Common_Short',
  'Grass_Common_Tall',
  'Grass_Wispy_Short',
  'Grass_Wispy_Tall',
  'Clover_1',
  'Clover_2',
  'Fern_1',
  'Flower_3_Group',
  'Flower_3_Single',
  'Flower_4_Group',
  'Flower_4_Single',
  'Mushroom_Common',
  'Mushroom_Laetiporus',
];

const ENV_ASSET_BASE_PATH = '/assets/aistudio/public/assets/3d/environment/';

export interface NormalizedEnvTemplate {
  key: EnvModelKey;
  scene: THREE.Group;
  minY: number;
  height: number;
}

export interface EnvGltfPack {
  templates: Map<EnvModelKey, NormalizedEnvTemplate>;
  dispose: () => void;
}

function seededRand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Gera data URLs procedurais para as 4 texturas de casca (Bark_*.png) referenciadas pelos .gltf
function createBarkFallbackDataUrls(): Map<string, string> {
  const map = new Map<string, string>();

  const buildCanvasUrl = (size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void) => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) draw(ctx, size);
    return canvas.toDataURL('image/png');
  };

  // Casca de árvore viva (cedro/madeira tropical) — totalmente opaca (alpha=255) para alphaMode: MASK
  map.set(
    'Bark_NormalTree.png',
    buildCanvasUrl(256, (ctx, s) => {
      const rand = seededRand(1101);
      ctx.fillStyle = '#4e3522';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 220; i++) {
        const x = rand() * s;
        ctx.strokeStyle = rand() > 0.45 ? 'rgba(34, 20, 11, 0.72)' : 'rgba(104, 74, 46, 0.48)';
        ctx.lineWidth = 2 + rand() * 4;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + (rand() - 0.5) * 16, s);
        ctx.stroke();
      }
      // Líquens discretos na casca
      for (let i = 0; i < 36; i++) {
        ctx.fillStyle = 'rgba(72, 92, 48, 0.25)';
        ctx.beginPath();
        ctx.arc(rand() * s, rand() * s, 4 + rand() * 9, 0, Math.PI * 2);
        ctx.fill();
      }
    })
  );

  // Normal map para casca viva
  map.set(
    'Bark_NormalTree_Normal.png',
    buildCanvasUrl(128, (ctx, s) => {
      const rand = seededRand(1102);
      ctx.fillStyle = 'rgb(128, 128, 255)';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 120; i++) {
        const x = rand() * s;
        ctx.strokeStyle = rand() > 0.5 ? 'rgb(96, 128, 250)' : 'rgb(160, 128, 250)';
        ctx.lineWidth = 1.5 + rand() * 2.5;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + (rand() - 0.5) * 8, s);
        ctx.stroke();
      }
    })
  );

  // Casca de árvore morta / seca (cinza-madeira envelhecida pelo tempo)
  map.set(
    'Bark_DeadTree.png',
    buildCanvasUrl(256, (ctx, s) => {
      const rand = seededRand(2201);
      ctx.fillStyle = '#5c5349';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 240; i++) {
        const x = rand() * s;
        ctx.strokeStyle = rand() > 0.45 ? 'rgba(42, 36, 30, 0.72)' : 'rgba(130, 120, 108, 0.45)';
        ctx.lineWidth = 1.5 + rand() * 3.5;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + (rand() - 0.5) * 18, s);
        ctx.stroke();
      }
    })
  );

  // Normal map para árvore seca
  map.set(
    'Bark_DeadTree_Normal.png',
    buildCanvasUrl(128, (ctx, s) => {
      const rand = seededRand(2202);
      ctx.fillStyle = 'rgb(128, 128, 255)';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 140; i++) {
        const x = rand() * s;
        ctx.strokeStyle = rand() > 0.5 ? 'rgb(88, 128, 248)' : 'rgb(168, 128, 248)';
        ctx.lineWidth = 1.5 + rand() * 2;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + (rand() - 0.5) * 10, s);
        ctx.stroke();
      }
    })
  );

  return map;
}

function normalizeMaterial(mat: THREE.Material, maxAnisotropy: number) {
  const std = mat as THREE.MeshStandardMaterial;
  if (std.isMeshStandardMaterial) {
    std.roughness = Math.max(std.roughness ?? 0.85, 0.84);
    std.metalness = 0;
    std.envMapIntensity = 0.45;
    if (std.map) {
      std.map.colorSpace = THREE.SRGBColorSpace;
      std.map.anisotropy = maxAnisotropy;
      std.map.needsUpdate = true;
    }
    if (std.normalMap) {
      std.normalMap.colorSpace = THREE.NoColorSpace;
      std.normalMap.needsUpdate = true;
    }
    if (std.alphaTest > 0) {
      std.transparent = false;
      std.side = THREE.DoubleSide;
    }
    std.needsUpdate = true;
  }
}

export async function loadEnvironmentGltfPack(maxAnisotropy: number): Promise<EnvGltfPack> {
  const barkFallbacks = createBarkFallbackDataUrls();
  const manager = new THREE.LoadingManager();
  manager.setURLModifier((url) => {
    const clean = url.split('?')[0];
    const fileName = clean.split('/').pop() || '';
    if (barkFallbacks.has(fileName)) {
      return barkFallbacks.get(fileName)!;
    }
    return url;
  });

  const loader = new GLTFLoader(manager);
  loader.setPath(ENV_ASSET_BASE_PATH);

  const templates = new Map<EnvModelKey, NormalizedEnvTemplate>();

  await Promise.allSettled(
    ENV_MODEL_KEYS.map(async (key) => {
      try {
        const gltf = await loader.loadAsync(`${key}.gltf`);
        const root = gltf.scene;

        root.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (mesh.isMesh) {
            if (Array.isArray(mesh.material)) {
              mesh.material.forEach((m) => normalizeMaterial(m, maxAnisotropy));
            } else if (mesh.material) {
              normalizeMaterial(mesh.material, maxAnisotropy);
            }
          }
        });

        root.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(root);
        const minY = Number.isFinite(box.min.y) ? box.min.y : 0;
        const height = Number.isFinite(box.max.y - box.min.y) ? Math.max(0.1, box.max.y - box.min.y) : 1;

        templates.set(key, {
          key,
          scene: root,
          minY,
          height,
        });
      } catch {
        // Fallback procedural continua ativo caso algum arquivo falhe
      }
    })
  );

  const dispose = () => {
    const disposedGeos = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();
    const disposedTexs = new Set<THREE.Texture>();

    templates.forEach(({ scene }) => {
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        if (mesh.geometry && !disposedGeos.has(mesh.geometry)) {
          disposedGeos.add(mesh.geometry);
          mesh.geometry.dispose();
        }
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          if (!m || disposedMats.has(m)) return;
          disposedMats.add(m);
          const std = m as THREE.MeshStandardMaterial;
          if (std.map && !disposedTexs.has(std.map)) {
            disposedTexs.add(std.map);
            std.map.dispose();
          }
          if (std.normalMap && !disposedTexs.has(std.normalMap)) {
            disposedTexs.add(std.normalMap);
            std.normalMap.dispose();
          }
          m.dispose();
        });
      });
    });
    templates.clear();
  };

  return { templates, dispose };
}

export function cloneEnvModel(
  pack: EnvGltfPack,
  key: EnvModelKey,
  targetHeight: number,
  options?: { castShadow?: boolean; receiveShadow?: boolean }
): THREE.Group | null {
  const tpl = pack.templates.get(key);
  if (!tpl) return null;

  const wrapper = new THREE.Group();
  const clone = tpl.scene.clone(true);
  const uniformScale = targetHeight / tpl.height;

  clone.scale.setScalar(uniformScale);
  clone.position.y = -tpl.minY * uniformScale;

  const castShadow = options?.castShadow ?? false;
  const receiveShadow = options?.receiveShadow ?? false;

  clone.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;
    }
  });

  wrapper.add(clone);
  return wrapper;
}

export function terrainHeightAt(x: number, z: number): number {
  const distCenter = Math.hypot(x, z);
  if (distCenter <= 15) return 0;
  const wave = Math.sin(x * 0.18) * Math.cos(z * 0.18) * 0.8 + (distCenter - 15) * 0.08;
  return Math.min(3.5, wave);
}

// Popula a natureza ambiente ao redor da Fazenda Santos com os 25 modelos .gltf
export function buildAmbientFarmNature(pack: EnvGltfPack, castShadow: boolean): THREE.Group {
  const nature = new THREE.Group();

  // 1. Cedro Ancestral ao fundo com marca luminosa verde do Vale do Cedro
  const ancientModel = cloneEnvModel(pack, 'CommonTree_4', 11.4, {
    castShadow,
    receiveShadow: castShadow,
  });
  if (ancientModel) {
    const ancientWrap = new THREE.Group();
    ancientWrap.add(ancientModel);
    const eyeRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.55, 0.085, 6, 14),
      new THREE.MeshBasicMaterial({ color: 0x38ef7d })
    );
    eyeRing.position.set(0, 3.2, 0.95);
    eyeRing.rotation.x = 0.2;
    ancientWrap.add(eyeRing);
    ancientWrap.position.set(8, terrainHeightAt(8, -13) - 0.12, -13);
    nature.add(ancientWrap);
  }

  // 2. Cinturão florestal externo (Árvores vivas + árvores mortas para clima de abandono)
  const perimeterTrees: Array<{ key: EnvModelKey; x: number; z: number; h: number; rot: number }> = [
    { key: 'CommonTree_1', x: -15.5, z: -10.5, h: 8.6, rot: 0.4 },
    { key: 'DeadTree_1', x: -17.5, z: -4.2, h: 7.4, rot: 1.1 },
    { key: 'CommonTree_3', x: -16.2, z: 2.5, h: 8.8, rot: 2.3 },
    { key: 'CommonTree_5', x: -15.4, z: 10.2, h: 7.8, rot: 0.9 },
    { key: 'DeadTree_3', x: -13.2, z: 14.5, h: 8.2, rot: 1.8 },
    { key: 'CommonTree_2', x: -6.5, z: 16.5, h: 8.4, rot: 2.7 },
    { key: 'CommonTree_4', x: 6.8, z: 16.2, h: 9.2, rot: 0.2 },
    { key: 'DeadTree_2', x: 14.2, z: 13.5, h: 8.0, rot: 2.1 },
    { key: 'CommonTree_1', x: 16.2, z: 5.2, h: 8.5, rot: 1.4 },
    { key: 'CommonTree_2', x: 16.5, z: -2.6, h: 8.9, rot: 0.7 },
    { key: 'DeadTree_4', x: 14.5, z: -9.8, h: 8.6, rot: 2.9 },
    { key: 'CommonTree_3', x: 1.5, z: -15.2, h: 9.4, rot: 1.7 },
    { key: 'CommonTree_5', x: -9.8, z: -14.2, h: 8.1, rot: 0.5 },
    { key: 'DeadTree_5', x: 18.8, z: -14.0, h: 10.2, rot: 1.2 },
  ];

  for (const t of perimeterTrees) {
    const tree = cloneEnvModel(pack, t.key, t.h, { castShadow, receiveShadow: castShadow });
    if (!tree) continue;
    tree.position.set(t.x, terrainHeightAt(t.x, t.z) - 0.14, t.z);
    tree.rotation.y = t.rot;
    nature.add(tree);
  }

  // 3. Arbustos ao redor das cercas quebradas, casa e celeiro
  const bushes: Array<{ key: EnvModelKey; x: number; z: number; h: number; rot: number }> = [
    { key: 'Bush_Common', x: -9.9, z: -2.4, h: 1.35, rot: 0.3 },
    { key: 'Bush_Common_Flowers', x: -9.6, z: 4.8, h: 1.25, rot: 1.5 },
    { key: 'Bush_Common', x: -9.8, z: 9.4, h: 1.4, rot: 2.2 },
    { key: 'Bush_Common_Flowers', x: 10.3, z: -2.4, h: 1.3, rot: 0.9 },
    { key: 'Bush_Common', x: 10.4, z: 3.1, h: 1.45, rot: 2.6 },
    { key: 'Bush_Common_Flowers', x: -2.2, z: -6.8, h: 1.15, rot: 0.7 },
    { key: 'Bush_Common', x: 3.4, z: -7.6, h: 1.25, rot: 1.9 },
    { key: 'Bush_Common', x: 11.2, z: -6.2, h: 1.5, rot: 1.1 },
    { key: 'Bush_Common_Flowers', x: -7.8, z: 8.6, h: 1.2, rot: 2.4 },
    { key: 'Bush_Common', x: 7.6, z: 10.4, h: 1.35, rot: 0.6 },
  ];

  for (const b of bushes) {
    const bush = cloneEnvModel(pack, b.key, b.h, { castShadow, receiveShadow: castShadow });
    if (!bush) continue;
    bush.position.set(b.x, terrainHeightAt(b.x, b.z) - 0.05, b.z);
    bush.rotation.y = b.rot;
    nature.add(bush);
  }

  // 4. Vegetação rasteira decorativa (grama curta, samambaias, trevos, flores e cogumelos)
  // Posicionada fora da estrada central e sem obstruir interações
  const groundProps: Array<{ key: EnvModelKey; x: number; z: number; h: number; rot: number }> = [
    // Samambaias em locais úmidos (perto do poço, paredes e mata)
    { key: 'Fern_1', x: -7.1, z: 5.2, h: 0.45, rot: 0.4 },
    { key: 'Fern_1', x: -9.4, z: -0.6, h: 0.5, rot: 1.6 },
    { key: 'Fern_1', x: 9.6, z: -3.2, h: 0.48, rot: 2.4 },
    { key: 'Fern_1', x: 7.4, z: -11.4, h: 0.55, rot: 0.9 },

    // Grama curta e tufos próximos a cercas, pedras e bordas
    { key: 'Grass_Common_Short', x: -9.3, z: 3.8, h: 0.7, rot: 0.2 },
    { key: 'Grass_Wispy_Short', x: -9.5, z: 6.6, h: 0.65, rot: 1.3 },
    { key: 'Grass_Common_Short', x: -5.0, z: 6.4, h: 0.62, rot: 2.1 },
    { key: 'Grass_Wispy_Short', x: 9.6, z: -0.4, h: 0.68, rot: 0.8 },
    { key: 'Grass_Common_Short', x: 9.8, z: 2.0, h: 0.72, rot: 1.9 },
    { key: 'Grass_Wispy_Short', x: 5.6, z: 9.1, h: 0.64, rot: 2.5 },
    { key: 'Grass_Common_Short', x: -2.4, z: -1.4, h: 0.58, rot: 1.1 },
    { key: 'Grass_Wispy_Short', x: 3.8, z: -3.2, h: 0.62, rot: 0.5 },

    // Trevos (Clover_1 / Clover_2)
    { key: 'Clover_1', x: -4.8, z: 4.9, h: 0.36, rot: 0.3 },
    { key: 'Clover_2', x: -6.7, z: 6.4, h: 0.38, rot: 1.7 },
    { key: 'Clover_1', x: 2.9, z: 6.8, h: 0.34, rot: 2.4 },
    { key: 'Clover_2', x: 6.9, z: -2.6, h: 0.36, rot: 0.9 },

    // Flores silvestres
    { key: 'Flower_3_Group', x: -2.1, z: -0.9, h: 0.55, rot: 0.4 },
    { key: 'Flower_4_Single', x: -4.9, z: -1.5, h: 0.5, rot: 1.2 },
    { key: 'Flower_4_Group', x: 3.2, z: 7.4, h: 0.56, rot: 2.0 },
    { key: 'Flower_3_Single', x: -5.1, z: 6.7, h: 0.48, rot: 0.7 },
    { key: 'Flower_3_Group', x: 9.2, z: 4.8, h: 0.58, rot: 1.5 },
    { key: 'Flower_4_Single', x: -8.6, z: 1.2, h: 0.5, rot: 2.6 },

    // Cogumelos perto de árvores mortas, troncos e áreas úmidas
    { key: 'Mushroom_Common', x: -4.7, z: 2.4, h: 0.28, rot: 0.6 },
    { key: 'Mushroom_Laetiporus', x: 5.2, z: 4.9, h: 0.36, rot: 1.8 },
    { key: 'Mushroom_Common', x: 10.3, z: -4.8, h: 0.3, rot: 2.3 },
    { key: 'Mushroom_Laetiporus', x: -10.8, z: -2.1, h: 0.4, rot: 0.9 },
    { key: 'Mushroom_Common', x: -7.4, z: -5.4, h: 0.28, rot: 1.4 },
  ];

  for (const p of groundProps) {
    const prop = cloneEnvModel(pack, p.key, p.h, {
      castShadow: false,
      receiveShadow: castShadow,
    });
    if (!prop) continue;
    prop.position.set(p.x, terrainHeightAt(p.x, p.z) - 0.02, p.z);
    prop.rotation.y = p.rot;
    nature.add(prop);
  }

  return nature;
}
