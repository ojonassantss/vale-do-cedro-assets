import * as THREE from 'three';
import { FarmObstacle, PlotState } from './types';
import { cloneEnvModel, EnvGltfPack, EnvModelKey, terrainHeightAt } from './gltfEnvironmentAssets';

export interface ProceduralTextures {
  ground: THREE.CanvasTexture;
  dirtPath: THREE.CanvasTexture;
  woodWeathered: THREE.CanvasTexture;
  roofTile: THREE.CanvasTexture;
  stone: THREE.CanvasTexture;
  bark: THREE.CanvasTexture;
  soilDry: THREE.CanvasTexture;
  soilWet: THREE.CanvasTexture;
  stucco: THREE.CanvasTexture;
}

function makeCanvasTexture(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, size: number) => void,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

// Deterministic pseudo-random for crisp repeatable procedural textures
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextures {
  const ground = makeCanvasTexture(
    256,
    (ctx, s) => {
      const rand = seededRandom(101);
      ctx.fillStyle = '#3f5629';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 1600; i++) {
        const x = rand() * s;
        const y = rand() * s;
        const r = 2 + rand() * 8;
        const pick = rand();
        ctx.fillStyle =
          pick < 0.35
            ? 'rgba(78, 102, 46, 0.45)'
            : pick < 0.65
            ? 'rgba(48, 68, 30, 0.45)'
            : pick < 0.88
            ? 'rgba(104, 96, 52, 0.35)'
            : 'rgba(84, 64, 42, 0.32)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle grass blade strokes
      for (let i = 0; i < 450; i++) {
        const x = rand() * s;
        const y = rand() * s;
        ctx.strokeStyle = rand() > 0.4 ? 'rgba(94, 124, 54, 0.5)' : 'rgba(132, 118, 62, 0.4)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (rand() - 0.5) * 4, y - 4 - rand() * 5);
        ctx.stroke();
      }
    },
    18,
    18,
    maxAnisotropy
  );

  const dirtPath = makeCanvasTexture(
    256,
    (ctx, s) => {
      const rand = seededRandom(202);
      ctx.fillStyle = '#8b633c';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 1400; i++) {
        const x = rand() * s;
        const y = rand() * s;
        const r = 1 + rand() * 5;
        ctx.fillStyle =
          rand() > 0.5 ? 'rgba(110, 76, 44, 0.42)' : 'rgba(162, 124, 82, 0.32)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Small pebbles
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = 'rgba(120, 114, 102, 0.55)';
        ctx.fillRect(rand() * s, rand() * s, 2 + rand() * 3, 2 + rand() * 2);
      }
    },
    2,
    10,
    maxAnisotropy
  );

  const woodWeathered = makeCanvasTexture(
    256,
    (ctx, s) => {
      const rand = seededRandom(303);
      ctx.fillStyle = '#5b3f28';
      ctx.fillRect(0, 0, s, s);
      const planks = 6;
      const plankH = s / planks;
      for (let p = 0; p < planks; p++) {
        const y0 = p * plankH;
        const tone = Math.floor((rand() - 0.5) * 18);
        ctx.fillStyle = `rgb(${90 + tone}, ${62 + tone}, ${40 + tone})`;
        ctx.fillRect(0, y0, s, plankH - 2);
        ctx.fillStyle = '#2c1c10';
        ctx.fillRect(0, y0 + plankH - 2, s, 2);
        // Grain lines
        for (let g = 0; g < 18; g++) {
          ctx.strokeStyle = rand() > 0.5 ? 'rgba(40,25,14,0.3)' : 'rgba(120,88,60,0.22)';
          ctx.lineWidth = 1;
          const gy = y0 + rand() * (plankH - 3);
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(s, gy + (rand() - 0.5) * 3);
          ctx.stroke();
        }
      }
      // Weathering moss streaks
      for (let m = 0; m < 18; m++) {
        ctx.fillStyle = 'rgba(65, 84, 42, 0.18)';
        ctx.beginPath();
        ctx.arc(rand() * s, rand() * s, 8 + rand() * 14, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    2,
    2,
    maxAnisotropy
  );

  const roofTile = makeCanvasTexture(
    256,
    (ctx, s) => {
      const rand = seededRandom(404);
      ctx.fillStyle = '#9c4529';
      ctx.fillRect(0, 0, s, s);
      const rows = 8;
      const cols = 8;
      const rw = s / cols;
      const rh = s / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const shade = Math.floor((rand() - 0.5) * 28);
          ctx.fillStyle = `rgb(${156 + shade}, ${72 + Math.floor(shade * 0.5)}, ${44 + Math.floor(shade * 0.4)})`;
          ctx.fillRect(c * rw + 1, r * rh + 1, rw - 2, rh - 2);
          if (rand() > 0.72) {
            ctx.fillStyle = 'rgba(42, 54, 28, 0.35)'; // aged moss on colonial tile
            ctx.fillRect(c * rw + 2, r * rh + 2, rw * 0.5, rh * 0.6);
          }
        }
      }
    },
    3,
    3,
    maxAnisotropy
  );

  const stone = makeCanvasTexture(
    256,
    (ctx, s) => {
      const rand = seededRandom(505);
      ctx.fillStyle = '#73767a';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 900; i++) {
        const v = 85 + Math.floor(rand() * 65);
        ctx.fillStyle = `rgba(${v},${v + 2},${v + 4},0.45)`;
        ctx.beginPath();
        ctx.arc(rand() * s, rand() * s, 2 + rand() * 7, 0, Math.PI * 2);
        ctx.fill();
      }
      // Lichen / moss spots
      for (let i = 0; i < 45; i++) {
        ctx.fillStyle = 'rgba(72, 96, 48, 0.36)';
        ctx.beginPath();
        ctx.arc(rand() * s, rand() * s, 4 + rand() * 10, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    1,
    1,
    maxAnisotropy
  );

  const bark = makeCanvasTexture(
    256,
    (ctx, s) => {
      const rand = seededRandom(606);
      ctx.fillStyle = '#47311e';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 160; i++) {
        const x = rand() * s;
        ctx.strokeStyle = rand() > 0.45 ? 'rgba(34,20,10,0.65)' : 'rgba(98,70,44,0.4)';
        ctx.lineWidth = 2 + rand() * 3;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + (rand() - 0.5) * 14, s);
        ctx.stroke();
      }
    },
    1,
    2,
    maxAnisotropy
  );

  const soilDry = makeCanvasTexture(
    128,
    (ctx, s) => {
      const rand = seededRandom(707);
      ctx.fillStyle = '#5e3d22';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 16) {
        ctx.fillStyle = 'rgba(44, 27, 13, 0.45)';
        ctx.fillRect(0, y, s, 6);
      }
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(116,80,46,0.35)' : 'rgba(54,34,18,0.4)';
        ctx.fillRect(rand() * s, rand() * s, 3, 2);
      }
    },
    1,
    1,
    maxAnisotropy
  );

  const soilWet = makeCanvasTexture(
    128,
    (ctx, s) => {
      const rand = seededRandom(808);
      ctx.fillStyle = '#2d1a0c';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 16) {
        ctx.fillStyle = 'rgba(18, 10, 4, 0.55)';
        ctx.fillRect(0, y, s, 6);
      }
      for (let i = 0; i < 200; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(72,44,24,0.35)' : 'rgba(20,12,6,0.45)';
        ctx.fillRect(rand() * s, rand() * s, 3, 2);
      }
    },
    1,
    1,
    maxAnisotropy
  );

  const stucco = makeCanvasTexture(
    256,
    (ctx, s) => {
      const rand = seededRandom(909);
      ctx.fillStyle = '#dfd5c3';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 600; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(170,156,134,0.28)' : 'rgba(120,112,92,0.18)';
        ctx.beginPath();
        ctx.arc(rand() * s, rand() * s, 3 + rand() * 12, 0, Math.PI * 2);
        ctx.fill();
      }
      // Damp stain near bottom of walls (neglected house)
      const grad = ctx.createLinearGradient(0, s * 0.65, 0, s);
      grad.addColorStop(0, 'rgba(72, 74, 52, 0)');
      grad.addColorStop(1, 'rgba(64, 68, 42, 0.52)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, s * 0.65, s, s * 0.35);
    },
    1,
    1,
    maxAnisotropy
  );

  return {
    ground,
    dirtPath,
    woodWeathered,
    roofTile,
    stone,
    bark,
    soilDry,
    soilWet,
    stucco,
  };
}

