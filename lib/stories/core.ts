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
  type Color3,
  type Light,
  type Mat3,
  type Stage,
  type Volume,
} from 'ply2d';
import { compositeFxZ, type FxBuffer } from 'ply2d/fx';

export type ProjectStoryId = 'once' | 'relay' | 'gloo' | 'dailylog' | 'devnotes' | 'racoon';

export interface StoryRenderContext {
  stage: Stage;
  fx: FxBuffer;
  light: Light;
  isDark: boolean;
}

export interface ProjectStoryDefinition {
  id: ProjectStoryId;
  width: number;
  height: number;
  duration: number;
  render: (t: number, ctx: StoryRenderContext) => void;
}

export interface StoryActor {
  vol: Volume;
  x: number;
  y: number;
  z?: number;
  yaw?: number;
  pitch?: number;
  roll?: number;
  partId: number;
  castShadow?: boolean;
  isFloor?: boolean;
}

export const STORY_W = 216;
export const STORY_H = 216;

export const PAL = {
  charcoal: [36, 38, 44] as Color3,
  slate: [58, 62, 74] as Color3,
  slateLight: [86, 92, 108] as Color3,
  graphite: [24, 26, 31] as Color3,
  bone: [228, 223, 212] as Color3,
  boneDark: [184, 177, 164] as Color3,
  paper: [244, 238, 224] as Color3,
  paperEdge: [204, 196, 180] as Color3,
  crimson: [164, 54, 64] as Color3,
  crimsonBright: [208, 76, 88] as Color3,
  crimsonDark: [112, 34, 42] as Color3,
  cobalt: [58, 96, 162] as Color3,
  cobaltBright: [94, 142, 218] as Color3,
  cobaltDark: [36, 62, 112] as Color3,
  steel: [158, 164, 174] as Color3,
  steelLight: [202, 208, 218] as Color3,
  glass: [112, 152, 208] as Color3,
  screenDark: [20, 26, 38] as Color3,
  brass: [198, 160, 92] as Color3,
  brassBright: [236, 202, 126] as Color3,
  wood: [134, 94, 64] as Color3,
  woodLight: [168, 122, 86] as Color3,
  woodDark: [88, 60, 42] as Color3,
  brick: [142, 82, 72] as Color3,
  brickLit: [166, 100, 88] as Color3,
  brickDark: [96, 54, 48] as Color3,
  mortar: [120, 70, 62] as Color3,
  asphalt: [56, 60, 72] as Color3,
  asphaltAlt: [48, 52, 62] as Color3,
  asphaltLine: [206, 200, 180] as Color3,
  sidewalk: [168, 166, 158] as Color3,
  sidewalkLight: [200, 198, 190] as Color3,
  sidewalkSeam: [142, 140, 132] as Color3,
  leaf: [72, 126, 86] as Color3,
  leafLit: [98, 156, 108] as Color3,
  leafDark: [44, 84, 58] as Color3,
  sage: [68, 148, 112] as Color3,
  sageBright: [98, 196, 152] as Color3,
  skin: [234, 190, 154] as Color3,
  skinShade: [198, 152, 118] as Color3,
  hairDark: [44, 34, 28] as Color3,
  hairMid: [76, 58, 46] as Color3,
  furGrey: [160, 164, 174] as Color3,
  furShade: [124, 128, 138] as Color3,
  furLight: [228, 230, 236] as Color3,
  furDark: [46, 48, 56] as Color3,
  warmGlow: [250, 226, 158] as Color3,
  sunset: [232, 134, 92] as Color3,
  cyanGlow: [154, 210, 250] as Color3,
  emeraldGlow: [108, 216, 152] as Color3,
  deskLight: [208, 202, 190] as Color3,
  deskSlate: [66, 70, 82] as Color3,
  pcb: [34, 68, 56] as Color3,
  white: [248, 246, 242] as Color3,
  gold: [244, 204, 88] as Color3,
} as const;

