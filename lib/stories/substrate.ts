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

export const SUBSTRATE_STORY_W = 200;
export const SUBSTRATE_STORY_H = 148;
export const SUBSTRATE_STORY_DURATION = 17.5;

export interface SubstrateRenderContext {
  stage: Stage;
  fx: FxBuffer;
  light: Light;
  isDark: boolean;
  activeLayer?: number | null;
}

interface SubActor {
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

interface PlacedSubActor {
  actor: SubActor;
  M: Mat3;
  bx: number;
  by: number;
  bz: number;
}

interface SubstrateAssets {
  layers: [Volume, Volume, Volume, Volume, Volume];
  layersLit: [Volume, Volume, Volume, Volume, Volume];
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
  sparkIcon: Volume;
}

let cachedAssets: SubstrateAssets | null = null;

function rotY(dx: number, dz: number, roll: number): [number, number] {
  const c = Math.cos(roll);
  const s = Math.sin(roll);
  return [dx * c + dz * s, -dx * s + dz * c];
}


function buildLayer0(lit: boolean): Volume {
  const v = createVolume(34, 34, 8, { name: lit ? 'sub-l0-lit' : 'sub-l0' });
  v.fillBox(1, 1, 0, 32, 32, 6, PAL.graphite, MAT_MATTE);
  v.fillBox(6, 1, 2, 27, 32, 5, PAL.steel, MAT_CHROME);
  for (const z of [0, 6]) {
    v.clear(1, 1, z).clear(32, 1, z).clear(1, 32, z).clear(32, 32, z);
  }
  const pinCol = lit ? PAL.warmGlow : PAL.brass;
  for (let p = 7; p <= 26; p += 4) {
    v.fillBox(p, 1, 5, p + 1, 2, 7, pinCol, MAT_CHROME, lit);
    v.fillBox(p, 31, 5, p + 1, 32, 7, pinCol, MAT_CHROME, lit);
    v.fillBox(1, p, 5, 2, p + 1, 7, pinCol, MAT_CHROME, lit);
    v.fillBox(31, p, 5, 32, p + 1, 7, pinCol, MAT_CHROME, lit);
  }
  v.fillBox(7, 7, 7, 26, 26, 7, PAL.charcoal, MAT_MATTE);
  v.fillBox(11, 11, 7, 22, 22, 7, lit ? PAL.warmGlow : PAL.pcb, MAT_SATIN, lit);
  return v.build({ normals: true, name: lit ? 'sub-l0-lit' : 'sub-l0', pivot: [16.5, 16.5, 0] });
}

function buildLayer1(lit: boolean): Volume {
  const v = createVolume(28, 28, 7, { name: lit ? 'sub-l1-lit' : 'sub-l1' });
  const bodyCol = lit ? PAL.crimsonBright : PAL.crimson;
  v.fillBox(1, 1, 0, 26, 26, 5, bodyCol, MAT_SATIN, lit);
  v.clear(1, 1, 5).clear(26, 1, 5).clear(1, 26, 5).clear(26, 26, 5);
  v.fillBox(5, 5, 2, 22, 22, 4, lit ? PAL.warmGlow : PAL.brass, MAT_CHROME);
  v.fillBox(6, 6, 5, 21, 21, 5, bodyCol, MAT_SATIN);
  v.fillBox(9, 9, 6, 18, 18, 6, PAL.charcoal, MAT_MATTE);
  v.fillBox(2, 12, 3, 25, 15, 3, PAL.brassBright, MAT_CHROME, lit);
  v.fillBox(12, 2, 3, 15, 25, 3, PAL.brassBright, MAT_CHROME, lit);
  return v.build({ normals: true, name: lit ? 'sub-l1-lit' : 'sub-l1', pivot: [13.5, 13.5, 0] });
}

function buildLayer2(lit: boolean): Volume {
  const v = createVolume(34, 34, 7, { name: lit ? 'sub-l2-lit' : 'sub-l2' });
  v.fillBox(1, 1, 0, 32, 32, 6, PAL.charcoal, MAT_MATTE);
  v.clear(1, 1, 0).clear(32, 1, 0).clear(1, 32, 0).clear(32, 32, 0);
  v.clear(1, 1, 6).clear(32, 1, 6).clear(1, 32, 6).clear(32, 32, 6);
  const glow = lit ? PAL.cyanGlow : PAL.cobaltBright;
  v.fillBox(2, 2, 2, 31, 31, 4, glow, MAT_SATIN, true);
  v.fillBox(4, 4, 0, 29, 29, 6, PAL.charcoal, MAT_MATTE);
  v.fillBox(8, 8, 6, 25, 25, 6, glow, MAT_SATIN, true);
  return v.build({ normals: true, name: lit ? 'sub-l2-lit' : 'sub-l2', pivot: [16.5, 16.5, 0] });
}

function buildLayer3(lit: boolean): Volume {
  const v = createVolume(28, 28, 8, { name: lit ? 'sub-l3-lit' : 'sub-l3' });
  v.fillBox(1, 1, 0, 26, 26, 6, lit ? PAL.white : PAL.bone, MAT_MATTE);
  v.fillBox(13, 1, 7, 14, 26, 7, PAL.boneDark, MAT_MATTE);
  v.fillBox(1, 13, 7, 26, 14, 7, PAL.boneDark, MAT_MATTE);
  v.fillBox(4, 4, 7, 10, 10, 7, PAL.crimsonBright, MAT_SATIN, lit);
  v.fillBox(17, 4, 7, 23, 10, 7, PAL.cobaltBright, MAT_SATIN, lit);
  v.fillBox(4, 17, 7, 10, 10 + 13, 7, PAL.cobaltBright, MAT_SATIN, lit);
  v.fillBox(17, 17, 7, 23, 23, 7, PAL.crimsonBright, MAT_SATIN, lit);
  for (const sy of [5, 11, 17, 22]) {
    v.fillBox(26, sy, 2, 26, sy + 1, 4, PAL.slateLight, MAT_MATTE);
    v.fillBox(sy, 26, 2, sy + 1, 26, 4, PAL.slateLight, MAT_MATTE);
  }
  return v.build({ normals: true, name: lit ? 'sub-l3-lit' : 'sub-l3', pivot: [13.5, 13.5, 0] });
}

function buildLayer4(lit: boolean): Volume {
  const v = createVolume(28, 28, 9, { name: lit ? 'sub-l4-lit' : 'sub-l4' });
  v.fillBox(1, 1, 0, 26, 26, 5, lit ? PAL.cobaltBright : PAL.cobalt, MAT_SATIN);
  v.clear(1, 1, 5).clear(26, 1, 5).clear(1, 26, 5).clear(26, 26, 5);
  v.fillBox(4, 4, 4, 23, 23, 7, lit ? PAL.cyanGlow : PAL.glass, MAT_GLASS, true);
  v.fillBox(8, 8, 7, 19, 19, 8, lit ? PAL.white : [170, 212, 255], MAT_GLASS, true);
  return v.build({ normals: true, name: lit ? 'sub-l4-lit' : 'sub-l4', pivot: [13.5, 13.5, 0] });
}

function buildTorsoVolume(): Volume {
  const v = createVolume(9, 14, 16, { name: 'sub-torso' });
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
  return v.build({ normals: true, name: 'sub-torso', pivot: [4, 6.5, 1] });
}

function buildHeadVolume(expr: 'normal' | 'think' | 'shock' | 'dizzy'): Volume {
  const v = createVolume(12, 12, 13, { name: `sub-head-${expr}` });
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
  }
  return v.build({ normals: true, name: `sub-head-${expr}`, pivot: [5.5, 5.5, 0] });
}