export function createRealisticFarmhouse(textures: ProceduralTextures, castShadow: boolean): THREE.Group {
  const houseGroup = new THREE.Group();

  // Stone foundation plinth
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(7.3, 0.35, 5.3),
    new THREE.MeshStandardMaterial({ map: textures.stone, roughness: 0.92 })
  );
  base.position.y = 0.175;
  base.receiveShadow = castShadow;
  houseGroup.add(base);

  // Main weathered colonial walls
  const walls = new THREE.Mesh(
    new THREE.BoxGeometry(7, 3.1, 5),
    new THREE.MeshStandardMaterial({ map: textures.stucco, roughness: 0.88 })
  );
  walls.position.y = 1.85;
  walls.castShadow = castShadow;
  walls.receiveShadow = castShadow;
  houseGroup.add(walls);

  // Wooden door and shuttered windows
  const darkWoodMat = new THREE.MeshStandardMaterial({ map: textures.woodWeathered, roughness: 0.85 });
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.0, 0.12), darkWoodMat);
  door.position.set(0, 1.35, 2.52);
  houseGroup.add(door);

  for (const wx of [-2.0, 2.0]) {
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 0.12), darkWoodMat);
    winFrame.position.set(wx, 1.9, 2.52);
    houseGroup.add(winFrame);

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.78, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x263442, roughness: 0.3, metalness: 0.4 })
    );
    glass.position.set(wx, 1.9, 2.52);
    houseGroup.add(glass);
  }

  // Aged tiled roof
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(5.3, 2.1, 4),
    new THREE.MeshStandardMaterial({ map: textures.roofTile, roughness: 0.82 })
  );
  roof.position.y = 4.4;
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.12, 1, 1.42);
  roof.castShadow = castShadow;
  houseGroup.add(roof);

  // Brick chimney
  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 1.4, 0.6),
    new THREE.MeshStandardMaterial({ color: 0x7a4232, roughness: 0.9 })
  );
  chimney.position.set(-2.2, 4.7, -1.2);
  chimney.castShadow = castShadow;
  houseGroup.add(chimney);

  // Porch pillars & wooden deck
  for (let i = -2.6; i <= 2.6; i += 2.6) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 2.8, 7), darkWoodMat);
    pillar.position.set(i, 1.55, 3.25);
    pillar.castShadow = castShadow;
    houseGroup.add(pillar);
  }
  const porchFloor = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.22, 1.8), darkWoodMat);
  porchFloor.position.set(0, 0.11, 3.25);
  porchFloor.receiveShadow = castShadow;
  houseGroup.add(porchFloor);

  // Porch awning overhang
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(7.0, 0.12, 1.9),
    new THREE.MeshStandardMaterial({ map: textures.roofTile, roughness: 0.85 })
  );
  awning.position.set(0, 2.95, 3.3);
  awning.rotation.x = 0.14;
  awning.castShadow = castShadow;
  houseGroup.add(awning);

  houseGroup.position.set(-6, 0, -5);
  return houseGroup;
}

