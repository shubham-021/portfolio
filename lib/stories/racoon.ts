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
  clamp01,
  easeInOutCubic,
  lerp,
  projectWorldPoint,
  renderDiorama,
  seg,
  smoothAngleLerp,
  type DioramaCamera,
  type ProjectStoryDefinition,
  type StoryActor,
} from './core';

type RacoonPose = 'stand' | 'walkA' | 'walkB' | 'reach';

interface RacoonAssets {
  desk: Volume;
  trackpad: Volume;
  pillLeft: Volume;
  pillRight: Volume;
  pillBottom: Volume;
  racoon: Record<RacoonPose, Volume>;
  monitorFrame: Volume;
  barBright: Volume;
  barVol: Volume;
}

function buildTrackpad(): Volume {
  const v = createVolume(68, 60, 16, { name: 'rc2-trackpad' });
  const top: [number, number, number] = [20, 22, 27];
  const pawWhite: [number, number, number] = [244, 242, 236];
  const groove: [number, number, number] = [44, 48, 58];

  const inSquircle = (x: number, y: number): boolean => {
    const dx = Math.abs(x - 33.5);
    const dy = Math.abs(y - 29.5);
    if (dx > 29.5 || dy > 25.5) return false;
    const r = 9.5;
    const qx = Math.max(dx - (29.5 - r), 0);
    const qy = Math.max(dy - (25.5 - r), 0);
    return qx * qx + qy * qy <= r * r;
  };

  for (let y = 2; y <= 57; y++) {
    for (let x = 2; x <= 65; x++) {
      if (!inSquircle(x, y)) continue;
      v.fillBox(x, y, 0, x, y, 3, PAL.steel, MAT_CHROME);
      v.fillBox(x, y, 4, x, y, 11, PAL.charcoal, MAT_SATIN);
      v.set(x, y, 12, top, MAT_GLASS);
    }
  }

  for (let y = 2; y <= 57; y++) {
    for (let x = 2; x <= 65; x++) {
      if (!inSquircle(x, y)) continue;
      const edge =
        !inSquircle(x - 1, y) ||
        !inSquircle(x + 1, y) ||
        !inSquircle(x, y - 1) ||
        !inSquircle(x, y + 1);
      if (edge) v.set(x, y, 12, PAL.steelLight, MAT_CHROME);
    }
  }

  v.fillBox(8, 14, 12, 11, 45, 12, groove, MAT_MATTE);
  v.fillBox(56, 14, 12, 59, 45, 12, groove, MAT_MATTE);
  v.fillBox(20, 48, 12, 47, 51, 12, groove, MAT_MATTE);

  const ellipse = (cx: number, cy: number, rx: number, ry: number) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.0) {
          v.fillBox(x, y, 13, x, y, 13, pawWhite, MAT_SATIN);
        }
      }
    }
  };
  ellipse(21, 24, 3.0, 4.4);
  ellipse(28.5, 19.5, 3.0, 4.8);
  ellipse(38.5, 19.5, 3.0, 4.8);
  ellipse(46, 24, 3.0, 4.4);
  ellipse(33.5, 33, 8.8, 5.8);
  v.fillBox(32, 37, 13, 35, 39, 13, top, MAT_GLASS);

  return v.build({ normals: true, name: 'rc2-trackpad', pivot: [33.5, 29.5, 0] });
}

