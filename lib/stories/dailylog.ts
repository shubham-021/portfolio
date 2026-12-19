import { createVolume, type Volume } from 'ply2d';
import { splatFxDiscZ } from 'ply2d/fx';
import {
  MAT_CHROME,
  MAT_GLASS,
  MAT_MATTE,
  MAT_SATIN,
  PAL,
  STORY_H,
  STORY_W,
  bgCloud,
  bgEllipse,
  bgGradV,
  bgLightCone,
  bgMoon,
  bgRect,
  bgStar,
  buildHumanVolume,
  buildSpeechBubbleVolume,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  projectWorldPoint,
  renderDiorama,
  seg,
  smoothAngleLerp,
  type DioramaCamera,
  type HumanPose,
  type ProjectStoryDefinition,
  type StoryActor,
} from './core';

interface DailyLogAssets {
  floor: Volume;
  building: Volume;
  streetlamp: Volume;
  kiosk: Volume;
  hydrant: Volume;
  man: Record<HumanPose, Volume>;
  foldedPaper: Volume;
  openPaper: Volume;
  aiBadge: Volume;
}

const MAN_STYLE = {
  jacket: PAL.cobalt,
  jacketShade: PAL.cobaltDark,
  pants: PAL.charcoal,
  hair: PAL.hairDark,
  hairHighlight: PAL.hairMid,
  tie: PAL.crimsonBright,
};

let cache: DailyLogAssets | null = null;