export function createDeterioratedBarn(textures: ProceduralTextures, castShadow: boolean): THREE.Group {
  const barnGroup = new THREE.Group();
  const timberMat = new THREE.MeshStandardMaterial({
    map: textures.woodWeathered,
    color: 0xa1513d,
    roughness: 0.9,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    map: textures.woodWeathered,
    color: 0x5c3e2a,
    roughness: 0.92,
  });

  const walls = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.4, 4.6), timberMat);
  walls.position.y = 1.7;
  walls.castShadow = castShadow;
  walls.receiveShadow = castShadow;
  barnGroup.add(walls);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(4.3, 1.9, 4),
    new THREE.MeshStandardMaterial({ map: textures.roofTile, color: 0x5f3c2d, roughness: 0.88 })
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 4.3;
  roof.scale.set(1.12, 1, 1.32);
  roof.castShadow = castShadow;
  barnGroup.add(roof);

  // Double barn doors (slightly weathered/crooked to reflect abandonment)
  const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.2, 0.14), darkWoodMat);
  leftDoor.position.set(-0.62, 1.1, 2.34);
  barnGroup.add(leftDoor);

  const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.2, 0.14), darkWoodMat);
  rightDoor.position.set(0.68, 1.1, 2.42);
  rightDoor.rotation.y = 0.25;
  rightDoor.rotation.z = -0.03;
  barnGroup.add(rightDoor);

  // Hayloft opening
  const loft = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.85, 0.15),
    new THREE.MeshStandardMaterial({ color: 0x1e140c, roughness: 0.95 })
  );
  loft.position.set(0, 2.8, 2.32);
  barnGroup.add(loft);

  barnGroup.position.set(7.5, 0, -5.5);
  return barnGroup;
}