function buildThighVolume(): Volume {
  const v = createVolume(15, 5, 5, { name: 'sub-thigh' });
  v.fillBox(0, 0, 0, 14, 4, 4, PAL.charcoal, MAT_MATTE);
  v.fillBox(1, 4, 1, 13, 4, 3, PAL.slate, MAT_MATTE);
  return v.build({ normals: true, name: 'sub-thigh', pivot: [2, 2, 2] });
}

function buildCalfShoeVolume(): Volume {
  const v = createVolume(16, 5, 8, { name: 'sub-calf-shoe' });
  v.fillBox(0, 0, 2, 11, 4, 6, PAL.charcoal, MAT_MATTE);
  v.fillBox(1, 4, 3, 10, 4, 5, PAL.slate, MAT_MATTE);
  v.fillBox(11, 0, 2, 14, 4, 7, PAL.crimsonBright, MAT_SATIN);
  v.fillBox(12, 0, 5, 14, 4, 7, PAL.crimson, MAT_SATIN);
  v.fillBox(15, 0, 2, 15, 4, 7, PAL.bone, MAT_MATTE);
  v.set(12, 4, 4, PAL.white, MAT_MATTE);
  return v.build({ normals: true, name: 'sub-calf-shoe', pivot: [2, 2, 4] });
}