function getAssets(): DailyLogAssets {
  if (cache) return cache;

  const floor = createVolume(172, 92, 8, { name: 'dl2-floor' });
  floor.fillBox(0, 0, 0, 171, 91, 3, PAL.graphite, MAT_MATTE);
  floor.fillBox(0, 0, 4, 171, 53, 7, PAL.sidewalk, MAT_MATTE);
  for (let x = 0; x < 172; x += 20) {
    floor.fillBox(x, 0, 7, x, 52, 7, PAL.sidewalkSeam, MAT_MATTE);
  }
  floor.fillBox(0, 24, 7, 171, 24, 7, PAL.sidewalkSeam, MAT_MATTE);
  floor.fillBox(0, 51, 6, 171, 54, 7, PAL.sidewalkLight, MAT_MATTE);
  floor.fillBox(0, 54, 4, 171, 54, 5, PAL.boneDark, MAT_MATTE);
  floor.fillBox(0, 55, 4, 171, 91, 5, PAL.asphalt, MAT_MATTE);
  for (let x = 0; x < 172; x += 6) {
    floor.fillBox(x, 55, 5, Math.min(171, x + 2), 91, 5, PAL.asphaltAlt, MAT_MATTE);
  }
  for (let x = 8; x < 164; x += 28) {
    floor.fillBox(x, 72, 5, x + 15, 74, 5, PAL.asphaltLine, MAT_MATTE);
  }

  const building = createVolume(56, 32, 84, { name: 'dl2-building' });
  building.fillBox(0, 0, 0, 55, 31, 77, PAL.brick, MAT_MATTE);
  for (let z = 14; z < 74; z += 4) {
    building.fillBox(0, 31, z, 55, 31, z, PAL.mortar, MAT_MATTE);
    if (z % 8 === 0) {
      for (let x = 3; x < 54; x += 10) {
        building.fillBox(x, 31, z + 1, Math.min(54, x + 3), 31, z + 2, PAL.brickLit, MAT_MATTE);
      }
    }
  }
  building.fillBox(0, 0, 0, 55, 31, 11, PAL.slate, MAT_MATTE);
  building.fillBox(0, 29, 11, 55, 31, 12, PAL.boneDark, MAT_MATTE);
  building.fillBox(0, 0, 75, 55, 31, 78, PAL.brickDark, MAT_MATTE);
  building.fillBox(0, 30, 76, 55, 31, 77, PAL.boneDark, MAT_MATTE);
  building.fillBox(2, 2, 77, 53, 29, 80, PAL.slate, MAT_MATTE);
  building.fillBox(1, 1, 78, 54, 2, 82, PAL.brickDark, MAT_MATTE);
  building.fillBox(1, 29, 78, 54, 30, 82, PAL.brickDark, MAT_MATTE);
  building.fillBox(8, 6, 80, 23, 18, 83, PAL.steel, MAT_CHROME);
  building.fillBox(10, 8, 83, 16, 16, 83, PAL.charcoal, MAT_MATTE);
  building.fillBox(12, 10, 83, 14, 14, 83, PAL.steelLight, MAT_CHROME);
  building.fillBox(7, 30, 0, 19, 31, 19, PAL.woodDark, MAT_MATTE);
  building.fillBox(9, 31, 2, 17, 31, 17, PAL.glass, MAT_GLASS);
  building.fillBox(15, 31, 8, 16, 31, 9, PAL.brass, MAT_CHROME);
  building.fillBox(25, 31, 4, 47, 31, 18, PAL.graphite, MAT_MATTE);
  building.fillBox(27, 31, 6, 45, 31, 16, PAL.cobalt, MAT_GLASS, true);
  building.fillBox(36, 31, 6, 36, 31, 16, PAL.graphite, MAT_MATTE);
  building.fillBox(24, 30, 19, 48, 31, 22, PAL.boneDark, MAT_MATTE);
  for (const wz of [28, 46, 62]) {
    for (const wx of [8, 33]) {
      building.fillBox(wx, 31, wz, wx + 13, 31, wz + 11, PAL.graphite, MAT_MATTE);
      const isLit = (wz === 46 && wx === 8) || (wz === 28 && wx === 33) || (wz === 62 && wx === 33);
      building.fillBox(
        wx + 1,
        31,
        wz + 1,
        wx + 12,
        31,
        wz + 10,
        isLit ? PAL.warmGlow : PAL.screenDark,
        isLit ? MAT_SATIN : MAT_GLASS,
        isLit
      );
      building.fillBox(wx + 6, 31, wz + 1, wx + 7, 31, wz + 10, PAL.charcoal, MAT_MATTE);
      building.fillBox(wx + 1, 31, wz + 5, wx + 12, 31, wz + 5, PAL.charcoal, MAT_MATTE);
      building.fillBox(wx - 2, 31, wz - 2, wx + 15, 31, wz - 1, PAL.bone, MAT_MATTE);
      building.fillBox(wx - 1, 31, wz + 12, wx + 14, 31, wz + 12, PAL.boneDark, MAT_MATTE);
    }
  }
  building.fillBox(55, 10, 46, 55, 21, 56, PAL.graphite, MAT_MATTE);
  building.fillBox(55, 12, 48, 55, 19, 54, PAL.warmGlow, MAT_SATIN, true);
  building.fillBox(55, 15, 48, 55, 16, 54, PAL.charcoal, MAT_MATTE);

  const streetlamp = createVolume(14, 14, 64, { name: 'dl2-lamp' });
  streetlamp.fillBox(4, 4, 0, 9, 9, 4, PAL.graphite, MAT_MATTE);
  streetlamp.fillBox(5, 5, 4, 8, 8, 11, PAL.charcoal, MAT_CHROME);
  streetlamp.fillBox(6, 6, 11, 7, 7, 50, PAL.charcoal, MAT_CHROME);
  streetlamp.fillBox(4, 4, 50, 9, 9, 52, PAL.graphite, MAT_MATTE);
  streetlamp.fillBox(4, 4, 53, 9, 9, 59, PAL.warmGlow, MAT_GLASS, true);
  streetlamp.fillBox(4, 4, 53, 4, 4, 59, PAL.graphite, MAT_MATTE);
  streetlamp.fillBox(9, 4, 53, 9, 4, 59, PAL.graphite, MAT_MATTE);
  streetlamp.fillBox(4, 9, 53, 4, 9, 59, PAL.graphite, MAT_MATTE);
  streetlamp.fillBox(9, 9, 53, 9, 9, 59, PAL.graphite, MAT_MATTE);
  streetlamp.fillBox(3, 3, 60, 10, 10, 61, PAL.graphite, MAT_MATTE);
  streetlamp.fillBox(5, 5, 62, 8, 8, 63, PAL.charcoal, MAT_MATTE);

  const kiosk = createVolume(52, 32, 58, { name: 'dl2-kiosk' });
  kiosk.fillBox(2, 2, 0, 49, 26, 20, PAL.woodDark, MAT_MATTE);
  for (let x = 6; x <= 44; x += 6) {
    kiosk.fillBox(x, 26, 2, x + 3, 26, 18, PAL.wood, MAT_MATTE);
  }
  kiosk.fillBox(0, 23, 20, 51, 30, 22, PAL.bone, MAT_MATTE);
  kiosk.fillBox(2, 2, 22, 5, 25, 42, PAL.woodDark, MAT_MATTE);
  kiosk.fillBox(46, 2, 22, 49, 25, 42, PAL.woodDark, MAT_MATTE);
  kiosk.fillBox(2, 2, 22, 49, 7, 42, PAL.charcoal, MAT_MATTE);
  kiosk.fillBox(6, 8, 24, 45, 9, 40, PAL.warmGlow, MAT_SATIN, true);
  kiosk.fillBox(8, 11, 27, 17, 12, 37, PAL.cobaltBright, MAT_SATIN);
  kiosk.fillBox(10, 12, 33, 15, 12, 35, PAL.white, MAT_MATTE);
  kiosk.fillBox(19, 11, 27, 28, 12, 37, PAL.crimsonBright, MAT_SATIN);
  kiosk.fillBox(21, 12, 33, 26, 12, 35, PAL.paper, MAT_MATTE);
  kiosk.fillBox(35, 11, 27, 44, 12, 37, PAL.brass, MAT_SATIN);
  kiosk.fillBox(37, 12, 33, 42, 12, 35, PAL.charcoal, MAT_MATTE);
  kiosk.fillBox(22, 16, 22, 29, 20, 31, PAL.slate, MAT_MATTE);
  kiosk.fillBox(22, 16, 31, 29, 20, 37, PAL.skin, MAT_MATTE);
  kiosk.set(24, 20, 34, PAL.graphite, MAT_MATTE).set(27, 20, 34, PAL.graphite, MAT_MATTE);
  kiosk.fillBox(21, 16, 37, 30, 22, 39, PAL.crimsonDark, MAT_MATTE);
  kiosk.fillBox(5, 24, 23, 18, 29, 27, PAL.paper, MAT_MATTE);
  kiosk.fillBox(6, 24, 27, 17, 25, 27, PAL.crimsonBright, MAT_SATIN);
  kiosk.fillBox(6, 27, 27, 16, 27, 27, PAL.charcoal, MAT_MATTE);
  kiosk.fillBox(33, 24, 23, 46, 29, 26, PAL.paper, MAT_MATTE);
  kiosk.fillBox(34, 24, 26, 45, 25, 26, PAL.cobaltBright, MAT_SATIN);
  for (let x = 0; x <= 51; x++) {
    const stripe = Math.floor(x / 6) % 2 === 0 ? PAL.crimsonBright : PAL.paper;
    kiosk.fillBox(x, 0, 44, x, 11, 46, stripe, MAT_SATIN);
    kiosk.fillBox(x, 12, 42, x, 22, 44, stripe, MAT_SATIN);
    kiosk.fillBox(x, 23, 40, x, 31, 42, stripe, MAT_SATIN);
    if (x % 6 !== 0 && x % 6 !== 5) {
      kiosk.fillBox(x, 31, 37, x, 31, 40, stripe, MAT_SATIN);
    } else {
      kiosk.fillBox(x, 31, 38, x, 31, 40, stripe, MAT_SATIN);
    }
  }
  kiosk.fillBox(6, 12, 47, 45, 19, 56, PAL.crimsonDark, MAT_MATTE);
  kiosk.fillBox(8, 19, 48, 43, 19, 55, PAL.paper, MAT_SATIN, true);
  kiosk.fillBox(10, 19, 49, 11, 19, 54, PAL.graphite, MAT_MATTE);
  kiosk.fillBox(14, 19, 49, 15, 19, 54, PAL.graphite, MAT_MATTE);
  kiosk.fillBox(12, 19, 52, 12, 19, 53, PAL.graphite, MAT_MATTE);
  kiosk.fillBox(13, 19, 50, 13, 19, 51, PAL.graphite, MAT_MATTE);
  kiosk.fillBox(18, 19, 49, 19, 19, 54, PAL.graphite, MAT_MATTE);
  kiosk.fillBox(18, 19, 54, 22, 19, 54, PAL.graphite, MAT_MATTE);
  kiosk.fillBox(18, 19, 52, 21, 19, 52, PAL.graphite, MAT_MATTE);
  kiosk.fillBox(18, 19, 49, 22, 19, 49, PAL.graphite, MAT_MATTE);
  kiosk.fillBox(25, 19, 50, 26, 19, 54, PAL.graphite, MAT_MATTE);
  kiosk.fillBox(30, 19, 50, 31, 19, 54, PAL.graphite, MAT_MATTE);
  kiosk.fillBox(26, 19, 49, 27, 19, 50, PAL.graphite, MAT_MATTE);
  kiosk.fillBox(29, 19, 49, 30, 19, 50, PAL.graphite, MAT_MATTE);
  kiosk.fillBox(28, 19, 50, 28, 19, 52, PAL.graphite, MAT_MATTE);
  kiosk.fillBox(34, 19, 54, 39, 19, 54, PAL.crimsonDark, MAT_MATTE);
  kiosk.fillBox(34, 19, 52, 35, 19, 53, PAL.crimsonDark, MAT_MATTE);
  kiosk.fillBox(34, 19, 52, 39, 19, 52, PAL.crimsonDark, MAT_MATTE);
  kiosk.fillBox(38, 19, 50, 39, 19, 51, PAL.crimsonDark, MAT_MATTE);
  kiosk.fillBox(34, 19, 49, 39, 19, 49, PAL.crimsonDark, MAT_MATTE);

  const hydrant = createVolume(10, 10, 16, { name: 'dl2-hydrant' });
  hydrant.fillBox(2, 2, 0, 7, 7, 2, PAL.crimsonDark, MAT_MATTE);
  hydrant.fillBox(3, 3, 3, 6, 6, 11, PAL.crimsonBright, MAT_SATIN);
  hydrant.fillBox(1, 4, 7, 8, 5, 9, PAL.steel, MAT_CHROME);
  hydrant.fillBox(4, 7, 7, 5, 8, 9, PAL.steelLight, MAT_CHROME);
  hydrant.fillBox(2, 2, 11, 7, 7, 13, PAL.crimson, MAT_SATIN);
  hydrant.fillBox(4, 4, 14, 5, 5, 15, PAL.steel, MAT_CHROME);

  const foldedPaper = createVolume(14, 10, 5, { name: 'dl2-folded-paper' });
  foldedPaper.fillBox(0, 0, 0, 13, 9, 3, PAL.paper, MAT_MATTE);
  foldedPaper.fillBox(2, 2, 4, 11, 3, 4, PAL.crimsonBright, MAT_SATIN);
  foldedPaper.fillBox(2, 5, 4, 7, 5, 4, PAL.charcoal, MAT_MATTE);
  foldedPaper.fillBox(2, 7, 4, 11, 7, 4, PAL.slate, MAT_MATTE);

  const openPaper = createVolume(24, 5, 18, { name: 'dl2-open-paper' });
  openPaper.fillBox(0, 0, 0, 11, 2, 17, PAL.paper, MAT_MATTE);
  openPaper.fillBox(12, 2, 0, 23, 4, 17, PAL.paper, MAT_MATTE);
  openPaper.fillBox(11, 1, 0, 12, 3, 17, PAL.paperEdge, MAT_MATTE);
  openPaper.fillBox(2, 2, 14, 9, 2, 15, PAL.crimsonBright, MAT_SATIN);
  openPaper.fillBox(2, 2, 12, 9, 2, 12, PAL.charcoal, MAT_MATTE);
  for (const lz of [9, 7, 5, 3]) {
    openPaper.fillBox(2, 2, lz, 9, 2, lz, PAL.slate, MAT_MATTE);
  }
  openPaper.fillBox(14, 4, 11, 21, 4, 15, PAL.cobaltBright, MAT_SATIN);
  openPaper.fillBox(15, 4, 12, 20, 4, 13, PAL.cyanGlow, MAT_SATIN);
  openPaper.fillBox(14, 4, 9, 21, 4, 9, PAL.charcoal, MAT_MATTE);
  for (const lz of [7, 5, 3]) {
    openPaper.fillBox(14, 4, lz, 20, 4, lz, PAL.slate, MAT_MATTE);
  }

  const man: Record<HumanPose, Volume> = {
    stand: buildHumanVolume('stand', MAN_STYLE, 'dl2-man-stand'),
    walkA: buildHumanVolume('walkA', MAN_STYLE, 'dl2-man-walkA'),
    walkB: buildHumanVolume('walkB', MAN_STYLE, 'dl2-man-walkB'),
    reach: buildHumanVolume('reach', MAN_STYLE, 'dl2-man-reach'),
    read: buildHumanVolume('read', MAN_STYLE, 'dl2-man-read'),
    sit: buildHumanVolume('sit', MAN_STYLE, 'dl2-man-sit'),
  };

  const built: DailyLogAssets = {
    floor: floor.build({ normals: true, name: 'dl2-floor' }),
    building: building.build({ normals: true, name: 'dl2-building' }),
    streetlamp: streetlamp.build({ normals: true, name: 'dl2-lamp' }),
    kiosk: kiosk.build({ normals: true, name: 'dl2-kiosk' }),
    hydrant: hydrant.build({ normals: true, name: 'dl2-hydrant' }),
    man,
    foldedPaper: foldedPaper.build({ normals: true, name: 'dl2-folded-paper' }),
    openPaper: openPaper.build({ normals: true, name: 'dl2-open-paper' }),
    aiBadge: buildSpeechBubbleVolume('ai', PAL.cobaltBright, 'dl2-ai-bubble'),
  };
  cache = built;
  return built;
}