export function createBrokenFenceSegments(textures: ProceduralTextures, castShadow: boolean): THREE.Group {
  const fences = new THREE.Group();
  const fenceMat = new THREE.MeshStandardMaterial({ map: textures.woodWeathered, roughness: 0.92 });

  const postPositions = [
    { x: -10, z: 3.5, tilt: 0.08 },
    { x: -10, z: 6.0, tilt: -0.14 },
    { x: -10, z: 8.5, tilt: 0.04 },
    { x: 10.2, z: -1.0, tilt: -0.12 },
    { x: 10.2, z: 1.5, tilt: 0.16 },
    { x: 10.2, z: 4.0, tilt: -0.05 },
  ];

  postPositions.forEach((p, idx) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.15, 6), fenceMat);
    post.position.set(p.x, 0.55, p.z);
    post.rotation.z = p.tilt;
    post.castShadow = castShadow;
    fences.add(post);

    // Add crooked rail connecting some posts (broken gaps on others)
    if (idx % 2 === 0) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 2.55), fenceMat);
      rail.position.set(p.x, 0.72, p.z + 1.25);
      rail.rotation.x = idx === 2 ? 0.12 : -0.06;
      rail.castShadow = castShadow;
      fences.add(rail);
    }
  });

  return fences;
}

export function createWaterWell(textures: ProceduralTextures, castShadow: boolean): THREE.Group {
  const well = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ map: textures.stone, roughness: 0.9 });
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodWeathered, roughness: 0.88 });

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.82, 0.75, 12, 1, true), stoneMat);
  rim.position.y = 0.375;
  rim.castShadow = castShadow;
  well.add(rim);

  const water = new THREE.Mesh(
    new THREE.CircleGeometry(0.68, 12),
    new THREE.MeshStandardMaterial({ color: 0x2a6c82, roughness: 0.18, metalness: 0.2 })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.42;
  well.add(water);

  for (const px of [-0.62, 0.62]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.35, 0.11), woodMat);
    post.position.set(px, 1.05, 0);
    post.castShadow = castShadow;
    well.add(post);
  }

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(1.05, 0.65, 4),
    new THREE.MeshStandardMaterial({ map: textures.roofTile, roughness: 0.86 })
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 2.02;
  roof.castShadow = castShadow;
  well.add(roof);

  well.position.set(-5.8, 0, 5.5);
  return well;
}

export function createAntoniosChest(textures: ProceduralTextures, castShadow: boolean): THREE.Group {
  const chestGroup = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.woodWeathered,
    color: 0x6b4222,
    roughness: 0.78,
  });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: 0.42, metalness: 0.75 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9a838, roughness: 0.28, metalness: 0.88 });

  const chestBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.46, 0.58), woodMat);
  chestBase.position.y = 0.23;
  chestBase.castShadow = castShadow;
  chestGroup.add(chestBase);

  const chestLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.29, 0.29, 0.95, 12, 1, false, 0, Math.PI),
    woodMat
  );
  chestLid.rotation.z = Math.PI / 2;
  chestLid.position.set(0, 0.46, 0);
  chestLid.castShadow = castShadow;
  chestGroup.add(chestLid);

  for (const bx of [-0.34, 0.34]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.6), ironMat);
    strap.position.set(bx, 0.24, 0);
    chestGroup.add(strap);
  }

  const latch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.08), brassMat);
  latch.position.set(0, 0.38, 0.29);
  chestGroup.add(latch);

  // Subtle warm lantern next to Antônio's Legacy Chest
  const lanternBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.1, 0.22, 6),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.85 })
  );
  lanternBody.position.set(0.68, 0.12, 0.1);
  chestGroup.add(lanternBody);

  chestGroup.position.set(-3.5, 0.1, -1.8);
  return chestGroup;
}

export function createVillageSupplyStall(textures: ProceduralTextures, castShadow: boolean): THREE.Group {
  const stall = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodWeathered, roughness: 0.85 });

  // Counter
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.95, 1.0), woodMat);
  counter.position.y = 0.475;
  counter.castShadow = castShadow;
  stall.add(counter);

  // Posts
  for (const px of [-1.1, 1.1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.3, 0.12), woodMat);
    post.position.set(px, 1.15, -0.35);
    post.castShadow = castShadow;
    stall.add(post);
  }

  // Awning
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(2.7, 0.12, 1.5),
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.82 })
  );
  awning.position.set(0, 2.25, 0.1);
  awning.rotation.x = 0.22;
  awning.castShadow = castShadow;
  stall.add(awning);

  // Seed bags & crate on top
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.4, 0.45), woodMat);
  crate.position.set(-0.65, 1.15, 0);
  stall.add(crate);

  const sack = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 8, 7),
    new THREE.MeshStandardMaterial({ color: 0xd6b685, roughness: 0.92 })
  );
  sack.scale.set(1, 1.2, 0.9);
  sack.position.set(0.55, 1.16, 0.05);
  stall.add(sack);

  // Gold coin emblem sign
  const coinSign = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.26, 0.06, 12),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.25 })
  );
  coinSign.rotation.x = Math.PI / 2;
  coinSign.position.set(0, 1.95, 0.55);
  stall.add(coinSign);

  stall.position.set(4.5, 0, 7.8);
  stall.rotation.y = -0.45;
  return stall;
}