export const FX_RAMPS: Record<number, number[]> = {
  1: [packRgba(158, 152, 142), packRgba(196, 190, 178), packRgba(236, 231, 220)],
  2: [packRgba(62, 102, 172), packRgba(106, 156, 232), packRgba(200, 228, 255)],
  3: [packRgba(156, 52, 62), packRgba(214, 86, 98), packRgba(255, 194, 200)],
  4: [packRgba(184, 136, 62), packRgba(234, 190, 98), packRgba(255, 244, 200)],
  5: [packRgba(52, 138, 96), packRgba(96, 200, 144), packRgba(204, 250, 220)],
};

export function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function seg(t: number, t0: number, t1: number): number {
  if (t1 <= t0) return t >= t1 ? 1 : 0;
  return clamp01((t - t0) / (t1 - t0));
}

export function easeOutCubic(t: number): number {
  const k = 1 - clamp01(t);
  return 1 - k * k * k;
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

export function smoothAngleLerp(from: number, to: number, t: number): number {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return from + diff * clamp01(t);
}

export interface DioramaCamera {
  originX: number;
  originY: number;
  squash: number;
  sceneYaw: number;
}

export function projectWorldPoint(
  cam: DioramaCamera,
  lx: number,
  ly: number,
  lz: number
): { x: number; y: number; depth: number } {
  const cos = Math.cos(cam.sceneYaw);
  const sin = Math.sin(cam.sceneYaw);
  const wx = lx * cos - ly * sin;
  const wy = lx * sin + ly * cos;
  const elev = Math.asin(Math.max(0.2, Math.min(1, cam.squash)));
  return {
    x: cam.originX + wx,
    y: cam.originY + wy * cam.squash - lz,
    depth: wy * Math.cos(elev) + lz * Math.sin(elev),
  };
}

interface PlacedActor {
  actor: StoryActor;
  M: Mat3;
  bx: number;
  by: number;
  bz: number;
}

function placeActor(cam: DioramaCamera, actor: StoryActor): PlacedActor {
  const cos = Math.cos(cam.sceneYaw);
  const sin = Math.sin(cam.sceneYaw);
  const wx = actor.x * cos - actor.y * sin;
  const wy = actor.x * sin + actor.y * cos;
  const wz = actor.z ?? 0;
  const yaw = (actor.yaw ?? 0) + cam.sceneYaw;
  const M = rotZXY(yaw, actor.pitch ?? 0, actor.roll ?? 0);
  const [px, py, pz] = actor.vol.pivot;
  const bx = wx - (M[0] * px + M[1] * py + M[2] * pz);
  const by = wy - (M[3] * px + M[4] * py + M[5] * pz);
  const bz = wz - (M[6] * px + M[7] * py + M[8] * pz);
  return { actor, M, bx, by, bz };
}

function darkenPacked(col: number, factor: number): number {
  const r = Math.round((col & 255) * factor);
  const g = Math.round(((col >>> 8) & 255) * factor);
  const b = Math.round(((col >>> 16) & 255) * factor);
  const a = col >>> 24;
  return ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
}

function drawFloorShadows(
  stage: Stage,
  placed: PlacedActor[],
  cam: DioramaCamera,
  floorIds: Set<number>,
  isDark: boolean,
  shadowMinY?: number
) {
  const { aw, ah, buf32, idBuf, shBuf } = stage;
  shBuf.fill(0);
  const shiftX = 0.34;
  const shiftY = 0.21;

  let sMinX = aw;
  let sMinY = ah;
  let sMaxX = -1;
  let sMaxY = -1;

  for (let i = 0; i < placed.length; i++) {
    const item = placed[i];
    const { actor, M, bx, by, bz } = item;
    if (actor.isFloor || actor.castShadow === false) continue;
    const { vol } = actor;
    const surf = vol.surf;
    const stride = surf.count > 4500 ? 2 : 1;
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
        const val = wz < 14 ? 2 : 1;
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
  const nearFactor = isDark ? 0.56 : 0.70;
  const farFactor = isDark ? 0.76 : 0.85;

  for (let py = sMinY; py <= sMaxY; py++) {
    const row = py * aw;
    const bRow = (py & 3) << 2;
    for (let px = sMinX; px <= sMaxX; px++) {
      const idx = row + px;
      const v = shBuf[idx];
      if (!v) continue;
      if (BAYER4[bRow | (px & 3)] >= (v === 2 ? 12 : 7)) continue;
      const pid = idBuf[idx] >> 7;
      const onFloorVol = pid > 0 && floorIds.has(pid);
      const onPaintedGround = pid === 0 && shadowMinY !== undefined && py >= shadowMinY;
      if (onFloorVol || onPaintedGround) {
        buf32[idx] = darkenPacked(buf32[idx], v === 2 ? nearFactor : farFactor);
      }
    }
  }
}

export interface RenderDioramaOptions {
  backdrop?: () => void;
  shadowMinY?: number;
  afterOutlines?: () => void;
}

export function renderDiorama(
  ctx: StoryRenderContext,
  cam: DioramaCamera,
  actors: StoryActor[],
  afterOutlinesOrOpts?: (() => void) | RenderDioramaOptions
) {
  const { stage, fx, light, isDark } = ctx;
  const opts: RenderDioramaOptions =
    typeof afterOutlinesOrOpts === 'function'
      ? { afterOutlines: afterOutlinesOrOpts }
      : (afterOutlinesOrOpts ?? {});

  stage.clearFull(0);
  fx.clear();

  if (opts.backdrop) {
    opts.backdrop();
  }

  const placed = actors.map((actor) => placeActor(cam, actor));
  const floorIds = new Set<number>();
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
    if (!item.actor.isFloor) continue;
    floorIds.add(item.actor.partId);
    drawVolumeInverse(
      stage,
      item.actor.vol,
      { M: item.M, bx: item.bx, by: item.by, bz: item.bz, partId: item.actor.partId },
      drawCtx
    );
  }

  drawFloorShadows(stage, placed, cam, floorIds, isDark, opts.shadowMinY);

  for (let i = 0; i < placed.length; i++) {
    const item = placed[i];
    if (item.actor.isFloor) continue;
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

  if (opts.afterOutlines) {
    opts.afterOutlines();
    compositeFxZ(fx, stage, FX_RAMPS, { outlineCol });
  }
}

// Fast pixel-art environment painters (write directly into stage.buf32, leaving idBuf = 0)
export function bgRect(stage: Stage, x0: number, y0: number, x1: number, y1: number, col: Color3) {
  const { aw, ah, buf32 } = stage;
  const px0 = Math.max(0, Math.floor(x0));
  const py0 = Math.max(0, Math.floor(y0));
  const px1 = Math.min(aw - 1, Math.floor(x1));
  const py1 = Math.min(ah - 1, Math.floor(y1));
  const p = packRgba(col[0], col[1], col[2], 255);
  for (let y = py0; y <= py1; y++) {
    const row = y * aw;
    for (let x = px0; x <= px1; x++) buf32[row + x] = p;
  }
}

export function bgGradV(
  stage: Stage,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stops: Color3[]
) {
  const { aw, ah, buf32 } = stage;
  const px0 = Math.max(0, Math.floor(x0));
  const py0 = Math.max(0, Math.floor(y0));
  const px1 = Math.min(aw - 1, Math.floor(x1));
  const py1 = Math.min(ah - 1, Math.floor(y1));
  const span = Math.max(1, y1 - y0);
  const segs = stops.length - 1;
  for (let y = py0; y <= py1; y++) {
    const t = clamp01((y - y0) / span) * segs;
    const si = Math.min(segs - 1, Math.floor(t));
    const local = t - si;
    const cA = packRgba(stops[si][0], stops[si][1], stops[si][2], 255);
    const cB = packRgba(stops[si + 1][0], stops[si + 1][1], stops[si + 1][2], 255);
    const row = y * aw;
    const bRow = (y & 3) << 2;
    const thresh = local * 16;
    for (let x = px0; x <= px1; x++) {
      buf32[row + x] = BAYER4[bRow | (x & 3)] < thresh ? cB : cA;
    }
  }
}

export function bgBlendRect(
  stage: Stage,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  col: Color3,
  alpha: number
) {
  const { aw, ah, buf32 } = stage;
  const px0 = Math.max(0, Math.floor(x0));
  const py0 = Math.max(0, Math.floor(y0));
  const px1 = Math.min(aw - 1, Math.floor(x1));
  const py1 = Math.min(ah - 1, Math.floor(y1));
  const inv = 1 - alpha;
  for (let y = py0; y <= py1; y++) {
    const row = y * aw;
    for (let x = px0; x <= px1; x++) {
      const prev = buf32[row + x];
      const r = Math.min(255, Math.round((prev & 255) * inv + col[0] * alpha));
      const g = Math.min(255, Math.round(((prev >>> 8) & 255) * inv + col[1] * alpha));
      const b = Math.min(255, Math.round(((prev >>> 16) & 255) * inv + col[2] * alpha));
      buf32[row + x] = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
    }
  }
}

export function bgGlowRadial(
  stage: Stage,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  col: Color3,
  strength: number
) {
  const { aw, ah, buf32 } = stage;
  const px0 = Math.max(0, Math.floor(cx - rx));
  const py0 = Math.max(0, Math.floor(cy - ry));
  const px1 = Math.min(aw - 1, Math.ceil(cx + rx));
  const py1 = Math.min(ah - 1, Math.ceil(cy + ry));
  for (let y = py0; y <= py1; y++) {
    const ny = (y - cy) / ry;
    const row = y * aw;
    const bRow = (y & 3) << 2;
    for (let x = px0; x <= px1; x++) {
      const nx = (x - cx) / rx;
      const d = Math.sqrt(nx * nx + ny * ny);
      if (d >= 1) continue;
      const fall = (1 - d) * (1 - d);
      if (BAYER4[bRow | (x & 3)] < fall * 16) {
        const a = strength * (0.45 + 0.55 * fall);
        const inv = 1 - a;
        const prev = buf32[row + x];
        const r = Math.min(255, Math.round((prev & 255) * inv + col[0] * a));
        const g = Math.min(255, Math.round(((prev >>> 8) & 255) * inv + col[1] * a));
        const b = Math.min(255, Math.round(((prev >>> 16) & 255) * inv + col[2] * a));
        buf32[row + x] = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
      }
    }
  }
}

export function bgEllipse(
  stage: Stage,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  col: Color3,
  clip?: [number, number, number, number]
) {
  const { aw, ah, buf32 } = stage;
  const p = packRgba(col[0], col[1], col[2], 255);
  const c0x = clip ? Math.max(0, clip[0]) : 0;
  const c0y = clip ? Math.max(0, clip[1]) : 0;
  const c1x = clip ? Math.min(aw - 1, clip[2]) : aw - 1;
  const c1y = clip ? Math.min(ah - 1, clip[3]) : ah - 1;
  const px0 = Math.max(c0x, Math.floor(cx - rx));
  const py0 = Math.max(c0y, Math.floor(cy - ry));
  const px1 = Math.min(c1x, Math.ceil(cx + rx));
  const py1 = Math.min(c1y, Math.ceil(cy + ry));
  for (let y = py0; y <= py1; y++) {
    const ny = (y - cy) / ry;
    const row = y * aw;
    for (let x = px0; x <= px1; x++) {
      const nx = (x - cx) / rx;
      if (nx * nx + ny * ny <= 1) buf32[row + x] = p;
    }
  }
}

export function bgCloud(
  stage: Stage,
  cx: number,
  cy: number,
  w: number,
  col: Color3,
  shade: Color3
) {
  bgEllipse(stage, cx, cy + 2, w * 0.5, 5, shade);
  bgEllipse(stage, cx - w * 0.25, cy, w * 0.28, 5, col);
  bgEllipse(stage, cx + w * 0.22, cy + 1, w * 0.26, 4.5, col);
  bgEllipse(stage, cx, cy - 2, w * 0.3, 6, col);
  bgRect(stage, cx - w * 0.42, cy + 1, cx + w * 0.42, cy + 4, col);
  bgRect(stage, cx - w * 0.4, cy + 4, cx + w * 0.4, cy + 5, shade);
}

export function bgStar(stage: Stage, x: number, y: number, col: Color3, plus = false) {
  const { aw, ah, buf32 } = stage;
  const p = packRgba(col[0], col[1], col[2], 255);
  const set = (px: number, py: number) => {
    if (px >= 0 && px < aw && py >= 0 && py < ah) buf32[py * aw + px] = p;
  };
  set(x, y);
  if (plus) {
    set(x - 1, y);
    set(x + 1, y);
    set(x, y - 1);
    set(x, y + 1);
  }
}

export function bgLightCone(
  stage: Stage,
  tx: number,
  ty: number,
  halfBot: number,
  by: number,
  col: Color3,
  strength: number
) {
  const { aw, ah, buf32 } = stage;
  const py0 = Math.max(0, Math.floor(ty));
  const py1 = Math.min(ah - 1, Math.floor(by));
  const h = Math.max(1, by - ty);
  for (let y = py0; y <= py1; y++) {
    const k = (y - ty) / h;
    const hw = 2 + halfBot * k;
    const px0 = Math.max(0, Math.floor(tx - hw));
    const px1 = Math.min(aw - 1, Math.ceil(tx + hw));
    const row = y * aw;
    const bRow = (y & 3) << 2;
    const vFade = (1 - k * 0.65) * strength;
    for (let x = px0; x <= px1; x++) {
      const edge = 1 - Math.abs(x - tx) / Math.max(1, hw);
      const density = vFade * edge * 18;
      if (BAYER4[bRow | (x & 3)] < density) {
        const a = strength * 0.55 * (0.4 + 0.6 * edge);
        const inv = 1 - a;
        const prev = buf32[row + x];
        const r = Math.min(255, Math.round((prev & 255) * inv + col[0] * a));
        const g = Math.min(255, Math.round(((prev >>> 8) & 255) * inv + col[1] * a));
        const b = Math.min(255, Math.round(((prev >>> 16) & 255) * inv + col[2] * a));
        buf32[row + x] = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
      }
    }
  }
}

export function bgMoon(stage: Stage, cx: number, cy: number, r: number, col: Color3, skyCol: Color3) {
  bgEllipse(stage, cx, cy, r, r, col);
  bgEllipse(stage, cx + r * 0.42, cy - r * 0.22, r * 0.85, r * 0.85, skyCol);
}

export type HumanPose = 'stand' | 'walkA' | 'walkB' | 'reach' | 'read' | 'sit';

export interface HumanStyle {
  jacket: Color3;
  jacketShade: Color3;
  pants: Color3;
  hair: Color3;
  hairHighlight?: Color3;
  skin?: Color3;
  shoes?: Color3;
  tie?: Color3;
}

export function buildHumanVolume(pose: HumanPose, style: HumanStyle, name: string): Volume {
  const skin = style.skin ?? PAL.skin;
  const shoes = style.shoes ?? PAL.graphite;
  const hairHi = style.hairHighlight ?? style.hair;
  const v = createVolume(24, 24, 44, { name });

  v.fillBox(10, 10, 27, 13, 13, 29, skin, MAT_MATTE);

  v.fillBox(6, 7, 29, 17, 16, 39, skin, MAT_MATTE);
  v.clear(6, 7, 39).clear(17, 7, 39).clear(6, 16, 39).clear(17, 16, 39);
  v.clear(6, 7, 29).clear(17, 7, 29).clear(6, 16, 29).clear(17, 16, 29);
  v.fillBox(5, 11, 32, 5, 12, 34, PAL.skinShade, MAT_MATTE);
  v.fillBox(18, 11, 32, 18, 12, 34, PAL.skinShade, MAT_MATTE);
  v.fillBox(6, 6, 36, 17, 16, 41, style.hair, MAT_MATTE);
  v.fillBox(7, 7, 41, 16, 15, 42, hairHi, MAT_MATTE);
  v.fillBox(6, 6, 30, 17, 8, 36, style.hair, MAT_MATTE);
  v.fillBox(6, 8, 33, 6, 13, 37, style.hair, MAT_MATTE);
  v.fillBox(17, 8, 33, 17, 13, 37, style.hair, MAT_MATTE);
  v.fillBox(7, 16, 37, 13, 16, 38, hairHi, MAT_MATTE);
  v.fillBox(6, 16, 36, 8, 16, 37, style.hair, MAT_MATTE);
  v.clear(6, 6, 41).clear(17, 6, 41).clear(6, 16, 41).clear(17, 16, 41);

  v.fillBox(8, 16, 35, 10, 16, 35, style.hair, MAT_MATTE);
  v.fillBox(13, 16, 35, 15, 16, 35, style.hair, MAT_MATTE);
  v.fillBox(8, 16, 32, 9, 16, 34, PAL.graphite, MAT_MATTE);
  v.set(8, 16, 34, PAL.white, MAT_MATTE);
  v.fillBox(14, 16, 32, 15, 16, 34, PAL.graphite, MAT_MATTE);
  v.set(14, 16, 34, PAL.white, MAT_MATTE);
  v.fillBox(11, 17, 32, 12, 17, 32, PAL.skinShade, MAT_MATTE);
  v.fillBox(10, 16, 30, 13, 16, 30, PAL.skinShade, MAT_MATTE);

  v.fillBox(6, 8, 15, 17, 15, 27, style.jacket, MAT_SATIN);
  v.fillBox(6, 8, 14, 17, 15, 15, PAL.charcoal, MAT_MATTE);
  v.fillBox(11, 15, 14, 12, 15, 15, PAL.brass, MAT_CHROME);
  v.fillBox(9, 15, 26, 14, 15, 27, PAL.paper, MAT_MATTE);
  v.fillBox(10, 15, 23, 13, 15, 26, PAL.paper, MAT_MATTE);
  v.fillBox(8, 15, 21, 9, 15, 26, style.jacketShade, MAT_MATTE);
  v.fillBox(14, 15, 21, 15, 15, 26, style.jacketShade, MAT_MATTE);
  if (style.tie) {
    v.fillBox(11, 15, 17, 12, 15, 25, style.tie, MAT_SATIN);
  }
  v.fillBox(14, 15, 22, 16, 15, 22, style.jacketShade, MAT_MATTE);

  const drawLeg = (x0: number, y0: number, x1: number, y1: number, footOffY: number) => {
    v.fillBox(x0, y0, 3, x1, y1, 13, style.pants, MAT_MATTE);
    v.fillBox(x0, y0 + footOffY, 1, x1, y1 + footOffY + 2, 3, shoes, MAT_MATTE);
    v.fillBox(x0, y0 + footOffY, 0, x1, y1 + footOffY + 2, 0, PAL.boneDark, MAT_MATTE);
  };

  if (pose === 'walkA') {
    drawLeg(6, 12, 10, 16, 2);
    drawLeg(13, 6, 17, 10, -1);
    v.fillBox(2, 6, 17, 5, 11, 26, style.jacketShade, MAT_MATTE);
    v.fillBox(2, 6, 16, 5, 10, 16, PAL.paper, MAT_MATTE);
    v.fillBox(2, 6, 14, 5, 9, 15, skin, MAT_MATTE);
    v.fillBox(18, 11, 17, 21, 16, 26, style.jacket, MAT_SATIN);
    v.fillBox(18, 12, 16, 21, 16, 16, PAL.paper, MAT_MATTE);
    v.fillBox(18, 13, 14, 21, 16, 15, skin, MAT_MATTE);
  } else if (pose === 'walkB') {
    drawLeg(6, 6, 10, 10, -1);
    drawLeg(13, 12, 17, 16, 2);
    v.fillBox(2, 11, 17, 5, 16, 26, style.jacket, MAT_SATIN);
    v.fillBox(2, 12, 16, 5, 16, 16, PAL.paper, MAT_MATTE);
    v.fillBox(2, 13, 14, 5, 16, 15, skin, MAT_MATTE);
    v.fillBox(18, 6, 17, 21, 11, 26, style.jacketShade, MAT_MATTE);
    v.fillBox(18, 6, 16, 21, 10, 16, PAL.paper, MAT_MATTE);
    v.fillBox(18, 6, 14, 21, 9, 15, skin, MAT_MATTE);
  } else if (pose === 'reach') {
    drawLeg(6, 9, 10, 13, 0);
    drawLeg(13, 9, 17, 13, 0);
    v.fillBox(2, 10, 15, 5, 13, 26, style.jacketShade, MAT_MATTE);
    v.fillBox(2, 10, 13, 5, 13, 14, skin, MAT_MATTE);
    v.fillBox(18, 12, 21, 21, 20, 25, style.jacket, MAT_SATIN);
    v.fillBox(18, 20, 21, 21, 20, 24, PAL.paper, MAT_MATTE);
    v.fillBox(18, 21, 21, 21, 23, 24, skin, MAT_MATTE);
  } else if (pose === 'read') {
    drawLeg(6, 9, 10, 13, 0);
    drawLeg(13, 9, 17, 13, 0);
    v.fillBox(2, 12, 19, 5, 19, 25, style.jacket, MAT_SATIN);
    v.fillBox(18, 12, 19, 21, 19, 25, style.jacket, MAT_SATIN);
    v.fillBox(3, 19, 19, 6, 22, 22, skin, MAT_MATTE);
    v.fillBox(17, 19, 19, 20, 22, 22, skin, MAT_MATTE);
  } else if (pose === 'sit') {
    v.fillBox(6, 10, 8, 10, 18, 13, style.pants, MAT_MATTE);
    v.fillBox(13, 10, 8, 17, 18, 13, style.pants, MAT_MATTE);
    v.fillBox(6, 16, 2, 10, 19, 9, style.pants, MAT_MATTE);
    v.fillBox(13, 16, 2, 17, 19, 9, style.pants, MAT_MATTE);
    v.fillBox(6, 16, 0, 10, 21, 2, shoes, MAT_MATTE);
    v.fillBox(13, 16, 0, 17, 21, 2, shoes, MAT_MATTE);
    v.fillBox(2, 10, 14, 5, 14, 26, style.jacket, MAT_SATIN);
    v.fillBox(18, 10, 14, 21, 14, 26, style.jacket, MAT_SATIN);
    v.fillBox(2, 12, 13, 5, 14, 14, skin, MAT_MATTE);
    v.fillBox(18, 12, 13, 21, 14, 14, skin, MAT_MATTE);
  } else {
    drawLeg(6, 9, 10, 13, 0);
    drawLeg(13, 9, 17, 13, 0);
    v.fillBox(2, 9, 15, 5, 13, 26, style.jacket, MAT_SATIN);
    v.fillBox(2, 9, 14, 5, 13, 14, PAL.paper, MAT_MATTE);
    v.fillBox(2, 10, 12, 5, 13, 13, skin, MAT_MATTE);
    v.fillBox(18, 9, 15, 21, 13, 26, style.jacket, MAT_SATIN);
    v.fillBox(18, 9, 14, 21, 13, 14, PAL.paper, MAT_MATTE);
    v.fillBox(18, 10, 12, 21, 13, 13, skin, MAT_MATTE);
  }

  return v.build({ normals: true, name, pivot: [11.5, 11.5, 0] });
}

export function buildSpeechBubbleVolume(
  dotStyle: 'talk' | 'prompt' | 'check' | 'ai',
  accent: Color3,
  name: string
): Volume {
  const v = createVolume(28, 6, 20, { name });
  v.fillBox(2, 2, 4, 25, 4, 17, PAL.white, MAT_SATIN, true);
  v.fillBox(4, 2, 3, 23, 4, 18, PAL.white, MAT_SATIN, true);
  v.clear(2, 2, 17).clear(2, 4, 17).clear(25, 2, 17).clear(25, 4, 17);
  v.clear(2, 2, 4).clear(2, 4, 4).clear(25, 2, 4).clear(25, 4, 4);
  v.fillBox(9, 2, 2, 12, 4, 3, PAL.white, MAT_SATIN, true);
  v.fillBox(8, 2, 1, 10, 4, 1, PAL.white, MAT_SATIN, true);
  v.fillBox(7, 2, 0, 8, 4, 0, PAL.white, MAT_SATIN, true);

  if (dotStyle === 'talk') {
    v.fillBox(6, 4, 9, 9, 4, 12, accent, MAT_SATIN, true);
    v.fillBox(12, 4, 9, 15, 4, 12, PAL.crimsonBright, MAT_SATIN, true);
    v.fillBox(18, 4, 9, 21, 4, 12, accent, MAT_SATIN, true);
  } else if (dotStyle === 'prompt') {
    v.fillBox(6, 4, 13, 7, 4, 14, PAL.cobaltBright, MAT_SATIN, true);
    v.fillBox(8, 4, 11, 9, 4, 12, PAL.cobaltBright, MAT_SATIN, true);
    v.fillBox(10, 4, 9, 11, 4, 10, PAL.cobaltBright, MAT_SATIN, true);
    v.fillBox(8, 4, 7, 9, 4, 8, PAL.cobaltBright, MAT_SATIN, true);
    v.fillBox(6, 4, 5, 7, 4, 6, PAL.cobaltBright, MAT_SATIN, true);
    v.fillBox(14, 4, 6, 21, 4, 7, PAL.charcoal, MAT_MATTE);
  } else if (dotStyle === 'check') {
    v.fillBox(7, 4, 9, 9, 4, 11, PAL.emeraldGlow, MAT_SATIN, true);
    v.fillBox(9, 4, 7, 11, 4, 9, PAL.emeraldGlow, MAT_SATIN, true);
    v.fillBox(11, 4, 6, 13, 4, 8, PAL.emeraldGlow, MAT_SATIN, true);
    v.fillBox(13, 4, 8, 15, 4, 10, PAL.emeraldGlow, MAT_SATIN, true);
    v.fillBox(15, 4, 10, 17, 4, 12, PAL.emeraldGlow, MAT_SATIN, true);
    v.fillBox(17, 4, 12, 19, 4, 14, PAL.emeraldGlow, MAT_SATIN, true);
    v.fillBox(19, 4, 14, 21, 4, 15, PAL.emeraldGlow, MAT_SATIN, true);
  } else {
    v.fillBox(13, 4, 5, 14, 4, 16, accent, MAT_SATIN, true);
    v.fillBox(8, 4, 10, 19, 4, 11, accent, MAT_SATIN, true);
    v.fillBox(11, 4, 8, 16, 4, 13, accent, MAT_SATIN, true);
    v.fillBox(13, 4, 10, 14, 4, 11, PAL.warmGlow, MAT_SATIN, true);
  }

  return v.build({ normals: true, name, pivot: [13.5, 3, 0] });
}

export function buildRpgIcon(kind: 'heart' | 'energy' | 'coin', name: string): Volume {
  const v = createVolume(11, 4, 11, { name });
  if (kind === 'heart') {
    v.fillBox(1, 1, 6, 4, 2, 9, PAL.crimsonBright, MAT_SATIN, true);
    v.fillBox(6, 1, 6, 9, 2, 9, PAL.crimsonBright, MAT_SATIN, true);
    v.clear(1, 1, 9).clear(1, 2, 9).clear(9, 1, 9).clear(9, 2, 9);
    v.fillBox(2, 1, 4, 8, 2, 7, PAL.crimsonBright, MAT_SATIN, true);
    v.fillBox(3, 1, 2, 7, 2, 4, PAL.crimson, MAT_SATIN, true);
    v.fillBox(4, 1, 1, 6, 2, 2, PAL.crimson, MAT_SATIN, true);
    v.set(5, 2, 0, PAL.crimsonDark, MAT_MATTE);
    v.set(2, 2, 8, PAL.white, MAT_SATIN, true);
  } else if (kind === 'energy') {
    v.fillBox(5, 1, 8, 8, 2, 10, PAL.cobaltBright, MAT_SATIN, true);
    v.fillBox(3, 1, 6, 7, 2, 8, PAL.cyanGlow, MAT_SATIN, true);
    v.fillBox(2, 1, 5, 8, 2, 6, PAL.cobaltBright, MAT_SATIN, true);
    v.fillBox(4, 1, 3, 7, 2, 5, PAL.cyanGlow, MAT_SATIN, true);
    v.fillBox(2, 1, 1, 5, 2, 3, PAL.cobaltBright, MAT_SATIN, true);
    v.set(3, 2, 0, PAL.white, MAT_SATIN, true);
  } else {
    v.fillBox(2, 1, 2, 8, 2, 8, PAL.gold, MAT_CHROME, true);
    v.clear(2, 1, 2).clear(2, 2, 2).clear(8, 1, 2).clear(8, 2, 2);
    v.clear(2, 1, 8).clear(2, 2, 8).clear(8, 1, 8).clear(8, 2, 8);
    v.fillBox(4, 2, 4, 6, 2, 6, PAL.warmGlow, MAT_CHROME, true);
    v.set(5, 2, 5, PAL.brass, MAT_CHROME);
  }
  return v.build({ normals: true, name, pivot: [5, 1.5, 0] });
}

export { MAT_CHROME, MAT_GLASS, MAT_MATTE, MAT_SATIN };
