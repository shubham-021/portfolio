import {
  BAYER4,
  MAT_CHROME,
  MAT_GLASS,
  MAT_MATTE,
  MAT_SATIN,
  applyOutlines,
  createVolume,
  drawVolumeInverse,
  packRgba,
  rotZXY,
  type Light,
  type Mat3,
  type Stage,
  type Volume,
} from 'ply2d';
import { compositeFxZ, splatFxDiscZ, type FxBuffer } from 'ply2d/fx';
import {
  FX_RAMPS,
  PAL,
  clamp01,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  projectWorldPoint,
  seg,
  type DioramaCamera,
} from './core';

export const HERO_STORY_W = 198;
export const HERO_STORY_H = 142;
export const HERO_STORY_DURATION = 18.5;

export interface HeroRenderContext {
  stage: Stage;
  fx: FxBuffer;
  light: Light;
  isDark: boolean;
}

interface HeroActor {
  vol: Volume;
  x: number;
  y: number;
  z: number;
  yaw?: number;
  pitch?: number;
  roll?: number;
  partId: number;
  castShadow?: boolean;
}

interface PlacedHeroActor {
  actor: HeroActor;
  M: Mat3;
  bx: number;
  by: number;
  bz: number;
}

interface HeroAssets {
  desk: Volume;
  pcb: Volume;
  crtNormalA: Volume;
  crtNormalB: Volume;
  crtAlert: Volume;
  keyboard: Volume;
  mouse: Volume;
  mug: Volume;
  chair: Volume;
  torso: Volume;
  headNormal: Volume;
  headThink: Volume;
  headShock: Volume;
  headDizzy: Volume;
  thigh: Volume;
  calfShoe: Volume;
  upperArm: Volume;
  foreArm: Volume;
  thoughtBubble: Volume;
  alertBubble: Volume;
  starIcon: Volume;
}

let cachedAssets: HeroAssets | null = null;

function rotY(dx: number, dz: number, roll: number): [number, number] {
  const c = Math.cos(roll);
  const s = Math.sin(roll);
  return [dx * c + dz * s, -dx * s + dz * c];
}

function buildDeskVolume(): Volume {
  const v = createVolume(70, 40, 29, { name: 'hero-desk' });

  const legXs: Array<[number, number]> = [
    [5, 7],
    [62, 64],
  ];
  const legYs: Array<[number, number]> = [
    [3, 5],
    [34, 36],
  ];
  for (const [x0, x1] of legXs) {
    for (const [y0, y1] of legYs) {
      v.fillBox(x0, y0, 1, x1, y1, 25, PAL.steel, MAT_CHROME);
      v.fillBox(x0, y0, 0, x1, y1, 0, PAL.graphite, MAT_MATTE);
    }
  }
  v.fillBox(6, 4, 6, 63, 4, 7, PAL.slate, MAT_CHROME);
  v.fillBox(5, 4, 23, 64, 5, 25, PAL.charcoal, MAT_MATTE);
  v.fillBox(5, 34, 23, 64, 35, 25, PAL.charcoal, MAT_MATTE);
  v.fillBox(5, 4, 23, 7, 35, 25, PAL.charcoal, MAT_MATTE);
  v.fillBox(62, 4, 23, 64, 35, 25, PAL.charcoal, MAT_MATTE);

  v.fillBox(0, 0, 26, 69, 39, 28, PAL.charcoal, MAT_SATIN);
  v.fillBox(1, 1, 28, 68, 38, 28, PAL.slate, MAT_SATIN);
  v.fillBox(0, 0, 27, 69, 0, 27, PAL.slateLight, MAT_SATIN);
  v.fillBox(0, 39, 27, 69, 39, 27, PAL.slateLight, MAT_SATIN);
  v.fillBox(0, 0, 27, 0, 39, 27, PAL.slateLight, MAT_SATIN);
  v.clear(0, 0, 26).clear(0, 39, 26).clear(69, 0, 26).clear(69, 39, 26);

  v.fillBox(4, 5, 28, 42, 34, 28, PAL.graphite, MAT_MATTE);
  v.fillBox(5, 6, 28, 41, 33, 28, [34, 38, 48], MAT_MATTE);

  return v.build({ normals: true, name: 'hero-desk', pivot: [0, 19.5, 0] });
}

function buildPcbVolume(): Volume {
  const v = createVolume(40, 34, 5, { name: 'hero-pcb' });
  v.fillBox(0, 0, 0, 39, 33, 1, PAL.graphite, MAT_MATTE);
  v.clear(0, 0, 0).clear(39, 0, 0).clear(0, 33, 0).clear(39, 33, 0);
  v.fillBox(1, 1, 2, 38, 32, 4, PAL.pcb, MAT_MATTE);

  v.fillBox(2, 32, 3, 36, 32, 3, PAL.brass, MAT_CHROME);
  v.fillBox(2, 28, 4, 36, 28, 4, PAL.brass, MAT_CHROME);
  v.fillBox(5, 30, 4, 13, 30, 4, PAL.cobaltBright, MAT_SATIN);
  v.fillBox(1, 7, 3, 1, 26, 3, PAL.brass, MAT_CHROME);
  v.fillBox(1, 14, 4, 5, 14, 4, PAL.brass, MAT_CHROME);
  v.fillBox(1, 21, 4, 5, 21, 4, PAL.cobaltBright, MAT_SATIN);
  v.fillBox(15, 26, 4, 22, 30, 4, PAL.graphite, MAT_MATTE);
  v.set(16, 31, 4, PAL.steelLight, MAT_CHROME);
  v.set(19, 31, 4, PAL.steelLight, MAT_CHROME);
  v.set(21, 31, 4, PAL.steelLight, MAT_CHROME);
  v.fillBox(27, 26, 4, 31, 30, 4, PAL.crimsonBright, MAT_SATIN, true);
  v.fillBox(27, 32, 3, 31, 32, 3, PAL.crimsonBright, MAT_SATIN, true);

  return v.build({ normals: true, name: 'hero-pcb', pivot: [0, 16.5, 0] });
}