function hashObstacleId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) {
    h = (h * 31 + id.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function createObstacleMesh(
  obs: FarmObstacle,
  textures: ProceduralTextures,
  castShadow: boolean,
  gltfPack?: EnvGltfPack | null
): THREE.Group {
  const group = new THREE.Group();
  const s = obs.scale || 1;
  const h = hashObstacleId(obs.id);

  if (obs.kind === 'weed') {
    const weedVariants: Array<{ key: EnvModelKey; baseHeight: number }> = [
      { key: 'Grass_Common_Tall', baseHeight: 1.25 },
      { key: 'Grass_Wispy_Tall', baseHeight: 1.18 },
      { key: 'Bush_Common', baseHeight: 1.02 },
      { key: 'Bush_Common_Flowers', baseHeight: 1.06 },
      { key: 'Fern_1', baseHeight: 0.54 },
    ];
    const picked = weedVariants[h % weedVariants.length];
    const gltfWeed = gltfPack
      ? cloneEnvModel(gltfPack, picked.key, picked.baseHeight * s, {
          castShadow,
          receiveShadow: castShadow,
        })
      : null;

    if (gltfWeed) {
      group.add(gltfWeed);
      // Complementa moitas grandes com tufo lateral de grama/trevo para visual mais denso
      const accentKey: EnvModelKey = h % 2 === 0 ? 'Grass_Wispy_Short' : 'Clover_1';
      const accent = cloneEnvModel(gltfPack!, accentKey, (accentKey === 'Clover_1' ? 0.34 : 0.62) * s, {
        castShadow: false,
        receiveShadow: castShadow,
      });
      if (accent) {
        accent.position.set(0.32 * s, 0, 0.22 * s);
        accent.rotation.y = 1.2;
        group.add(accent);
      }
      group.position.set(obs.x, terrainHeightAt(obs.x, obs.z), obs.z);
      group.rotation.y = obs.rotationY;
      return group;
    }

    const bladeMat1 = new THREE.MeshStandardMaterial({ color: 0x55752d, roughness: 0.88 });
    const bladeMat2 = new THREE.MeshStandardMaterial({ color: 0x738435, roughness: 0.9 });
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const blade = new THREE.Mesh(
        new THREE.ConeGeometry(0.14 * s, (0.65 + (i % 2) * 0.22) * s, 5),
        i % 2 === 0 ? bladeMat1 : bladeMat2
      );
      blade.position.set(Math.cos(angle) * 0.2 * s, 0.3 * s, Math.sin(angle) * 0.2 * s);
      blade.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.24;
      blade.rotation.y = angle;
      blade.castShadow = castShadow;
      group.add(blade);
    }
  } else if (obs.kind === 'cut_residue') {
    const strawMat = new THREE.MeshStandardMaterial({ color: 0x9b823f, roughness: 0.95 });
    for (let i = 0; i < 4; i++) {
      const piece = new THREE.Mesh(new THREE.BoxGeometry(0.45 * s, 0.08 * s, 0.14 * s), strawMat);
      piece.position.set(((i % 2) - 0.5) * 0.25, 0.05, (Math.floor(i / 2) - 0.5) * 0.22);
      piece.rotation.y = i * 0.7;
      group.add(piece);
    }
  } else if (obs.kind === 'dry_branches') {
    const twigMat = new THREE.MeshStandardMaterial({ map: textures.bark, roughness: 0.92 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x7c5a2d, roughness: 0.94 });
    for (let i = 0; i < 4; i++) {
      const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.05 * s, 5), twigMat);
      twig.rotation.z = Math.PI / 2 - 0.15 + i * 0.08;
      twig.rotation.y = i * 0.85;
      twig.position.set(0, 0.08 + i * 0.03, 0);
      twig.castShadow = castShadow;
      group.add(twig);
    }
    const pile = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 * s, 0), leafMat);
    pile.scale.set(1.4, 0.45, 1.2);
    pile.position.y = 0.08;
    group.add(pile);
  } else if (obs.kind === 'fallen_log') {
    const barkMat = new THREE.MeshStandardMaterial({ map: textures.bark, roughness: 0.9 });
    const endMat = new THREE.MeshStandardMaterial({ color: 0xb98b56, roughness: 0.82 });
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.25 * s, 2.0 * s, 8), barkMat);
    log.rotation.z = Math.PI / 2;
    log.position.y = 0.22 * s;
    log.castShadow = castShadow;
    group.add(log);

    const cap = new THREE.Mesh(new THREE.CircleGeometry(0.22 * s, 8), endMat);
    cap.rotation.y = Math.PI / 2;
    cap.position.set(1.01 * s, 0.22 * s, 0);
    group.add(cap);

    const moss = new THREE.Mesh(
      new THREE.BoxGeometry(0.75 * s, 0.08, 0.26 * s),
      new THREE.MeshStandardMaterial({ color: 0x4b6b2b, roughness: 0.95 })
    );
    moss.position.set(-0.2, 0.41 * s, 0);
    group.add(moss);
  } else if (obs.kind === 'rock_small' || obs.kind === 'rock_medium' || obs.kind === 'rock_large') {
    const rockMat = new THREE.MeshStandardMaterial({
      map: textures.stone,
      color: obs.kind === 'rock_large' ? 0x5c6066 : obs.kind === 'rock_medium' ? 0x6f7378 : 0x8a8d91,
      roughness: 0.88,
      flatShading: true,
    });
    const baseRadius = obs.kind === 'rock_large' ? 0.82 : obs.kind === 'rock_medium' ? 0.56 : 0.34;
    const mainRock = new THREE.Mesh(new THREE.DodecahedronGeometry(baseRadius * s, 0), rockMat);
    mainRock.scale.set(1.2, 0.82, 1.05);
    mainRock.position.y = baseRadius * s * 0.48;
    mainRock.castShadow = castShadow;
    mainRock.receiveShadow = castShadow;
    group.add(mainRock);

    const sideRock = new THREE.Mesh(new THREE.DodecahedronGeometry(baseRadius * 0.55 * s, 0), rockMat);
    sideRock.position.set(baseRadius * 0.65 * s, baseRadius * 0.26 * s, 0.15 * s);
    sideRock.castShadow = castShadow;
    group.add(sideRock);

    if (obs.kind !== 'rock_small') {
      const mossCap = new THREE.Mesh(
        new THREE.DodecahedronGeometry(baseRadius * 0.45 * s, 0),
        new THREE.MeshStandardMaterial({ color: 0x4c6b2d, roughness: 0.94, flatShading: true })
      );
      mossCap.scale.set(1.3, 0.35, 1.1);
      mossCap.position.set(-0.1, baseRadius * 0.84 * s, 0);
      group.add(mossCap);
    }
  } else {
    // Trees: small (tier 1), medium (tier 2), large (tier 3) — usa modelos .gltf reais quando carregados
    if (gltfPack) {
      const smallPool: EnvModelKey[] = ['CommonTree_1', 'CommonTree_2', 'CommonTree_5'];
      const treeKey: EnvModelKey =
        obs.kind === 'tree_large'
          ? 'CommonTree_4'
          : obs.kind === 'tree_medium'
          ? 'CommonTree_3'
          : smallPool[h % smallPool.length];
      const baseTreeHeight = obs.kind === 'tree_large' ? 8.8 : obs.kind === 'tree_medium' ? 6.2 : 3.9;
      const gltfTree = cloneEnvModel(gltfPack, treeKey, baseTreeHeight * s, {
        castShadow,
        receiveShadow: castShadow,
      });
      if (gltfTree) {
        group.add(gltfTree);
        group.position.set(obs.x, terrainHeightAt(obs.x, obs.z) - 0.05, obs.z);
        group.rotation.y = obs.rotationY;
        return group;
      }
    }

    const barkMat = new THREE.MeshStandardMaterial({ map: textures.bark, roughness: 0.92 });
    const leafColor =
      obs.kind === 'tree_large' ? 0x183c24 : obs.kind === 'tree_medium' ? 0x224c2d : 0x356834;
    const leafMat = new THREE.MeshStandardMaterial({
      color: leafColor,
      roughness: 0.85,
      flatShading: true,
    });

    const trunkH = obs.kind === 'tree_large' ? 3.8 : obs.kind === 'tree_medium' ? 2.8 : 1.7;
    const trunkR = obs.kind === 'tree_large' ? 0.42 : obs.kind === 'tree_medium' ? 0.27 : 0.15;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(trunkR * 0.72 * s, trunkR * s, trunkH * s, 7),
      barkMat
    );
    trunk.position.y = (trunkH * s) / 2;
    trunk.castShadow = castShadow;
    group.add(trunk);

    const tiers = obs.kind === 'tree_large' ? 4 : obs.kind === 'tree_medium' ? 3 : 2;
    for (let i = 0; i < tiers; i++) {
      const coneR = (obs.kind === 'tree_large' ? 2.1 : obs.kind === 'tree_medium' ? 1.45 : 0.92) - i * 0.26;
      const coneH = obs.kind === 'tree_large' ? 2.1 : obs.kind === 'tree_medium' ? 1.6 : 1.1;
      const foliage = new THREE.Mesh(new THREE.ConeGeometry(Math.max(0.35, coneR) * s, coneH * s, 7), leafMat);
      foliage.position.y = (trunkH * 0.72 + i * (coneH * 0.56)) * s;
      foliage.castShadow = castShadow;
      group.add(foliage);
    }
  }

  group.position.set(obs.x, terrainHeightAt(obs.x, obs.z), obs.z);
  group.rotation.y = obs.rotationY;
  return group;
}

