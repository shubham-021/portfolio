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
  easeInOutCubic,
  easeOutBack,
  lerp,
  projectWorldPoint,
  renderDiorama,
  seg,
  type DioramaCamera,
  type ProjectStoryDefinition,
  type StoryActor,
} from './core';

interface DevNotesAssets {
  floor: Volume;
  wallWindow: Volume;
  binderStates: Volume[];
  tabSet: Volume[];
  stylus: Volume;
  lamp: Volume;
  reader: Volume;
  pinDot: Volume;
  rainDrop: Volume;
}

const READER_STYLE = {
  jacket: PAL.sage,
  jacketShade: PAL.leafDark,
  pants: PAL.charcoal,
  hair: PAL.hairDark,
  hairHighlight: PAL.hairMid,
};

function buildBinder(step: number): Volume {
  const v = createVolume(68, 56, 16, { name: `dn2-binder-${step}` });
  v.fillBox(4, 2, 0, 62, 52, 5, PAL.charcoal, MAT_MATTE);
  v.fillBox(4, 2, 6, 60, 50, 12, PAL.paper, MAT_MATTE);
  for (let z = 7; z <= 11; z += 2) {
    v.fillBox(60, 2, z, 60, 50, z, PAL.paperEdge, MAT_MATTE);
    v.fillBox(4, 50, z, 60, 50, z, PAL.paperEdge, MAT_MATTE);
  }
  for (const ry of [8, 18, 28, 38, 46]) {
    v.fillBox(0, ry, 4, 7, ry + 3, 14, PAL.steel, MAT_CHROME);
    v.fillBox(2, ry + 1, 6, 5, ry + 2, 12, PAL.charcoal, MAT_MATTE);
  }
  v.fillBox(30, 50, 0, 35, 55, 8, PAL.crimsonBright, MAT_SATIN);
  v.clear(32, 55, 0).clear(33, 55, 0);
  v.fillBox(12, 8, 12, 55, 44, 15, PAL.graphite, MAT_MATTE);
  v.fillBox(14, 10, 15, 53, 42, 15, PAL.screenDark, MAT_GLASS);
  v.fillBox(16, 12, 15, 17, 13, 15, PAL.crimsonBright, MAT_SATIN, true);
  v.fillBox(20, 12, 15, 21, 13, 15, PAL.brass, MAT_SATIN, true);
  v.fillBox(24, 12, 15, 25, 13, 15, PAL.cobaltBright, MAT_SATIN, true);
  v.fillBox(15, 15, 15, 52, 15, 15, PAL.charcoal, MAT_MATTE);

  if (step >= 1) {
    v.fillBox(16, 18, 15, 25, 19, 15, PAL.cobaltBright, MAT_SATIN, true);
    v.fillBox(28, 18, 15, 45, 19, 15, PAL.paper, MAT_SATIN, true);
  }
  if (step >= 2) {
    v.fillBox(20, 24, 15, 33, 25, 15, PAL.crimsonBright, MAT_SATIN, true);
    v.fillBox(36, 24, 15, 47, 25, 15, PAL.brassBright, MAT_SATIN, true);
  }
  if (step >= 3) {
    v.fillBox(20, 30, 15, 41, 31, 15, PAL.paper, MAT_SATIN, true);
    v.fillBox(44, 30, 15, 49, 31, 15, PAL.cobaltBright, MAT_SATIN, true);
  }
  if (step >= 4) {
    v.fillBox(16, 36, 15, 27, 37, 15, PAL.sageBright, MAT_SATIN, true);
    v.fillBox(30, 36, 15, 43, 37, 15, PAL.cyanGlow, MAT_SATIN, true);
  }

  return v.build({ normals: true, name: `dn2-binder-${step}`, pivot: [33.5, 27.5, 0] });
}

let cache: DevNotesAssets | null = null;