function buildRacoonChar(pose: RacoonPose): Volume {
  const v = createVolume(28, 32, 36, { name: `rc2-char-${pose}` });

  const tl = pose === 'reach' ? 4 : pose === 'walkA' ? 2 : 0;
  v.fillBox(10, 2, 4 + tl, 17, 10, 11 + tl, PAL.furGrey, MAT_MATTE);
  v.fillBox(10, 0, 6 + tl, 17, 2, 10 + tl, PAL.furDark, MAT_MATTE);
  v.fillBox(10, 4, 5 + tl, 17, 5, 11 + tl, PAL.furDark, MAT_MATTE);
  v.fillBox(10, 8, 5 + tl, 17, 10, 10 + tl, PAL.furLight, MAT_MATTE);
  v.clear(10, 0, 10 + tl).clear(17, 0, 10 + tl).clear(10, 0, 6 + tl).clear(17, 0, 6 + tl);

  const fl = pose === 'walkA' ? 18 : pose === 'walkB' ? 12 : 16;
  const fr = pose === 'walkA' ? 12 : pose === 'walkB' ? 18 : 16;
  v.fillBox(8, fl, 0, 11, fl + 5, 6, PAL.furDark, MAT_MATTE);
  v.fillBox(16, fr, 0, 19, fr + 5, 6, PAL.furDark, MAT_MATTE);

  v.fillBox(6, 10, 6, 21, 21, 19, PAL.furGrey, MAT_MATTE);
  v.fillBox(8, 21, 8, 19, 21, 17, PAL.furLight, MAT_MATTE);
  v.clear(6, 10, 19).clear(21, 10, 19).clear(6, 21, 19).clear(21, 21, 19);

  v.fillBox(6, 12, 19, 21, 25, 31, PAL.furGrey, MAT_MATTE);
  v.clear(6, 12, 31).clear(21, 12, 31).clear(6, 25, 31).clear(21, 25, 31);
  v.fillBox(6, 14, 30, 9, 17, 35, PAL.furDark, MAT_MATTE);
  v.fillBox(7, 17, 31, 8, 17, 34, PAL.furLight, MAT_MATTE);
  v.fillBox(18, 14, 30, 21, 17, 35, PAL.furDark, MAT_MATTE);
  v.fillBox(19, 17, 31, 20, 17, 34, PAL.furLight, MAT_MATTE);
  v.fillBox(13, 25, 25, 14, 25, 30, PAL.furLight, MAT_MATTE);
  v.fillBox(6, 25, 20, 9, 25, 23, PAL.furLight, MAT_MATTE);
  v.fillBox(18, 25, 20, 21, 25, 23, PAL.furLight, MAT_MATTE);
  v.fillBox(7, 25, 23, 12, 25, 27, PAL.furDark, MAT_MATTE);
  v.fillBox(15, 25, 23, 20, 25, 27, PAL.furDark, MAT_MATTE);
  v.fillBox(9, 25, 24, 10, 25, 26, PAL.graphite, MAT_MATTE);
  v.set(9, 25, 26, PAL.white, MAT_SATIN, true);
  v.fillBox(17, 25, 24, 18, 25, 26, PAL.graphite, MAT_MATTE);
  v.set(17, 25, 26, PAL.white, MAT_SATIN, true);
  v.fillBox(10, 26, 20, 17, 29, 23, PAL.furLight, MAT_MATTE);
  v.fillBox(12, 29, 22, 15, 29, 23, PAL.graphite, MAT_MATTE);

  if (pose === 'reach') {
    v.fillBox(2, 18, 12, 5, 24, 17, PAL.furDark, MAT_MATTE);
    v.fillBox(22, 18, 14, 25, 29, 19, PAL.furDark, MAT_MATTE);
    v.fillBox(22, 29, 16, 25, 30, 19, PAL.furLight, MAT_MATTE);
  } else {
    v.fillBox(2, 14, 8, 5, 19, 17, PAL.furGrey, MAT_MATTE);
    v.fillBox(2, 15, 8, 5, 19, 10, PAL.furDark, MAT_MATTE);
    v.fillBox(22, 14, 8, 25, 19, 17, PAL.furGrey, MAT_MATTE);
    v.fillBox(22, 15, 8, 25, 19, 10, PAL.furDark, MAT_MATTE);
  }

  return v.build({ normals: true, name: `rc2-char-${pose}`, pivot: [13.5, 17.5, 0] });
}

let cache: RacoonAssets | null = null;