const CAM: DioramaCamera = {
  originX: 108,
  originY: 162,
  squash: 0.62,
  sceneYaw: 0.0,
};

function drawCityWorld(stage: Parameters<typeof bgRect>[0], isDark: boolean) {
  if (isDark) {
    bgGradV(stage, 0, 0, 215, 136, [
      [14, 19, 36],
      [26, 36, 62],
      [54, 52, 82],
      [96, 66, 78],
    ]);
    bgMoon(stage, 166, 32, 10, [246, 238, 206], [24, 34, 58]);
    const stars: Array<[number, number, boolean]> = [
      [22, 16, false], [44, 28, true], [78, 12, false], [96, 34, false],
      [118, 18, true], [140, 26, false], [192, 14, false], [198, 42, false],
      [12, 42, false], [134, 44, false],
    ];
    for (const [sx, sy, plus] of stars) bgStar(stage, sx, sy, [236, 234, 224], plus);
    bgCloud(stage, 72, 46, 38, [46, 52, 78], [32, 38, 60]);
    bgCloud(stage, 188, 62, 34, [52, 54, 78], [36, 38, 58]);
  } else {
    bgGradV(stage, 0, 0, 215, 136, [
      [88, 142, 206],
      [138, 182, 226],
      [196, 218, 236],
      [244, 232, 208],
    ]);
    bgEllipse(stage, 170, 34, 11, 11, [252, 238, 184]);
    bgCloud(stage, 62, 34, 42, [250, 248, 242], [218, 226, 236]);
    bgCloud(stage, 138, 46, 36, [250, 248, 242], [220, 228, 236]);
    bgCloud(stage, 198, 28, 28, [248, 246, 240], [214, 224, 236]);
  }

  const farCol = isDark ? ([24, 28, 46] as [number, number, number]) : ([154, 170, 192] as [number, number, number]);
  const midCol = isDark ? ([34, 38, 56] as [number, number, number]) : ([128, 144, 168] as [number, number, number]);
  const winCol = isDark ? ([224, 198, 134] as [number, number, number]) : ([214, 228, 242] as [number, number, number]);
  const farTowers = [
    [0, 56, 22], [20, 44, 26], [44, 62, 18], [62, 38, 28], [88, 58, 24],
    [110, 48, 26], [134, 60, 20], [152, 42, 26], [176, 54, 22], [196, 46, 24],
  ];
  for (const [x, top, w] of farTowers) {
    bgRect(stage, x, top, x + w, 138, farCol);
  }
  const midTowers = [
    [68, 70, 28], [94, 58, 24], [116, 76, 26], [140, 66, 22], [160, 72, 30], [188, 60, 30],
  ];
  for (const [x, top, w] of midTowers) {
    bgRect(stage, x, top, x + w, 138, midCol);
    for (let wy = top + 8; wy < 126; wy += 10) {
      for (let wx = x + 4; wx < x + w - 4; wx += 7) {
        if ((wx * 7 + wy * 3) % 5 < (isDark ? 2 : 3)) {
          bgRect(stage, wx, wy, wx + 2, wy + 3, winCol);
        }
      }
    }
  }

  bgEllipse(stage, 196, 118, 16, 14, isDark ? [34, 62, 48] : [68, 118, 78]);
  bgEllipse(stage, 204, 124, 12, 10, isDark ? [44, 78, 58] : [92, 144, 96]);
  bgRect(stage, 72, 122, 215, 138, isDark ? [38, 40, 48] : [132, 130, 124]);
  for (let fx = 76; fx < 216; fx += 6) {
    bgRect(stage, fx, 118, fx + 1, 138, isDark ? [28, 30, 36] : [104, 104, 102]);
  }

  bgRect(stage, 0, 138, 215, 176, isDark ? [116, 114, 110] : [178, 176, 168]);
  for (let sx = 0; sx < 216; sx += 24) {
    bgRect(stage, sx, 138, sx, 176, isDark ? [92, 90, 88] : [152, 150, 142]);
  }
  bgRect(stage, 0, 156, 215, 156, isDark ? [98, 96, 94] : [158, 156, 148]);
  bgRect(stage, 0, 175, 215, 177, isDark ? [146, 144, 138] : [206, 204, 196]);
  bgRect(stage, 0, 178, 215, 180, isDark ? [74, 74, 78] : [134, 132, 128]);
  bgRect(stage, 0, 181, 215, 215, isDark ? [38, 41, 50] : [64, 68, 80]);
  for (let rx = 0; rx < 216; rx += 8) {
    bgRect(stage, rx, 181, rx + 3, 215, isDark ? [34, 36, 44] : [58, 62, 74]);
  }
  for (let lx = 6; lx < 212; lx += 30) {
    bgRect(stage, lx, 196, lx + 16, 198, isDark ? [178, 174, 154] : [224, 218, 196]);
  }
  bgLightCone(stage, 98, 94, 28, 174, [248, 222, 148], isDark ? 0.36 : 0.16);
}