function buildUpperArmVolume(): Volume {
  const v = createVolume(13, 4, 4, { name: 'sub-upper-arm' });
  v.fillBox(0, 0, 0, 12, 3, 3, PAL.cobalt, MAT_SATIN);
  v.fillBox(1, 3, 1, 11, 3, 2, PAL.cobaltBright, MAT_SATIN);
  return v.build({ normals: true, name: 'sub-upper-arm', pivot: [1.5, 1.5, 1.5] });
}

function buildForeArmVolume(): Volume {
  const v = createVolume(14, 4, 4, { name: 'sub-fore-arm' });
  v.fillBox(0, 0, 0, 9, 3, 3, PAL.cobaltBright, MAT_SATIN);
  v.fillBox(9, 0, 0, 10, 3, 3, PAL.paper, MAT_MATTE);
  v.fillBox(11, 0, 0, 13, 3, 3, PAL.skin, MAT_MATTE);
  return v.build({ normals: true, name: 'sub-fore-arm', pivot: [1.5, 1.5, 1.5] });
}

function buildThoughtBubble(): Volume {
  const v = createVolume(24, 4, 15, { name: 'sub-thought' });
  v.fillBox(2, 1, 4, 21, 2, 12, PAL.white, MAT_SATIN, true);
  v.fillBox(4, 1, 3, 19, 2, 13, PAL.white, MAT_SATIN, true);
  v.clear(2, 1, 12).clear(2, 2, 12).clear(21, 1, 12).clear(21, 2, 12);
  v.clear(2, 1, 4).clear(2, 2, 4).clear(21, 1, 4).clear(21, 2, 4);
  v.fillBox(5, 1, 0, 6, 2, 1, PAL.white, MAT_SATIN, true);
  v.fillBox(8, 1, 2, 9, 2, 2, PAL.white, MAT_SATIN, true);
  v.fillBox(6, 2, 7, 7, 2, 8, PAL.cobaltBright, MAT_SATIN, true);
  v.fillBox(11, 2, 7, 12, 2, 8, PAL.cobaltBright, MAT_SATIN, true);
  v.fillBox(16, 2, 7, 17, 2, 8, PAL.cobaltBright, MAT_SATIN, true);
  return v.build({ normals: true, name: 'sub-thought', pivot: [11.5, 1.5, 0] });
}

function buildAlertBubble(): Volume {
  const v = createVolume(12, 4, 15, { name: 'sub-alert' });
  v.fillBox(1, 1, 2, 10, 2, 13, PAL.white, MAT_SATIN, true);
  v.fillBox(2, 1, 1, 9, 2, 14, PAL.white, MAT_SATIN, true);
  v.clear(1, 1, 13).clear(1, 2, 13).clear(10, 1, 13).clear(10, 2, 13);
  v.clear(1, 1, 2).clear(1, 2, 2).clear(10, 1, 2).clear(10, 2, 2);
  v.fillBox(5, 2, 6, 6, 2, 11, PAL.crimsonBright, MAT_SATIN, true);
  v.fillBox(5, 2, 3, 6, 2, 4, PAL.crimsonBright, MAT_SATIN, true);
  return v.build({ normals: true, name: 'sub-alert', pivot: [5.5, 1.5, 0] });
}

function buildSparkIcon(): Volume {
  const v = createVolume(7, 3, 7, { name: 'sub-spark' });
  v.fillBox(3, 1, 0, 3, 1, 6, PAL.cyanGlow, MAT_SATIN, true);
  v.fillBox(0, 1, 3, 6, 1, 3, PAL.cyanGlow, MAT_SATIN, true);
  v.fillBox(2, 1, 2, 4, 1, 4, PAL.white, MAT_SATIN, true);
  return v.build({ normals: true, name: 'sub-spark', pivot: [3, 1, 3] });
}

function getAssets(): SubstrateAssets {
  if (cachedAssets) return cachedAssets;
  const built: SubstrateAssets = {
    layers: [
      buildLayer0(false),
      buildLayer1(false),
      buildLayer2(false),
      buildLayer3(false),
      buildLayer4(false),
    ],
    layersLit: [
      buildLayer0(true),
      buildLayer1(true),
      buildLayer2(true),
      buildLayer3(true),
      buildLayer4(true),
    ],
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
    sparkIcon: buildSparkIcon(),
  };
  cachedAssets = built;
  return built;
}