function buildCrtVolume(mode: 'normalA' | 'normalB' | 'alert'): Volume {
  const v = createVolume(34, 28, 35, { name: `hero-crt-${mode}` });

  v.fillBox(1, 1, 0, 32, 26, 31, PAL.bone, MAT_SATIN);
  v.fillBox(3, 2, 32, 30, 25, 34, PAL.boneDark, MAT_SATIN);
  v.clear(32, 1, 31).clear(32, 26, 31).clear(1, 1, 31).clear(1, 26, 31);
  v.fillBox(4, 2, 2, 31, 25, 30, PAL.bone, MAT_SATIN);
  for (const vx of [10, 16, 22]) {
    v.fillBox(vx, 5, 34, vx + 2, 13, 34, PAL.cobalt, MAT_MATTE);
  }
  v.fillBox(9, 17, 34, 26, 17, 34, PAL.bone, MAT_SATIN);

  v.fillBox(11, 27, 9, 23, 27, 22, PAL.crimson, MAT_SATIN);
  v.fillBox(12, 27, 10, 22, 27, 21, PAL.crimsonBright, MAT_SATIN);
  v.fillBox(11, 0, 9, 23, 0, 22, PAL.cobalt, MAT_SATIN);
  v.fillBox(12, 0, 10, 22, 0, 21, PAL.cobaltBright, MAT_SATIN);

  v.fillBox(0, 2, 1, 1, 25, 30, PAL.boneDark, MAT_MATTE);
  v.fillBox(0, 3, 10, 0, 24, 28, PAL.graphite, MAT_MATTE);
  v.fillBox(0, 4, 11, 0, 23, 27, PAL.screenDark, MAT_GLASS);

  if (mode === 'alert') {
    v.fillBox(0, 6, 23, 0, 16, 25, PAL.crimsonBright, MAT_SATIN, true);
    v.fillBox(0, 18, 23, 0, 21, 25, PAL.warmGlow, MAT_SATIN, true);
    v.fillBox(0, 8, 18, 0, 20, 20, PAL.crimsonBright, MAT_SATIN, true);
    v.fillBox(0, 10, 13, 0, 18, 15, PAL.white, MAT_SATIN, true);
  } else {
    v.fillBox(0, 6, 24, 0, 16, 24, PAL.cobaltBright, MAT_SATIN, true);
    v.fillBox(0, 18, 24, 0, 21, 24, [156, 184, 230], MAT_SATIN, true);
    v.fillBox(0, 7, 21, 0, 20, 21, [232, 238, 250], MAT_SATIN, true);
    v.fillBox(0, 7, 18, 0, mode === 'normalA' ? 16 : 19, 18, [232, 238, 250], MAT_SATIN, true);
    if (mode === 'normalB') {
      v.fillBox(0, 20, 18, 0, 21, 18, PAL.cyanGlow, MAT_SATIN, true);
    }
    v.fillBox(0, 6, 14, 0, 13, 14, PAL.crimsonBright, MAT_SATIN, true);
    v.fillBox(0, 15, 14, 0, 17, 14, PAL.paper, MAT_SATIN, true);
    v.fillBox(0, 6, 12, 0, 11, 12, PAL.cobaltBright, MAT_SATIN, true);
  }

  v.fillBox(0, 5, 5, 0, 16, 6, PAL.graphite, MAT_MATTE);
  v.fillBox(0, 7, 5, 0, 14, 5, PAL.charcoal, MAT_MATTE);
  v.set(0, 17, 5, PAL.steelLight, MAT_CHROME);
  v.fillBox(0, 21, 5, 0, 22, 6, PAL.crimsonBright, MAT_SATIN, true);

  return v.build({ normals: true, name: `hero-crt-${mode}`, pivot: [16, 13.5, 0] });
}

function buildKeyboardVolume(): Volume {
  const v = createVolume(13, 24, 4, { name: 'hero-keyboard' });
  v.fillBox(0, 0, 0, 12, 23, 1, PAL.boneDark, MAT_MATTE);
  v.fillBox(1, 0, 2, 11, 23, 2, PAL.boneDark, MAT_MATTE);
  v.fillBox(8, 1, 2, 11, 22, 2, PAL.bone, MAT_MATTE);

  for (let y = 1; y <= 21; y += 3) {
    const topCol = y === 1 ? PAL.crimsonBright : y === 21 ? PAL.cobaltBright : PAL.bone;
    v.fillBox(9, y, 3, 10, y + 1, 3, topCol, MAT_SATIN);
    v.fillBox(6, y, 3, 7, y + 1, 3, PAL.bone, MAT_SATIN);
  }
  v.fillBox(3, 1, 3, 4, 2, 3, PAL.slate, MAT_MATTE);
  v.fillBox(3, 4, 3, 4, 5, 3, PAL.slate, MAT_MATTE);
  v.fillBox(3, 7, 3, 4, 16, 3, PAL.cobalt, MAT_SATIN);
  v.fillBox(3, 18, 3, 4, 19, 3, PAL.slate, MAT_MATTE);
  v.fillBox(3, 21, 3, 4, 22, 3, PAL.cobaltBright, MAT_SATIN);

  return v.build({ normals: true, name: 'hero-keyboard', pivot: [0, 11.5, 0] });
}

function buildMouseVolume(): Volume {
  const v = createVolume(7, 5, 3, { name: 'hero-mouse' });
  v.fillBox(0, 0, 0, 6, 4, 1, PAL.charcoal, MAT_SATIN);
  v.fillBox(1, 1, 2, 5, 3, 2, PAL.slateLight, MAT_SATIN);
  v.set(1, 2, 2, PAL.cobaltBright, MAT_SATIN, true);
  return v.build({ normals: true, name: 'hero-mouse', pivot: [3, 2, 0] });
}

function buildMugVolume(): Volume {
  const v = createVolume(7, 7, 8, { name: 'hero-mug' });
  v.fillBox(1, 1, 0, 5, 5, 7, PAL.bone, MAT_SATIN);
  v.clear(1, 1, 7).clear(5, 1, 7).clear(1, 5, 7).clear(5, 5, 7);
  v.fillBox(2, 2, 6, 4, 4, 7, PAL.woodDark, MAT_SATIN);
  v.fillBox(1, 1, 3, 5, 5, 4, PAL.crimson, MAT_SATIN);
  v.fillBox(6, 3, 2, 6, 3, 5, PAL.boneDark, MAT_SATIN);
  return v.build({ normals: true, name: 'hero-mug', pivot: [3, 3, 0] });
}