function getAssets(): RacoonAssets {
  if (cache) return cache;

  const desk = createVolume(172, 100, 8, { name: 'rc2-desk' });
  desk.fillBox(0, 0, 0, 171, 99, 3, PAL.graphite, MAT_MATTE);
  desk.fillBox(0, 0, 4, 171, 99, 7, PAL.deskLight, MAT_MATTE);
  desk.fillBox(12, 10, 7, 159, 88, 7, PAL.bone, MAT_MATTE);

  const monitorFrame = createVolume(68, 16, 44, { name: 'rc2-monitor' });
  monitorFrame.fillBox(22, 4, 0, 45, 12, 3, PAL.steel, MAT_CHROME);
  monitorFrame.fillBox(28, 4, 4, 39, 8, 13, PAL.steelLight, MAT_CHROME);
  monitorFrame.fillBox(2, 6, 12, 65, 12, 43, PAL.steel, MAT_CHROME);
  monitorFrame.fillBox(4, 11, 14, 63, 12, 41, PAL.graphite, MAT_MATTE);
  monitorFrame.fillBox(5, 12, 15, 62, 12, 40, PAL.screenDark, MAT_GLASS);
  monitorFrame.fillBox(10, 12, 18, 17, 12, 37, PAL.charcoal, MAT_MATTE);
  monitorFrame.fillBox(50, 12, 18, 57, 12, 37, PAL.charcoal, MAT_MATTE);
  monitorFrame.fillBox(24, 12, 22, 43, 12, 33, PAL.slate, MAT_GLASS, true);
  monitorFrame.fillBox(26, 12, 24, 41, 12, 31, PAL.cobalt, MAT_GLASS, true);
  monitorFrame.fillBox(28, 12, 26, 39, 12, 29, PAL.cobaltBright, MAT_GLASS, true);
  monitorFrame.fillBox(5, 12, 39, 62, 12, 39, PAL.charcoal, MAT_MATTE);

  const pillLeft = createVolume(5, 12, 3, { name: 'rc2-pill-l' });
  pillLeft.fillBox(0, 0, 0, 4, 11, 2, PAL.cobaltBright, MAT_SATIN, true);
  const pillRight = createVolume(5, 12, 3, { name: 'rc2-pill-r' });
  pillRight.fillBox(0, 0, 0, 4, 11, 2, PAL.crimsonBright, MAT_SATIN, true);
  const pillBottom = createVolume(14, 5, 3, { name: 'rc2-pill-b' });
  pillBottom.fillBox(0, 0, 0, 13, 4, 2, PAL.bone, MAT_SATIN, true);

  const barBright = createVolume(7, 3, 3, { name: 'rc2-hud-bright' });
  barBright.fillBox(0, 0, 0, 6, 2, 2, PAL.cobaltBright, MAT_SATIN, true);
  const barVol = createVolume(7, 3, 3, { name: 'rc2-hud-vol' });
  barVol.fillBox(0, 0, 0, 6, 2, 2, PAL.crimsonBright, MAT_SATIN, true);

  const built: RacoonAssets = {
    desk: desk.build({ normals: true, name: 'rc2-desk' }),
    trackpad: buildTrackpad(),
    pillLeft: pillLeft.build({ normals: true, name: 'rc2-pill-l' }),
    pillRight: pillRight.build({ normals: true, name: 'rc2-pill-r' }),
    pillBottom: pillBottom.build({ normals: true, name: 'rc2-pill-b' }),
    racoon: {
      stand: buildRacoonChar('stand'),
      walkA: buildRacoonChar('walkA'),
      walkB: buildRacoonChar('walkB'),
      reach: buildRacoonChar('reach'),
    },
    monitorFrame: monitorFrame.build({ normals: true, name: 'rc2-monitor' }),
    barBright: barBright.build({ normals: true, name: 'rc2-hud-bright' }),
    barVol: barVol.build({ normals: true, name: 'rc2-hud-vol' }),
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

function drawCreatorDeskWorld(stage: Parameters<typeof bgRect>[0], isDark: boolean) {
  bgGradV(
    stage,
    0,
    0,
    215,
    132,
    isDark
      ? [[30, 34, 44], [42, 46, 58], [52, 56, 70]]
      : [[232, 230, 224], [240, 238, 232], [224, 220, 214]]
  );
  for (let x = 0; x < 34; x += 6) {
    bgRect(stage, x, 0, x + 2, 131, isDark ? [48, 42, 38] : [188, 160, 132]);
  }
  bgRect(stage, 148, 16, 206, 108, isDark ? [78, 84, 98] : [250, 248, 244]);
  if (isDark) {
    bgGradV(stage, 152, 20, 202, 104, [[16, 26, 50], [34, 48, 84], [74, 72, 102]]);
    bgMoon(stage, 184, 34, 6, [246, 238, 206], [24, 36, 66]);
    bgEllipse(stage, 174, 104, 28, 18, [26, 46, 42], [152, 20, 202, 104]);
  } else {
    bgGradV(stage, 152, 20, 202, 104, [[106, 164, 224], [166, 206, 240], [238, 244, 240]]);
    bgCloud(stage, 176, 38, 28, [252, 250, 246], [220, 232, 242]);
    bgEllipse(stage, 174, 104, 28, 18, [84, 136, 92], [152, 20, 202, 104]);
  }
  bgRect(stage, 176, 20, 178, 104, isDark ? [78, 84, 98] : [250, 248, 244]);
  bgRect(stage, 152, 62, 202, 64, isDark ? [78, 84, 98] : [250, 248, 244]);
  bgRect(stage, 145, 108, 209, 112, isDark ? [96, 102, 118] : [216, 212, 204]);
  bgRect(stage, 44, 28, 76, 70, isDark ? [184, 180, 172] : [48, 50, 58]);
  bgRect(stage, 47, 31, 73, 67, isDark ? [26, 30, 40] : [242, 238, 228]);
  bgEllipse(stage, 60, 48, 8, 8, [94, 142, 218]);
  bgRect(stage, 52, 54, 68, 60, [208, 76, 88]);
  bgRect(stage, 156, 96, 168, 107, [166, 100, 88]);
  bgEllipse(stage, 162, 92, 7, 5, [72, 126, 86]);
  bgLightCone(
    stage,
    176,
    56,
    68,
    182,
    isDark ? [154, 192, 240] : [252, 242, 206],
    isDark ? 0.14 : 0.22
  );

  bgRect(stage, 0, 132, 215, 215, isDark ? [108, 104, 98] : [206, 198, 186]);
  bgRect(stage, 0, 132, 215, 134, isDark ? [142, 138, 130] : [224, 218, 206]);
  bgRect(stage, 28, 140, 188, 202, isDark ? [66, 68, 76] : [228, 224, 216]);
  bgRect(stage, 30, 142, 186, 200, isDark ? [78, 82, 92] : [236, 232, 224]);
  bgRect(stage, 31, 143, 185, 199, isDark ? [66, 68, 76] : [228, 224, 216]);
}

export const racoonStory: ProjectStoryDefinition = {
  id: 'racoon',
  width: STORY_W,
  height: STORY_H,
  duration: 7.0,
  render(t, ctx) {
    const a = getAssets();

    const walkInP = easeInOutCubic(seg(t, 0.0, 1.85));
    const slideLeftP = easeInOutCubic(seg(t, 2.0, 3.45));
    const crossP = easeInOutCubic(seg(t, 3.65, 4.7));
    const slideRightP = easeInOutCubic(seg(t, 4.85, 5.85));
    const settleP = easeInOutCubic(seg(t, 6.0, 6.55));

    const leftPillY = lerp(11, -7, slideLeftP);
    const bottomPillX = lerp(-8, 10, crossP);
    const rightPillY = lerp(11, -7, slideRightP);

    const actors: StoryActor[] = [
      { vol: a.monitorFrame, x: 0, y: -36, z: 0, partId: 2 },
      { vol: a.trackpad, x: 0, y: 6, z: 0, partId: 3 },
      { vol: a.pillLeft, x: -24, y: 6 + leftPillY, z: 12, partId: 4, castShadow: false },
      { vol: a.pillRight, x: 24, y: 6 + rightPillY, z: 12, partId: 5, castShadow: false },
      { vol: a.pillBottom, x: bottomPillX, y: 26, z: 12, partId: 6, castShadow: false },
    ];

    const brightLevels = 1 + Math.round(slideLeftP * 4);
    for (let i = 0; i < brightLevels; i++) {
      actors.push({ vol: a.barBright, x: -20.5, y: -30.4, z: 18 + i * 4, partId: 20 + i, castShadow: false });
    }
    const volLevels = 1 + Math.round(slideRightP * 4);
    for (let i = 0; i < volLevels; i++) {
      actors.push({ vol: a.barVol, x: 20.5, y: -30.4, z: 18 + i * 4, partId: 30 + i, castShadow: false });
    }

    let rx = -64;
    let ry = 22;
    let rz = 0;
    let ryaw = -Math.PI * 0.5;
    let rpose: RacoonPose = 'stand';

    if (t < 1.85) {
      rx = lerp(-68, -44, walkInP);
      ry = lerp(16, 20, walkInP);
      rpose = Math.floor(t * 7) % 2 === 0 ? 'walkA' : 'walkB';
      rz = Math.abs(Math.sin(t * 11)) * 1.7;
      ryaw = -Math.PI * 0.5;
    } else if (t < 3.6) {
      rx = -44;
      ry = lerp(20, 0, slideLeftP);
      rpose = 'reach';
      ryaw = smoothAngleLerp(-Math.PI * 0.5, -Math.PI * 0.72, clamp01(seg(t, 1.85, 2.2)));
    } else if (t < 4.7) {
      rx = lerp(-44, 44, crossP);
      ry = lerp(0, 20, crossP) + Math.sin(crossP * Math.PI) * 32;
      rpose = Math.floor((t - 3.6) * 7.5) % 2 === 0 ? 'walkA' : 'walkB';
      rz = Math.abs(Math.sin((t - 3.6) * 11)) * 1.8;
      ryaw = -Math.PI * 0.5;
    } else if (t < 6.0) {
      rx = 44;
      ry = lerp(20, 0, slideRightP);
      rpose = 'reach';
      ryaw = smoothAngleLerp(-Math.PI * 0.5, Math.PI * 0.68, clamp01(seg(t, 4.7, 5.05)));
    } else {
      rx = lerp(44, 48, settleP);
      ry = lerp(0, 16, settleP);
      rpose = 'stand';
      ryaw = smoothAngleLerp(Math.PI * 0.68, 0.42, settleP);
    }

    actors.push({ vol: a.racoon[rpose], x: rx, y: ry, z: rz, yaw: ryaw, partId: 7 });

    renderDiorama(ctx, CAM, actors, {
      backdrop: () => drawCreatorDeskWorld(ctx.stage, ctx.isDark),
      shadowMinY: 132,
      afterOutlines: () => {
        if (t >= 2.05 && t <= 3.45) {
          const pulse = ((t - 2.05) * 3.5) % 1;
          if (pulse < 0.55) {
            const p = projectWorldPoint(CAM, -24, 6 + leftPillY, 16);
            splatFxDiscZ(ctx.fx, ctx.stage, p.x, p.y, 4.8 * (1 - pulse), 215, 2, p.depth + 10);
          }
        }
        if (t >= 4.85 && t <= 5.85) {
          const pulse = ((t - 4.85) * 3.5) % 1;
          if (pulse < 0.55) {
            const p = projectWorldPoint(CAM, 24, 6 + rightPillY, 16);
            splatFxDiscZ(ctx.fx, ctx.stage, p.x, p.y, 4.8 * (1 - pulse), 215, 3, p.depth + 10);
          }
        }
        if (t < 1.8 || (t >= 3.7 && t <= 4.65)) {
          const p = projectWorldPoint(CAM, rx - 6, ry, 2);
          splatFxDiscZ(ctx.fx, ctx.stage, p.x, p.y, 3.6, 140, 1, p.depth + 4);
        }
      },
    });
  },
};