export function createPlotMesh(
  plot: PlotState,
  textures: ProceduralTextures,
  castShadow: boolean
): THREE.Group {
  const plotGroup = new THREE.Group();
  const isWet = plot.status === 'watered' || (plot.status === 'planted' && plot.growthProgress > 0);
  const soilMat = new THREE.MeshStandardMaterial({
    map: isWet ? textures.soilWet : textures.soilDry,
    roughness: isWet ? 0.65 : 0.95,
  });
  const soil = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.14, 1.55), soilMat);
  soil.position.y = 0.07;
  soil.receiveShadow = castShadow;
  plotGroup.add(soil);

  // Border furrow rim
  const rim = new THREE.Mesh(
    new THREE.BoxGeometry(1.66, 0.07, 1.66),
    new THREE.MeshStandardMaterial({ color: 0x462d17, roughness: 0.96 })
  );
  rim.position.y = 0.035;
  plotGroup.add(rim);

  // Fertilized indicator specks (optional compost)
  if (plot.fertilized) {
    const fertMat = new THREE.MeshStandardMaterial({ color: 0x4ea832, roughness: 0.85 });
    for (const [fx, fz] of [
      [-0.4, -0.3],
      [0.35, -0.4],
      [-0.3, 0.4],
      [0.42, 0.32],
    ]) {
      const speck = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.11), fertMat);
      speck.position.set(fx, 0.15, fz);
      plotGroup.add(speck);
    }
  }

  if (plot.status === 'planted' || plot.status === 'grown') {
    const isBean = plot.cropType.includes('Feijão');
    const isCassava = plot.cropType.includes('Mandioca');
    const progressFactor = plot.status === 'grown' ? 1 : 0.35 + (plot.growthProgress / 100) * 0.55;

    for (const [cx, cz] of [
      [-0.36, -0.3],
      [0.36, -0.3],
      [-0.36, 0.32],
      [0.36, 0.32],
    ]) {
      const stalkH = (isBean ? 0.68 : isCassava ? 1.15 : 1.55) * progressFactor;
      const stalk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.055, stalkH, 5),
        new THREE.MeshStandardMaterial({ color: isCassava ? 0x4d8a2d : 0x5ea62b, roughness: 0.8 })
      );
      stalk.position.set(cx, stalkH / 2 + 0.1, cz);
      stalk.castShadow = castShadow;
      plotGroup.add(stalk);

      if (plot.status === 'grown') {
        if (isBean) {
          const pod = new THREE.Mesh(
            new THREE.SphereGeometry(0.13, 6, 5),
            new THREE.MeshStandardMaterial({ color: 0xd9a04a, roughness: 0.7 })
          );
          pod.position.set(cx + 0.06, stalkH * 0.72 + 0.1, cz);
          plotGroup.add(pod);
        } else if (isCassava) {
          const crown = new THREE.Mesh(
            new THREE.ConeGeometry(0.24, 0.38, 6),
            new THREE.MeshStandardMaterial({ color: 0x3b7d26, roughness: 0.8 })
          );
          crown.position.set(cx, stalkH + 0.16, cz);
          plotGroup.add(crown);
        } else {
          const cob = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.08, 0.34, 6),
            new THREE.MeshStandardMaterial({ color: 0xf5b700, roughness: 0.48 })
          );
          cob.position.set(cx + 0.1, stalkH * 0.68 + 0.1, cz + 0.06);
          cob.rotation.z = -0.35;
          plotGroup.add(cob);
        }
      }
    }
  }

  plotGroup.position.set(plot.x, 0, plot.z);
  return plotGroup;
}