function buildChairVolume(): Volume {
  const v = createVolume(26, 22, 42, { name: 'hero-chair' });

  for (const ly of [3, 18]) {
    v.fillBox(1, ly - 1, 0, 4, ly + 1, 2, PAL.graphite, MAT_MATTE);
    v.set(2, ly - 1, 1, PAL.steelLight, MAT_CHROME);
    v.set(2, ly + 1, 1, PAL.steelLight, MAT_CHROME);
    v.fillBox(20, ly - 1, 0, 23, ly + 1, 2, PAL.graphite, MAT_MATTE);
    v.set(21, ly - 1, 1, PAL.steelLight, MAT_CHROME);
    v.set(21, ly + 1, 1, PAL.steelLight, MAT_CHROME);
    v.fillBox(3, ly, 2, 21, ly, 3, PAL.steel, MAT_CHROME);
    v.fillBox(3, ly, 3, 4, ly, 16, PAL.steel, MAT_CHROME);
    v.fillBox(20, ly, 3, 21, ly, 16, PAL.steel, MAT_CHROME);
  }
  v.fillBox(11, 4, 4, 13, 17, 5, PAL.charcoal, MAT_CHROME);
  v.fillBox(10, 9, 5, 14, 12, 16, PAL.graphite, MAT_CHROME);

  v.fillBox(3, 2, 16, 23, 19, 17, PAL.charcoal, MAT_MATTE);
  v.fillBox(4, 3, 18, 23, 18, 19, PAL.slate, MAT_MATTE);
  v.fillBox(5, 19, 17, 21, 19, 18, PAL.cobalt, MAT_SATIN);
  v.fillBox(5, 2, 17, 21, 2, 18, PAL.cobalt, MAT_SATIN);
  v.clear(23, 2, 16).clear(23, 19, 16);

  v.fillBox(2, 6, 17, 3, 7, 34, PAL.steel, MAT_CHROME);
  v.fillBox(2, 14, 17, 3, 15, 34, PAL.steel, MAT_CHROME);

  v.fillBox(1, 3, 24, 3, 18, 40, PAL.cobaltDark, MAT_SATIN);
  v.fillBox(3, 4, 25, 4, 17, 39, PAL.slate, MAT_MATTE);
  v.fillBox(1, 4, 40, 3, 17, 41, PAL.crimsonBright, MAT_SATIN);
  v.clear(1, 3, 40).clear(1, 18, 40).clear(3, 3, 40).clear(3, 18, 40);

  for (const [y0, y1] of [
    [1, 2],
    [19, 20],
  ]) {
    v.fillBox(8, y0, 17, 9, y1, 24, PAL.charcoal, MAT_CHROME);
    v.fillBox(6, y0, 24, 17, y1, 25, PAL.graphite, MAT_SATIN);
  }

  return v.build({ normals: true, name: 'hero-chair', pivot: [2.5, 10.5, 0] });
}

function buildTorsoVolume(): Volume {
  const v = createVolume(9, 14, 16, { name: 'hero-torso' });
  v.fillBox(1, 2, 0, 7, 11, 2, PAL.charcoal, MAT_MATTE);
  v.fillBox(7, 6, 1, 7, 7, 1, PAL.brass, MAT_CHROME);
  v.fillBox(1, 1, 2, 7, 12, 13, PAL.cobalt, MAT_SATIN);
  v.fillBox(2, 2, 13, 6, 11, 14, PAL.cobaltBright, MAT_SATIN);
  v.fillBox(7, 4, 11, 7, 9, 14, PAL.paper, MAT_MATTE);
  v.fillBox(7, 5, 7, 7, 5, 11, PAL.paperEdge, MAT_MATTE);
  v.fillBox(7, 8, 7, 7, 8, 11, PAL.paperEdge, MAT_MATTE);
  v.fillBox(7, 9, 9, 7, 10, 10, PAL.crimsonBright, MAT_SATIN);
  v.fillBox(0, 3, 11, 1, 10, 14, PAL.cobaltDark, MAT_MATTE);
  v.fillBox(3, 5, 14, 5, 8, 15, PAL.skin, MAT_MATTE);
  return v.build({ normals: true, name: 'hero-torso', pivot: [4, 6.5, 1] });
}

function buildHeadVolume(expr: 'normal' | 'think' | 'shock' | 'dizzy'): Volume {
  const v = createVolume(12, 12, 13, { name: `hero-head-${expr}` });

  v.fillBox(1, 1, 0, 10, 10, 10, PAL.skin, MAT_MATTE);
  v.clear(1, 1, 10).clear(10, 1, 10).clear(1, 10, 10).clear(10, 10, 10);
  v.clear(1, 1, 0).clear(10, 1, 0).clear(1, 10, 0).clear(10, 10, 0);

  v.fillBox(4, 0, 4, 5, 0, 6, PAL.skinShade, MAT_MATTE);
  v.fillBox(4, 11, 4, 5, 11, 6, PAL.skinShade, MAT_MATTE);

  v.fillBox(0, 1, 7, 10, 10, 11, PAL.hairDark, MAT_MATTE);
  v.fillBox(1, 2, 11, 9, 9, 12, PAL.hairMid, MAT_MATTE);
  v.fillBox(0, 1, 2, 2, 10, 8, PAL.hairDark, MAT_MATTE);
  v.fillBox(1, 1, 6, 4, 1, 9, PAL.hairDark, MAT_MATTE);
  v.fillBox(1, 10, 6, 4, 10, 9, PAL.hairDark, MAT_MATTE);
  v.fillBox(9, 2, 8, 10, 8, 9, PAL.hairMid, MAT_MATTE);
  v.clear(0, 1, 11).clear(10, 1, 11).clear(0, 10, 11).clear(10, 10, 11);

  v.fillBox(11, 5, 4, 11, 6, 4, PAL.skinShade, MAT_MATTE);

  if (expr === 'normal') {
    v.fillBox(10, 3, 5, 10, 4, 6, PAL.graphite, MAT_MATTE);
    v.set(10, 3, 6, PAL.white, MAT_MATTE);
    v.fillBox(10, 7, 5, 10, 8, 6, PAL.graphite, MAT_MATTE);
    v.set(10, 7, 6, PAL.white, MAT_MATTE);
    v.fillBox(10, 4, 2, 10, 7, 2, PAL.skinShade, MAT_MATTE);
  } else if (expr === 'think') {
    v.fillBox(10, 2, 7, 10, 4, 7, PAL.hairDark, MAT_MATTE);
    v.fillBox(10, 7, 8, 10, 9, 8, PAL.hairDark, MAT_MATTE);
    v.fillBox(10, 3, 5, 10, 4, 6, PAL.white, MAT_MATTE);
    v.set(10, 4, 6, PAL.graphite, MAT_MATTE);
    v.fillBox(10, 7, 5, 10, 8, 6, PAL.white, MAT_MATTE);
    v.set(10, 8, 6, PAL.graphite, MAT_MATTE);
    v.fillBox(10, 6, 2, 10, 8, 2, PAL.skinShade, MAT_MATTE);
  } else if (expr === 'shock') {
    v.fillBox(10, 2, 5, 10, 4, 7, PAL.white, MAT_MATTE);
    v.set(10, 3, 6, PAL.graphite, MAT_MATTE);
    v.fillBox(10, 7, 5, 10, 9, 7, PAL.white, MAT_MATTE);
    v.set(10, 8, 6, PAL.graphite, MAT_MATTE);
    v.fillBox(10, 4, 1, 10, 7, 3, PAL.crimsonDark, MAT_MATTE);
    v.fillBox(10, 5, 2, 10, 6, 2, PAL.graphite, MAT_MATTE);
  } else {
    v.fillBox(10, 2, 5, 10, 4, 5, PAL.hairDark, MAT_MATTE);
    v.set(10, 3, 6, PAL.hairDark, MAT_MATTE);
    v.fillBox(10, 7, 5, 10, 9, 5, PAL.hairDark, MAT_MATTE);
    v.set(10, 8, 6, PAL.hairDark, MAT_MATTE);
    v.fillBox(10, 4, 2, 10, 7, 2, PAL.skinShade, MAT_MATTE);
    v.set(10, 5, 3, PAL.skinShade, MAT_MATTE);
  }

  return v.build({ normals: true, name: `hero-head-${expr}`, pivot: [5.5, 5.5, 0] });
}

