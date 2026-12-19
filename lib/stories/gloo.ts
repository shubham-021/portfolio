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
  lerp,
  projectWorldPoint,
  renderDiorama,
  seg,
  smoothAngleLerp,
  type DioramaCamera,
  type ProjectStoryDefinition,
  type StoryActor,
} from './core';

type RobotPose = 'idle' | 'talk' | 'walkA' | 'walkB' | 'typeA' | 'typeB';

interface GlooAssets {
  floor: Volume;
  backWall: Volume;
  desk: Volume;
  computerStates: Volume[];
  human: Record<'stand' | 'read', Volume>;
  robot: Record<RobotPose, Volume>;
  bubbleTalk: Volume;
  bubblePrompt: Volume;
  bubbleCheck: Volume;
}

const DEV_STYLE = {
  jacket: PAL.crimson,
  jacketShade: PAL.crimsonDark,
  pants: PAL.charcoal,
  hair: PAL.graphite,
  hairHighlight: PAL.charcoal,
};

function buildRobotVolume(pose: RobotPose): Volume {
  const v = createVolume(28, 28, 44, { name: `gloo2-bot-${pose}` });

  const leftY = pose === 'walkA' ? 12 : pose === 'walkB' ? 8 : 10;
  const rightY = pose === 'walkA' ? 8 : pose === 'walkB' ? 12 : 10;
  v.fillBox(6, leftY - 2, 0, 10, leftY + 5, 4, PAL.graphite, MAT_MATTE);
  v.fillBox(17, rightY - 2, 0, 21, rightY + 5, 4, PAL.graphite, MAT_MATTE);
  v.fillBox(7, leftY - 1, 1, 9, leftY + 4, 1, PAL.slate, MAT_CHROME);
  v.fillBox(18, rightY - 1, 1, 20, rightY + 4, 1, PAL.slate, MAT_CHROME);
  v.fillBox(7, leftY, 5, 9, leftY + 3, 11, PAL.steel, MAT_CHROME);
  v.fillBox(18, rightY, 5, 20, rightY + 3, 11, PAL.steel, MAT_CHROME);

  v.fillBox(6, 8, 11, 21, 19, 23, PAL.slate, MAT_SATIN);
  v.clear(6, 8, 23).clear(21, 8, 23).clear(6, 19, 23).clear(21, 19, 23);
  v.fillBox(8, 19, 13, 19, 19, 21, PAL.bone, MAT_MATTE);
  v.fillBox(10, 19, 15, 17, 19, 19, PAL.graphite, MAT_MATTE);
  v.fillBox(11, 19, 17, 16, 19, 18, PAL.cobaltBright, MAT_SATIN, true);
  v.fillBox(11, 19, 15, 13, 19, 15, PAL.crimsonBright, MAT_SATIN, true);
  v.fillBox(15, 19, 15, 16, 19, 15, PAL.emeraldGlow, MAT_SATIN, true);

  v.fillBox(11, 11, 24, 16, 16, 25, PAL.charcoal, MAT_CHROME);

  v.fillBox(4, 6, 26, 23, 21, 39, PAL.slateLight, MAT_SATIN);
  v.clear(4, 6, 39).clear(23, 6, 39).clear(4, 21, 39).clear(23, 21, 39);
  v.clear(4, 6, 26).clear(23, 6, 26).clear(4, 21, 26).clear(23, 21, 26);
  v.fillBox(3, 12, 31, 3, 15, 34, PAL.steel, MAT_CHROME);
  v.fillBox(24, 12, 31, 24, 15, 34, PAL.steel, MAT_CHROME);
  v.fillBox(6, 21, 28, 21, 21, 37, PAL.graphite, MAT_MATTE);
  v.fillBox(8, 21, 30, 11, 21, 35, PAL.cobaltBright, MAT_GLASS, true);
  v.fillBox(8, 21, 34, 9, 21, 35, PAL.cyanGlow, MAT_GLASS, true);
  v.fillBox(16, 21, 30, 19, 21, 35, PAL.crimsonBright, MAT_GLASS, true);
  v.fillBox(16, 21, 34, 17, 21, 35, PAL.white, MAT_GLASS, true);
  v.fillBox(13, 13, 40, 14, 14, 41, PAL.steelLight, MAT_CHROME);
  const antColor =
    pose === 'typeA' || pose === 'typeB'
      ? PAL.emeraldGlow
      : pose === 'talk'
        ? PAL.warmGlow
        : PAL.cobaltBright;
  v.fillBox(12, 12, 42, 15, 15, 43, antColor, MAT_SATIN, true);

  if (pose === 'talk') {
    v.fillBox(2, 10, 17, 5, 14, 22, PAL.steel, MAT_CHROME);
    v.fillBox(2, 14, 22, 5, 19, 26, PAL.cobaltBright, MAT_SATIN);
    v.fillBox(22, 10, 15, 25, 14, 22, PAL.steel, MAT_CHROME);
    v.fillBox(22, 14, 15, 25, 18, 17, PAL.crimsonBright, MAT_SATIN);
  } else if (pose === 'typeA') {
    v.fillBox(2, 12, 18, 5, 22, 22, PAL.steel, MAT_CHROME);
    v.fillBox(2, 22, 19, 5, 25, 21, PAL.cobaltBright, MAT_SATIN);
    v.fillBox(22, 12, 16, 25, 22, 20, PAL.steel, MAT_CHROME);
    v.fillBox(22, 22, 16, 25, 25, 18, PAL.crimsonBright, MAT_SATIN);
  } else if (pose === 'typeB') {
    v.fillBox(2, 12, 16, 5, 22, 20, PAL.steel, MAT_CHROME);
    v.fillBox(2, 22, 16, 5, 25, 18, PAL.cobaltBright, MAT_SATIN);
    v.fillBox(22, 12, 18, 25, 22, 22, PAL.steel, MAT_CHROME);
    v.fillBox(22, 22, 19, 25, 25, 21, PAL.crimsonBright, MAT_SATIN);
  } else if (pose === 'walkA') {
    v.fillBox(2, 8, 12, 5, 12, 22, PAL.steel, MAT_CHROME);
    v.fillBox(2, 9, 10, 5, 11, 11, PAL.cobaltBright, MAT_SATIN);
    v.fillBox(22, 14, 12, 25, 18, 22, PAL.steel, MAT_CHROME);
    v.fillBox(22, 15, 10, 25, 17, 11, PAL.crimsonBright, MAT_SATIN);
  } else if (pose === 'walkB') {
    v.fillBox(2, 14, 12, 5, 18, 22, PAL.steel, MAT_CHROME);
    v.fillBox(2, 15, 10, 5, 17, 11, PAL.cobaltBright, MAT_SATIN);
    v.fillBox(22, 8, 12, 25, 12, 22, PAL.steel, MAT_CHROME);
    v.fillBox(22, 9, 10, 25, 11, 11, PAL.crimsonBright, MAT_SATIN);
  } else {
    v.fillBox(2, 10, 12, 5, 14, 22, PAL.steel, MAT_CHROME);
    v.fillBox(2, 10, 10, 5, 13, 11, PAL.cobaltBright, MAT_SATIN);
    v.fillBox(22, 10, 12, 25, 14, 22, PAL.steel, MAT_CHROME);
    v.fillBox(22, 10, 10, 25, 13, 11, PAL.crimsonBright, MAT_SATIN);
  }

  return v.build({ normals: true, name: `gloo2-bot-${pose}`, pivot: [13.5, 13.5, 0] });
}

