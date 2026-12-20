export type GamePhase = 'idle' | 'cutscene' | 'playing' | 'gameover';

export interface HudSnapshot {
  phase: GamePhase;
  score: number;
  bestScore: number;
  hull: number;
  maxHull: number;
  combo: number;
  comboMult: number;
  cleared: number;
  maxCombo: number;
  newBestReached: boolean;
}

export interface Palette {
  isDark: boolean;
  skyTop: string;
  skyMid: string;
  skyLow: string;
  horizonGlow: string;
  starDim: string;
  starMid: string;
  starBright: string;
  starTint: string;
  groundTop: string;
  groundMain: string;
  groundDeep: string;
  groundPebble: string;
  buildingFar: string;
  buildingNear: string;
  windowLit: string;
  windowBlue: string;
  pad: string;
  padShade: string;
  padStripe: string;
  rocketHull: string;
  rocketShade: string;
  rocketOutline: string;
  rocketWindow: string;
  rocketWindowHighlight: string;
  crimson: string;
  crimsonBright: string;
  crimsonDark: string;
  flameCore: string;
  flameTip: string;
  cobalt: string;
  cobaltBright: string;
  cobaltDark: string;
  smokeLight: string;
  smokeDark: string;
  flash: string;
  bugShell: string;
  bugShade: string;
  packetShell: string;
  packetShade: string;
  slabShell: string;
  slabShade: string;
  slabPin: string;
  crack: string;
  personSkin: string;
  personCoats: string[];
  personLegs: string;
  popupText: string;
  popupAccent: string;
  popupBest: string;
}

const DARK_PALETTE: Palette = {
  isDark: true,
  skyTop: '#09090b',
  skyMid: '#0b0c10',
  skyLow: '#11131a',
  horizonGlow: '#1c2030',
  starDim: '#3f3f46',
  starMid: '#71717a',
  starBright: '#e4e4e7',
  starTint: '#527ED1',
  groundTop: '#2e2e34',
  groundMain: '#18181b',
  groundDeep: '#101013',
  groundPebble: '#3b3b42',
  buildingFar: '#121319',
  buildingNear: '#191b22',
  windowLit: '#c9a96e',
  windowBlue: '#527ED1',
  pad: '#3f3f46',
  padShade: '#27272a',
  padStripe: '#C94D59',
  rocketHull: '#e4e4e7',
  rocketShade: '#a1a1aa',
  rocketOutline: '#09090b',
  rocketWindow: '#527ED1',
  rocketWindowHighlight: '#93c5fd',
  crimson: '#C94D59',
  crimsonBright: '#df6c77',
  crimsonDark: '#76262E',
  flameCore: '#fef08a',
  flameTip: '#C94D59',
  cobalt: '#527ED1',
  cobaltBright: '#85a9ec',
  cobaltDark: '#233D70',
  smokeLight: '#71717a',
  smokeDark: '#3f3f46',
  flash: '#fafafa',
  bugShell: '#d4d4d8',
  bugShade: '#71717a',
  packetShell: '#a1a1aa',
  packetShade: '#52525b',
  slabShell: '#7f8491',
  slabShade: '#3d414d',
  slabPin: '#d4d4d8',
  crack: '#09090b',
  personSkin: '#e4d5bd',
  personCoats: ['#d4d4d8', '#C94D59', '#527ED1', '#8b8b96'],
  personLegs: '#52525b',
  popupText: '#e4e4e7',
  popupAccent: '#85a9ec',
  popupBest: '#ecca7e',
};

const LIGHT_PALETTE: Palette = {
  isDark: false,
  skyTop: '#161f31',
  skyMid: '#21304b',
  skyLow: '#344c78',
  horizonGlow: '#6e81a3',
  starDim: '#5b6f93',
  starMid: '#9eb0ce',
  starBright: '#f6f0dc',
  starTint: '#9ebcf0',
  groundTop: '#8f846e',
  groundMain: '#dfd6be',
  groundDeep: '#cbc0a4',
  groundPebble: '#b8ac90',
  buildingFar: '#273550',
  buildingNear: '#32425e',
  windowLit: '#ecca7e',
  windowBlue: '#84a6e6',
  pad: '#6c624e',
  padShade: '#4a4234',
  padStripe: '#B8525C',
  rocketHull: '#f6f0dc',
  rocketShade: '#c6bca4',
  rocketOutline: '#1c2331',
  rocketWindow: '#4668A8',
  rocketWindowHighlight: '#a5c0f0',
  crimson: '#B8525C',
  crimsonBright: '#d6747d',
  crimsonDark: '#7a2f37',
  flameCore: '#fef3c7',
  flameTip: '#CB6972',
  cobalt: '#5E80C0',
  cobaltBright: '#9cb8ea',
  cobaltDark: '#2f4b80',
  smokeLight: '#e8e0ca',
  smokeDark: '#9a8f78',
  flash: '#fdf9ec',
  bugShell: '#ece5d0',
  bugShade: '#8a826f',
  packetShell: '#cfc6b0',
  packetShade: '#696254',
  slabShell: '#a4a094',
  slabShade: '#53514a',
  slabPin: '#ece5d0',
  crack: '#161f31',
  personSkin: '#d9c4a4',
  personCoats: ['#272219', '#9E3F48', '#36548E', '#5c523e'],
  personLegs: '#3d3528',
  popupText: '#f6f0dc',
  popupAccent: '#9cb8ea',
  popupBest: '#fde68a',
};

export const PIXEL_SIZE = 4;
export const RAIL_BLEED_COLS = 8;
const MAX_HULL = 3;
const GROUND_HEIGHT = 24;
const ROCKET_GAME_BOTTOM_OFFSET = 20;
const ROCKET_W = 11;
const ROCKET_H = 17;
const FIRE_INTERVAL = 0.215;
const INVULN_DURATION = 1.4;
const CUTSCENE_DURATION = 2.7;
const STRIKE_WARNING_DURATION = 0.78;
const STRIKE_W = 7;
const STRIKE_H = 14;
const STRIKE_SPEED = 210;
const CAMP_BAND_PX = 10;
const CAMP_TRIGGER_SEC = 2.2;

const ROCKET_SPRITE = [
  '.....O.....',
  '....ORO....',
  '....ORO....',
  '...OHSHO...',
  '...OHSHO...',
  '...ORBRO...',
  '..OOHWCSO..',
  '..OOHSSSO..',
  '..OOHSSSO..',
  '..OOHSSSO..',
  '.OORHSSROO.',
  '.OROHSSORO.',
  'ORROHSSORRO',
  'OR.OSSSSO.R',
  'O..O.OO.O..',
  '....OSS....',
  '....O..O...',
];

const BITMAP_FONT: Record<string, string[]> = {
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '001', '010', '010'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
  '+': ['000', '010', '111', '010', '000'],
  'X': ['101', '101', '010', '101', '101'],
  'N': ['101', '111', '111', '101', '101'],
  'E': ['111', '100', '110', '100', '111'],
  'W': ['101', '101', '111', '111', '101'],
  'B': ['110', '101', '110', '101', '110'],
  'S': ['111', '100', '111', '001', '111'],
  'T': ['111', '010', '010', '010', '010'],
  ' ': ['000', '000', '000', '000', '000'],
};

interface Star {
  rx: number;
  y: number;
  speed: number;
  size: 1 | 2;
  tier: 0 | 1 | 2 | 3;
  phase: number;
}

interface Building {
  dx: number;
  w: number;
  h: number;
  layer: 0 | 1;
  antenna: boolean;
  windows: Array<{ ox: number; oy: number; blue: boolean; blink: boolean }>;
}

interface GroundPebble {
  dx: number;
  oy: number;
  w: number;
}

interface Person {
  dx: number;
  dir: 1 | -1;
  speed: number;
  pauseTimer: number;
  walkPhase: number;
  coatIdx: number;
  panic: boolean;
  alertTimer: number;
}

interface CutsceneMeteor {
  dxStart: number;
  yStart: number;
  dxTarget: number;
  spawnAt: number;
  duration: number;
  impacted: boolean;
  tier: 1 | 2 | 3;
}

interface Bullet {
  x: number;
  y: number;
  vy: number;
}

type DebrisTier = 1 | 2 | 3;

interface Debris {
  id: number;
  tier: DebrisTier;
  isShard?: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
  vy: number;
  vx: number;
  hp: number;
  maxHp: number;
  flash: number;
  wobblePhase: number;
  points: number;
}

interface LaneStrike {
  x: number;
  y: number;
  warnLeft: number;
  active: boolean;
  flash: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: 1 | 2 | 3;
  life: number;
  maxLife: number;
  color: string;
  gravity: number;
}

interface Popup {
  x: number;
  y: number;
  vy: number;
  text: string;
  life: number;
  maxLife: number;
  kind: 'normal' | 'accent' | 'best';
}

interface GroundCrater {
  dx: number;
  w: number;
}

interface GlitchBand {
  yNorm: number;
  hRows: number;
  offsetCols: number;
  hasFringe: boolean;
  fringeOffset: number;
  phase: number;
  canShift: boolean;
}

interface GlitchFleck {
  yNorm: number;
  distCols: number;
  size: 1 | 2;
  accent: 'local' | 'crimson' | 'cobalt';
  alpha: number;
  phase: number;
  blink: boolean;
}