function buildThighVolume(): Volume {
  const v = createVolume(17, 5, 5, { name: 'hero-thigh' });
  v.fillBox(0, 0, 0, 16, 4, 4, PAL.charcoal, MAT_MATTE);
  v.fillBox(1, 4, 1, 15, 4, 3, PAL.slate, MAT_MATTE);
  return v.build({ normals: true, name: 'hero-thigh', pivot: [2, 2, 2] });
}

function buildCalfShoeVolume(): Volume {
  const v = createVolume(18, 5, 8, { name: 'hero-calf-shoe' });
  v.fillBox(0, 0, 2, 13, 4, 6, PAL.charcoal, MAT_MATTE);
  v.fillBox(1, 4, 3, 12, 4, 5, PAL.slate, MAT_MATTE);
  v.fillBox(13, 0, 2, 16, 4, 7, PAL.crimsonBright, MAT_SATIN);
  v.fillBox(14, 0, 5, 16, 4, 7, PAL.crimson, MAT_SATIN);
  v.fillBox(17, 0, 2, 17, 4, 7, PAL.bone, MAT_MATTE);
  v.set(14, 4, 4, PAL.white, MAT_MATTE);
  return v.build({ normals: true, name: 'hero-calf-shoe', pivot: [2, 2, 4] });
}

function buildUpperArmVolume(): Volume {
  const v = createVolume(14, 4, 4, { name: 'hero-upper-arm' });
  v.fillBox(0, 0, 0, 13, 3, 3, PAL.cobalt, MAT_SATIN);
  v.fillBox(1, 3, 1, 12, 3, 2, PAL.cobaltBright, MAT_SATIN);
  return v.build({ normals: true, name: 'hero-upper-arm', pivot: [1.5, 1.5, 1.5] });
}

function buildForeArmVolume(): Volume {
  const v = createVolume(16, 4, 4, { name: 'hero-fore-arm' });
  v.fillBox(0, 0, 0, 10, 3, 3, PAL.cobaltBright, MAT_SATIN);
  v.fillBox(10, 0, 0, 11, 3, 3, PAL.paper, MAT_MATTE);
  v.fillBox(12, 0, 0, 15, 3, 3, PAL.skin, MAT_MATTE);
  return v.build({ normals: true, name: 'hero-fore-arm', pivot: [1.5, 1.5, 1.5] });
}

function buildThoughtBubble(): Volume {
  const v = createVolume(24, 4, 15, { name: 'hero-thought' });
  v.fillBox(2, 1, 4, 21, 2, 12, PAL.white, MAT_SATIN, true);
  v.fillBox(4, 1, 3, 19, 2, 13, PAL.white, MAT_SATIN, true);
  v.clear(2, 1, 12).clear(2, 2, 12).clear(21, 1, 12).clear(21, 2, 12);
  v.clear(2, 1, 4).clear(2, 2, 4).clear(21, 1, 4).clear(21, 2, 4);
  v.fillBox(5, 1, 0, 6, 2, 1, PAL.white, MAT_SATIN, true);
  v.fillBox(8, 1, 2, 9, 2, 2, PAL.white, MAT_SATIN, true);
  v.fillBox(6, 2, 7, 7, 2, 8, PAL.cobaltBright, MAT_SATIN, true);
  v.fillBox(11, 2, 7, 12, 2, 8, PAL.cobaltBright, MAT_SATIN, true);
  v.fillBox(16, 2, 7, 17, 2, 8, PAL.cobaltBright, MAT_SATIN, true);
  return v.build({ normals: true, name: 'hero-thought', pivot: [11.5, 1.5, 0] });
}

function buildAlertBubble(): Volume {
  const v = createVolume(12, 4, 15, { name: 'hero-alert' });
  v.fillBox(1, 1, 2, 10, 2, 13, PAL.white, MAT_SATIN, true);
  v.fillBox(2, 1, 1, 9, 2, 14, PAL.white, MAT_SATIN, true);
  v.clear(1, 1, 13).clear(1, 2, 13).clear(10, 1, 13).clear(10, 2, 13);
  v.clear(1, 1, 2).clear(1, 2, 2).clear(10, 1, 2).clear(10, 2, 2);
  v.fillBox(5, 2, 6, 6, 2, 11, PAL.crimsonBright, MAT_SATIN, true);
  v.fillBox(5, 2, 3, 6, 2, 4, PAL.crimsonBright, MAT_SATIN, true);
  return v.build({ normals: true, name: 'hero-alert', pivot: [5.5, 1.5, 0] });
}

function buildStarIcon(): Volume {
  const v = createVolume(7, 3, 7, { name: 'hero-star' });
  v.fillBox(3, 1, 0, 3, 1, 6, PAL.gold, MAT_SATIN, true);
  v.fillBox(0, 1, 3, 6, 1, 3, PAL.gold, MAT_SATIN, true);
  v.fillBox(2, 1, 2, 4, 1, 4, PAL.warmGlow, MAT_SATIN, true);
  return v.build({ normals: true, name: 'hero-star', pivot: [3, 1, 3] });
}

function getAssets(): HeroAssets {
  if (cachedAssets) return cachedAssets;
  const built: HeroAssets = {
    desk: buildDeskVolume(),
    pcb: buildPcbVolume(),
    crtNormalA: buildCrtVolume('normalA'),
    crtNormalB: buildCrtVolume('normalB'),
    crtAlert: buildCrtVolume('alert'),
    keyboard: buildKeyboardVolume(),
    mouse: buildMouseVolume(),
    mug: buildMugVolume(),
    chair: buildChairVolume(),
    torso: buildTorsoVolume(),
    headNormal: buildHeadVolume('normal'),
    headThink: buildHeadVolume('think'),
    headShock: buildHeadVolume('shock'),
    headDizzy: buildHeadVolume('dizzy'),
    thigh: buildThighVolume(),
    calfShoe: buildCalfShoeVolume(),
    upperArm: buildUpperArmVolume(),
    foreArm: buildForeArmVolume(),
    thoughtBubble: buildThoughtBubble(),
    alertBubble: buildAlertBubble(),
    starIcon: buildStarIcon(),
  };
  cachedAssets = built;
  return built;
}