function buildComputerVolume(step: number): Volume {
  const v = createVolume(44, 36, 44, { name: `gloo2-pc-${step}` });
  v.fillBox(12, 10, 0, 31, 22, 2, PAL.charcoal, MAT_MATTE);
  v.fillBox(18, 12, 3, 25, 18, 9, PAL.steel, MAT_CHROME);
  v.fillBox(4, 10, 10, 39, 20, 39, PAL.slate, MAT_MATTE);
  v.fillBox(5, 19, 11, 38, 20, 38, PAL.graphite, MAT_MATTE);
  v.fillBox(6, 20, 12, 37, 20, 37, PAL.screenDark, MAT_GLASS);
  v.fillBox(8, 20, 34, 9, 20, 35, PAL.crimsonBright, MAT_SATIN, true);
  v.fillBox(12, 20, 34, 13, 20, 35, PAL.brass, MAT_SATIN, true);
  v.fillBox(16, 20, 34, 17, 20, 35, PAL.emeraldGlow, MAT_SATIN, true);
  v.fillBox(7, 20, 32, 36, 20, 32, PAL.charcoal, MAT_MATTE);

  if (step === 0) {
    v.fillBox(8, 20, 28, 10, 20, 29, PAL.cobaltBright, MAT_SATIN, true);
  }
  if (step >= 1) {
    v.fillBox(8, 20, 28, 10, 20, 29, PAL.cobaltBright, MAT_SATIN, true);
    v.fillBox(13, 20, 28, 28, 20, 29, PAL.paper, MAT_SATIN, true);
  }
  if (step >= 2) {
    v.fillBox(8, 20, 24, 24, 20, 25, PAL.cyanGlow, MAT_SATIN, true);
    v.fillBox(27, 20, 24, 34, 20, 25, PAL.brassBright, MAT_SATIN, true);
  }
  if (step >= 3) {
    v.fillBox(8, 20, 20, 18, 20, 21, PAL.crimsonBright, MAT_SATIN, true);
    v.fillBox(21, 20, 20, 33, 20, 21, PAL.paper, MAT_SATIN, true);
  }
  if (step >= 4) {
    v.fillBox(8, 20, 14, 35, 20, 17, PAL.pcb, MAT_MATTE);
    v.fillBox(10, 20, 15, 27, 20, 16, PAL.emeraldGlow, MAT_SATIN, true);
    v.set(30, 20, 15, PAL.emeraldGlow, MAT_SATIN, true);
    v.set(31, 20, 14, PAL.emeraldGlow, MAT_SATIN, true);
    v.set(32, 20, 15, PAL.emeraldGlow, MAT_SATIN, true);
    v.set(33, 20, 16, PAL.emeraldGlow, MAT_SATIN, true);
  }

  v.fillBox(8, 24, 0, 35, 33, 2, PAL.boneDark, MAT_MATTE);
  for (let rowY = 25; rowY <= 31; rowY += 2) {
    for (let kx = 9; kx <= 33; kx += 2) {
      if (rowY === 31 && kx >= 15 && kx <= 25) {
        v.fillBox(15, 31, 3, 26, 31, 3, PAL.cobalt, MAT_SATIN);
        kx = 27;
        continue;
      }
      const col = kx === 9 && rowY === 25 ? PAL.crimsonBright : PAL.paper;
      v.set(kx, rowY, 3, col, MAT_MATTE);
    }
  }
  v.fillBox(36, 4, 0, 43, 19, 15, PAL.charcoal, MAT_MATTE);
  for (let vz = 4; vz <= 10; vz += 2) {
    v.fillBox(37, 19, vz, 42, 19, vz, PAL.graphite, MAT_MATTE);
  }
  v.fillBox(38, 19, 12, 39, 19, 13, step >= 1 ? PAL.emeraldGlow : PAL.cobaltBright, MAT_SATIN, true);
  v.set(41, 19, 12, PAL.crimsonBright, MAT_SATIN, true);

  return v.build({ normals: true, name: `gloo2-pc-${step}`, pivot: [21.5, 17.5, 0] });
}