export const dailyLogStory: ProjectStoryDefinition = {
  id: 'dailylog',
  width: STORY_W,
  height: STORY_H,
  duration: 6.8,
  render(t, ctx) {
    const a = getAssets();
    const actors: StoryActor[] = [
      { vol: a.building, x: -56, y: -28, z: 0, partId: 2 },
      { vol: a.streetlamp, x: -10, y: -14, z: 0, partId: 3 },
      { vol: a.kiosk, x: 40, y: -24, z: 0, partId: 4 },
      { vol: a.hydrant, x: 74, y: -2, z: 0, partId: 5 },
    ];

    const walkP = seg(t, 0.0, 3.3);
    const turnInP = easeInOutCubic(seg(t, 3.2, 3.7));
    const reachP = seg(t, 3.6, 4.25);
    const turnOutP = easeInOutCubic(seg(t, 4.25, 4.85));
    const readP = seg(t, 4.75, 5.4);
    const badgePop = seg(t, 5.3, 5.75);
    const badgeSettle = seg(t, 6.2, 6.6);

    const mx = lerp(-72, 40, walkP);
    const my = 0;

    let pose: HumanPose = 'stand';
    let mz = 0;
    let myaw = -Math.PI * 0.5;

    if (t < 3.3) {
      const cycle = t * 5.2;
      const stepPhase = cycle % 2;
      pose = stepPhase < 0.72 ? 'walkA' : stepPhase < 1.0 ? 'stand' : stepPhase < 1.72 ? 'walkB' : 'stand';
      mz = Math.abs(Math.sin(cycle * Math.PI)) * 2.2;
    } else if (t < 4.25) {
      myaw = smoothAngleLerp(-Math.PI * 0.5, Math.PI * 0.96, turnInP);
      pose = reachP > 0.15 ? 'reach' : 'stand';
    } else {
      myaw = smoothAngleLerp(Math.PI * 0.96, -0.32, turnOutP);
      pose = readP > 0.1 ? 'read' : 'stand';
    }

    actors.push({
      vol: a.man[pose],
      x: mx,
      y: my,
      z: mz,
      yaw: myaw,
      pitch: t >= 5.2 ? 0.07 : 0,
      partId: 6,
    });

    if (t >= 3.85 && t < 4.65) {
      const lift = easeOutCubic(seg(t, 3.85, 4.4));
      actors.push({
        vol: a.foldedPaper,
        x: lerp(42, mx + 4, lift),
        y: lerp(-6, my + 4, lift),
        z: lerp(24, 20, lift),
        yaw: smoothAngleLerp(0, -0.3, lift),
        partId: 7,
      });
    } else if (t >= 4.65) {
      const raise = easeOutCubic(seg(t, 4.65, 5.2));
      actors.push({
        vol: a.openPaper,
        x: mx + 4.4,
        y: my + 11.6,
        z: lerp(14, 17.5, raise),
        yaw: -0.32,
        pitch: -0.18,
        partId: 7,
      });
    }

    if (t >= 5.3 && t < 6.45) {
      const rise = easeOutBack(badgePop);
      const bobZ = 48 + rise * 8 - easeInOutCubic(badgeSettle) * 4;
      actors.push({
        vol: a.aiBadge,
        x: mx + 6,
        y: my + 2,
        z: bobZ,
        yaw: 0,
        partId: 8,
        castShadow: false,
      });
    }

    renderDiorama(ctx, CAM, actors, {
      backdrop: () => drawCityWorld(ctx.stage, ctx.isDark),
      shadowMinY: 138,
      afterOutlines: () => {
        if (t > 0.1 && t < 3.25) {
          const footPhase = (t * 5.2) % 1;
          if (footPhase < 0.45) {
            const p = projectWorldPoint(CAM, mx - 10 - footPhase * 8, my, 2);
            splatFxDiscZ(ctx.fx, ctx.stage, p.x, p.y, 4.4 * (1 - footPhase * 1.4), 170, 1, p.depth + 4);
          }
        }
        if (t >= 5.25 && t <= 5.95) {
          const sp = seg(t, 5.25, 5.95);
          const p = projectWorldPoint(CAM, mx + 5, my + 8, 42 + sp * 8);
          splatFxDiscZ(ctx.fx, ctx.stage, p.x, p.y, 5.4 * (1 - sp), 210, 2, p.depth + 8);
        }
        const lamp = projectWorldPoint(CAM, -10, -14, 56);
        splatFxDiscZ(ctx.fx, ctx.stage, lamp.x, lamp.y, 4.0, 95, 4, lamp.depth - 4);
      },
    });
  },
};