function placeActor(cam: DioramaCamera, actor: HeroActor): PlacedHeroActor {
  const cos = Math.cos(cam.sceneYaw);
  const sin = Math.sin(cam.sceneYaw);
  const wx = actor.x * cos - actor.y * sin;
  const wy = actor.x * sin + actor.y * cos;
  const wz = actor.z;
  const yaw = (actor.yaw ?? 0) + cam.sceneYaw;
  const M = rotZXY(yaw, actor.pitch ?? 0, actor.roll ?? 0);
  const [px, py, pz] = actor.vol.pivot;
  const bx = wx - (M[0] * px + M[1] * py + M[2] * pz);
  const by = wy - (M[3] * px + M[4] * py + M[5] * pz);
  const bz = wz - (M[6] * px + M[7] * py + M[8] * pz);
  return { actor, M, bx, by, bz };
}

function drawTransparentShadows(
  stage: Stage,
  placed: PlacedHeroActor[],
  cam: DioramaCamera,
  isDark: boolean
) {
  const { aw, ah, buf32, shBuf } = stage;
  shBuf.fill(0);
  const shiftX = 0.28;
  const shiftY = 0.16;

  let sMinX = aw;
  let sMinY = ah;
  let sMaxX = -1;
  let sMaxY = -1;

  for (let i = 0; i < placed.length; i++) {
    const { actor, M, bx, by, bz } = placed[i];
    if (actor.castShadow === false) continue;
    const surf = actor.vol.surf;
    const stride = surf.count > 3500 ? 2 : 1;
    for (let k = 0; k < surf.count; k += stride) {
      const lx = surf.x[k];
      const ly = surf.y[k];
      const lz = surf.z[k];
      const wx = bx + M[0] * lx + M[1] * ly + M[2] * lz;
      const wy = by + M[3] * lx + M[4] * ly + M[5] * lz;
      const wz = Math.max(0, bz + M[6] * lx + M[7] * ly + M[8] * lz);
      const sxp = Math.round(cam.originX + wx + wz * shiftX);
      const syp = Math.round(cam.originY + (wy + wz * shiftY) * cam.squash);
      if (sxp >= 0 && sxp < aw && syp >= 0 && syp < ah) {
        const val = wz < 12 ? 2 : 1;
        const idx = syp * aw + sxp;
        if (val > shBuf[idx]) shBuf[idx] = val;
        if (sxp < sMinX) sMinX = sxp;
        if (sxp > sMaxX) sMaxX = sxp;
        if (syp < sMinY) sMinY = syp;
        if (syp > sMaxY) sMaxY = syp;
      }
    }
  }

  if (sMaxX < sMinX) return;
  const nearCol = isDark ? packRgba(0, 0, 0, 118) : packRgba(24, 24, 27, 56);
  const farCol = isDark ? packRgba(0, 0, 0, 34) : packRgba(24, 24, 27, 16);

  for (let py = sMinY; py <= sMaxY; py++) {
    const row = py * aw;
    const bRow = (py & 3) << 2;
    for (let px = sMinX; px <= sMaxX; px++) {
      const idx = row + px;
      const v = shBuf[idx];
      if (!v) continue;
      if (BAYER4[bRow | (px & 3)] >= (v === 2 ? 11 : 6)) continue;
      buf32[idx] = v === 2 ? nearCol : farCol;
    }
  }
}

interface PoseState {
  chairX: number;
  chairY: number;
  chairRoll: number;
  hipX: number;
  hipY: number;
  hipZ: number;
  torsoRoll: number;
  headRoll: number;
  headExpr: 'normal' | 'think' | 'shock' | 'dizzy';
  thighRollL: number;
  calfRollL: number;
  thighRollR: number;
  calfRollR: number;
  uArmRollL: number;
  fArmRollL: number;
  uArmRollR: number;
  fArmRollR: number;
  deskHopZ: number;
  mugHopZ: number;
  mugRoll: number;
  crtMode: 'normalA' | 'normalB' | 'alert';
  shakeX: number;
  shakeY: number;
  showThought: number;
  showAlert: number;
  showDizzy: number;
  dustStrength: number;
}

function seatedHipFromChair(chairX: number, chairRoll: number): [number, number] {
  const [hx, hz] = rotY(10.5, 19.5, chairRoll);
  return [chairX + hx, hz];
}