let cache: GlooAssets | null = null;

function getAssets(): GlooAssets {
  if (cache) return cache;

  const floor = createVolume(172, 92, 8, { name: 'gloo2-floor' });
  floor.fillBox(0, 0, 0, 171, 91, 3, PAL.graphite, MAT_MATTE);
  floor.fillBox(0, 0, 4, 171, 91, 7, PAL.deskSlate, MAT_MATTE);
  for (let x = 0; x < 172; x += 24) {
    floor.fillBox(x, 0, 7, x, 91, 7, PAL.charcoal, MAT_MATTE);
  }
  for (let y = 0; y < 92; y += 24) {
    floor.fillBox(0, y, 7, 171, y, 7, PAL.charcoal, MAT_MATTE);
  }
  floor.fillBox(20, 24, 7, 104, 68, 7, PAL.slateLight, MAT_MATTE);
  floor.fillBox(23, 27, 7, 101, 65, 7, PAL.cobaltDark, MAT_MATTE);
  floor.fillBox(26, 30, 7, 98, 62, 7, PAL.cobalt, MAT_MATTE);
  floor.fillBox(29, 33, 7, 95, 59, 7, PAL.cobaltDark, MAT_MATTE);

  const backWall = createVolume(168, 10, 56, { name: 'gloo2-wall' });
  backWall.fillBox(0, 0, 0, 167, 5, 52, PAL.slate, MAT_MATTE);
  backWall.fillBox(0, 0, 52, 167, 6, 55, PAL.slateLight, MAT_MATTE);
  backWall.fillBox(0, 5, 0, 167, 6, 3, PAL.charcoal, MAT_MATTE);
  backWall.fillBox(12, 4, 28, 69, 9, 30, PAL.wood, MAT_MATTE);
  backWall.fillBox(15, 6, 31, 20, 9, 43, PAL.crimson, MAT_MATTE);
  backWall.fillBox(15, 9, 39, 20, 9, 40, PAL.bone, MAT_MATTE);
  backWall.fillBox(22, 6, 31, 27, 9, 45, PAL.cobalt, MAT_MATTE);
  backWall.fillBox(22, 9, 36, 27, 9, 37, PAL.gold, MAT_MATTE);
  backWall.fillBox(30, 6, 31, 37, 9, 41, PAL.brass, MAT_MATTE);
  backWall.fillBox(41, 6, 31, 47, 9, 44, PAL.sage, MAT_MATTE);
  backWall.fillBox(57, 4, 31, 64, 9, 36, PAL.brickLit, MAT_MATTE);
  backWall.fillBox(56, 4, 36, 65, 9, 37, PAL.brick, MAT_MATTE);
  backWall.fillBox(55, 4, 38, 66, 9, 45, PAL.leaf, MAT_MATTE);
  backWall.fillBox(57, 5, 45, 64, 8, 49, PAL.leafLit, MAT_MATTE);
  backWall.fillBox(96, 5, 28, 125, 7, 47, PAL.bone, MAT_MATTE);
  backWall.fillBox(99, 7, 31, 122, 7, 44, PAL.screenDark, MAT_GLASS);
  backWall.fillBox(102, 7, 37, 113, 7, 40, PAL.cobaltBright, MAT_SATIN, true);
  backWall.fillBox(102, 7, 34, 108, 7, 35, PAL.paper, MAT_SATIN, true);
  backWall.fillBox(115, 7, 34, 119, 7, 38, PAL.crimsonBright, MAT_SATIN, true);

  const desk = createVolume(52, 40, 22, { name: 'gloo2-desk' });
  desk.fillBox(2, 2, 0, 6, 6, 17, PAL.charcoal, MAT_MATTE);
  desk.fillBox(45, 2, 0, 49, 6, 17, PAL.charcoal, MAT_MATTE);
  desk.fillBox(2, 33, 0, 6, 37, 17, PAL.charcoal, MAT_MATTE);
  desk.fillBox(45, 33, 0, 49, 37, 17, PAL.charcoal, MAT_MATTE);
  desk.fillBox(6, 4, 5, 45, 5, 6, PAL.slate, MAT_MATTE);
  desk.fillBox(0, 0, 18, 51, 39, 20, PAL.wood, MAT_MATTE);
  desk.fillBox(0, 0, 21, 51, 39, 21, PAL.woodLight, MAT_MATTE);
  for (let y = 8; y < 38; y += 10) {
    desk.fillBox(0, y, 21, 51, y, 21, PAL.wood, MAT_MATTE);
  }
  desk.fillBox(4, 26, 22, 9, 31, 27, PAL.bone, MAT_MATTE);
  desk.fillBox(5, 27, 27, 8, 30, 27, PAL.woodDark, MAT_MATTE);
  desk.fillBox(2, 28, 23, 3, 29, 26, PAL.bone, MAT_MATTE);

  const built: GlooAssets = {
    floor: floor.build({ normals: true, name: 'gloo2-floor' }),
    backWall: backWall.build({ normals: true, name: 'gloo2-wall' }),
    desk: desk.build({ normals: true, name: 'gloo2-desk' }),
    computerStates: [0, 1, 2, 3, 4].map(buildComputerVolume),
    human: {
      stand: buildHumanVolume('stand', DEV_STYLE, 'gloo2-dev-stand'),
      read: buildHumanVolume('reach', DEV_STYLE, 'gloo2-dev-point'),
    },
    robot: {
      idle: buildRobotVolume('idle'),
      talk: buildRobotVolume('talk'),
      walkA: buildRobotVolume('walkA'),
      walkB: buildRobotVolume('walkB'),
      typeA: buildRobotVolume('typeA'),
      typeB: buildRobotVolume('typeB'),
    },
    bubbleTalk: buildSpeechBubbleVolume('talk', PAL.cobaltBright, 'gloo2-talk'),
    bubblePrompt: buildSpeechBubbleVolume('prompt', PAL.cobaltBright, 'gloo2-prompt'),
    bubbleCheck: buildSpeechBubbleVolume('check', PAL.emeraldGlow, 'gloo2-check'),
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

function drawStudioWorld(stage: Parameters<typeof bgRect>[0], isDark: boolean) {
  bgGradV(
    stage,
    0,
    0,
    215,
    136,
    isDark
      ? [[28, 34, 48], [38, 46, 64], [46, 54, 74]]
      : [[224, 228, 232], [234, 234, 230], [218, 220, 218]]
  );
  for (let x = 0; x < 216; x += 24) {
    bgRect(stage, x, 0, x, 134, isDark ? [34, 40, 56] : [214, 216, 214]);
  }
  bgRect(stage, 0, 0, 215, 5, isDark ? [48, 56, 74] : [196, 198, 196]);
  bgRect(stage, 0, 128, 215, 136, isDark ? [42, 46, 58] : [188, 186, 180]);

  bgRect(stage, 16, 20, 82, 92, isDark ? [74, 82, 98] : [250, 248, 242]);
  if (isDark) {
    bgGradV(stage, 20, 24, 78, 88, [[14, 22, 44], [28, 44, 76], [76, 66, 92]]);
    bgMoon(stage, 64, 38, 6, [246, 238, 206], [20, 32, 58]);
    bgStar(stage, 30, 32, [240, 240, 230]);
    bgStar(stage, 44, 42, [240, 240, 230]);
    bgRect(stage, 22, 62, 36, 88, [20, 26, 42]);
    bgRect(stage, 40, 54, 54, 88, [26, 32, 52]);
    bgRect(stage, 58, 66, 76, 88, [20, 26, 42]);
    bgRect(stage, 26, 70, 28, 73, [238, 210, 140]);
    bgRect(stage, 44, 62, 46, 65, [238, 210, 140]);
    bgRect(stage, 48, 72, 50, 75, [132, 178, 236]);
    bgRect(stage, 64, 74, 66, 77, [238, 210, 140]);
  } else {
    bgGradV(stage, 20, 24, 78, 88, [[106, 162, 220], [164, 204, 238], [234, 238, 234]]);
    bgEllipse(stage, 64, 38, 6, 6, [252, 238, 178]);
    bgCloud(stage, 38, 42, 24, [252, 250, 246], [220, 230, 240]);
    bgRect(stage, 22, 66, 36, 88, [138, 158, 182]);
    bgRect(stage, 40, 58, 54, 88, [122, 142, 168]);
    bgRect(stage, 58, 68, 76, 88, [138, 158, 182]);
  }
  bgRect(stage, 48, 24, 50, 88, isDark ? [74, 82, 98] : [250, 248, 242]);
  bgRect(stage, 20, 56, 78, 58, isDark ? [74, 82, 98] : [250, 248, 242]);
  bgRect(stage, 13, 92, 85, 95, isDark ? [92, 98, 114] : [214, 212, 204]);

  bgRect(stage, 108, 30, 152, 64, isDark ? [200, 196, 188] : [48, 50, 58]);
  bgRect(stage, 112, 34, 148, 60, [20, 26, 38]);
  bgRect(stage, 116, 40, 132, 43, [94, 142, 218]);
  bgRect(stage, 116, 46, 128, 48, [240, 236, 224]);
  bgRect(stage, 136, 42, 144, 52, [208, 76, 88]);
  bgRect(stage, 166, 0, 167, 36, isDark ? [18, 20, 26] : [64, 66, 74]);
  bgRect(stage, 156, 36, 177, 41, isDark ? [82, 88, 104] : [48, 52, 62]);
  bgRect(stage, 160, 41, 173, 43, [250, 226, 158]);
  bgLightCone(stage, 166, 43, 40, 160, [248, 222, 148], isDark ? 0.24 : 0.14);

  bgRect(stage, 180, 62, 215, 65, [134, 94, 64]);
  bgRect(stage, 184, 44, 190, 61, [164, 54, 64]);
  bgRect(stage, 192, 40, 198, 61, [58, 96, 162]);
  bgRect(stage, 200, 46, 207, 61, [198, 160, 92]);

  bgRect(stage, 0, 137, 215, 215, isDark ? [44, 48, 58] : [176, 144, 112]);
  for (let py = 137; py < 216; py += 12) {
    bgRect(stage, 0, py, 215, py, isDark ? [34, 38, 46] : [148, 118, 88]);
  }
  for (let px = 0; px < 216; px += 36) {
    bgRect(stage, px, 137, px, 215, isDark ? [36, 40, 48] : [156, 126, 94]);
  }
  bgRect(stage, 18, 148, 134, 196, isDark ? [74, 86, 112] : [146, 164, 192]);
  bgRect(stage, 22, 151, 130, 193, isDark ? [36, 62, 112] : [64, 102, 162]);
  bgRect(stage, 26, 154, 126, 190, isDark ? [48, 80, 138] : [78, 120, 186]);
}

export const glooStory: ProjectStoryDefinition = {
  id: 'gloo',
  width: STORY_W,
  height: STORY_H,
  duration: 7.2,
  render(t, ctx) {
    const a = getAssets();
    const actors: StoryActor[] = [
      { vol: a.desk, x: 46, y: -14, z: 0, partId: 3 },
    ];

    let pcStep = 0;
    if (t >= 4.4) pcStep = 1;
    if (t >= 4.95) pcStep = 2;
    if (t >= 5.5) pcStep = 3;
    if (t >= 6.05) pcStep = 4;

    actors.push({
      vol: a.computerStates[pcStep],
      x: 46,
      y: -16,
      z: 22,
      yaw: 0.16,
      partId: 4,
      castShadow: false,
    });

    const humanTalk = t >= 0.3 && t < 1.35;
    const humanLookRight = smoothAngleLerp(-0.65, -1.25, easeInOutCubic(seg(t, 2.3, 3.2)));
    actors.push({
      vol: humanTalk ? a.human.read : a.human.stand,
      x: -56,
      y: 4,
      z: 0,
      yaw: humanLookRight,
      partId: 5,
    });

    const turnToDesk = easeInOutCubic(seg(t, 2.25, 2.7));
    const walkP = easeInOutCubic(seg(t, 2.5, 3.95));
    const turnToPc = easeInOutCubic(seg(t, 3.7, 4.15));

    let rx = lerp(-20, 28, walkP);
    let ry = lerp(6, 12, walkP);
    let rz = 0;
    let ryaw = Math.PI * 0.42;
    let rpose: RobotPose = 'idle';

    if (t < 2.25) {
      rpose = t >= 1.1 && t < 2.15 ? 'talk' : 'idle';
      rz = t >= 1.1 && t < 2.15 ? Math.abs(Math.sin((t - 1.1) * 5.2)) * 1.4 : 0;
    } else if (t < 3.95) {
      ryaw = smoothAngleLerp(Math.PI * 0.42, -Math.PI * 0.55, turnToDesk);
      const step = Math.floor((t - 2.5) * 6) % 2;
      rpose = step === 0 ? 'walkA' : 'walkB';
      rz = Math.abs(Math.sin((t - 2.5) * 9)) * 1.8;
    } else if (t < 6.15) {
      rx = 28;
      ry = 12;
      ryaw = smoothAngleLerp(-Math.PI * 0.55, -2.55, turnToPc);
      rpose = Math.floor((t - 4.0) * 7.5) % 2 === 0 ? 'typeA' : 'typeB';
      rz = Math.abs(Math.sin((t - 4.0) * 8)) * 0.8;
    } else {
      rx = 28;
      ry = 12;
      ryaw = -2.55;
      rpose = 'idle';
      rz = 0;
    }

    actors.push({
      vol: a.robot[rpose],
      x: rx,
      y: ry,
      z: rz,
      yaw: ryaw,
      partId: 6,
    });

    if (t >= 0.3 && t < 1.3) {
      const pop = easeOutBack(seg(t, 0.3, 0.65));
      actors.push({
        vol: a.bubblePrompt,
        x: -56,
        y: 0,
        z: 42 + pop * 9,
        yaw: 0,
        partId: 7,
        castShadow: false,
      });
    }

    if (t >= 1.05 && t < 2.2) {
      const pop = easeOutBack(seg(t, 1.05, 1.4));
      actors.push({
        vol: a.bubbleTalk,
        x: -20,
        y: 0,
        z: 42 + pop * 9,
        yaw: 0,
        partId: 8,
        castShadow: false,
      });
    }

    if (t >= 6.05) {
      const pop = easeOutBack(seg(t, 6.05, 6.45));
      actors.push({
        vol: a.bubbleCheck,
        x: 46,
        y: -18,
        z: 60 + pop * 9,
        yaw: 0,
        partId: 9,
        castShadow: false,
      });
    }

    renderDiorama(ctx, CAM, actors, {
      backdrop: () => drawStudioWorld(ctx.stage, ctx.isDark),
      shadowMinY: 137,
      afterOutlines: () => {
        if (t >= 2.5 && t <= 3.9) {
          const p = projectWorldPoint(CAM, rx - 8, ry - 2, 2);
          splatFxDiscZ(ctx.fx, ctx.stage, p.x, p.y, 4.2, 160, 1, p.depth + 4);
        }
        if (t >= 4.2 && t <= 6.0) {
          const pulse = (t * 4.0) % 1;
          if (pulse < 0.5) {
            const p = projectWorldPoint(CAM, 44 + Math.sin(t * 17) * 8, -2, 30 + pulse * 10);
            splatFxDiscZ(ctx.fx, ctx.stage, p.x, p.y, 4.2 * (1 - pulse), 220, 2, p.depth + 12);
          }
        }
        if (t >= 6.05 && t <= 6.65) {
          const sp = seg(t, 6.05, 6.65);
          const p = projectWorldPoint(CAM, 46, -14, 70 + sp * 8);
          splatFxDiscZ(ctx.fx, ctx.stage, p.x, p.y, 5.6 * (1 - sp), 210, 5, p.depth + 16);
        }
      },
    });
  },
};