function getAssets(): DevNotesAssets {
  if (cache) return cache;

  const floor = createVolume(172, 92, 8, { name: 'dn2-floor' });
  floor.fillBox(0, 0, 0, 171, 91, 3, PAL.woodDark, MAT_MATTE);
  floor.fillBox(0, 0, 4, 171, 91, 7, PAL.wood, MAT_MATTE);
  for (let y = 12; y < 86; y += 16) {
    floor.fillBox(0, y, 7, 171, y, 7, PAL.woodDark, MAT_MATTE);
  }
  floor.fillBox(34, 12, 7, 134, 76, 7, PAL.charcoal, MAT_MATTE);
  floor.fillBox(36, 14, 7, 132, 74, 7, PAL.slate, MAT_MATTE);
  floor.fillBox(38, 16, 7, 130, 72, 7, PAL.charcoal, MAT_MATTE);

  const wallWindow = createVolume(164, 10, 56, { name: 'dn2-wall' });
  wallWindow.fillBox(0, 0, 0, 163, 5, 52, PAL.slateLight, MAT_MATTE);
  wallWindow.fillBox(0, 0, 52, 163, 6, 55, PAL.slate, MAT_MATTE);
  wallWindow.fillBox(88, 3, 14, 144, 7, 48, PAL.bone, MAT_MATTE);
  wallWindow.fillBox(92, 5, 18, 140, 7, 44, PAL.screenDark, MAT_GLASS);
  wallWindow.fillBox(92, 5, 18, 140, 5, 44, PAL.cobaltDark, MAT_GLASS, true);
  wallWindow.fillBox(115, 7, 18, 117, 7, 44, PAL.bone, MAT_MATTE);
  wallWindow.fillBox(92, 7, 30, 140, 7, 32, PAL.bone, MAT_MATTE);
  wallWindow.fillBox(126, 5, 36, 133, 5, 41, PAL.warmGlow, MAT_SATIN, true);
  wallWindow.clear(126, 5, 41).clear(133, 5, 41).clear(126, 5, 36).clear(133, 5, 36);
  wallWindow.fillBox(16, 4, 28, 69, 9, 30, PAL.woodLight, MAT_MATTE);
  wallWindow.fillBox(20, 6, 31, 25, 9, 44, PAL.crimsonBright, MAT_MATTE);
  wallWindow.fillBox(28, 6, 31, 33, 9, 42, PAL.cobaltBright, MAT_MATTE);
  wallWindow.fillBox(36, 6, 31, 41, 9, 46, PAL.brass, MAT_MATTE);
  wallWindow.fillBox(44, 6, 31, 50, 9, 40, PAL.sageBright, MAT_MATTE);

  const tabColors = [PAL.crimsonBright, PAL.cobaltBright, PAL.brass, PAL.sageBright];
  const tabSet = tabColors.map((col, idx) => {
    const tv = createVolume(12, 8, 6, { name: `dn2-tab-${idx}` });
    tv.fillBox(0, 0, 0, 11, 7, 5, col, MAT_SATIN);
    tv.fillBox(3, 2, 5, 8, 5, 5, PAL.paper, MAT_MATTE);
    return tv.build({ normals: true, name: `dn2-tab-${idx}` });
  });

  const stylus = createVolume(7, 7, 36, { name: 'dn2-stylus' });
  stylus.fillBox(2, 2, 0, 4, 4, 3, PAL.graphite, MAT_MATTE);
  stylus.fillBox(2, 2, 4, 4, 4, 7, PAL.brass, MAT_CHROME);
  stylus.fillBox(2, 2, 8, 4, 4, 28, PAL.steelLight, MAT_CHROME);
  stylus.fillBox(2, 2, 18, 4, 4, 24, PAL.cobaltBright, MAT_SATIN);
  stylus.fillBox(2, 2, 29, 4, 4, 35, PAL.crimsonBright, MAT_SATIN);

  const lamp = createVolume(24, 20, 48, { name: 'dn2-lamp' });
  lamp.fillBox(4, 4, 0, 17, 15, 3, PAL.graphite, MAT_MATTE);
  lamp.fillBox(6, 8, 4, 9, 11, 32, PAL.steel, MAT_CHROME);
  lamp.fillBox(8, 8, 32, 15, 11, 38, PAL.steelLight, MAT_CHROME);
  lamp.fillBox(12, 4, 38, 22, 15, 44, PAL.brass, MAT_CHROME);
  lamp.fillBox(14, 6, 36, 20, 13, 37, PAL.warmGlow, MAT_SATIN, true);

  const pinDot = createVolume(6, 6, 14, { name: 'dn2-pin' });
  pinDot.fillBox(2, 2, 0, 3, 3, 8, PAL.steelLight, MAT_CHROME);
  pinDot.fillBox(0, 0, 8, 5, 5, 13, PAL.crimsonBright, MAT_SATIN, true);
  pinDot.fillBox(1, 1, 13, 4, 4, 13, PAL.white, MAT_SATIN, true);

  const rainDrop = createVolume(2, 2, 8, { name: 'dn2-rain' });
  rainDrop.fillBox(0, 0, 0, 1, 1, 7, PAL.cyanGlow, MAT_GLASS, true);

  const built: DevNotesAssets = {
    floor: floor.build({ normals: true, name: 'dn2-floor' }),
    wallWindow: wallWindow.build({ normals: true, name: 'dn2-wall' }),
    binderStates: [0, 1, 2, 3, 4].map(buildBinder),
    tabSet,
    stylus: stylus.build({ normals: true, name: 'dn2-stylus' }),
    lamp: lamp.build({ normals: true, name: 'dn2-lamp' }),
    reader: buildHumanVolume('stand', READER_STYLE, 'dn2-reader'),
    pinDot: pinDot.build({ normals: true, name: 'dn2-pin' }),
    rainDrop: rainDrop.build({ normals: true, name: 'dn2-rain' }),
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

function drawStudyWorld(stage: Parameters<typeof bgRect>[0], isDark: boolean, t: number) {
  bgGradV(
    stage,
    0,
    0,
    215,
    132,
    isDark
      ? [[34, 40, 52], [44, 52, 66], [52, 60, 74]]
      : [[224, 226, 228], [234, 232, 226], [216, 214, 208]]
  );
  bgRect(stage, 36, 14, 180, 108, isDark ? [92, 74, 58] : [250, 248, 242]);
  if (isDark) {
    bgGradV(stage, 41, 19, 175, 103, [[16, 26, 48], [28, 42, 72], [46, 62, 92]]);
    bgMoon(stage, 152, 34, 7, [246, 238, 208], [22, 34, 62]);
    bgStar(stage, 62, 28, [238, 240, 232]);
    bgStar(stage, 102, 26, [238, 240, 232], true);
    bgCloud(stage, 78, 44, 44, [42, 54, 80], [28, 38, 60]);
    bgCloud(stage, 134, 54, 40, [48, 60, 86], [34, 44, 66]);
    bgEllipse(stage, 72, 106, 48, 26, [24, 34, 56], [41, 19, 175, 103]);
    bgEllipse(stage, 148, 108, 54, 28, [20, 30, 50], [41, 19, 175, 103]);
  } else {
    bgGradV(stage, 41, 19, 175, 103, [[122, 152, 188], [166, 190, 214], [214, 224, 232]]);
    bgCloud(stage, 78, 40, 46, [236, 240, 246], [192, 206, 222]);
    bgCloud(stage, 142, 48, 42, [232, 236, 244], [186, 200, 218]);
    bgEllipse(stage, 72, 106, 48, 26, [132, 154, 178], [41, 19, 175, 103]);
    bgEllipse(stage, 148, 108, 54, 28, [118, 140, 166], [41, 19, 175, 103]);
  }
  if (t >= 4.5 && t <= 6.35) {
    const rainCol: [number, number, number] = isDark ? [158, 208, 248] : [96, 138, 188];
    const streaks = [
      { start: 4.52, x: 64 }, { start: 4.68, x: 90 }, { start: 4.82, x: 124 },
      { start: 4.96, x: 152 }, { start: 5.1, x: 76 }, { start: 5.26, x: 138 },
      { start: 5.42, x: 54 }, { start: 5.56, x: 118 },
    ];
    for (const s of streaks) {
      const dp = seg(t, s.start, s.start + 0.65);
      if (dp > 0 && dp < 1) {
        const rx = s.x - dp * 8;
        const ry = lerp(22, 92, dp);
        bgRect(stage, rx, ry, rx + 0.5, ry + 7, rainCol);
      }
    }
  }
  bgRect(stage, 107, 19, 109, 103, isDark ? [92, 74, 58] : [250, 248, 242]);
  bgRect(stage, 41, 60, 175, 62, isDark ? [92, 74, 58] : [250, 248, 242]);
  bgRect(stage, 32, 108, 184, 113, isDark ? [116, 92, 72] : [214, 210, 202]);

  bgRect(stage, 0, 58, 28, 62, [134, 94, 64]);
  bgRect(stage, 4, 40, 10, 57, [164, 54, 64]);
  bgRect(stage, 12, 36, 18, 57, [58, 96, 162]);
  bgRect(stage, 20, 42, 25, 57, [198, 160, 92]);
  bgRect(stage, 188, 58, 215, 62, [134, 94, 64]);
  bgRect(stage, 192, 42, 198, 57, [68, 148, 112]);
  bgRect(stage, 200, 38, 206, 57, [164, 54, 64]);

  bgRect(stage, 0, 132, 215, 215, isDark ? [98, 68, 48] : [148, 104, 72]);
  for (let py = 132; py < 216; py += 14) {
    bgRect(stage, 0, py, 215, py, isDark ? [72, 48, 34] : [116, 80, 54]);
    bgRect(stage, 0, py + 1, 215, py + 1, isDark ? [116, 80, 54] : [168, 122, 86]);
  }
  bgRect(stage, 46, 138, 166, 200, isDark ? [34, 38, 46] : [54, 58, 68]);
  bgRect(stage, 48, 140, 164, 198, isDark ? [48, 54, 66] : [70, 76, 88]);
  bgRect(stage, 49, 141, 163, 197, isDark ? [34, 38, 46] : [54, 58, 68]);

  bgLightCone(stage, 54, 126, 58, 192, [248, 222, 148], isDark ? 0.28 : 0.16);
}

export const devNotesStory: ProjectStoryDefinition = {
  id: 'devnotes',
  width: STORY_W,
  height: STORY_H,
  duration: 6.8,
  render(t, ctx) {
    const a = getAssets();
    let bStep = 0;
    if (t >= 2.2) bStep = 1;
    if (t >= 2.8) bStep = 2;
    if (t >= 3.4) bStep = 3;
    if (t >= 4.0) bStep = 4;

    const actors: StoryActor[] = [
      { vol: a.lamp, x: -60, y: -12, z: 0, yaw: -0.35, partId: 3 },
      { vol: a.binderStates[bStep], x: -4, y: 4, z: 0, partId: 4 },
      { vol: a.reader, x: 56, y: 10, z: 0, yaw: Math.PI * 0.34, partId: 5 },
    ];

    a.tabSet.forEach((tv, idx) => {
      const p = easeOutBack(seg(t, 0.35 + idx * 0.25, 0.9 + idx * 0.25));
      actors.push({ vol: tv, x: lerp(22, 32, p), y: -12 + idx * 10.4, z: 6, partId: 6 + idx, castShadow: false });
    });

    let sx = -8;
    let sy = -28;
    let sz = 8;
    let sRoll = 0.0;
    let sPitch = Math.PI * 0.5;
    if (t < 1.8) {
      const pickP = easeInOutCubic(seg(t, 0.8, 1.8));
      sx = lerp(-24, -16, pickP);
      sy = lerp(-28, -4, pickP);
      sz = lerp(4, 20, pickP);
      sPitch = lerp(Math.PI * 0.5, 0.22, pickP);
      sRoll = lerp(0, 0.28, pickP);
    } else if (t < 4.4) {
      const wp = seg(t, 1.8, 4.4);
      const lineIdx = Math.min(3, Math.floor(wp * 4));
      const lineP = (wp * 4) % 1;
      sx = lerp(-20, 12, lineP);
      sy = -8 + lineIdx * 6.2;
      sz = 17 + Math.abs(Math.sin(t * 14)) * 1.8;
      sPitch = 0.24;
      sRoll = 0.26;
    } else {
      const restP = easeInOutCubic(seg(t, 4.4, 5.25));
      sx = lerp(12, -24, restP);
      sy = lerp(10, -28, restP);
      sz = lerp(20, 4, restP) + (restP < 1 ? Math.sin(restP * Math.PI) * 12 : 0);
      sPitch = lerp(0.24, Math.PI * 0.5, restP);
      sRoll = lerp(0.26, 0, restP);
    }

    actors.push({
      vol: a.stylus,
      x: sx,
      y: sy,
      z: sz,
      pitch: sPitch,
      roll: sRoll,
      yaw: t >= 4.9 ? Math.PI * 0.5 : 0,
      partId: 10,
      castShadow: t < 4.8,
    });

    if (t >= 4.25) {
      const p1 = easeOutBack(seg(t, 4.25, 4.7));
      actors.push({ vol: a.pinDot, x: 12, y: -6, z: lerp(30, 14, p1), partId: 11, castShadow: false });
    }
    if (t >= 4.65) {
      const p2 = easeOutBack(seg(t, 4.65, 5.1));
      actors.push({ vol: a.pinDot, x: 12, y: 12, z: lerp(30, 14, p2), partId: 12, castShadow: false });
    }

    renderDiorama(ctx, CAM, actors, {
      backdrop: () => drawStudyWorld(ctx.stage, ctx.isDark, t),
      shadowMinY: 132,
      afterOutlines: () => {
        const lamp = projectWorldPoint(CAM, -52, -12, 34);
        splatFxDiscZ(ctx.fx, ctx.stage, lamp.x, lamp.y, 4.2, 100, 4, lamp.depth - 2);
        if (t >= 2.15 && t <= 4.35) {
          const p = projectWorldPoint(CAM, sx, sy, 17);
          splatFxDiscZ(ctx.fx, ctx.stage, p.x, p.y, 3.8, 195, 2, p.depth + 8);
        }
        if (t >= 4.65 && t <= 5.25) {
          const sp = seg(t, 4.65, 5.25);
          const p = projectWorldPoint(CAM, 12, 12, 26 + sp * 6);
          splatFxDiscZ(ctx.fx, ctx.stage, p.x, p.y, 4.4 * (1 - sp), 205, 3, p.depth + 12);
        }
      },
    });
  },
};