function computePose(t: number): PoseState {
  const CHAIR_HOME = -22;
  const CHAIR_FALL = -42;

  const typeBeat = Math.sin(t * Math.PI * 3.0);
  const typeBeat2 = Math.sin(t * Math.PI * 3.0 + Math.PI);
  const workPose: PoseState = {
    chairX: CHAIR_HOME,
    chairY: 0,
    chairRoll: 0,
    hipX: CHAIR_HOME + 10.5,
    hipY: 0,
    hipZ: 19.5,
    torsoRoll: 0.24,
    headRoll: 0.16 + 0.04 * Math.sin(t * Math.PI * 1.2),
    headExpr: 'normal',
    thighRollL: -0.04,
    calfRollL: 1.54,
    thighRollR: -0.02,
    calfRollR: 1.52,
    uArmRollL: 0.34 + 0.04 * typeBeat,
    fArmRollL: -0.3 + 0.13 * typeBeat,
    uArmRollR: 0.32 + 0.04 * typeBeat2,
    fArmRollR: -0.27 + 0.13 * typeBeat2,
    deskHopZ: 0,
    mugHopZ: 0,
    mugRoll: 0,
    crtMode: Math.floor(t * 2.2) % 2 === 0 ? 'normalA' : 'normalB',
    shakeX: 0,
    shakeY: 0,
    showThought: 0,
    showAlert: 0,
    showDizzy: 0,
    dustStrength: 0,
  };

  if (t < 3.4) {
    return workPose;
  }

  if (t < 4.9) {
    const k = easeInOutCubic(seg(t, 3.4, 4.9));
    const legsK = easeOutBack(seg(t, 3.55, 4.78));
    // Two-stage arm arc: drop down-back from keyboard, then fold up behind head
    const armK1 = easeInOutCubic(seg(t, 3.4, 4.05));
    const armK2 = easeInOutCubic(seg(t, 4.05, 4.85));
    const chairRoll = lerp(0, -0.34, k);
    const [hx, hz] = seatedHipFromChair(CHAIR_HOME, chairRoll);
    const mugBump = Math.sin(seg(t, 4.48, 4.85) * Math.PI);

    const uArmL = armK2 > 0 ? lerp(2.05, 3.72, armK2) : lerp(0.34, 2.05, armK1);
    const fArmL = armK2 > 0 ? lerp(1.55, -0.1, armK2) : lerp(-0.3, 1.55, armK1);
    const uArmR = armK2 > 0 ? lerp(2.0, 3.78, armK2) : lerp(0.32, 2.0, armK1);
    const fArmR = armK2 > 0 ? lerp(1.45, -0.16, armK2) : lerp(-0.27, 1.45, armK1);

    return {
      ...workPose,
      chairRoll,
      hipX: hx,
      hipZ: hz,
      torsoRoll: lerp(0.24, -0.34, k),
      headRoll: lerp(0.16, -0.32, k),
      headExpr: k > 0.55 ? 'think' : 'normal',
      thighRollL: lerp(-0.04, -0.62, clamp01(legsK)),
      calfRollL: lerp(1.54, 0.14, clamp01(legsK)),
      thighRollR: lerp(-0.02, -0.54, clamp01(legsK)),
      calfRollR: lerp(1.52, 0.08, clamp01(legsK)),
      uArmRollL: uArmL,
      fArmRollL: fArmL,
      uArmRollR: uArmR,
      fArmRollR: fArmR,
      mugHopZ: Math.max(0, mugBump) * 1.8,
      mugRoll: mugBump * 0.14,
      crtMode: 'normalA',
    };
  }

  if (t < 8.1) {
    const rock = Math.sin(((t - 4.9) / 3.2) * Math.PI * 2.0) * 0.045;
    const chairRoll = -0.34 + rock;
    const [hx, hz] = seatedHipFromChair(CHAIR_HOME, chairRoll);
    const thoughtIn = easeOutBack(seg(t, 5.1, 5.55));
    const thoughtOut = 1 - easeInOutCubic(seg(t, 7.75, 8.05));
    return {
      ...workPose,
      chairRoll,
      hipX: hx,
      hipZ: hz,
      torsoRoll: -0.34 + rock,
      headRoll: -0.34 + Math.sin(t * 1.4) * 0.05,
      headExpr: 'think',
      thighRollL: -0.62 - rock * 0.35,
      calfRollL: 0.14,
      thighRollR: -0.54 - rock * 0.35,
      calfRollR: 0.08,
      uArmRollL: 3.72 + rock,
      fArmRollL: -0.1,
      uArmRollR: 3.78 + rock,
      fArmRollR: -0.16,
      crtMode: Math.floor(t * 1.5) % 2 === 0 ? 'normalA' : 'normalB',
      showThought: Math.min(clamp01(thoughtIn), clamp01(thoughtOut)),
    };
  }

  if (t < 8.48) {
    const k = easeInOutCubic(seg(t, 8.1, 8.48));
    const chairRoll = lerp(-0.34, -0.58, k);
    const [hx, hz] = seatedHipFromChair(CHAIR_HOME, chairRoll);
    return {
      ...workPose,
      chairRoll,
      hipX: hx,
      hipZ: hz,
      torsoRoll: lerp(-0.34, -0.62, k),
      headRoll: lerp(-0.34, -0.05, k),
      headExpr: 'shock',
      thighRollL: lerp(-0.62, -0.82, k),
      calfRollL: lerp(0.14, 0.25, k),
      thighRollR: lerp(-0.54, -0.72, k),
      calfRollR: lerp(0.08, 0.15, k),
      uArmRollL: lerp(3.72, 4.75, k),
      fArmRollL: lerp(-0.1, -0.95, k),
      uArmRollR: lerp(3.78, 5.15, k),
      fArmRollR: lerp(-0.16, -0.85, k),
      crtMode: 'alert',
      showAlert: easeOutBack(seg(t, 8.14, 8.38)),
    };
  }

  if (t < 9.08) {
    const raw = seg(t, 8.48, 8.95);
    const fallK = raw * raw;
    const bounce = t >= 8.95 ? Math.sin(seg(t, 8.95, 9.08) * Math.PI) : 0;
    const chairX = lerp(CHAIR_HOME, CHAIR_FALL, easeOutCubic(raw));
    const chairRoll = lerp(-0.58, -1.57, fallK) + bounce * 0.09;
    const hipX = lerp(CHAIR_HOME + 3.0, CHAIR_FALL - 10, easeOutCubic(raw));
    const hipY = lerp(0, 8, raw);
    const hipZ = lerp(21.0, 4.5, fallK) + bounce * 2.4;
    const torsoRoll = lerp(-0.62, -1.55, fallK) + bounce * 0.12;
    const impact = seg(t, 8.92, 9.08);
    return {
      ...workPose,
      chairX,
      chairY: lerp(0, -6, raw),
      chairRoll,
      hipX,
      hipY,
      hipZ,
      torsoRoll,
      headRoll: lerp(-0.05, -0.85, fallK),
      headExpr: 'shock',
      thighRollL: lerp(-0.82, -0.95, fallK),
      calfRollL: lerp(0.25, 0.55, fallK),
      thighRollR: lerp(-0.72, -0.7, fallK),
      calfRollR: lerp(0.15, 0.35, fallK),
      uArmRollL: lerp(4.75, 3.85, raw),
      fArmRollL: lerp(-0.95, -1.75, raw),
      uArmRollR: lerp(5.15, 5.75, raw),
      fArmRollR: lerp(-0.85, -1.1, raw),
      deskHopZ: bounce * 1.4,
      mugHopZ: bounce * 3.8,
      mugRoll: bounce * 0.25,
      crtMode: 'alert',
      shakeX: impact > 0 ? Math.sin(t * 95) * 1.8 * (1 - impact * 0.4) : 0,
      shakeY: impact > 0 ? Math.cos(t * 80) * 1.5 * (1 - impact * 0.4) : 0,
      showAlert: 1 - seg(t, 8.75, 8.95),
      dustStrength: raw > 0.78 ? clamp01(seg(t, 8.85, 9.08)) : 0,
    };
  }

  if (t < 10.9) {
    const settle = 1 - easeOutCubic(seg(t, 9.08, 9.45));
    return {
      ...workPose,
      chairX: CHAIR_FALL,
      chairY: -6,
      chairRoll: -1.57,
      hipX: CHAIR_FALL - 10,
      hipY: 8,
      hipZ: 4.5,
      torsoRoll: -1.55,
      headRoll: -0.95 + Math.sin(t * 2.5) * 0.04,
      headExpr: 'dizzy',
      thighRollL: -0.62,
      calfRollL: 0.85,
      thighRollR: -0.45,
      calfRollR: 0.72,
      uArmRollL: 3.85,
      fArmRollL: -1.75,
      uArmRollR: 0.35,
      fArmRollR: 0.1,
      crtMode: 'normalA',
      shakeX: settle * Math.sin(t * 72) * 1.1,
      shakeY: settle * Math.cos(t * 64) * 0.9,
      showDizzy: clamp01(seg(t, 9.15, 9.45)) * (1 - seg(t, 10.55, 10.9)),
      dustStrength: Math.max(0, 1 - seg(t, 9.08, 9.65)),
    };
  }

  if (t < 12.5) {
    const kA = easeInOutCubic(seg(t, 10.9, 11.7));
    const kB = easeInOutCubic(seg(t, 11.7, 12.5));
    const standBob = Math.sin(kB * Math.PI) * 0.06;
    return {
      ...workPose,
      chairX: CHAIR_FALL,
      chairY: -6,
      chairRoll: -1.57,
      hipX: lerp(CHAIR_FALL - 10, CHAIR_FALL - 22, kB * 0.6 + kA * 0.4),
      hipY: lerp(8, 0, kB),
      hipZ: lerp(lerp(4.5, 10.0, kA), 25.5, kB),
      torsoRoll: lerp(lerp(-1.55, 0.28, kA), 0.08 + standBob, kB),
      headRoll: lerp(lerp(-0.95, 0.24, kA), 0.1, kB),
      headExpr: kB > 0.65 ? 'normal' : 'dizzy',
      thighRollL: lerp(lerp(-0.62, 0.65, kA), 1.48, kB),
      calfRollL: lerp(lerp(0.85, 1.42, kA), 1.58, kB),
      thighRollR: lerp(lerp(-0.45, 0.85, kA), 1.62, kB),
      calfRollR: lerp(lerp(0.72, 1.48, kA), 1.54, kB),
      uArmRollL: lerp(lerp(3.85, 1.25, kA), 1.38, kB),
      fArmRollL: lerp(lerp(-1.75, 1.05, kA), 1.15, kB),
      uArmRollR: lerp(lerp(0.35, 1.1, kA), 1.42, kB),
      fArmRollR: lerp(lerp(0.1, 0.85, kA), 1.2, kB),
      crtMode: 'normalA',
    };
  }

  if (t < 13.95) {
    const reachK = easeInOutCubic(seg(t, 12.5, 12.95));
    const liftK = easeInOutCubic(seg(t, 12.95, 13.65));
    const relaxK = easeInOutCubic(seg(t, 13.65, 13.95));
    const chairRoll = lerp(-1.57, 0, liftK);

    return {
      ...workPose,
      chairX: CHAIR_FALL,
      chairY: lerp(-6, 0, liftK),
      chairRoll,
      hipX: lerp(CHAIR_FALL - 22, CHAIR_FALL - 25, reachK * (1 - liftK)),
      hipY: 0,
      hipZ: lerp(25.5, 22.8, reachK * (1 - liftK)),
      torsoRoll: lerp(lerp(0.08, 0.45, reachK), 0.12, liftK),
      headRoll: lerp(lerp(0.1, 0.25, reachK), 0.08, liftK),
      headExpr: 'normal',
      thighRollL: lerp(1.48, 1.56, liftK),
      calfRollL: 1.56,
      thighRollR: lerp(1.62, 1.56, liftK),
      calfRollR: 1.56,
      uArmRollL: lerp(lerp(1.38, 0.45, reachK), 1.15, relaxK),
      fArmRollL: lerp(lerp(1.15, 0.15, reachK), 0.85, relaxK),
      uArmRollR: lerp(lerp(1.42, 0.55, reachK), 1.2, relaxK),
      fArmRollR: lerp(lerp(1.2, 0.2, reachK), 0.9, relaxK),
      crtMode: 'normalB',
    };
  }

  if (t < 15.65) {
    const stepOutK = easeInOutCubic(seg(t, 13.95, 14.35));
    const acrossK = easeInOutCubic(seg(t, 14.25, 15.25));
    const stepInK = easeInOutCubic(seg(t, 15.15, 15.65));
    const walkSin = Math.sin(seg(t, 13.95, 15.65) * Math.PI * 5.0);

    // Clearly bypasses chair backrest (-43) and armrests (y = +/-10.5) to enter gap between chair (-21) and desk (+4)!
    const hipX = lerp(CHAIR_FALL - 22, -10, acrossK);
    const hipY = stepInK > 0 ? lerp(21, 0, stepInK) : lerp(0, 21, stepOutK);
    const walkBob = Math.abs(walkSin) * 1.1;

    return {
      ...workPose,
      chairX: CHAIR_FALL,
      chairY: 0,
      chairRoll: 0,
      hipX,
      hipY,
      hipZ: 25.5 + walkBob,
      torsoRoll: 0.1,
      headRoll: 0.08,
      headExpr: 'normal',
      thighRollL: 1.56 + 0.24 * walkSin,
      calfRollL: 1.56 + Math.max(0, -walkSin) * 0.2,
      thighRollR: 1.56 - 0.24 * walkSin,
      calfRollR: 1.56 + Math.max(0, walkSin) * 0.2,
      uArmRollL: 1.48 - 0.22 * walkSin,
      fArmRollL: 1.18 - 0.15 * walkSin,
      uArmRollR: 1.48 + 0.22 * walkSin,
      fArmRollR: 1.18 + 0.15 * walkSin,
      crtMode: 'normalA',
    };
  }

  if (t < 16.9) {
    const pullK = easeInOutCubic(seg(t, 15.65, 16.65));
    const handsToKeysK = easeInOutCubic(seg(t, 16.35, 16.9));
    const chairX = lerp(CHAIR_FALL, CHAIR_HOME, pullK);
    return {
      ...workPose,
      chairX,
      chairY: 0,
      chairRoll: 0,
      hipX: lerp(-10, CHAIR_HOME + 10.5, pullK),
      hipY: 0,
      hipZ: lerp(25.5, 19.5, pullK),
      torsoRoll: lerp(0.1, 0.24, pullK),
      headRoll: lerp(0.08, 0.16, pullK),
      headExpr: 'normal',
      thighRollL: lerp(1.56, -0.04, pullK),
      calfRollL: lerp(1.56, 1.54, pullK),
      thighRollR: lerp(1.56, -0.02, pullK),
      calfRollR: lerp(1.56, 1.52, pullK),
      uArmRollL: handsToKeysK > 0 ? lerp(2.05, 0.34, handsToKeysK) : lerp(1.48, 2.05, pullK),
      fArmRollL: handsToKeysK > 0 ? lerp(0.95, -0.3, handsToKeysK) : lerp(1.18, 0.95, pullK),
      uArmRollR: handsToKeysK > 0 ? lerp(2.08, 0.32, handsToKeysK) : lerp(1.48, 2.08, pullK),
      fArmRollR: handsToKeysK > 0 ? lerp(0.98, -0.27, handsToKeysK) : lerp(1.18, 0.98, pullK),
      crtMode: Math.floor(t * 2.2) % 2 === 0 ? 'normalA' : 'normalB',
    };
  }

  return workPose;
}

