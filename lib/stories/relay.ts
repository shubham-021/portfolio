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
  bgGlowRadial,
  bgGradV,
  bgMoon,
  bgRect,
  bgStar,
  buildHumanVolume,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  projectWorldPoint,
  renderDiorama,
  seg,
  type DioramaCamera,
  type ProjectStoryDefinition,
  type StoryActor,
} from './core';

interface RelayAssets {
  floor: Volume;
  tower: Volume;
  fileReel: Volume;
  daemonBase: Volume;
  reelSpinA: Volume;
  reelSpinB: Volume;
  tvStates: Volume[];
  sofa: Volume;
  viewer: Volume;
  packetCobalt: Volume;
  packetCrimson: Volume;
}

const VIEWER_STYLE = {
  jacket: PAL.bone,
  jacketShade: PAL.boneDark,
  pants: PAL.slate,
  hair: PAL.hairDark,
  hairHighlight: PAL.hairMid,
};

function buildReel(phase: number): Volume {
  const v = createVolume(18, 18, 9, { name: `relay2-reel-${phase}` });
  v.fillCylinder(8.5, 8.5, 0, 6, 7.6, PAL.steel, MAT_CHROME);
  v.fillCylinder(8.5, 8.5, 6, 7, 6.2, PAL.steelLight, MAT_CHROME);
  v.fillCylinder(8.5, 8.5, 7, 8, 3.6, phase === 0 ? PAL.crimsonBright : PAL.cobaltBright, MAT_SATIN);
  v.fillBox(8, 8, 8, 9, 9, 8, PAL.paper, MAT_CHROME);
  if (phase === 0) {
    v.fillBox(8, 3, 8, 9, 4, 8, PAL.graphite, MAT_MATTE);
    v.fillBox(8, 13, 8, 9, 14, 8, PAL.graphite, MAT_MATTE);
    v.fillBox(3, 8, 8, 4, 9, 8, PAL.graphite, MAT_MATTE);
    v.fillBox(13, 8, 8, 14, 9, 8, PAL.graphite, MAT_MATTE);
  } else {
    v.fillBox(5, 5, 8, 6, 6, 8, PAL.graphite, MAT_MATTE);
    v.fillBox(11, 5, 8, 12, 6, 8, PAL.graphite, MAT_MATTE);
    v.fillBox(5, 11, 8, 6, 12, 8, PAL.graphite, MAT_MATTE);
    v.fillBox(11, 11, 8, 12, 12, 8, PAL.graphite, MAT_MATTE);
  }
  return v.build({ normals: true, name: `relay2-reel-${phase}`, pivot: [8.5, 8.5, 0] });
}

function buildTv(step: number): Volume {
  const v = createVolume(52, 20, 44, { name: `relay2-tv-${step}` });
  v.fillBox(8, 2, 0, 43, 16, 11, PAL.woodDark, MAT_MATTE);
  v.fillBox(10, 16, 2, 24, 16, 9, PAL.wood, MAT_MATTE);
  v.fillBox(27, 16, 2, 41, 16, 9, PAL.wood, MAT_MATTE);
  v.fillBox(22, 16, 5, 23, 16, 6, PAL.brass, MAT_CHROME);
  v.fillBox(28, 16, 5, 29, 16, 6, PAL.brass, MAT_CHROME);
  v.fillBox(20, 6, 12, 31, 12, 15, PAL.steel, MAT_CHROME);
  v.fillBox(2, 6, 16, 49, 12, 43, PAL.graphite, MAT_MATTE);
  v.fillBox(4, 12, 18, 47, 12, 41, PAL.screenDark, MAT_GLASS);

  if (step === 1) {
    v.fillBox(12, 12, 26, 39, 12, 33, PAL.cobalt, MAT_GLASS, true);
    v.fillBox(20, 12, 28, 31, 12, 31, PAL.cyanGlow, MAT_GLASS, true);
  } else if (step >= 2) {
    v.fillBox(4, 12, 33, 47, 12, 41, PAL.cobalt, MAT_GLASS, true);
    v.fillBox(4, 12, 29, 47, 12, 33, PAL.glass, MAT_GLASS, true);
    v.fillBox(4, 12, 25, 47, 12, 29, PAL.sunset, MAT_SATIN, true);
    v.fillBox(30, 12, 29, 37, 12, 35, PAL.warmGlow, MAT_SATIN, true);
    v.clear(30, 12, 35).clear(37, 12, 35);
    v.fillBox(4, 12, 22, 22, 12, 26, PAL.graphite, MAT_MATTE);
    v.fillBox(7, 12, 26, 18, 12, 29, PAL.graphite, MAT_MATTE);
    v.fillBox(10, 12, 29, 15, 12, 31, PAL.paper, MAT_MATTE);
    v.fillBox(24, 12, 22, 47, 12, 25, PAL.charcoal, MAT_MATTE);
    v.fillBox(36, 12, 25, 46, 12, 27, PAL.charcoal, MAT_MATTE);
    v.fillBox(6, 12, 20, 45, 12, 20, PAL.charcoal, MAT_MATTE);
    const barEnd = step === 2 ? 22 : 34;
    v.fillBox(6, 12, 20, barEnd, 12, 20, PAL.crimsonBright, MAT_SATIN, true);
    v.fillBox(barEnd, 12, 19, barEnd + 1, 12, 21, PAL.white, MAT_SATIN, true);
  }

  return v.build({ normals: true, name: `relay2-tv-${step}`, pivot: [25.5, 9.5, 0] });
}