export interface RightHandToolMeshes {
  sword: THREE.Group;
  axe: THREE.Group;
  pickaxe: THREE.Group;
  hoe: THREE.Group;
  rake: THREE.Group;
  sickle: THREE.Group;
  wateringCan: THREE.Group;
  seedBag: THREE.Mesh;
  fertilizerBag: THREE.Mesh;
}

export function createRightHandToolMeshes(rightHandGroup: THREE.Group): RightHandToolMeshes {
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c4f28, roughness: 0.85 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x8b939c, metalness: 0.78, roughness: 0.32 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.65, roughness: 0.35 });

  // Sword
  const sword = new THREE.Group();
  const blade = new THREE.Mesh(
    new THREE.BoxGeometry(0.07, 0.88, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.85, roughness: 0.22 })
  );
  blade.position.y = 0.44;
  sword.add(blade);
  const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.07), woodMat);
  sword.add(hilt);
  sword.rotation.x = -Math.PI / 4;
  rightHandGroup.add(sword);

  // Axe (Machado)
  const axe = new THREE.Group();
  const axeHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.95, 6), woodMat);
  axeHandle.position.y = 0.35;
  axe.add(axeHandle);
  const axeHead = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.26), ironMat);
  axeHead.position.set(0, 0.76, -0.1);
  axe.add(axeHead);
  axe.rotation.x = -Math.PI / 5;
  rightHandGroup.add(axe);

  // Pickaxe (Picareta)
  const pickaxe = new THREE.Group();
  const pickHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.95, 6), woodMat);
  pickHandle.position.y = 0.35;
  pickaxe.add(pickHandle);
  const pickHead = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.56), ironMat);
  pickHead.position.set(0, 0.8, 0);
  pickaxe.add(pickHead);
  pickaxe.rotation.x = -Math.PI / 5;
  rightHandGroup.add(pickaxe);

  // Hoe (Enxada)
  const hoe = new THREE.Group();
  const hoeHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.1, 6), woodMat);
  hoeHandle.position.y = 0.4;
  hoe.add(hoeHandle);
  const hoeBlade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.04), ironMat);
  hoeBlade.position.set(0, 0.9, -0.09);
  hoeBlade.rotation.x = -Math.PI / 3;
  hoe.add(hoeBlade);
  hoe.rotation.x = -Math.PI / 6;
  rightHandGroup.add(hoe);

  // Rake (Ancinho)
  const rake = new THREE.Group();
  const rakeHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 1.15, 6), woodMat);
  rakeHandle.position.y = 0.42;
  rake.add(rakeHandle);
  const rakeBar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.05), ironMat);
  rakeBar.position.set(0, 0.96, -0.04);
  rake.add(rakeBar);
  for (let tx = -0.16; tx <= 0.16; tx += 0.08) {
    const tine = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.12, 0.02), ironMat);
    tine.position.set(tx, 0.9, -0.09);
    rake.add(tine);
  }
  rake.rotation.x = -Math.PI / 6;
  rightHandGroup.add(rake);

  // Sickle (Foice)
  const sickle = new THREE.Group();
  const sickleHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.42, 6), woodMat);
  sickleHandle.position.y = 0.15;
  sickle.add(sickleHandle);
  const sickleArc = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.028, 6, 12, Math.PI * 0.95),
    ironMat
  );
  sickleArc.rotation.y = Math.PI / 2;
  sickleArc.position.set(0, 0.45, -0.12);
  sickle.add(sickleArc);
  sickle.rotation.x = -Math.PI / 5;
  rightHandGroup.add(sickle);

  // Watering Can (Regador)
  const wateringCan = new THREE.Group();
  const canBody = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.3, 10), copperMat);
  canBody.position.set(0, 0.08, -0.14);
  wateringCan.add(canBody);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.05, 0.28, 6), copperMat);
  spout.position.set(0, 0.16, -0.34);
  spout.rotation.x = -Math.PI / 3;
  wateringCan.add(spout);
  rightHandGroup.add(wateringCan);

  // Seed Bag
  const seedBag = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 7, 7),
    new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.9 })
  );
  seedBag.position.set(0, 0.1, -0.12);
  rightHandGroup.add(seedBag);

  // Fertilizer Bag
  const fertilizerBag = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 7, 7),
    new THREE.MeshStandardMaterial({ color: 0x4b7733, roughness: 0.92 })
  );
  fertilizerBag.position.set(0, 0.1, -0.12);
  rightHandGroup.add(fertilizerBag);

  return {
    sword,
    axe,
    pickaxe,
    hoe,
    rake,
    sickle,
    wateringCan,
    seedBag,
    fertilizerBag,
  };
}