function hashSeed(n: number): number {
  let h = Math.imul(n + 17, 374761393);
  h = (h ^ (h >>> 13)) >>> 0;
  h = Math.imul(h, 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function getComboMultiplier(combo: number): number {
  if (combo >= 22) return 4;
  if (combo >= 12) return 3;
  if (combo >= 5) return 2;
  return 1;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function easeInCubic(t: number): number {
  return t * t * t;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export class RocketGameEngine {
  private ctx: CanvasRenderingContext2D;
  private logicalW = 56;
  private logicalH = 190;
  private palette: Palette = DARK_PALETTE;
  private onHudChange: (snapshot: HudSnapshot) => void;
  private onShoot?: () => void;
  private onExplode?: (tier: DebrisTier) => void;
  private lastHudKey = '';
  private reducedMotion = false;

  private phase: GamePhase = 'idle';
  private time = 0;
  private cutsceneT = 0;
  private playTime = 0;

  private score = 0;
  private bestScore = 0;
  private hull = MAX_HULL;
  private combo = 0;
  private maxCombo = 0;
  private cleared = 0;
  private newBestReached = false;
  private newBestPopupShown = false;

  private rocketX = 28;
  private rocketY = 150;
  private rocketVx = 0;
  private invulnTimer = 0;
  private fireTimer = 0;
  private barrelToggle = false;
  private spawnTimer = 0.6;
  private strikeTimer = 4.6;
  private campAnchorX = 96;
  private campTimer = 0;
  private nextDebrisId = 1;

  private groundScrollY = 0;
  private shakeTimer = 0;
  private shakeIntensity = 0;
  private hitFlashTimer = 0;
  private exhaustSpawnTimer = 0;
  private isExpanded = false;
  private edgeBlend = 0;
  private glitchShiftBand = -1;
  private glitchShiftDelta = 0;
  private glitchShiftTimer = 0;
  private glitchNextTimer = 2.4;

  private moveLeft = false;
  private moveRight = false;

  private stars: Star[] = [];
  private buildings: Building[] = [];
  private pebbles: GroundPebble[] = [];
  private people: Person[] = [];
  private craters: GroundCrater[] = [];
  private cutsceneMeteors: CutsceneMeteor[] = [];
  private bullets: Bullet[] = [];
  private debris: Debris[] = [];
  private strikes: LaneStrike[] = [];
  private particles: Particle[] = [];
  private popups: Popup[] = [];
  private glitchBands: GlitchBand[] = [];
  private glitchFlecks: GlitchFleck[] = [];

  constructor(
    ctx: CanvasRenderingContext2D,
    options: {
      isDark: boolean;
      initialBestScore: number;
      reducedMotion: boolean;
      onHudChange: (snapshot: HudSnapshot) => void;
      onShoot?: () => void;
      onExplode?: (tier: DebrisTier) => void;
    }
  ) {
    this.ctx = ctx;
    this.palette = options.isDark ? DARK_PALETTE : LIGHT_PALETTE;
    this.bestScore = options.initialBestScore;
    this.reducedMotion = options.reducedMotion;
    this.onHudChange = options.onHudChange;
    this.onShoot = options.onShoot;
    this.onExplode = options.onExplode;

    this.initStaticWorld();
    this.initGlitchEdge();
    this.initPeople(false);
    this.rocketX = this.getIdleCenterX();
    this.rocketY = this.logicalH - GROUND_HEIGHT - ROCKET_H / 2 - 2;
    this.emitHud(true);
  }

  private getIdleCenterX(): number {
    const activeBleed = RAIL_BLEED_COLS * (1 - this.edgeBlend);
    return (this.logicalW - activeBleed) / 2;
  }

  private initGlitchEdge() {
    this.glitchBands = [];
    let cursor = 0;
    let idx = 0;
    // Generate ~110 normalized stepped bands (oversampled so tall displays stay crisp)
    while (cursor < 1.02 && idx < 120) {
      const hRows = 2 + Math.floor(hashSeed(idx * 23 + 5) * 6);
      const yStep = hRows / 190;
      const wave = Math.sin(cursor * Math.PI * 6.5) * 1.4;
      const jagged = (hashSeed(idx * 37 + 13) - 0.5) * 7.2;
      const tearBoost = hashSeed(idx * 59 + 17) > 0.86 ? (hashSeed(idx * 71 + 3) > 0.5 ? 2 : -3) : 0;
      const groundBias = cursor > 0.86 ? 1.5 : 0;
      const offsetCols = Math.round(clamp(wave + jagged + tearBoost + groundBias, -6, 3));

      this.glitchBands.push({
        yNorm: cursor,
        hRows,
        offsetCols,
        hasFringe: hashSeed(idx * 41 + 19) > 0.42,
        fringeOffset: 1 + Math.floor(hashSeed(idx * 43 + 29) * 2),
        phase: hashSeed(idx * 17 + 7) * Math.PI * 2,
        canShift: hashSeed(idx * 61 + 11) > 0.55,
      });

      cursor += yStep;
      idx += 1;
    }

    this.glitchFlecks = [];
    for (let i = 0; i < 34; i++) {
      const accentRoll = hashSeed(i * 47 + 31);
      const accent: GlitchFleck['accent'] =
        accentRoll > 0.8 ? 'crimson' : accentRoll > 0.62 ? 'cobalt' : 'local';
      this.glitchFlecks.push({
        yNorm: 0.02 + hashSeed(i * 19 + 7) * 0.96,
        distCols: 2 + Math.floor(hashSeed(i * 29 + 13) * 5.2),
        size: hashSeed(i * 31 + 17) > 0.72 ? 2 : 1,
        accent,
        alpha: 0.35 + hashSeed(i * 53 + 23) * 0.55,
        phase: hashSeed(i * 67 + 5) * Math.PI * 2,
        blink: hashSeed(i * 73 + 9) > 0.62,
      });
    }
  }

  private initStaticWorld() {
    this.stars = [];
    for (let i = 0; i < 110; i++) {
      const r1 = hashSeed(i * 13 + 3);
      const r2 = hashSeed(i * 29 + 7);
      const r3 = hashSeed(i * 41 + 11);
      const r4 = hashSeed(i * 53 + 19);
      this.stars.push({
        rx: (r1 - 0.5) * 210,
        y: r2,
        speed: 0.45 + r3 * 1.45,
        size: r3 > 0.86 ? 2 : 1,
        tier: r4 > 0.94 ? 3 : r4 > 0.72 ? 2 : r4 > 0.35 ? 1 : 0,
        phase: r1 * Math.PI * 2,
      });
    }

    this.buildings = [
      { dx: -94, w: 16, h: 24, layer: 0, antenna: true, windows: [] },
      { dx: -76, w: 18, h: 15, layer: 1, antenna: false, windows: [] },
      { dx: -56, w: 15, h: 29, layer: 0, antenna: false, windows: [] },
      { dx: -40, w: 14, h: 13, layer: 1, antenna: true, windows: [] },
      { dx: -25, w: 10, h: 18, layer: 0, antenna: false, windows: [] },
      { dx: 18, w: 12, h: 20, layer: 0, antenna: false, windows: [] },
      { dx: 33, w: 16, h: 14, layer: 1, antenna: true, windows: [] },
      { dx: 51, w: 14, h: 26, layer: 0, antenna: true, windows: [] },
      { dx: 68, w: 18, h: 16, layer: 1, antenna: false, windows: [] },
      { dx: 84, w: 14, h: 22, layer: 0, antenna: false, windows: [] },
    ];

    for (let bi = 0; bi < this.buildings.length; bi++) {
      const b = this.buildings[bi];
      for (let oy = 3; oy < b.h - 4; oy += 4) {
        for (let ox = 2; ox < b.w - 3; ox += 4) {
          const r = hashSeed(bi * 97 + oy * 13 + ox * 7);
          if (r > 0.42) {
            b.windows.push({
              ox,
              oy,
              blue: r > 0.78,
              blink: r > 0.91,
            });
          }
        }
      }
    }

    this.pebbles = [];
    for (let i = 0; i < 65; i++) {
      this.pebbles.push({
        dx: Math.round((hashSeed(i * 31 + 5) - 0.5) * 204),
        oy: 3 + Math.floor(hashSeed(i * 19 + 23) * (GROUND_HEIGHT - 6)),
        w: hashSeed(i * 43 + 2) > 0.65 ? 2 : 1,
      });
    }
  }

  private initPeople(panic: boolean) {
    const spots = [-86, -68, -51, -35, -18, -10, 13, 21, 34, 49, 66, 82];
    this.people = spots.map((dx, idx) => ({
      dx,
      dir: idx % 2 === 0 ? 1 : -1,
      speed: 5 + hashSeed(idx * 17 + 1) * 4.5,
      pauseTimer: hashSeed(idx * 23 + 9) * 1.4,
      walkPhase: hashSeed(idx * 11 + 3) * 10,
      coatIdx: idx % 4,
      panic,
      alertTimer: 0,
    }));
  }

  public setTheme(isDark: boolean) {
    this.palette = isDark ? DARK_PALETTE : LIGHT_PALETTE;
  }

  public setReducedMotion(reduced: boolean) {
    this.reducedMotion = reduced;
  }

  public setExpanded(expanded: boolean) {
    this.isExpanded = expanded;
    if (this.reducedMotion) {
      this.edgeBlend = expanded ? 1 : 0;
    }
  }

  public setInput(left: boolean, right: boolean) {
    this.moveLeft = left;
    this.moveRight = right;
  }

  public setViewport(widthPx: number, heightPx: number) {
    const nextW = Math.max(48, Math.ceil(widthPx / PIXEL_SIZE));
    const nextH = Math.max(100, Math.ceil(heightPx / PIXEL_SIZE));
    if (nextW === this.logicalW && nextH === this.logicalH) return;

    const oldCenter = this.logicalW / 2;
    const offsetFromCenter = this.rocketX - oldCenter;
    this.logicalW = nextW;
    this.logicalH = nextH;

    if (this.phase === 'playing' || this.phase === 'gameover') {
      const halfPad = ROCKET_W / 2 + 3;
      this.rocketX = clamp(this.logicalW / 2 + offsetFromCenter, halfPad, this.logicalW - halfPad);
      this.rocketY = this.logicalH - ROCKET_GAME_BOTTOM_OFFSET - ROCKET_H / 2;
      for (let i = 0; i < this.strikes.length; i++) {
        this.strikes[i].x = clamp(this.strikes[i].x + (this.logicalW / 2 - oldCenter), 8, this.logicalW - 8);
      }
      this.campAnchorX = clamp(this.campAnchorX + (this.logicalW / 2 - oldCenter), 8, this.logicalW - 8);
    } else if (this.phase === 'idle') {
      this.rocketX = this.getIdleCenterX();
      this.rocketY = this.logicalH - GROUND_HEIGHT - ROCKET_H / 2 - 2;
    } else {
      this.rocketX = this.logicalW / 2;
    }
  }

  public getSize(): { width: number; height: number } {
    return { width: this.logicalW, height: this.logicalH };
  }

  public getPhase(): GamePhase {
    return this.phase;
  }

  public start(options: { skipCutscene: boolean }) {
    this.resetRunCounters();
    this.bullets = [];
    this.debris = [];
    this.strikes = [];
    this.particles = [];
    this.popups = [];
    this.craters = [];
    this.moveLeft = false;
    this.moveRight = false;
    this.shakeTimer = 0;
    this.hitFlashTimer = 0;
    this.invulnTimer = 0;
    this.fireTimer = 0.08;
    this.spawnTimer = 0.55;
    this.strikeTimer = 4.6;
    this.campTimer = 0;
    this.rocketVx = 0;
    this.rocketX = this.logicalW / 2;
    this.campAnchorX = this.rocketX;

    if (options.skipCutscene || this.reducedMotion) {
      this.phase = 'playing';
      this.groundScrollY = 9999;
      this.rocketY = this.logicalH - ROCKET_GAME_BOTTOM_OFFSET - ROCKET_H / 2;
      this.emitHud(true);
      return;
    }

    this.phase = 'cutscene';
    this.cutsceneT = 0;
    this.groundScrollY = 0;
    this.initPeople(false);
    this.cutsceneMeteors = [
      { dxStart: -52, yStart: -16, dxTarget: -34, spawnAt: 0.28, duration: 0.54, impacted: false, tier: 2 },
      { dxStart: 64, yStart: -18, dxTarget: 42, spawnAt: 0.44, duration: 0.52, impacted: false, tier: 3 },
      { dxStart: -18, yStart: -20, dxTarget: -58, spawnAt: 0.68, duration: 0.46, impacted: false, tier: 1 },
      { dxStart: 30, yStart: -16, dxTarget: 22, spawnAt: 0.84, duration: 0.44, impacted: false, tier: 2 },
    ];
    this.emitHud(true);
  }

  public skipCutscene() {
    if (this.phase !== 'cutscene') return;
    this.phase = 'playing';
    this.groundScrollY = 9999;
    this.rocketX = this.logicalW / 2;
    this.rocketY = this.logicalH - ROCKET_GAME_BOTTOM_OFFSET - ROCKET_H / 2;
    this.craters = [];
    this.particles = [];
    this.strikes = [];
    this.spawnTimer = 0.45;
    this.fireTimer = 0.08;
    this.strikeTimer = 4.6;
    this.campTimer = 0;
    this.campAnchorX = this.rocketX;
    this.emitHud(true);
  }

  public collapseToIdle() {
    this.phase = 'idle';
    this.cutsceneT = 0;
    this.groundScrollY = 0;
    this.bullets = [];
    this.debris = [];
    this.strikes = [];
    this.particles = [];
    this.popups = [];
    this.craters = [];
    this.moveLeft = false;
    this.moveRight = false;
    this.shakeTimer = 0;
    this.hitFlashTimer = 0;
    this.rocketX = this.getIdleCenterX();
    this.rocketY = this.logicalH - GROUND_HEIGHT - ROCKET_H / 2 - 2;
    this.rocketVx = 0;
    this.initPeople(false);
    this.emitHud(true);
  }

  private resetRunCounters() {
    this.score = 0;
    this.hull = MAX_HULL;
    this.combo = 0;
    this.maxCombo = 0;
    this.cleared = 0;
    this.playTime = 0;
    this.newBestReached = false;
    this.newBestPopupShown = false;
  }

  private emitHud(force = false) {
    const comboMult = getComboMultiplier(this.combo);
    const key = `${this.phase}|${this.score}|${this.bestScore}|${this.hull}|${this.combo}|${comboMult}|${this.cleared}|${this.maxCombo}|${this.newBestReached}`;
    if (!force && key === this.lastHudKey) return;
    this.lastHudKey = key;
    this.onHudChange({
      phase: this.phase,
      score: this.score,
      bestScore: this.bestScore,
      hull: this.hull,
      maxHull: MAX_HULL,
      combo: this.combo,
      comboMult,
      cleared: this.cleared,
      maxCombo: this.maxCombo,
      newBestReached: this.newBestReached,
    });
  }

  public update(rawDt: number) {
    const dt = clamp(rawDt, 0, 0.05);
    this.time += dt;

    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.hitFlashTimer > 0) this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);

    const targetBlend = this.isExpanded ? 1 : 0;
    if (this.reducedMotion) {
      this.edgeBlend = targetBlend;
    } else {
      const rate = this.isExpanded ? 5.2 : 4.6;
      this.edgeBlend += (targetBlend - this.edgeBlend) * Math.min(1, rate * dt);
      if (Math.abs(targetBlend - this.edgeBlend) < 0.008) this.edgeBlend = targetBlend;
    }

    if (!this.isExpanded && !this.reducedMotion) {
      if (this.glitchShiftTimer > 0) {
        this.glitchShiftTimer -= dt;
        if (this.glitchShiftTimer <= 0) {
          this.glitchShiftBand = -1;
          this.glitchShiftDelta = 0;
        }
      } else {
        this.glitchNextTimer -= dt;
        if (this.glitchNextTimer <= 0 && this.glitchBands.length > 0) {
          const pick = Math.floor(Math.random() * this.glitchBands.length);
          this.glitchShiftBand = pick;
          this.glitchShiftDelta = Math.random() > 0.5 ? 2 : -2;
          this.glitchShiftTimer = 0.14 + Math.random() * 0.16;
          this.glitchNextTimer = 1.6 + Math.random() * 2.8;
        }
      }
    } else {
      this.glitchShiftBand = -1;
      this.glitchShiftDelta = 0;
    }

    if (this.phase === 'idle') {
      this.rocketX = this.getIdleCenterX();
      this.updatePeople(dt, false);
      this.updateParticles(dt);
    } else if (this.phase === 'cutscene') {
      this.updateCutscene(dt);
    } else if (this.phase === 'playing') {
      this.updatePlaying(dt);
    } else if (this.phase === 'gameover') {
      this.scrollStars(dt, 14);
      this.updateParticles(dt);
      this.updatePopups(dt);
    }
  }

  private scrollStars(dt: number, baseSpeed: number) {
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      s.y += (baseSpeed * s.speed * dt) / Math.max(120, this.logicalH);
      if (s.y > 1.02) {
        s.y -= 1.04;
      }
    }
  }

  private updatePeople(dt: number, panicAll: boolean) {
    const maxSpan = 92;
    for (let i = 0; i < this.people.length; i++) {
      const p = this.people[i];
      if (p.alertTimer > 0) p.alertTimer = Math.max(0, p.alertTimer - dt);
      if (panicAll) p.panic = true;

      if (p.panic) {
        if (Math.abs(p.dx) < 12) {
          p.dir = p.dx < 0 ? -1 : 1;
        }
        p.dx += p.dir * 38 * dt;
        p.walkPhase += dt * 19;
        if (p.dx > maxSpan + 24) p.dx = maxSpan + 24;
        if (p.dx < -(maxSpan + 24)) p.dx = -(maxSpan + 24);
        continue;
      }

      if (p.pauseTimer > 0) {
        p.pauseTimer -= dt;
        if (p.pauseTimer <= 0 && hashSeed(Math.floor(this.time * 10) + i * 31) > 0.55) {
          p.dir = p.dir === 1 ? -1 : 1;
        }
        continue;
      }

      p.dx += p.dir * p.speed * dt;
      p.walkPhase += dt * 6.5;

      if (p.dx > -9 && p.dx < 9) {
        p.dir = p.dx < 0 ? -1 : 1;
      }
      if (p.dx > maxSpan) {
        p.dx = maxSpan;
        p.dir = -1;
      } else if (p.dx < -maxSpan) {
        p.dx = -maxSpan;
        p.dir = 1;
      }

      if (hashSeed(Math.floor(this.time * 5 + i * 19)) > 0.992) {
        p.pauseTimer = 0.5 + hashSeed(i * 41 + Math.floor(this.time)) * 1.1;
      }
    }
  }

  private updateCutscene(dt: number) {
    this.cutsceneT += dt;
    const cx = this.logicalW / 2;
    const groundY = this.logicalH - GROUND_HEIGHT;

    let anyImpacted = false;
    for (let i = 0; i < this.cutsceneMeteors.length; i++) {
      const m = this.cutsceneMeteors[i];
      const elapsed = this.cutsceneT - m.spawnAt;
      if (elapsed >= m.duration && !m.impacted) {
        m.impacted = true;
        anyImpacted = true;
        const ix = cx + m.dxTarget;
        this.craters.push({ dx: m.dxTarget, w: m.tier === 3 ? 11 : m.tier === 2 ? 8 : 5 });
        this.shakeTimer = Math.max(this.shakeTimer, 0.24);
        this.shakeIntensity = Math.max(this.shakeIntensity, m.tier === 3 ? 2.4 : 1.5);
        this.spawnImpactDust(ix, groundY, m.tier === 3 ? 18 : 11);

        for (let j = 0; j < this.people.length; j++) {
          const p = this.people[j];
          p.panic = true;
          p.alertTimer = 0.55;
          p.dir = p.dx < 0 ? -1 : 1;
        }
      }
      if (m.impacted) anyImpacted = true;
    }

    this.updatePeople(dt, anyImpacted);

    if (this.cutsceneT >= 1.28 && this.cutsceneT < 1.65) {
      this.shakeTimer = Math.max(this.shakeTimer, 0.08);
      this.shakeIntensity = Math.max(this.shakeIntensity, 1.0);
      this.exhaustSpawnTimer -= dt;
      if (this.exhaustSpawnTimer <= 0) {
        this.exhaustSpawnTimer = 0.025;
        const spread = (Math.random() - 0.5) * 6;
        this.particles.push({
          x: cx + spread,
          y: groundY - 2,
          vx: (spread >= 0 ? 1 : -1) * (16 + Math.random() * 28),
          vy: -4 - Math.random() * 14,
          size: Math.random() > 0.45 ? 3 : 2,
          life: 0,
          maxLife: 0.48 + Math.random() * 0.26,
          color: Math.random() > 0.35 ? this.palette.smokeLight : this.palette.smokeDark,
          gravity: -6,
        });
      }
    }

    const gameplayY = this.logicalH - ROCKET_GAME_BOTTOM_OFFSET - ROCKET_H / 2;
    const padCenterY = groundY - ROCKET_H / 2 - 2;

    if (this.cutsceneT >= 1.65) {
      const liftT = clamp((this.cutsceneT - 1.65) / (CUTSCENE_DURATION - 1.65), 0, 1);
      const scrollSpeed = 12 + easeInCubic(liftT) * 260;
      this.groundScrollY += scrollSpeed * dt;
      this.scrollStars(dt, 4 + easeInCubic(liftT) * 140);

      const climbEase = easeOutCubic(clamp(liftT * 1.15, 0, 1));
      this.rocketY = padCenterY + (gameplayY - padCenterY) * climbEase;
      this.rocketX = cx;

      this.exhaustSpawnTimer -= dt;
      if (this.exhaustSpawnTimer <= 0) {
        this.exhaustSpawnTimer = 0.022;
        this.particles.push({
          x: this.rocketX + (Math.random() - 0.5) * 4,
          y: this.rocketY + ROCKET_H / 2 + 2,
          vx: (Math.random() - 0.5) * 18,
          vy: 55 + Math.random() * 45,
          size: Math.random() > 0.5 ? 2 : 1,
          life: 0,
          maxLife: 0.28 + Math.random() * 0.2,
          color: Math.random() > 0.5 ? this.palette.crimsonBright : this.palette.smokeLight,
          gravity: 0,
        });
      }
    } else {
      this.rocketX = cx;
      this.rocketY = padCenterY;
    }

    this.updateParticles(dt);

    if (this.cutsceneT >= CUTSCENE_DURATION) {
      this.phase = 'playing';
      this.rocketX = cx;
      this.rocketY = gameplayY;
      this.groundScrollY = 9999;
      this.spawnTimer = 0.35;
      this.fireTimer = 0.08;
      this.strikeTimer = 4.6;
      this.campTimer = 0;
      this.campAnchorX = cx;
      this.emitHud(true);
    }
  }

  private getDifficulty(): number {
    return Math.min(1.35, this.playTime / 70 + this.score / 5500);
  }

  private updatePlaying(dt: number) {
    this.playTime += dt;
    const diff = this.getDifficulty();

    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);

    this.scrollStars(dt, 46 + diff * 68);

    const moveDir = (this.moveRight ? 1 : 0) - (this.moveLeft ? 1 : 0);
    const maxSpeed = 128 + Math.min(18, diff * 12);
    const targetVx = moveDir * maxSpeed;
    const accel = moveDir !== 0 ? 15 : 18;
    this.rocketVx += (targetVx - this.rocketVx) * Math.min(1, accel * dt);
    if (moveDir === 0 && Math.abs(this.rocketVx) < 1.5) this.rocketVx = 0;

    const halfPad = ROCKET_W / 2 + 4;
    this.rocketX = clamp(this.rocketX + this.rocketVx * dt, halfPad, this.logicalW - halfPad);
    this.rocketY = this.logicalH - ROCKET_GAME_BOTTOM_OFFSET - ROCKET_H / 2;

    this.exhaustSpawnTimer -= dt;
    if (this.exhaustSpawnTimer <= 0) {
      this.exhaustSpawnTimer = 0.055;
      this.particles.push({
        x: this.rocketX + (Math.random() - 0.5) * 3,
        y: this.rocketY + ROCKET_H / 2 + 1,
        vx: (Math.random() - 0.5) * 8 - this.rocketVx * 0.08,
        vy: 38 + Math.random() * 24,
        size: 1,
        life: 0,
        maxLife: 0.16 + Math.random() * 0.1,
        color: Math.random() > 0.4 ? this.palette.crimson : this.palette.flameCore,
        gravity: 0,
      });
    }

    this.fireTimer -= dt;
    if (this.fireTimer <= 0) {
      this.fireTimer = FIRE_INTERVAL;
      this.barrelToggle = !this.barrelToggle;
      const offsetX = this.barrelToggle ? -1 : 1;
      this.bullets.push({
        x: Math.round(this.rocketX + offsetX),
        y: Math.round(this.rocketY - ROCKET_H / 2),
        vy: -225,
      });
      this.onShoot?.();
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnDebrisWave(diff);
      const baseInterval = Math.max(0.46, 1.08 - diff * 0.46);
      this.spawnTimer = baseInterval * (0.85 + Math.random() * 0.3);
    }

    if (Math.abs(this.rocketX - this.campAnchorX) <= CAMP_BAND_PX) {
      this.campTimer += dt;
    } else {
      this.campAnchorX = this.rocketX;
      this.campTimer = 0;
    }

    const camping = this.campTimer >= CAMP_TRIGGER_SEC;
    this.strikeTimer -= dt * (camping ? 3.2 : 1);
    if (this.strikeTimer <= 0 && this.playTime >= 4.2) {
      this.spawnLaneStrike(camping);
      const interval = Math.max(2.9, 6.2 - diff * 2.5);
      this.strikeTimer = interval * (0.88 + Math.random() * 0.24);
      if (camping) {
        this.campTimer = CAMP_TRIGGER_SEC * 0.5;
      }
    }

    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.y += b.vy * dt;
      if (b.y < -8) {
        this.bullets.splice(i, 1);
      }
    }

    let hudDirty = false;
    for (let i = this.strikes.length - 1; i >= 0; i--) {
      const s = this.strikes[i];
      if (s.flash > 0) s.flash = Math.max(0, s.flash - dt);

      if (!s.active) {
        s.warnLeft -= dt;
        if (s.warnLeft <= 0) {
          s.active = true;
          s.y = -STRIKE_H;
        }
        continue;
      }

      s.y += (STRIKE_SPEED + diff * 48) * dt;
      if (Math.random() < 0.65) {
        this.particles.push({
          x: s.x + (Math.random() - 0.5) * 4,
          y: s.y - STRIKE_H * 0.5,
          vx: (Math.random() - 0.5) * 14,
          vy: -18 - Math.random() * 20,
          size: 1,
          life: 0,
          maxLife: 0.16,
          color: Math.random() > 0.45 ? this.palette.crimsonBright : this.palette.flameCore,
          gravity: 0,
        });
      }

      if (s.y - STRIKE_H / 2 > this.logicalH + 10) {
        this.strikes.splice(i, 1);
        continue;
      }

      if (this.invulnTimer <= 0 && this.hitsRocketStrike(s)) {
        this.spawnExplosion(s.x, s.y, 2, true);
        this.onExplode?.(2);
        this.strikes.splice(i, 1);
        this.applyRocketDamage();
        hudDirty = true;
      }
    }

    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      d.y += d.vy * dt;
      d.x += d.vx * dt;
      d.wobblePhase += dt * (d.tier === 1 ? 8 : 3);
      if (d.flash > 0) d.flash = Math.max(0, d.flash - dt);

      const minX = d.w / 2 + 2;
      const maxX = this.logicalW - d.w / 2 - 2;
      if (d.x < minX) {
        d.x = minX;
        d.vx = Math.abs(d.vx);
      } else if (d.x > maxX) {
        d.x = maxX;
        d.vx = -Math.abs(d.vx);
      }

      if (d.y - d.h / 2 > this.logicalH + 4) {
        this.debris.splice(i, 1);
        // Split shards from destroyed slabs don't break combo when they drift out.
        if (!d.isShard && this.combo > 0) {
          this.combo = 0;
          hudDirty = true;
        }
        continue;
      }

      // Rocket collision (slightly forgiving inner hitbox)
      if (this.invulnTimer <= 0 && this.hitsRocket(d)) {
        this.spawnExplosion(d.x, d.y, d.tier, true);
        this.onExplode?.(d.tier);
        this.debris.splice(i, 1);
        this.applyRocketDamage();
        hudDirty = true;
      }
    }

    for (let bi = this.bullets.length - 1; bi >= 0; bi--) {
      const b = this.bullets[bi];
      let hit = false;

      // Lane strikes are unbreakable; bolts ricochet harmlessly to force a dodge.
      for (let si = 0; si < this.strikes.length; si++) {
        const s = this.strikes[si];
        if (!s.active) continue;
        if (Math.abs(b.x - s.x) <= STRIKE_W / 2 + 1 && Math.abs(b.y - s.y) <= STRIKE_H / 2 + 3) {
          hit = true;
          s.flash = 0.06;
          this.spawnHitSparks(b.x, b.y);
          break;
        }
      }

      if (!hit) {
        for (let di = this.debris.length - 1; di >= 0; di--) {
          const d = this.debris[di];
          const bw = 2;
          const bh = 6;
          if (
            Math.abs(b.x - d.x) <= d.w / 2 + bw / 2 &&
            Math.abs(b.y - d.y) <= d.h / 2 + bh / 2
          ) {
            hit = true;
            d.hp -= 1;
            d.flash = 0.085;
            this.spawnHitSparks(b.x, b.y);

            if (d.hp <= 0) {
              this.debris.splice(di, 1);
              this.handleDebrisDestroyed(d);
              hudDirty = true;
            }
            break;
          }
        }
      }

      if (hit) {
        this.bullets.splice(bi, 1);
      }
    }

    this.updateParticles(dt);
    this.updatePopups(dt);

    if (hudDirty) {
      this.emitHud();
    }
  }

  private spawnDebrisWave(diff: number) {
    const roll = Math.random();
    const tier: DebrisTier =
      diff < 0.14
        ? roll < 0.78
          ? 1
          : 2
        : diff < 0.45
          ? roll < 0.5
            ? 1
            : roll < 0.84
              ? 2
              : 3
          : roll < 0.36
            ? 1
            : roll < 0.7
              ? 2
              : 3;

    this.spawnSingleDebris(tier, diff);

    if (diff > 0.25 && Math.random() < Math.min(0.42, (diff - 0.15) * 0.48)) {
      const companionTier: DebrisTier = tier === 3 ? 1 : Math.random() < 0.7 ? 1 : 2;
      this.spawnSingleDebris(companionTier, diff, true);
    }
  }

  private spawnSingleDebris(tier: DebrisTier, diff: number, stagger = false) {
    const w = tier === 1 ? 8 : tier === 2 ? 13 : 19;
    const h = tier === 1 ? 7 : tier === 2 ? 10 : 14;
    const margin = Math.ceil(w / 2) + 5;
    const span = Math.max(10, this.logicalW - margin * 2);

    let x = margin + Math.random() * span;
    for (let attempt = 0; attempt < 6; attempt++) {
      const candidate = margin + Math.random() * span;
      const crowded = this.debris.some(
        (other) => other.y < 24 && Math.abs(other.x - candidate) < (other.w + w) * 0.68
      );
      if (!crowded) {
        x = candidate;
        break;
      }
      x = candidate;
    }

    const baseSpeed = tier === 1 ? 52 : tier === 2 ? 37 : 27;
    const vy = baseSpeed + diff * (tier === 1 ? 34 : tier === 2 ? 25 : 18) + Math.random() * 8;
    const driftChance = diff > 0.14 && tier !== 3 ? 0.34 : 0;
    const vx = Math.random() < driftChance ? (Math.random() < 0.5 ? -1 : 1) * (12 + diff * 14) : 0;

    this.debris.push({
      id: this.nextDebrisId++,
      tier,
      x,
      y: -(h / 2 + 2 + (stagger ? 12 + Math.random() * 14 : 0)),
      w,
      h,
      vy,
      vx,
      hp: tier,
      maxHp: tier,
      flash: 0,
      wobblePhase: Math.random() * Math.PI * 2,
      points: tier === 1 ? 10 : tier === 2 ? 25 : 60,
    });
  }

  private spawnLaneStrike(exactAim: boolean) {
    const jitter = exactAim ? 0 : (Math.random() - 0.5) * 26;
    const targetX = clamp(Math.round(this.rocketX + jitter), 10, this.logicalW - 10);
    if (this.strikes.some((s) => Math.abs(s.x - targetX) < 18)) return;

    this.strikes.push({
      x: targetX,
      y: -STRIKE_H,
      warnLeft: exactAim ? STRIKE_WARNING_DURATION * 0.92 : STRIKE_WARNING_DURATION,
      active: false,
      flash: 0,
    });
  }

  private spawnSplitShards(x: number, y: number) {
    const diff = this.getDifficulty();
    const vxMag = 26 + diff * 14;
    const vy = 48 + diff * 18;
    for (const dir of [-1, 1] as const) {
      this.debris.push({
        id: this.nextDebrisId++,
        tier: 1,
        isShard: true,
        x: x + dir * 4,
        y: y + 2,
        w: 5,
        h: 5,
        vy,
        vx: dir * vxMag,
        hp: 1,
        maxHp: 1,
        flash: 0.08,
        wobblePhase: Math.random() * Math.PI * 2,
        points: 5,
      });
    }
  }

  private hitsRocketStrike(s: LaneStrike): boolean {
    const rHalfW = 3.5;
    const rHalfH = 6.2;
    return (
      Math.abs(this.rocketX - s.x) < STRIKE_W * 0.42 + rHalfW &&
      Math.abs(this.rocketY + 1 - s.y) < STRIKE_H * 0.44 + rHalfH
    );
  }

  private hitsRocket(d: Debris): boolean {
    const rx = this.rocketX;
    const ry = this.rocketY + 1;
    const rHalfW = 3.5;
    const rHalfH = 6.2;
    return (
      Math.abs(rx - d.x) < d.w * 0.42 + rHalfW &&
      Math.abs(ry - d.y) < d.h * 0.42 + rHalfH
    );
  }

  private handleDebrisDestroyed(d: Debris) {
    if (!d.isShard) {
      this.combo += 1;
      this.cleared += 1;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
    }

    const mult = getComboMultiplier(this.combo);
    const gained = d.points * mult;
    this.score += gained;

    const prevBest = this.bestScore;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      if (prevBest > 0 && !this.newBestPopupShown) {
        this.newBestReached = true;
        this.newBestPopupShown = true;
        this.popups.push({
          x: this.rocketX,
          y: this.rocketY - 14,
          vy: -22,
          text: 'NEW BEST',
          life: 0,
          maxLife: 1.15,
          kind: 'best',
        });
      } else if (prevBest === 0) {
        this.newBestReached = true;
      }
    }

    if (d.tier === 3) {
      this.spawnSplitShards(d.x, d.y);
    }

    this.spawnExplosion(d.x, d.y, d.tier, false);
    this.onExplode?.(d.tier);
    this.shakeTimer = Math.max(this.shakeTimer, d.tier === 3 ? 0.16 : d.tier === 2 ? 0.08 : 0.04);
    this.shakeIntensity = Math.max(this.shakeIntensity, d.tier === 3 ? 1.8 : 0.9);

    this.popups.push({
      x: d.x,
      y: d.y - 2,
      vy: -24,
      text: mult > 1 && d.tier >= 2 ? `+${gained} X${mult}` : `+${gained}`,
      life: 0,
      maxLife: 0.62,
      kind: mult >= 3 ? 'accent' : 'normal',
    });
  }

  private applyRocketDamage() {
    this.hull = Math.max(0, this.hull - 1);
    this.combo = 0;
    this.hitFlashTimer = 0.22;
    this.shakeTimer = 0.3;
    this.shakeIntensity = 2.8;

    // Clear tightly adjacent debris so player doesn't lose 2 pips on the same cluster
    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      if (Math.hypot(d.x - this.rocketX, d.y - this.rocketY) < 28) {
        this.spawnExplosion(d.x, d.y, d.tier, true);
        this.debris.splice(i, 1);
      }
    }
    for (let i = this.strikes.length - 1; i >= 0; i--) {
      const s = this.strikes[i];
      if (s.active && Math.hypot(s.x - this.rocketX, s.y - this.rocketY) < 28) {
        this.strikes.splice(i, 1);
      }
    }

    if (this.hull <= 0) {
      this.spawnExplosion(this.rocketX, this.rocketY, 3, true);
      this.onExplode?.(3);
      this.phase = 'gameover';
      this.moveLeft = false;
      this.moveRight = false;
    } else {
      this.invulnTimer = INVULN_DURATION;
    }
  }

  private spawnImpactDust(x: number, groundY: number, count: number) {
    for (let i = 0; i < count; i++) {
      const dir = Math.random() < 0.5 ? -1 : 1;
      const isSpark = i < 4;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 6,
        y: groundY - 1,
        vx: dir * (10 + Math.random() * 44),
        vy: -(16 + Math.random() * 44),
        size: isSpark ? 1 : Math.random() > 0.4 ? 2 : 3,
        life: 0,
        maxLife: isSpark ? 0.35 : 0.45 + Math.random() * 0.4,
        color: isSpark
          ? this.palette.crimsonBright
          : Math.random() > 0.5
            ? this.palette.smokeLight
            : this.palette.groundTop,
        gravity: isSpark ? 85 : 55,
      });
    }
  }

  private spawnHitSparks(x: number, y: number) {
    for (let i = 0; i < 4; i++) {
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 58,
        vy: 12 + Math.random() * 40,
        size: 1,
        life: 0,
        maxLife: 0.14 + Math.random() * 0.1,
        color: i % 2 === 0 ? this.palette.cobaltBright : this.palette.flash,
        gravity: 0,
      });
    }
  }

  private spawnExplosion(x: number, y: number, tier: DebrisTier, crimsonHeavy: boolean) {
    const count = tier === 1 ? 8 : tier === 2 ? 14 : 22;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = (18 + Math.random() * 48) * (tier === 3 ? 1.18 : 1);
      const roll = Math.random();
      const color = crimsonHeavy
        ? roll < 0.5
          ? this.palette.crimson
          : roll < 0.8
            ? this.palette.crimsonBright
            : this.palette.flameCore
        : roll < 0.38
          ? this.palette.crimsonBright
          : roll < 0.65
            ? this.palette.rocketHull
            : roll < 0.85
              ? this.palette.crimsonDark
              : this.palette.cobaltBright;

      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: tier === 3 && roll > 0.72 ? 2 : 1,
        life: 0,
        maxLife: 0.25 + Math.random() * (tier === 3 ? 0.35 : 0.2),
        color,
        gravity: 0,
      });
    }
  }

  private updateParticles(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  private updatePopups(dt: number) {
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life += dt;
      if (pop.life >= pop.maxLife) {
        this.popups.splice(i, 1);
        continue;
      }
      pop.y += pop.vy * dt;
    }
  }

  public render() {
    const ctx = this.ctx;
    const p = this.palette;
    const w = this.logicalW;
    const h = this.logicalH;
    const cx = Math.floor(this.phase === 'idle' ? this.getIdleCenterX() : w / 2);

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    if (this.shakeTimer > 0 && !this.reducedMotion) {
      const sx = Math.round((Math.random() - 0.5) * 2 * this.shakeIntensity);
      const sy = Math.round((Math.random() - 0.5) * 2 * this.shakeIntensity);
      ctx.translate(sx, sy);
    }

    this.drawSky(w, h);

    const starBoost = this.phase === 'playing' || (this.phase === 'cutscene' && this.cutsceneT > 1.7);
    this.drawStars(cx, h, starBoost);

    const groundY = Math.round(h - GROUND_HEIGHT + this.groundScrollY);
    if (groundY < h + 56 && this.phase !== 'playing' && this.phase !== 'gameover') {
      this.drawGroundScene(cx, groundY, w);
    }

    if (this.phase === 'cutscene') {
      this.drawCutsceneMeteors(cx, groundY);
    }

    if (this.phase === 'playing' || this.phase === 'gameover') {
      this.drawBullets();
      this.drawDebris();
      this.drawStrikes();
    }

    if (this.phase !== 'gameover') {
      const blinkHide = this.invulnTimer > 0 && Math.floor(this.invulnTimer * 18) % 2 === 0;
      if (!blinkHide) {
        const thrustMode =
          this.phase === 'playing'
            ? 'flight'
            : this.phase === 'cutscene' && this.cutsceneT >= 1.28
              ? 'launch'
              : 'off';
        const rumbleX =
          this.phase === 'cutscene' && this.cutsceneT >= 1.28 && this.cutsceneT < 1.65
            ? Math.round((Math.random() - 0.5) * 2)
            : 0;
        this.drawRocket(Math.round(this.rocketX) + rumbleX, Math.round(this.rocketY), thrustMode);
      }
    }

    this.drawParticles();
    this.drawPopups();

    if (this.hitFlashTimer > 0) {
      const alpha = (this.hitFlashTimer / 0.22) * 0.24;
      ctx.fillStyle = p.crimson;
      ctx.globalAlpha = alpha;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }

    ctx.restore();

    if (this.edgeBlend < 0.999) {
      this.applyGlitchRightEdge(w, h);
    }
  }

  private getRowLocalEdgeColor(y: number, h: number): string {
    const p = this.palette;
    const groundY = h - GROUND_HEIGHT;
    if (y >= groundY + GROUND_HEIGHT - 6) return p.groundDeep;
    if (y >= groundY + 2) return p.groundMain;
    if (y >= groundY) return p.groundTop;
    if (y >= groundY - Math.round(h * 0.08)) return p.horizonGlow;
    if (y >= groundY - Math.round(h * 0.2)) return p.skyLow;
    if (y >= groundY - Math.round(h * 0.42)) return p.skyMid;
    return p.skyTop;
  }

  private getGlitchEdgeX(y: number, w: number, h: number): { edgeX: number; band: GlitchBand } {
    const yNorm = clamp(y / Math.max(1, h), 0, 0.999);
    let band = this.glitchBands[0];
    let bandIdx = 0;
    for (let i = 0; i < this.glitchBands.length; i++) {
      if (this.glitchBands[i].yNorm <= yNorm) {
        band = this.glitchBands[i];
        bandIdx = i;
      } else {
        break;
      }
    }

    const baseCol = w - RAIL_BLEED_COLS;
    const twitch =
      this.glitchShiftBand >= 0 && Math.abs(bandIdx - this.glitchShiftBand) <= 1 && band.canShift
        ? this.glitchShiftDelta
        : 0;
    const collapsedEdge = clamp(baseCol + band.offsetCols + twitch, baseCol - 7, w - 1);
    const edgeX = Math.round(collapsedEdge + (w - collapsedEdge) * this.edgeBlend);
    return { edgeX, band };
  }

  private applyGlitchRightEdge(w: number, h: number) {
    const ctx = this.ctx;
    const p = this.palette;
    const fadeOut = 1 - this.edgeBlend;

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#000';
    for (let y = 0; y < h; y++) {
      const { edgeX } = this.getGlitchEdgeX(y, w, h);
      if (edgeX < w) {
        ctx.fillRect(edgeX, y, w - edgeX, 1);
      }
    }
    ctx.restore();

    for (let i = 0; i < this.glitchFlecks.length; i++) {
      const f = this.glitchFlecks[i];
      if (!this.reducedMotion && f.blink && Math.sin(this.time * 2.1 + f.phase) < -0.15) {
        continue;
      }
      const fy = Math.floor(f.yNorm * (h - f.size));
      const { edgeX } = this.getGlitchEdgeX(fy, w, h);
      const fx = edgeX + f.distCols;
      if (fx + f.size > w) continue;

      ctx.globalAlpha = f.alpha * fadeOut;
      if (f.accent === 'crimson') {
        ctx.fillStyle = p.crimson;
      } else if (f.accent === 'cobalt') {
        ctx.fillStyle = p.cobalt;
      } else {
        ctx.fillStyle = this.getRowLocalEdgeColor(fy, h);
      }
      ctx.fillRect(fx, fy, f.size, f.size);
    }

    ctx.globalAlpha = 1;
  }

  private drawSky(w: number, h: number) {
    const ctx = this.ctx;
    const p = this.palette;

    if (this.phase === 'playing' || this.phase === 'gameover') {
      ctx.fillStyle = p.skyTop;
      ctx.fillRect(0, 0, w, h);
      return;
    }

    const gradTop = Math.min(h, Math.round(h - GROUND_HEIGHT + this.groundScrollY));
    ctx.fillStyle = p.skyTop;
    ctx.fillRect(0, 0, w, h);

    if (gradTop > 0) {
      const band1 = Math.max(0, gradTop - Math.round(h * 0.42));
      const band2 = Math.max(0, gradTop - Math.round(h * 0.2));
      const band3 = Math.max(0, gradTop - Math.round(h * 0.08));

      ctx.fillStyle = p.skyMid;
      ctx.fillRect(0, band1, w, gradTop - band1);
      ctx.fillStyle = p.skyLow;
      ctx.fillRect(0, band2, w, gradTop - band2);

      ctx.fillStyle = p.horizonGlow;
      ctx.fillRect(0, band3, w, gradTop - band3);
      ctx.fillStyle = p.skyLow;
      for (let x = 0; x < w; x += 2) {
        ctx.fillRect(x, band3, 1, 1);
        ctx.fillRect(x + 1, band3 + 1, 1, 1);
      }
      ctx.fillStyle = p.skyMid;
      for (let x = 0; x < w; x += 2) {
        ctx.fillRect(x, band2, 1, 1);
      }
      ctx.fillStyle = p.skyTop;
      for (let x = 0; x < w; x += 2) {
        ctx.fillRect(x + 1, band1, 1, 1);
      }
    }
  }

  private drawStars(cx: number, h: number, speedStreak: boolean) {
    const ctx = this.ctx;
    const p = this.palette;
    const maxY =
      this.phase === 'idle'
        ? h - GROUND_HEIGHT - 12
        : this.phase === 'cutscene'
          ? Math.min(h, Math.round(h - GROUND_HEIGHT + this.groundScrollY - 8))
          : h;

    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      const sx = Math.round(cx + s.rx);
      if (sx < 0 || sx >= this.logicalW) continue;
      const sy = Math.round(s.y * h);
      if (sy < 0 || sy >= maxY) continue;

      const twinkle = Math.sin(this.time * 1.9 + s.phase);
      if (s.tier === 0 && twinkle < -0.25 && !speedStreak) continue;

      ctx.fillStyle =
        s.tier === 3
          ? p.starTint
          : s.tier === 2
            ? p.starBright
            : s.tier === 1
              ? p.starMid
              : p.starDim;

      const len = speedStreak && s.speed > 1.35 && this.phase === 'cutscene' && this.cutsceneT > 1.85 ? 3 : speedStreak && s.speed > 1.45 ? 2 : s.size;
      ctx.fillRect(sx, sy, s.size, len);
    }
  }

  private drawGroundScene(cx: number, groundY: number, w: number) {
    const ctx = this.ctx;
    const p = this.palette;

    for (let pass = 0; pass <= 1; pass++) {
      for (let i = 0; i < this.buildings.length; i++) {
        const b = this.buildings[i];
        if (b.layer !== pass) continue;
        const bx = cx + b.dx;
        if (bx + b.w < 0 || bx > w) continue;
        const by = groundY - b.h;
        ctx.fillStyle = pass === 0 ? p.buildingFar : p.buildingNear;
        ctx.fillRect(bx, by, b.w, b.h);

        if (b.antenna) {
          const ax = bx + Math.floor(b.w / 2);
          ctx.fillRect(ax, by - 5, 1, 5);
          if (Math.sin(this.time * 2.2 + i) > 0.25) {
            ctx.fillStyle = p.crimson;
            ctx.fillRect(ax, by - 6, 1, 1);
          }
        }

        for (let wi = 0; wi < b.windows.length; wi++) {
          const win = b.windows[wi];
          if (win.blink && Math.sin(this.time * 1.4 + wi + i) < 0) continue;
          ctx.fillStyle = win.blue ? p.windowBlue : p.windowLit;
          ctx.fillRect(bx + win.ox, by + win.oy, 2, 2);
        }
      }
    }

    ctx.fillStyle = p.groundTop;
    ctx.fillRect(0, groundY, w, 2);
    ctx.fillStyle = p.groundMain;
    ctx.fillRect(0, groundY + 2, w, GROUND_HEIGHT - 8);
    ctx.fillStyle = p.groundDeep;
    ctx.fillRect(0, groundY + GROUND_HEIGHT - 6, w, 30);

    ctx.fillStyle = p.groundPebble;
    for (let i = 0; i < this.pebbles.length; i++) {
      const peb = this.pebbles[i];
      const px = cx + peb.dx;
      if (px < 0 || px >= w) continue;
      ctx.fillRect(px, groundY + peb.oy, peb.w, 1);
    }

    for (let i = 0; i < this.craters.length; i++) {
      const c = this.craters[i];
      const mx = cx + c.dx;
      ctx.fillStyle = p.groundDeep;
      ctx.fillRect(mx - Math.floor(c.w / 2), groundY, c.w, 2);
      ctx.fillRect(mx - Math.floor(c.w / 3), groundY + 2, Math.max(2, c.w - 3), 1);
      ctx.fillStyle = p.crimsonDark;
      ctx.fillRect(mx - 1, groundY, 2, 1);
    }

    ctx.fillStyle = p.padShade;
    ctx.fillRect(cx - 10, groundY - 2, 20, 3);
    ctx.fillStyle = p.pad;
    ctx.fillRect(cx - 8, groundY - 3, 16, 2);
    ctx.fillStyle = p.padStripe;
    ctx.fillRect(cx - 6, groundY - 3, 2, 1);
    ctx.fillRect(cx + 4, groundY - 3, 2, 1);

    ctx.fillStyle = p.padShade;
    ctx.fillRect(cx + 7, groundY - 19, 1, 17);
    ctx.fillRect(cx + 9, groundY - 19, 1, 17);
    ctx.fillRect(cx + 7, groundY - 16, 3, 1);
    ctx.fillRect(cx + 7, groundY - 11, 3, 1);
    ctx.fillRect(cx + 5, groundY - 15, 3, 1);
    const beaconOn = Math.floor(this.time * 2) % 2 === 0;
    ctx.fillStyle = beaconOn ? p.crimsonBright : p.crimsonDark;
    ctx.fillRect(cx + 8, groundY - 20, 1, 1);

    for (let i = 0; i < this.people.length; i++) {
      this.drawPerson(cx, groundY, this.people[i]);
    }
  }

  private drawPerson(cx: number, groundY: number, person: Person) {
    const ctx = this.ctx;
    const p = this.palette;
    const px = Math.round(cx + person.dx);
    if (px < -4 || px >= this.logicalW + 4) return;
    const py = groundY - 7;
    const stride = person.pauseTimer > 0 && !person.panic ? 0 : Math.floor(person.walkPhase) % 2;

    ctx.fillStyle = p.personLegs;
    if (stride === 0) {
      ctx.fillRect(px, py + 5, 1, 2);
      ctx.fillRect(px + 2, py + 5, 1, 2);
    } else {
      ctx.fillRect(px + (person.dir === 1 ? 1 : -1), py + 5, 1, 2);
      ctx.fillRect(px + (person.dir === 1 ? 2 : 1), py + 5, 1, 2);
    }

    ctx.fillStyle = p.personCoats[person.coatIdx];
    ctx.fillRect(px, py + 2, 3, 3);

    if (person.panic) {
      ctx.fillRect(px - 1, py + (stride === 0 ? 0 : 1), 1, 2);
      ctx.fillRect(px + 3, py + (stride === 1 ? 0 : 1), 1, 2);
    }

    ctx.fillStyle = p.personSkin;
    ctx.fillRect(px, py, 3, 2);

    if (person.alertTimer > 0 && Math.floor(person.alertTimer * 12) % 2 === 0) {
      ctx.fillStyle = p.crimsonBright;
      ctx.fillRect(px + 1, py - 5, 1, 2);
      ctx.fillRect(px + 1, py - 2, 1, 1);
    }
  }

  private drawCutsceneMeteors(cx: number, groundY: number) {
    const ctx = this.ctx;
    const p = this.palette;

    for (let i = 0; i < this.cutsceneMeteors.length; i++) {
      const m = this.cutsceneMeteors[i];
      if (m.impacted) continue;
      const elapsed = this.cutsceneT - m.spawnAt;
      if (elapsed < 0) continue;

      const t = clamp(elapsed / m.duration, 0, 1);
      const mx = cx + m.dxStart + (m.dxTarget - m.dxStart) * t;
      const my = m.yStart + (groundY - 2 - m.yStart) * (t * t);

      ctx.fillStyle = p.crimsonDark;
      ctx.fillRect(Math.round(mx - 1), Math.round(my - 10), 2, 5);
      ctx.fillStyle = p.crimsonBright;
      ctx.fillRect(Math.round(mx - 1), Math.round(my - 6), 3, 4);
      ctx.fillStyle = p.flameCore;
      ctx.fillRect(Math.round(mx - 1), Math.round(my - 2), 3, 3);
    }
  }

  private drawRocket(rx: number, ry: number, thrust: 'off' | 'launch' | 'flight') {
    const ctx = this.ctx;
    const p = this.palette;
    const ox = rx - Math.floor(ROCKET_W / 2);
    const oy = ry - Math.floor(ROCKET_H / 2);

    const colorMap: Record<string, string> = {
      O: p.rocketOutline,
      R: p.crimson,
      H: p.rocketHull,
      S: p.rocketShade,
      B: p.cobaltDark,
      W: p.rocketWindow,
      C: p.rocketWindowHighlight,
    };

    for (let r = 0; r < ROCKET_SPRITE.length; r++) {
      const row = ROCKET_SPRITE[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === '.') continue;
        ctx.fillStyle = colorMap[ch];
        ctx.fillRect(ox + c, oy + r, 1, 1);
      }
    }

    if (thrust !== 'off') {
      const flicker = Math.floor(this.time * 24) % 3;
      const plumeLen = thrust === 'launch' ? 7 + flicker * 2 : 3 + flicker;
      const fx = rx - 1;
      const fy = oy + ROCKET_H - 1;

      ctx.fillStyle = p.crimson;
      ctx.fillRect(fx - 1, fy, 5, Math.max(2, plumeLen - 2));
      ctx.fillRect(fx, fy + plumeLen - 2, 3, 2);
      ctx.fillRect(fx + 1, fy + plumeLen, 1, flicker === 0 ? 1 : 2);

      ctx.fillStyle = p.flameCore;
      ctx.fillRect(fx, fy, 3, Math.max(1, Math.floor(plumeLen * 0.55)));
      ctx.fillRect(fx + 1, fy + Math.floor(plumeLen * 0.55), 1, 1);
    }
  }

  private drawBullets() {
    const ctx = this.ctx;
    const p = this.palette;

    for (let i = 0; i < this.bullets.length; i++) {
      const b = this.bullets[i];
      const bx = Math.round(b.x);
      const by = Math.round(b.y);
      ctx.fillStyle = p.cobaltDark;
      ctx.fillRect(bx, by + 3, 2, 3);
      ctx.fillStyle = p.cobalt;
      ctx.fillRect(bx, by + 1, 2, 3);
      ctx.fillStyle = p.cobaltBright;
      ctx.fillRect(bx, by, 2, 1);
    }
  }

  private drawDebris() {
    for (let i = 0; i < this.debris.length; i++) {
      const d = this.debris[i];
      const dx = Math.round(d.x - d.w / 2);
      const dy = Math.round(d.y - d.h / 2);

      if (d.isShard) {
        this.drawShard(dx, dy, d);
      } else if (d.tier === 1) {
        this.drawBug(dx, dy, d);
      } else if (d.tier === 2) {
        this.drawPacket(dx, dy, d);
      } else {
        this.drawSlab(dx, dy, d);
      }
    }
  }

  private drawShard(x: number, y: number, d: Debris) {
    const ctx = this.ctx;
    const p = this.palette;
    const outer = d.flash > 0 ? p.flash : p.crimson;
    ctx.fillStyle = outer;
    ctx.fillRect(x + 2, y, 1, 5);
    ctx.fillRect(x, y + 2, 5, 1);
    ctx.fillRect(x + 1, y + 1, 3, 3);
    if (d.flash <= 0) {
      ctx.fillStyle = p.flameCore;
      ctx.fillRect(x + 2, y + 2, 1, 1);
    }
  }

  private drawStrikes() {
    const ctx = this.ctx;
    const p = this.palette;

    for (let i = 0; i < this.strikes.length; i++) {
      const s = this.strikes[i];
      const sx = Math.round(s.x);

      if (!s.active) {
        const blinkFreq = s.warnLeft < 0.28 ? 28 : 14;
        const on = Math.floor(this.time * blinkFreq) % 2 === 0;
        if (!on) continue;

        ctx.fillStyle = p.crimson;
        ctx.globalAlpha = 0.35;
        for (let y = 24; y < this.logicalH; y += 6) {
          ctx.fillRect(sx, y, 1, 2);
        }
        ctx.globalAlpha = 1;

        ctx.fillStyle = p.crimsonBright;
        ctx.fillRect(sx - 2, 20, 5, 1);
        ctx.fillRect(sx - 1, 21, 3, 1);
        ctx.fillRect(sx, 22, 1, 1);
        ctx.fillStyle = p.flameCore;
        ctx.fillRect(sx, 14, 1, 3);
        ctx.fillRect(sx, 18, 1, 1);
        continue;
      }

      const ox = sx - 3;
      const oy = Math.round(s.y - STRIKE_H / 2);
      const armor = s.flash > 0 ? p.flash : p.slabShade;
      const edge = s.flash > 0 ? p.flash : p.slabPin;

      ctx.fillStyle = p.crimsonDark;
      ctx.fillRect(ox + 2, oy - 6, 3, 6);
      ctx.fillStyle = p.crimson;
      ctx.fillRect(ox + 1, oy - 2, 5, 4);

      ctx.fillStyle = armor;
      ctx.fillRect(ox + 1, oy + 1, 5, 9);
      ctx.fillRect(ox, oy + 3, 7, 5);
      ctx.fillStyle = edge;
      ctx.fillRect(ox + 1, oy + 10, 5, 2);
      ctx.fillRect(ox + 2, oy + 12, 3, 1);
      ctx.fillRect(ox + 3, oy + 13, 1, 1);

      if (s.flash <= 0) {
        ctx.fillStyle = p.crimsonBright;
        ctx.fillRect(ox + 3, oy + 2, 1, 9);
        ctx.fillStyle = p.flameCore;
        ctx.fillRect(ox + 3, oy + 10, 1, 2);
      }
    }
  }

  private drawBug(x: number, y: number, d: Debris) {
    const ctx = this.ctx;
    const p = this.palette;
    const frame = Math.floor(d.wobblePhase) % 2;
    const main = d.flash > 0 ? p.flash : p.bugShell;
    const shade = d.flash > 0 ? p.flash : p.bugShade;

    ctx.fillStyle = shade;
    ctx.fillRect(x + 1, y + (frame === 0 ? 0 : 1), 1, 1);
    ctx.fillRect(x + 6, y + (frame === 0 ? 1 : 0), 1, 1);
    ctx.fillRect(x, y + (frame === 0 ? 3 : 4), 1, 2);
    ctx.fillRect(x + 7, y + (frame === 0 ? 4 : 3), 1, 2);

    ctx.fillStyle = main;
    ctx.fillRect(x + 1, y + 2, 6, 4);
    ctx.fillRect(x + 2, y + 1, 4, 1);
    ctx.fillStyle = shade;
    ctx.fillRect(x + 2, y + 5, 4, 1);

    if (d.flash <= 0) {
      ctx.fillStyle = p.crimsonBright;
      ctx.fillRect(x + 2, y + 3, 1, 1);
      ctx.fillRect(x + 5, y + 3, 1, 1);
    }
  }

  private drawPacket(x: number, y: number, d: Debris) {
    const ctx = this.ctx;
    const p = this.palette;
    const damaged = d.hp < d.maxHp;
    const main = d.flash > 0 ? p.flash : p.packetShell;
    const shade = d.flash > 0 ? p.flash : p.packetShade;

    ctx.fillStyle = main;
    ctx.fillRect(x, y + 1, 13, 8);
    ctx.fillRect(x + 1, y, 11, 10);

    if (d.flash <= 0) {
      ctx.fillStyle = p.crack;
      ctx.fillRect(x + 2, y + 2, 9, 6);

      ctx.fillStyle = shade;
      ctx.fillRect(x + 1, y + 8, 11, 2);
      ctx.fillRect(x + 11, y + 1, 2, 8);

      ctx.fillStyle = damaged ? p.crimsonBright : p.crimson;
      ctx.fillRect(x + 6, y + 3, 1, 2);
      ctx.fillRect(x + 6, y + 6, 1, 1);

      if (damaged) {
        ctx.fillStyle = p.crack;
        ctx.fillRect(x + 1, y + 1, 2, 1);
        ctx.fillRect(x + 3, y + 2, 1, 2);
        ctx.fillRect(x + 9, y + 6, 2, 1);
        ctx.fillRect(x + 10, y + 7, 2, 2);
        ctx.fillStyle = p.crimson;
        ctx.fillRect(x + 2, y + 4, 1, 2);
      }
    }
  }

  private drawSlab(x: number, y: number, d: Debris) {
    const ctx = this.ctx;
    const p = this.palette;
    const dmg = d.maxHp - d.hp;
    const jitterX = dmg >= 2 && Math.floor(this.time * 22) % 2 === 0 ? 1 : 0;
    const sx = x + jitterX;
    const main = d.flash > 0 ? p.flash : p.slabShell;
    const shade = d.flash > 0 ? p.flash : p.slabShade;

    if (d.flash <= 0) {
      ctx.fillStyle = p.slabPin;
      for (let px = 3; px <= 15; px += 4) {
        ctx.fillRect(sx + px, y, 2, 1);
        ctx.fillRect(sx + px, y + 13, 2, 1);
      }
    }

    ctx.fillStyle = main;
    ctx.fillRect(sx + 1, y + 1, 17, 12);

    if (d.flash <= 0) {
      ctx.fillStyle = shade;
      ctx.fillRect(sx + 1, y + 11, 17, 2);
      ctx.fillRect(sx + 16, y + 1, 2, 12);

      ctx.fillStyle = p.crack;
      ctx.fillRect(sx + 3, y + 3, 13, 8);

      ctx.fillStyle = dmg === 0 ? p.cobalt : dmg === 1 ? p.crimson : p.crimsonBright;
      ctx.fillRect(sx + 5, y + 5, 4, 1);
      ctx.fillRect(sx + 8, y + 5, 1, 4);
      ctx.fillRect(sx + 11, y + 7, 3, 1);

      ctx.fillStyle = p.slabPin;
      ctx.fillRect(sx + 2, y + 2, 1, 1);
      ctx.fillRect(sx + 15, y + 2, 1, 1);
      ctx.fillRect(sx + 2, y + 11, 1, 1);
      ctx.fillRect(sx + 15, y + 11, 1, 1);

      for (let pip = 0; pip < 3; pip++) {
        ctx.fillStyle = pip < d.hp ? (d.hp === 1 ? p.crimsonBright : p.crimson) : p.crack;
        ctx.fillRect(sx + 5 + pip * 3, y + 9, 2, 1);
      }

      if (dmg >= 1) {
        ctx.fillStyle = p.crack;
        ctx.fillRect(sx + 1, y + 2, 2, 1);
        ctx.fillRect(sx + 3, y + 3, 2, 1);
        ctx.fillRect(sx + 4, y + 4, 1, 2);
      }
      if (dmg >= 2) {
        ctx.fillStyle = p.crack;
        ctx.fillRect(sx + 15, y + 1, 3, 2);
        ctx.fillRect(sx + 13, y + 3, 2, 1);
        ctx.fillRect(sx + 11, y + 4, 2, 2);
        ctx.fillRect(sx + 6, y + 10, 2, 3);
        ctx.fillStyle = p.crimsonBright;
        ctx.fillRect(sx + 10, y + 5, 1, 2);
        ctx.fillRect(sx + 5, y + 6, 1, 1);
      }
    }
  }

  private drawParticles() {
    const ctx = this.ctx;
    for (let i = 0; i < this.particles.length; i++) {
      const pt = this.particles[i];
      const alpha = 1 - pt.life / pt.maxLife;
      if (alpha <= 0.05) continue;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }
    ctx.globalAlpha = 1;
  }

  private drawPopups() {
    const ctx = this.ctx;
    const p = this.palette;
    for (let i = 0; i < this.popups.length; i++) {
      const pop = this.popups[i];
      const alpha = Math.min(1, (1 - pop.life / pop.maxLife) * 1.6);
      ctx.globalAlpha = alpha;
      ctx.fillStyle =
        pop.kind === 'best' ? p.popupBest : pop.kind === 'accent' ? p.popupAccent : p.popupText;
      this.drawTinyText(pop.text, Math.round(pop.x), Math.round(pop.y));
    }
    ctx.globalAlpha = 1;
  }

  private drawTinyText(text: string, centerX: number, topY: number) {
    const ctx = this.ctx;
    const chars = text.toUpperCase().split('');
    const totalW = chars.length * 4 - 1;
    const clampedCenterX = clamp(centerX, Math.ceil(totalW / 2) + 2, this.logicalW - Math.ceil(totalW / 2) - 2);
    let cursorX = Math.round(clampedCenterX - totalW / 2);

    for (let i = 0; i < chars.length; i++) {
      const glyph = BITMAP_FONT[chars[i]] ?? BITMAP_FONT[' '];
      for (let r = 0; r < glyph.length; r++) {
        for (let c = 0; c < 3; c++) {
          if (glyph[r][c] === '1') {
            ctx.fillRect(cursorX + c, topY + r, 1, 1);
          }
        }
      }
      cursorX += 4;
    }
  }
}