let cache: RelayAssets | null = null;

function getAssets(): RelayAssets {
  if (cache) return cache;

  const floor = createVolume(176, 88, 8, { name: 'relay2-floor' });
  floor.fillBox(0, 0, 0, 175, 87, 3, PAL.charcoal, MAT_MATTE);
  floor.fillBox(0, 0, 4, 175, 87, 7, PAL.slate, MAT_MATTE);
  floor.fillBox(32, 34, 7, 140, 36, 7, PAL.cobaltBright, MAT_SATIN, true);
  floor.fillBox(32, 40, 7, 140, 41, 7, PAL.slateLight, MAT_MATTE);
  floor.fillBox(36, 46, 7, 134, 46, 7, PAL.slateLight, MAT_MATTE);

  const tower = createVolume(32, 36, 56, { name: 'relay2-tower' });
  tower.fillBox(2, 2, 0, 29, 33, 52, PAL.slateLight, MAT_SATIN);
  tower.fillBox(0, 4, 4, 31, 31, 48, PAL.slate, MAT_MATTE);
  for (const sz of [10, 22, 34]) {
    tower.fillBox(4, 30, sz, 27, 31, sz + 7, PAL.graphite, MAT_MATTE);
    tower.fillBox(6, 31, sz + 2, 17, 31, sz + 5, PAL.cobaltBright, MAT_SATIN, true);
    tower.fillBox(20, 31, sz + 2, 23, 31, sz + 3, PAL.steel, MAT_CHROME);
    tower.fillBox(23, 31, sz + 4, 25, 31, sz + 5, PAL.emeraldGlow, MAT_SATIN, true);
  }
  tower.fillBox(6, 10, 52, 25, 25, 55, PAL.cobalt, MAT_SATIN);
  tower.fillBox(9, 13, 55, 22, 22, 55, PAL.cyanGlow, MAT_GLASS, true);

  const fileReel = createVolume(16, 16, 9, { name: 'relay2-file' });
  fileReel.fillBox(0, 0, 0, 15, 15, 7, PAL.cobalt, MAT_SATIN);
  fileReel.fillBox(2, 2, 8, 13, 13, 8, PAL.paper, MAT_MATTE);
  fileReel.fillBox(4, 6, 8, 11, 8, 8, PAL.crimsonBright, MAT_SATIN);

  const daemonBase = createVolume(44, 32, 22, { name: 'relay2-daemon' });
  daemonBase.fillBox(2, 2, 0, 41, 29, 19, PAL.graphite, MAT_MATTE);
  daemonBase.fillBox(0, 2, 4, 43, 29, 17, PAL.charcoal, MAT_SATIN);
  daemonBase.fillBox(12, 29, 6, 31, 29, 13, PAL.glass, MAT_GLASS, true);
  daemonBase.fillBox(15, 29, 9, 28, 29, 10, PAL.cyanGlow, MAT_GLASS, true);
  daemonBase.fillBox(4, 29, 4, 7, 29, 7, PAL.crimsonBright, MAT_SATIN, true);
  daemonBase.fillBox(36, 29, 4, 39, 29, 7, PAL.cobaltBright, MAT_SATIN, true);
  daemonBase.fillBox(2, 4, 20, 41, 27, 21, PAL.slateLight, MAT_CHROME);

  const sofa = createVolume(36, 20, 18, { name: 'relay2-sofa' });
  sofa.fillBox(2, 2, 0, 33, 17, 7, PAL.crimsonDark, MAT_MATTE);
  sofa.fillBox(2, 2, 8, 33, 7, 17, PAL.crimson, MAT_MATTE);
  sofa.fillBox(0, 2, 6, 5, 17, 13, PAL.crimson, MAT_MATTE);
  sofa.fillBox(30, 2, 6, 35, 17, 13, PAL.crimson, MAT_MATTE);
  sofa.fillBox(17, 7, 7, 18, 17, 7, PAL.crimsonDark, MAT_MATTE);

  const packetCobalt = createVolume(7, 7, 7, { name: 'relay2-pkt-c' });
  packetCobalt.fillBox(1, 1, 1, 5, 5, 5, PAL.cobaltBright, MAT_GLASS, true);
  packetCobalt.fillBox(2, 2, 2, 4, 4, 4, PAL.cyanGlow, MAT_GLASS, true);
  const packetCrimson = createVolume(7, 7, 7, { name: 'relay2-pkt-r' });
  packetCrimson.fillBox(1, 1, 1, 5, 5, 5, PAL.crimsonBright, MAT_GLASS, true);
  packetCrimson.fillBox(2, 2, 2, 4, 4, 4, PAL.white, MAT_GLASS, true);

  const built: RelayAssets = {
    floor: floor.build({ normals: true, name: 'relay2-floor' }),
    tower: tower.build({ normals: true, name: 'relay2-tower' }),
    fileReel: fileReel.build({ normals: true, name: 'relay2-file' }),
    daemonBase: daemonBase.build({ normals: true, name: 'relay2-daemon' }),
    reelSpinA: buildReel(0),
    reelSpinB: buildReel(1),
    tvStates: [0, 1, 2, 3].map(buildTv),
    sofa: sofa.build({ normals: true, name: 'relay2-sofa' }),
    viewer: buildHumanVolume('sit', VIEWER_STYLE, 'relay2-viewer'),
    packetCobalt: packetCobalt.build({ normals: true, name: 'relay2-pkt-c' }),
    packetCrimson: packetCrimson.build({ normals: true, name: 'relay2-pkt-r' }),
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

function drawLoftWorld(stage: Parameters<typeof bgRect>[0], isDark: boolean, tvOn: boolean) {
  bgGradV(
    stage,
    0,
    0,
    215,
    136,
    isDark
      ? [[22, 26, 38], [32, 36, 52], [42, 46, 62]]
      : [[222, 224, 228], [232, 232, 230], [214, 216, 220]]
  );
  bgRect(stage, 122, 20, 204, 130, isDark ? [44, 34, 28] : [142, 108, 82]);
  for (let x = 124; x <= 202; x += 6) {
    bgRect(stage, x, 20, x + 2, 130, isDark ? [74, 52, 38] : [174, 134, 102]);
  }
  bgRect(stage, 12, 18, 66, 98, isDark ? [66, 72, 88] : [250, 248, 242]);
  if (isDark) {
    bgGradV(stage, 16, 22, 62, 94, [[14, 20, 42], [26, 36, 68], [62, 54, 82]]);
    bgMoon(stage, 48, 36, 6, [246, 238, 206], [22, 32, 62]);
    bgStar(stage, 26, 30, [238, 238, 228]);
    bgRect(stage, 16, 72, 34, 94, [20, 24, 40]);
    bgRect(stage, 36, 60, 56, 94, [26, 32, 50]);
    bgRect(stage, 24, 78, 26, 81, [240, 210, 140]);
    bgRect(stage, 44, 68, 46, 71, [240, 210, 140]);
  } else {
    bgGradV(stage, 16, 22, 62, 94, [[104, 158, 218], [164, 202, 236], [242, 224, 198]]);
    bgCloud(stage, 36, 40, 24, [252, 250, 246], [218, 228, 238]);
    bgRect(stage, 16, 74, 34, 94, [132, 152, 178]);
    bgRect(stage, 36, 64, 56, 94, [118, 138, 164]);
  }
  bgRect(stage, 38, 22, 40, 94, isDark ? [66, 72, 88] : [250, 248, 242]);
  bgRect(stage, 16, 58, 62, 60, isDark ? [66, 72, 88] : [250, 248, 242]);
  bgRect(stage, 78, 52, 114, 55, [134, 94, 64]);
  bgRect(stage, 82, 34, 96, 51, [164, 54, 64]);
  bgRect(stage, 98, 36, 111, 51, [58, 96, 162]);
  if (tvOn) {
    bgGlowRadial(stage, 160, 118, 54, 42, [232, 154, 102], isDark ? 0.34 : 0.2);
    bgGlowRadial(stage, 160, 104, 44, 32, [94, 142, 218], isDark ? 0.24 : 0.14);
  }
  bgRect(stage, 0, 130, 215, 136, isDark ? [48, 52, 64] : [188, 188, 186]);

  bgRect(stage, 0, 137, 215, 215, isDark ? [42, 46, 58] : [176, 180, 188]);
  for (let py = 137; py < 216; py += 16) {
    bgRect(stage, 0, py, 215, py, isDark ? [34, 38, 48] : [156, 160, 168]);
  }
  bgRect(stage, 112, 152, 206, 204, isDark ? [66, 56, 62] : [196, 188, 178]);
  bgRect(stage, 116, 155, 202, 201, isDark ? [50, 42, 48] : [214, 206, 196]);
  bgRect(stage, 44, 154, 158, 156, [94, 142, 218]);
  bgRect(stage, 44, 157, 158, 157, [154, 210, 250]);
}

export const relayStory: ProjectStoryDefinition = {
  id: 'relay',
  width: STORY_W,
  height: STORY_H,
  duration: 7.0,
  render(t, ctx) {
    const a = getAssets();
    const tvStep = t < 3.65 ? 0 : t < 4.4 ? 1 : t < 5.7 ? 2 : 3;

    const actors: StoryActor[] = [
      { vol: a.tower, x: -60, y: -12, z: 0, partId: 2 },
      { vol: a.daemonBase, x: -4, y: -8, z: 0, partId: 3 },
      { vol: a.tvStates[tvStep], x: 52, y: -20, z: 0, yaw: -0.14, partId: 4 },
      { vol: a.sofa, x: 56, y: 26, z: 0, yaw: Math.PI - 0.14, partId: 5 },
      { vol: a.viewer, x: 56, y: 23, z: 5, yaw: Math.PI - 0.14, partId: 6 },
    ];

    const spinning = t >= 1.8 && t < 5.9;
    const spinFrame = spinning ? Math.floor((t - 1.8) * 10) % 2 : 0;
    actors.push({ vol: spinFrame === 0 ? a.reelSpinA : a.reelSpinB, x: -14, y: -6, z: 22, partId: 7, castShadow: false });
    actors.push({ vol: spinFrame === 0 ? a.reelSpinB : a.reelSpinA, x: 6, y: -6, z: 22, partId: 8, castShadow: false });

    if (t < 1.9) {
      const f1 = easeOutCubic(seg(t, 0.05, 0.95));
      const f2 = easeOutCubic(seg(t, 0.65, 1.55));
      if (f1 < 0.98) {
        actors.push({ vol: a.fileReel, x: -64, y: -8, z: lerp(72, 48, f1), partId: 9, castShadow: false });
      }
      if (f2 > 0.01 && f2 < 0.98) {
        actors.push({ vol: a.fileReel, x: -52, y: -6, z: lerp(72, 48, f2), partId: 10, castShadow: false });
      }
    }

    const p1 = seg(t, 1.75, 2.55);
    const p2 = seg(t, 2.35, 3.15);
    if (p1 > 0 && p1 < 1) {
      actors.push({ vol: a.packetCobalt, x: lerp(-42, -20, easeInOutCubic(p1)), y: -6, z: 18 + Math.sin(p1 * Math.PI) * 10, partId: 11, castShadow: false });
    }
    if (p2 > 0 && p2 < 1) {
      actors.push({ vol: a.packetCrimson, x: lerp(-42, -20, easeInOutCubic(p2)), y: -6, z: 18 + Math.sin(p2 * Math.PI) * 10, partId: 12, castShadow: false });
    }

    [seg(t, 3.25, 4.05), seg(t, 3.85, 4.65), seg(t, 4.45, 5.25)].forEach((p, idx) => {
      if (p > 0 && p < 1) {
        actors.push({
          vol: idx % 2 === 0 ? a.packetCobalt : a.packetCrimson,
          x: lerp(16, 44, easeInOutCubic(p)),
          y: lerp(-6, -12, p),
          z: 18 + Math.sin(p * Math.PI) * 12,
          partId: 13 + idx,
          castShadow: false,
        });
      }
    });

    renderDiorama(ctx, CAM, actors, {
      backdrop: () => drawLoftWorld(ctx.stage, ctx.isDark, tvStep >= 2),
      shadowMinY: 137,
      afterOutlines: () => {
        if (t >= 2.6 && t <= 3.7) {
          const sp = seg(t, 2.6, 3.7);
          const p = projectWorldPoint(CAM, -4, -8, 34 + sp * 14);
          splatFxDiscZ(ctx.fx, ctx.stage, p.x, p.y, 4.8 * (1 - sp * 0.4), 195, 2, p.depth + 8);
        }
        if (t >= 4.4 && t <= 5.2) {
          const sp = seg(t, 4.4, 5.2);
          const p = projectWorldPoint(CAM, 52, -8, 32 + sp * 6);
          splatFxDiscZ(ctx.fx, ctx.stage, p.x, p.y, 5.8 * (1 - sp), 210, 4, p.depth + 16);
        }
      },
    });
  },
};