function placeActor(cam: DioramaCamera, actor: SubActor): PlacedSubActor {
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
  placed: PlacedSubActor[],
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
    const stride = surf.count > 3000 ? 2 : 1;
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

interface LayerPose {
  x: number;
  y: number;
  z: number;
  yaw: number;
  roll: number;
  lit: boolean;
}

interface SubState {
  layers: [LayerPose, LayerPose, LayerPose, LayerPose, LayerPose];
  hipX: number;
  hipY: number;
  hipZ: number;
  yaw: number;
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
  shakeX: number;
  shakeY: number;
  showThought: number;
  showAlert: number;
  showSparks: number;
  dustStrength: number;
}

const STACK_X = 12;
const STACK_Y = 0;
const HOME_X = -32;
const HOME_Y = 4;
const STACK_Z = [0, 8, 15, 22, 30] as const;

const SCATTER: Array<{ x: number; y: number; z: number; yaw: number; roll: number }> = [
  { x: STACK_X, y: STACK_Y, z: 0, yaw: 0, roll: 0 },
  { x: -24, y: -20, z: 0, yaw: 0.25, roll: 0 },
  { x: 54, y: 12, z: 0, yaw: -0.22, roll: 0 },
  { x: 50, y: -18, z: 0, yaw: 0.18, roll: 0 },
  { x: -12, y: 22, z: 0, yaw: -0.35, roll: 0 },
];

function makeStackedLayers(litIdx: number | null, gap = 0, wobble = 0): [LayerPose, LayerPose, LayerPose, LayerPose, LayerPose] {
  return [
    { x: STACK_X, y: STACK_Y, z: STACK_Z[0], yaw: 0, roll: 0, lit: litIdx === 0 },
    {
      x: STACK_X + wobble * 1.2,
      y: STACK_Y,
      z: STACK_Z[1] + gap * 1,
      yaw: 0,
      roll: wobble * 0.04,
      lit: litIdx === 1,
    },
    {
      x: STACK_X - wobble * 1.8,
      y: STACK_Y,
      z: STACK_Z[2] + gap * 2,
      yaw: 0,
      roll: -wobble * 0.06,
      lit: litIdx === 2,
    },
    {
      x: STACK_X + wobble * 2.4,
      y: STACK_Y,
      z: STACK_Z[3] + gap * 3,
      yaw: 0,
      roll: wobble * 0.08,
      lit: litIdx === 3,
    },
    {
      x: STACK_X - wobble * 3.0,
      y: STACK_Y,
      z: STACK_Z[4] + gap * 4,
      yaw: 0,
      roll: -wobble * 0.11,
      lit: litIdx === 4,
    },
  ];
}

function carryLayer(
  state: SubState,
  t: number,
  tStart: number,
  tEnd: number,
  idx: 1 | 2 | 3 | 4,
  from: { x: number; y: number; z: number; yaw: number },
  prevX: number,
  prevY: number
): SubState {
  const span = tEnd - tStart;
  const kWalkTo = easeInOutCubic(seg(t, tStart, tStart + span * 0.28));
  const kGrab = easeInOutCubic(seg(t, tStart + span * 0.28, tStart + span * 0.44));
  const kCarry = easeInOutCubic(seg(t, tStart + span * 0.44, tStart + span * 0.8));
  const kDrop = easeInOutCubic(seg(t, tStart + span * 0.8, tEnd));

  const walkSin = Math.sin(seg(t, tStart, tEnd) * Math.PI * 5.0);
  const isRight = from.x > STACK_X;
  const sideDir = isRight ? 1 : -1;
  const grabStandX = from.x + sideDir * 21;
  const dropStandX = STACK_X + sideDir * 25;
  const layerFaceYaw = isRight ? Math.PI : 0;

  let hipX = prevX;
  let hipY = prevY;
  let facingYaw = grabStandX >= prevX ? 0 : Math.PI;
  let hipZ = 24.5;
  let torsoRoll = 0.08;
  let uArm = 1.45;
  let fArm = 1.1;

  if (kCarry <= 0) {
    // Arc gently in front of the stack (+y) whenever walking across from the opposite side
    const crossesStack =
      (prevX < STACK_X && grabStandX > STACK_X) || (prevX > STACK_X && grabStandX < STACK_X);
    const arcY = crossesStack ? Math.sin(kWalkTo * Math.PI) * 24 : 0;
    hipX = lerp(prevX, grabStandX, kWalkTo);
    hipY = lerp(prevY, from.y, kWalkTo) + arcY;
    hipZ = 24.5 + Math.abs(walkSin) * (kGrab > 0 ? 0.2 : 1.0);
    if (kGrab > 0) {
      facingYaw = layerFaceYaw;
      hipZ = lerp(24.5, 21.5, kGrab);
      torsoRoll = lerp(0.08, 0.54, kGrab);
      uArm = lerp(1.45, 0.55, kGrab);
      fArm = lerp(1.1, 0.3, kGrab);
    }
  } else {
    // Walk toward the matching side of the stack (never passing through the cube!)
    facingYaw = layerFaceYaw;
    hipX = lerp(grabStandX, dropStandX, kCarry);
    hipY = lerp(from.y, STACK_Y + 2, kCarry);
    hipZ = lerp(21.5, 24.5, Math.min(1, kCarry * 1.4)) + Math.abs(walkSin) * (1 - kDrop) * 0.9;
    torsoRoll = lerp(0.54, 0.14, kCarry);
    const armTarget = idx >= 3 ? -0.45 : idx === 2 ? -0.12 : 0.16;
    uArm =
      kDrop > 0 ? lerp(armTarget, 0.28, kDrop) : lerp(0.55, armTarget, Math.min(1, kCarry * 1.3));
    fArm =
      kDrop > 0 ? lerp(-0.12, 0.18, kDrop) : lerp(0.3, -0.12, Math.min(1, kCarry * 1.3));
  }

  const layers = [...state.layers] as [LayerPose, LayerPose, LayerPose, LayerPose, LayerPose];
  for (let i = 0; i < idx; i++) {
    layers[i] = { x: STACK_X, y: STACK_Y, z: STACK_Z[i], yaw: 0, roll: 0, lit: false };
  }
  for (let i = idx + 1; i < 5; i++) {
    layers[i] = { ...SCATTER[i], lit: false };
  }

  if (kCarry <= 0) {
    layers[idx] = { ...from, roll: 0, lit: kGrab > 0.5 };
  } else {
    const heldDir = facingYaw === Math.PI ? -1 : 1;
    const heldX = hipX + heldDir * 22;
    const heldY = hipY;
    const heldZ = idx >= 3 ? 28 : idx === 2 ? 22 : 16;
    if (kDrop <= 0) {
      layers[idx] = {
        x: lerp(from.x, heldX, Math.min(1, kCarry * 2.2)),
        y: lerp(from.y, heldY, Math.min(1, kCarry * 2.2)),
        z: lerp(from.z, heldZ, Math.min(1, kCarry * 2.2)),
        yaw: lerp(from.yaw, 0, kCarry),
        roll: 0,
        lit: true,
      };
    } else {
      const bounce = Math.sin(kDrop * Math.PI) * 1.2;
      layers[idx] = {
        x: lerp(heldX, STACK_X, kDrop),
        y: lerp(heldY, STACK_Y, kDrop),
        z: lerp(heldZ, STACK_Z[idx], easeOutCubic(kDrop)) + (kDrop > 0.7 ? bounce * 0.4 : 0),
        yaw: 0,
        roll: 0,
        lit: kDrop < 0.85,
      };
    }
  }

  const stride = kCarry < 1 && (kWalkTo < 1 || kCarry > 0) ? 0.22 * walkSin : 0;
  return {
    ...state,
    layers,
    hipX,
    hipY,
    hipZ,
    yaw: facingYaw,
    torsoRoll,
    headRoll: torsoRoll * 0.5,
    headExpr: 'normal',
    thighRollL: 1.56 + stride,
    calfRollL: 1.56 + Math.max(0, -walkSin) * (stride !== 0 ? 0.16 : 0),
    thighRollR: 1.56 - stride,
    calfRollR: 1.56 + Math.max(0, walkSin) * (stride !== 0 ? 0.16 : 0),
    uArmRollL: uArm,
    fArmRollL: fArm,
    uArmRollR: uArm + 0.04,
    fArmRollR: fArm,
  };
}

function computeState(t: number, hoverLayer: number | null): SubState {
  const pulseIdx = Math.floor(t * 2.4) % 5;
  const baseIdle: SubState = {
    layers: makeStackedLayers(hoverLayer ?? pulseIdx, 0, 0),
    hipX: HOME_X,
    hipY: HOME_Y,
    hipZ: 24.5,
    yaw: 0,
    torsoRoll: 0.08,
    headRoll: 0.06 + 0.03 * Math.sin(t * 1.8),
    headExpr: 'normal',
    thighRollL: 1.56,
    calfRollL: 1.56,
    thighRollR: 1.56,
    calfRollR: 1.56,
    uArmRollL: 1.44 + Math.sin(t * 1.6) * 0.04,
    fArmRollL: 1.15,
    uArmRollR: 1.48 - Math.sin(t * 1.6) * 0.04,
    fArmRollR: 1.12,
    shakeX: 0,
    shakeY: 0,
    showThought: 0,
    showAlert: 0,
    showSparks: 0,
    dustStrength: 0,
  };

  if (hoverLayer !== null && hoverLayer >= 0 && hoverLayer <= 4) {
    const layers = makeStackedLayers(hoverLayer, 6.5, 0);
    return {
      ...baseIdle,
      layers,
      headExpr: 'think',
      uArmRollL: 0.45,
      fArmRollL: -0.2,
      showSparks: 1,
    };
  }

  if (t < 2.4) {
    return baseIdle;
  }

  if (t < 4.0) {
    const k = easeInOutCubic(seg(t, 2.4, 3.8));
    const liftArm = easeInOutCubic(seg(t, 2.4, 3.1));
    return {
      ...baseIdle,
      layers: makeStackedLayers(Math.floor((t - 2.4) * 3) % 5, k * 8.0, 0),
      headRoll: lerp(0.06, -0.22, k),
      headExpr: k > 0.4 ? 'think' : 'normal',
      uArmRollL: lerp(1.44, -0.35, liftArm),
      fArmRollL: lerp(1.15, -0.55, liftArm),
      showSparks: k,
    };
  }

  if (t < 6.1) {
    const bob = Math.sin(((t - 4.0) / 2.1) * Math.PI * 2.0) * 1.4;
    const thoughtIn = easeOutBack(seg(t, 4.15, 4.55));
    const thoughtOut = 1 - easeInOutCubic(seg(t, 5.75, 6.05));
    const active = Math.floor((t - 4.0) * 2.5) % 5;
    return {
      ...baseIdle,
      layers: makeStackedLayers(active, 8.0 + bob * 0.4, 0),
      hipX: lerp(HOME_X, HOME_X + 6, Math.sin(seg(t, 4.0, 6.1) * Math.PI)),
      headRoll: -0.22 + Math.sin(t * 1.8) * 0.05,
      headExpr: 'think',
      uArmRollL: -0.25 + Math.sin(t * 2.2) * 0.08,
      fArmRollL: -0.85,
      showThought: Math.min(clamp01(thoughtIn), clamp01(thoughtOut)),
      showSparks: 0.9,
    };
  }

  if (t < 7.2) {
    const dropK = easeInOutCubic(seg(t, 6.1, 6.55));
    const wobK = seg(t, 6.55, 7.2);
    const wobble = Math.sin(wobK * Math.PI * 5.0) * (0.4 + wobK * 1.8);
    return {
      ...baseIdle,
      layers: makeStackedLayers(4, lerp(8.0, 0.5, dropK), wobble),
      torsoRoll: lerp(0.08, -0.1, wobK),
      headRoll: lerp(-0.22, -0.1, wobK),
      headExpr: wobK > 0.15 ? 'shock' : 'think',
      uArmRollL: lerp(-0.25, -1.8, wobK),
      fArmRollL: lerp(-0.85, -1.35, wobK),
      uArmRollR: lerp(1.48, -1.6, wobK),
      fArmRollR: lerp(1.12, -1.2, wobK),
      showAlert: wobK > 0.1 ? easeOutBack(seg(t, 6.6, 6.85)) : 0,
    };
  }

  if (t < 8.05) {
    const raw = seg(t, 7.2, 7.82);
    const grav = raw * raw;
    const bounce = raw >= 1 ? Math.sin(seg(t, 7.82, 8.05) * Math.PI) : 0;
    const layers = [0, 1, 2, 3, 4].map((i) => {
      const startZ = STACK_Z[i];
      const sc = SCATTER[i];
      const arcZ = i === 0 ? 0 : Math.sin(raw * Math.PI) * (8 + i * 2.5);
      return {
        x: lerp(STACK_X, sc.x, easeOutCubic(raw)),
        y: lerp(STACK_Y, sc.y, easeOutCubic(raw)),
        z: i === 0 ? 0 : Math.max(0, lerp(startZ, sc.z, grav) + arcZ + bounce * (1.8 + i * 0.4)),
        yaw: lerp(0, sc.yaw, raw),
        roll: i === 0 ? 0 : Math.sin(raw * Math.PI) * (i % 2 === 0 ? 0.35 : -0.35),
        lit: i === 4 && raw < 0.7,
      };
    }) as [LayerPose, LayerPose, LayerPose, LayerPose, LayerPose];

    return {
      ...baseIdle,
      layers,
      hipX: lerp(HOME_X, HOME_X - 16, easeOutCubic(raw)),
      hipY: lerp(HOME_Y, HOME_Y + 4, easeOutCubic(raw)),
      hipZ: 24.5 + Math.sin(raw * Math.PI) * 3.5,
      torsoRoll: -0.18,
      headExpr: 'shock',
      uArmRollL: 4.35,
      fArmRollL: -1.65,
      uArmRollR: 4.85,
      fArmRollR: -1.45,
      shakeX: raw > 0.85 ? Math.sin(t * 95) * 1.5 : 0,
      shakeY: raw > 0.85 ? Math.cos(t * 82) * 1.2 : 0,
      showAlert: 1 - seg(t, 7.75, 8.0),
      dustStrength: raw > 0.76 ? clamp01(seg(t, 7.78, 8.02)) : 0,
    };
  }

  if (t < 9.6) {
    const layers = SCATTER.map((sc) => ({ ...sc, lit: false })) as [
      LayerPose,
      LayerPose,
      LayerPose,
      LayerPose,
      LayerPose,
    ];
    return {
      ...baseIdle,
      layers,
      hipX: HOME_X - 16,
      hipY: HOME_Y + 4,
      torsoRoll: 0.14,
      headRoll: 0.22 + Math.sin(t * 2.4) * 0.04,
      headExpr: 'dizzy',
      uArmRollL: 1.85,
      fArmRollL: 0.65,
      uArmRollR: 1.9,
      fArmRollR: 0.6,
      dustStrength: Math.max(0, 1 - seg(t, 8.05, 8.55)),
    };
  }

  // After placing each layer, the next walk begins from the side he just placed it on (zero teleport/pass-through)
  if (t < 11.0) {
    return carryLayer(baseIdle, t, 9.6, 11.0, 1, SCATTER[1], HOME_X - 16, HOME_Y + 4);
  }
  if (t < 12.4) {
    return carryLayer(baseIdle, t, 11.0, 12.4, 2, SCATTER[2], STACK_X - 25, STACK_Y + 2);
  }
  if (t < 13.8) {
    return carryLayer(baseIdle, t, 12.4, 13.8, 3, SCATTER[3], STACK_X + 25, STACK_Y + 2);
  }
  if (t < 15.2) {
    return carryLayer(baseIdle, t, 13.8, 15.2, 4, SCATTER[4], STACK_X + 25, STACK_Y + 2);
  }

  const kBack = easeInOutCubic(seg(t, 15.2, 16.0));
  const waveIdx = t < 16.6 ? Math.floor(((t - 15.2) / 1.4) * 5) : pulseIdx;
  return {
    ...baseIdle,
    layers: makeStackedLayers(Math.min(4, Math.max(0, waveIdx)), 0, 0),
    hipX: lerp(STACK_X - 25, HOME_X, kBack),
    hipY: lerp(STACK_Y + 2, HOME_Y, kBack),
    uArmRollL: t < 16.2 ? lerp(0.25, -0.5, Math.sin(seg(t, 15.3, 16.2) * Math.PI)) : 1.44,
    fArmRollL: t < 16.2 ? lerp(0.15, -0.75, Math.sin(seg(t, 15.3, 16.2) * Math.PI)) : 1.15,
    showSparks: t < 16.4 ? Math.sin(seg(t, 15.2, 16.4) * Math.PI) : 0,
  };
}

export function renderSubstrateStory(t: number, ctx: SubstrateRenderContext) {
  const { stage, fx, light, isDark, activeLayer = null } = ctx;
  const assets = getAssets();
  const loopT = ((t % SUBSTRATE_STORY_DURATION) + SUBSTRATE_STORY_DURATION) % SUBSTRATE_STORY_DURATION;
  const p = computeState(loopT, activeLayer);

  const cam: DioramaCamera = {
    originX: 98 + p.shakeX,
    originY: 108 + p.shakeY,
    squash: 0.56,
    sceneYaw: -0.34,
  };

  stage.clearFull(0);
  fx.clear();

  const actors: SubActor[] = [];

  for (let i = 0; i < 5; i++) {
    const lp = p.layers[i];
    actors.push({
      vol: lp.lit ? assets.layersLit[i] : assets.layers[i],
      x: lp.x,
      y: lp.y,
      z: lp.z,
      yaw: lp.yaw,
      roll: lp.roll,
      partId: i + 1,
    });
  }

  const [shOffX, shOffZ] = rotY(0, 13.5, p.torsoRoll);
  const cosY = Math.cos(p.yaw);
  const sinY = Math.sin(p.yaw);
  const shX = p.hipX + shOffX * cosY;
  const shY = p.hipY + shOffX * sinY;
  const shZ = p.hipZ + shOffZ;
  const [neckOffX, neckOffZ] = rotY(0, 15.0, p.torsoRoll);
  const headX = p.hipX + neckOffX * cosY;
  const headY = p.hipY + neckOffX * sinY;
  const headZ = p.hipZ + neckOffZ;

  const sideX = -sinY;
  const sideY = cosY;

  const [fElX, fElZ] = rotY(10.0, 0, p.uArmRollR);
  actors.push({
    vol: assets.upperArm,
    x: shX - sideX * 7.5,
    y: shY - sideY * 7.5,
    z: shZ,
    yaw: p.yaw,
    roll: p.uArmRollR,
    partId: 10,
  });
  actors.push({
    vol: assets.foreArm,
    x: shX - sideX * 7.5 + fElX * cosY,
    y: shY - sideY * 7.5 + fElX * sinY,
    z: shZ + fElZ,
    yaw: p.yaw,
    roll: p.fArmRollR,
    partId: 11,
  });

  const [fKnX, fKnZ] = rotY(12.0, 0, p.thighRollR);
  actors.push({
    vol: assets.thigh,
    x: p.hipX - sideX * 4.2,
    y: p.hipY - sideY * 4.2,
    z: p.hipZ,
    yaw: p.yaw,
    roll: p.thighRollR,
    partId: 12,
  });
  actors.push({
    vol: assets.calfShoe,
    x: p.hipX - sideX * 4.2 + fKnX * cosY,
    y: p.hipY - sideY * 4.2 + fKnX * sinY,
    z: p.hipZ + fKnZ,
    yaw: p.yaw,
    roll: p.calfRollR,
    partId: 13,
  });

  actors.push({
    vol: assets.torso,
    x: p.hipX,
    y: p.hipY,
    z: p.hipZ,
    yaw: p.yaw,
    roll: p.torsoRoll,
    partId: 14,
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
    y: headY,
    z: headZ,
    yaw: p.yaw,
    roll: p.headRoll,
    partId: 15,
  });

  const [nKnX, nKnZ] = rotY(12.0, 0, p.thighRollL);
  actors.push({
    vol: assets.thigh,
    x: p.hipX + sideX * 4.2,
    y: p.hipY + sideY * 4.2,
    z: p.hipZ,
    yaw: p.yaw,
    roll: p.thighRollL,
    partId: 16,
  });
  actors.push({
    vol: assets.calfShoe,
    x: p.hipX + sideX * 4.2 + nKnX * cosY,
    y: p.hipY + sideY * 4.2 + nKnX * sinY,
    z: p.hipZ + nKnZ,
    yaw: p.yaw,
    roll: p.calfRollL,
    partId: 17,
  });

  const [nElX, nElZ] = rotY(10.0, 0, p.uArmRollL);
  actors.push({
    vol: assets.upperArm,
    x: shX + sideX * 7.5,
    y: shY + sideY * 7.5,
    z: shZ,
    yaw: p.yaw,
    roll: p.uArmRollL,
    partId: 18,
  });
  actors.push({
    vol: assets.foreArm,
    x: shX + sideX * 7.5 + nElX * cosY,
    y: shY + sideY * 7.5 + nElX * sinY,
    z: shZ + nElZ,
    yaw: p.yaw,
    roll: p.fArmRollL,
    partId: 19,
  });

  if (p.showThought > 0.05) {
    actors.push({
      vol: assets.thoughtBubble,
      x: headX,
      y: headY,
      z: headZ + 17 + Math.sin(loopT * 2.5) * 1.4 - (1 - p.showThought) * 5,
      partId: 20,
      castShadow: false,
    });
  }
  if (p.showAlert > 0.05) {
    actors.push({
      vol: assets.alertBubble,
      x: headX - 2,
      y: headY,
      z: headZ + 17 - (1 - p.showAlert) * 4,
      partId: 21,
      castShadow: false,
    });
  }
  if (p.showSparks > 0.05) {
    for (let i = 0; i < 2; i++) {
      const a = loopT * 2.4 + i * Math.PI;
      actors.push({
        vol: assets.sparkIcon,
        x: STACK_X + Math.cos(a) * 20,
        y: STACK_Y + Math.sin(a) * 16,
        z: 48 + Math.sin(a * 2) * 4 + (1 - p.showSparks) * 6,
        partId: 22 + i,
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
    for (const sc of SCATTER.slice(1)) {
      const sp = projectWorldPoint(cam, sc.x + (sc.x < STACK_X ? -12 : 12), sc.y - 10, 1.5);
      splatFxDiscZ(
        fx,
        stage,
        sp.x,
        sp.y,
        4.2 * (0.65 + 0.45 * p.dustStrength),
        p.dustStrength * 0.58,
        1,
        sp.depth + 32
      );
    }
    compositeFxZ(fx, stage, FX_RAMPS, { outlineCol });
  }
}