export function renderHeroStory(t: number, ctx: HeroRenderContext) {
  const { stage, fx, light, isDark } = ctx;
  const assets = getAssets();
  const loopT = ((t % HERO_STORY_DURATION) + HERO_STORY_DURATION) % HERO_STORY_DURATION;
  const p = computePose(loopT);

  const cam: DioramaCamera = {
    originX: 94 + p.shakeX,
    originY: 102 + p.shakeY,
    squash: 0.56,
    sceneYaw: -0.22,
  };

  stage.clearFull(0);
  fx.clear();

  const actors: HeroActor[] = [];

  const deskZ = p.deskHopZ;
  actors.push({ vol: assets.desk, x: 4, y: 0, z: deskZ, partId: 1 });
  actors.push({ vol: assets.pcb, x: 31, y: 0, z: 29 + deskZ, partId: 2 });
  const crtVol =
    p.crtMode === 'alert'
      ? assets.crtAlert
      : p.crtMode === 'normalB'
        ? assets.crtNormalB
        : assets.crtNormalA;
  actors.push({ vol: crtVol, x: 52, y: 0, z: 34 + deskZ, yaw: -0.26, partId: 3 });
  actors.push({ vol: assets.keyboard, x: 10, y: 0, z: 29 + deskZ, partId: 4 });
  actors.push({ vol: assets.mouse, x: 17, y: 14, z: 29 + deskZ, partId: 5 });
  actors.push({
    vol: assets.mug,
    x: 20,
    y: -14,
    z: 29 + deskZ + p.mugHopZ,
    roll: p.mugRoll,
    partId: 6,
  });

  actors.push({
    vol: assets.chair,
    x: p.chairX,
    y: p.chairY,
    z: 0,
    roll: p.chairRoll,
    partId: 7,
  });

  const [shOffX, shOffZ] = rotY(0, 13.5, p.torsoRoll);
  const shX = p.hipX + shOffX;
  const shZ = p.hipZ + shOffZ;
  const [neckOffX, neckOffZ] = rotY(0, 15.0, p.torsoRoll);
  const headX = p.hipX + neckOffX;
  const headZ = p.hipZ + neckOffZ;

  const [fElX, fElZ] = rotY(11.5, 0, p.uArmRollR);
  actors.push({
    vol: assets.upperArm,
    x: shX,
    y: p.hipY - 7.5,
    z: shZ,
    roll: p.uArmRollR,
    partId: 8,
  });
  actors.push({
    vol: assets.foreArm,
    x: shX + fElX,
    y: p.hipY - 7.5,
    z: shZ + fElZ,
    roll: p.fArmRollR,
    partId: 9,
  });

  const [fKnX, fKnZ] = rotY(14.0, 0, p.thighRollR);
  actors.push({
    vol: assets.thigh,
    x: p.hipX,
    y: p.hipY - 4.2,
    z: p.hipZ,
    roll: p.thighRollR,
    partId: 10,
  });
  actors.push({
    vol: assets.calfShoe,
    x: p.hipX + fKnX,
    y: p.hipY - 4.2,
    z: p.hipZ + fKnZ,
    roll: p.calfRollR,
    partId: 11,
  });

  actors.push({
    vol: assets.torso,
    x: p.hipX,
    y: p.hipY,
    z: p.hipZ,
    roll: p.torsoRoll,
    partId: 12,
  });
  const headVol =
    p.headExpr === 'think'
      ? assets.headThink
      : p.headExpr === 'shock'
        ? assets.headShock
        : p.headExpr === 'dizzy'
          ? assets.headDizzy
          : assets.headNormal;
  actors.push({
    vol: headVol,
    x: headX,
    y: p.hipY,
    z: headZ,
    roll: p.headRoll,
    partId: 13,
  });

  const [nKnX, nKnZ] = rotY(14.0, 0, p.thighRollL);
  actors.push({
    vol: assets.thigh,
    x: p.hipX,
    y: p.hipY + 4.2,
    z: p.hipZ,
    roll: p.thighRollL,
    partId: 14,
  });
  actors.push({
    vol: assets.calfShoe,
    x: p.hipX + nKnX,
    y: p.hipY + 4.2,
    z: p.hipZ + nKnZ,
    roll: p.calfRollL,
    partId: 15,
  });

  const [nElX, nElZ] = rotY(11.5, 0, p.uArmRollL);
  actors.push({
    vol: assets.upperArm,
    x: shX,
    y: p.hipY + 7.5,
    z: shZ,
    roll: p.uArmRollL,
    partId: 16,
  });
  actors.push({
    vol: assets.foreArm,
    x: shX + nElX,
    y: p.hipY + 7.5,
    z: shZ + nElZ,
    roll: p.fArmRollL,
    partId: 17,
  });

  if (p.showThought > 0.05) {
    actors.push({
      vol: assets.thoughtBubble,
      x: headX + 1,
      y: p.hipY,
      z: headZ + 17 + Math.sin(loopT * 2.5) * 1.5 - (1 - p.showThought) * 5,
      partId: 18,
      castShadow: false,
    });
  }
  if (p.showAlert > 0.05) {
    actors.push({
      vol: assets.alertBubble,
      x: headX - 1,
      y: p.hipY,
      z: headZ + 17 - (1 - p.showAlert) * 4,
      partId: 19,
      castShadow: false,
    });
  }
  if (p.showDizzy > 0.05) {
    for (let i = 0; i < 2; i++) {
      const a = loopT * 4.2 + i * Math.PI;
      actors.push({
        vol: assets.starIcon,
        x: headX - 10 + Math.cos(a) * 8,
        y: p.hipY + Math.sin(a) * 5,
        z: headZ + 13 + Math.sin(a * 2) * 1.6,
        partId: 20 + i,
        castShadow: false,
      });
    }
  }

  const placed = actors.map((actor) => placeActor(cam, actor));
  drawTransparentShadows(stage, placed, cam, isDark);

  const drawCtx = {
    originX: cam.originX,
    originY: cam.originY,
    squash: cam.squash,
    lift: 1.0,
    light,
    planeHysteresis: 0.25,
  };

  for (let i = 0; i < placed.length; i++) {
    const item = placed[i];
    drawVolumeInverse(
      stage,
      item.actor.vol,
      { M: item.M, bx: item.bx, by: item.by, bz: item.bz, partId: item.actor.partId },
      drawCtx
    );
  }

  const outlineCol = isDark ? packRgba(9, 9, 11, 255) : packRgba(34, 34, 42, 255);
  const creaseCol = isDark ? packRgba(18, 18, 22, 180) : packRgba(39, 39, 42, 110);
  applyOutlines(stage, {
    outlineCol,
    creaseCol,
    creaseDepth: 4.5,
  });

  if (p.dustStrength > 0.02) {
    const puffs: Array<[number, number, number, number]> = [
      [-74, -8, 1.8, 5.2],
      [-66, -12, 2.2, 4.6],
      [-38, -8, 1.6, 4.4],
      [-32, 2, 1.4, 3.8],
    ];
    for (const [dx, dy, dz, r] of puffs) {
      const sp = projectWorldPoint(
        cam,
        dx - (1 - p.dustStrength) * 5,
        dy,
        dz + (1 - p.dustStrength) * 4
      );
      splatFxDiscZ(
        fx,
        stage,
        sp.x,
        sp.y,
        r * (0.72 + 0.38 * p.dustStrength),
        p.dustStrength * 0.72,
        1,
        sp.depth + 32
      );
    }
    compositeFxZ(fx, stage, FX_RAMPS, { outlineCol });
  }
}
