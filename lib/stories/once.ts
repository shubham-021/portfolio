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
  bgEllipse,
  bgGlowRadial,
  bgGradV,
  bgMoon,
  bgRect,
  bgStar,
  buildHumanVolume,
  buildRpgIcon,
  easeInOutCubic,
  easeOutBack,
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

interface OnceAssets {
  table: Volume;
  tome: Volume;
  inkwell: Volume;
  quill: Volume;
  castle: Volume;
  tree: Volume;
  crystal: Volume;
  hero: Record<HumanPose, Volume>;
  statHeart: Volume;
  statEnergy: Volume;
  statCoin: Volume;
}

const HERO_STYLE = {
  jacket: PAL.crimson,
  jacketShade: PAL.crimsonDark,
  pants: PAL.cobaltDark,
  hair: PAL.brass,
  hairHighlight: PAL.brassBright,
};

let cache: OnceAssets | null = null;

function getAssets(): OnceAssets {
  if (cache) return cache;

  const table = createVolume(168, 96, 8, { name: 'once2-table' });
  table.fillBox(0, 0, 0, 167, 95, 3, PAL.woodDark, MAT_MATTE);
  table.fillBox(0, 0, 4, 167, 95, 7, PAL.wood, MAT_MATTE);
  for (let y = 12; y < 88; y += 16) {
    table.fillBox(0, y, 7, 167, y, 7, PAL.woodDark, MAT_MATTE);
    table.fillBox(0, y + 1, 7, 167, y + 1, 7, PAL.woodLight, MAT_MATTE);
  }
  for (const [cx, cy] of [
    [6, 6],
    [156, 6],
    [6, 84],
    [156, 84],
  ]) {
    table.fillBox(cx, cy, 7, cx + 5, cy + 5, 7, PAL.brass, MAT_CHROME);
    table.fillBox(cx + 2, cy + 2, 7, cx + 3, cy + 3, 7, PAL.brassBright, MAT_CHROME);
  }

  const tome = createVolume(112, 72, 12, { name: 'once2-tome' });
  tome.fillBox(0, 0, 0, 111, 71, 5, PAL.crimson, MAT_MATTE);
  tome.fillBox(0, 0, 0, 111, 71, 1, PAL.crimsonDark, MAT_MATTE);
  for (const [cx, cy] of [
    [0, 0],
    [104, 0],
    [0, 64],
    [104, 64],
  ]) {
    tome.fillBox(cx, cy, 2, cx + 7, cy + 7, 6, PAL.brass, MAT_CHROME);
  }
  tome.fillBox(4, 4, 6, 53, 67, 11, PAL.paper, MAT_MATTE);
  tome.fillBox(58, 4, 6, 107, 67, 11, PAL.paper, MAT_MATTE);
  for (let z = 7; z <= 10; z += 2) {
    tome.fillBox(4, 67, z, 53, 67, z, PAL.paperEdge, MAT_MATTE);
    tome.fillBox(58, 67, z, 107, 67, z, PAL.paperEdge, MAT_MATTE);
  }
  tome.fillBox(54, 4, 4, 57, 67, 9, PAL.paperEdge, MAT_MATTE);
  tome.fillBox(14, 40, 11, 42, 44, 11, PAL.boneDark, MAT_MATTE);
  tome.fillBox(36, 34, 11, 64, 38, 11, PAL.boneDark, MAT_MATTE);
  tome.fillBox(60, 28, 11, 86, 32, 11, PAL.boneDark, MAT_MATTE);
  for (let px = 16; px <= 82; px += 6) {
    const py = px < 40 ? 42 : px < 62 ? 36 : 30;
    tome.fillBox(px, py - 1, 11, px + 3, py + 1, 11, PAL.bone, MAT_MATTE);
  }
  tome.fillBox(50, 68, 0, 55, 71, 7, PAL.cobaltBright, MAT_SATIN);
  tome.clear(52, 71, 0).clear(53, 71, 0);

  const inkwell = createVolume(16, 16, 14, { name: 'once2-inkwell' });
  inkwell.fillBox(2, 2, 0, 13, 13, 9, PAL.graphite, MAT_GLASS);
  inkwell.fillBox(3, 3, 2, 12, 12, 7, PAL.cobaltDark, MAT_GLASS);
  inkwell.fillBox(4, 4, 10, 11, 11, 13, PAL.brass, MAT_CHROME);
  inkwell.fillBox(6, 6, 13, 9, 9, 13, PAL.cobaltBright, MAT_GLASS, true);

  const quill = createVolume(14, 10, 36, { name: 'once2-quill' });
  quill.fillBox(2, 4, 0, 3, 5, 2, PAL.brass, MAT_CHROME);
  quill.fillBox(3, 4, 3, 4, 5, 11, PAL.bone, MAT_MATTE);
  quill.fillBox(4, 4, 12, 7, 5, 20, PAL.paper, MAT_MATTE);
  quill.fillBox(4, 4, 19, 9, 5, 28, PAL.crimsonBright, MAT_SATIN);
  quill.fillBox(6, 4, 28, 10, 5, 34, PAL.bone, MAT_SATIN);
  quill.fillBox(8, 4, 33, 11, 5, 35, PAL.paper, MAT_SATIN);

  const castle = createVolume(32, 32, 52, { name: 'once2-castle' });
  castle.fillBox(2, 2, 0, 29, 29, 10, PAL.boneDark, MAT_MATTE);
  castle.fillBox(4, 4, 10, 27, 27, 29, PAL.bone, MAT_MATTE);
  for (let z = 12; z < 28; z += 4) {
    castle.fillBox(4, 27, z, 27, 27, z, PAL.paperEdge, MAT_MATTE);
  }
  castle.fillBox(11, 27, 10, 20, 27, 21, PAL.woodDark, MAT_MATTE);
  castle.clear(11, 27, 21).clear(20, 27, 21);
  castle.fillBox(12, 27, 10, 19, 27, 19, PAL.warmGlow, MAT_SATIN, true);
  castle.clear(12, 27, 19).clear(19, 27, 19);
  for (let i = 2; i <= 26; i += 6) {
    castle.fillBox(i, 2, 29, i + 3, 5, 33, PAL.boneDark, MAT_MATTE);
    castle.fillBox(i, 26, 29, i + 3, 29, 33, PAL.boneDark, MAT_MATTE);
  }
  castle.fillBox(8, 8, 29, 23, 23, 41, PAL.paper, MAT_MATTE);
  castle.fillBox(14, 23, 33, 17, 23, 37, PAL.warmGlow, MAT_SATIN, true);
  castle.fillBox(9, 9, 41, 22, 22, 44, PAL.cobalt, MAT_SATIN);
  castle.fillBox(11, 11, 44, 20, 20, 47, PAL.cobaltBright, MAT_SATIN);
  castle.fillBox(13, 13, 47, 18, 18, 49, PAL.cobaltBright, MAT_SATIN);
  castle.fillBox(15, 15, 49, 16, 16, 51, PAL.gold, MAT_CHROME);

  const tree = createVolume(20, 20, 32, { name: 'once2-tree' });
  tree.fillBox(8, 8, 0, 11, 11, 9, PAL.woodDark, MAT_MATTE);
  tree.fillBox(2, 2, 8, 17, 17, 13, PAL.leafDark, MAT_MATTE);
  tree.fillBox(4, 4, 13, 15, 15, 19, PAL.leaf, MAT_MATTE);
  tree.fillBox(6, 6, 19, 13, 13, 25, PAL.leaf, MAT_MATTE);
  tree.fillBox(8, 8, 25, 11, 11, 29, PAL.leafLit, MAT_MATTE);
  tree.fillBox(9, 9, 29, 10, 10, 31, PAL.sageBright, MAT_MATTE);

  const crystal = createVolume(14, 14, 22, { name: 'once2-crystal' });
  crystal.fillBox(4, 4, 0, 9, 9, 4, PAL.slate, MAT_MATTE);
  crystal.fillBox(4, 4, 5, 9, 9, 15, PAL.cobaltBright, MAT_GLASS, true);
  crystal.fillBox(5, 5, 15, 8, 8, 19, PAL.cyanGlow, MAT_GLASS, true);
  crystal.fillBox(6, 6, 19, 7, 7, 21, PAL.white, MAT_GLASS, true);

  const built: OnceAssets = {
    table: table.build({ normals: true, name: 'once2-table' }),
    tome: tome.build({ normals: true, name: 'once2-tome' }),
    inkwell: inkwell.build({ normals: true, name: 'once2-inkwell' }),
    quill: quill.build({ normals: true, name: 'once2-quill' }),
    castle: castle.build({ normals: true, name: 'once2-castle' }),
    tree: tree.build({ normals: true, name: 'once2-tree' }),
    crystal: crystal.build({ normals: true, name: 'once2-crystal' }),
    hero: {
      stand: buildHumanVolume('stand', HERO_STYLE, 'once2-hero-stand'),
      walkA: buildHumanVolume('walkA', HERO_STYLE, 'once2-hero-walkA'),
      walkB: buildHumanVolume('walkB', HERO_STYLE, 'once2-hero-walkB'),
      reach: buildHumanVolume('reach', HERO_STYLE, 'once2-hero-reach'),
      read: buildHumanVolume('read', HERO_STYLE, 'once2-hero-read'),
      sit: buildHumanVolume('sit', HERO_STYLE, 'once2-hero-sit'),
    },
    statHeart: buildRpgIcon('heart', 'once2-hp'),
    statEnergy: buildRpgIcon('energy', 'once2-en'),
    statCoin: buildRpgIcon('coin', 'once2-coin'),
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

function drawLibraryWorld(stage: Parameters<typeof bgRect>[0], isDark: boolean) {
  bgGradV(
    stage,
    0,
    0,
    215,
    132,
    isDark
      ? [[36, 26, 24], [48, 34, 30], [60, 42, 34]]
      : [[154, 118, 92], [178, 138, 108], [194, 152, 118]]
  );
  bgRect(stage, 72, 18, 144, 108, isDark ? [66, 46, 36] : [116, 82, 58]);
  bgEllipse(stage, 108, 22, 36, 16, isDark ? [66, 46, 36] : [116, 82, 58]);
  if (isDark) {
    bgGradV(stage, 76, 12, 140, 104, [[16, 22, 48], [32, 44, 82], [68, 56, 88]]);
    bgEllipse(stage, 108, 22, 32, 14, [18, 26, 54]);
    bgMoon(stage, 120, 32, 7, [248, 240, 204], [24, 36, 68]);
    bgStar(stage, 88, 28, [244, 240, 224], true);
    bgStar(stage, 102, 40, [244, 240, 224]);
    bgStar(stage, 130, 50, [244, 240, 224]);
    bgEllipse(stage, 92, 104, 28, 30, [34, 38, 62], [76, 12, 140, 104]);
    bgEllipse(stage, 126, 106, 26, 24, [28, 32, 52], [76, 12, 140, 104]);
  } else {
    bgGradV(stage, 76, 12, 140, 104, [[110, 162, 222], [174, 208, 238], [244, 224, 188]]);
    bgEllipse(stage, 108, 22, 32, 14, [118, 170, 226]);
    bgEllipse(stage, 120, 32, 7, 7, [252, 240, 188]);
    bgEllipse(stage, 92, 104, 28, 30, [126, 152, 178], [76, 12, 140, 104]);
    bgEllipse(stage, 126, 106, 26, 24, [110, 136, 164], [76, 12, 140, 104]);
  }
  bgRect(stage, 107, 10, 109, 104, isDark ? [66, 46, 36] : [116, 82, 58]);
  bgRect(stage, 76, 56, 140, 58, isDark ? [66, 46, 36] : [116, 82, 58]);
  bgRect(stage, 68, 104, 148, 110, isDark ? [92, 64, 48] : [142, 102, 74]);

  const shelfCols: [number, number, number][] = [
    [164, 54, 64], [58, 96, 162], [68, 148, 112], [198, 160, 92], [116, 52, 58], [72, 68, 86],
  ];
  const drawShelfSide = (x0: number, x1: number) => {
    bgRect(stage, x0, 0, x1, 132, isDark ? [56, 38, 30] : [108, 74, 52]);
    for (let sy = 22; sy <= 110; sy += 28) {
      bgRect(stage, x0 + 3, sy, x1 - 3, sy + 20, isDark ? [34, 22, 18] : [76, 52, 38]);
      for (let bx = x0 + 5; bx < x1 - 8; bx += 7) {
        const c = shelfCols[(bx + sy) % shelfCols.length];
        const bh = 13 + ((bx * 3 + sy) % 6);
        bgRect(stage, bx, sy + 20 - bh, bx + 4, sy + 19, c);
        bgRect(stage, bx + 1, sy + 20 - bh + 3, bx + 3, sy + 20 - bh + 4, [224, 194, 128]);
      }
      bgRect(stage, x0 + 2, sy + 20, x1 - 2, sy + 23, isDark ? [84, 58, 42] : [136, 96, 68]);
    }
  };
  drawShelfSide(0, 62);
  drawShelfSide(154, 215);

  bgGlowRadial(stage, 108, 112, 86, 62, [246, 198, 112], isDark ? 0.24 : 0.14);

  bgRect(stage, 0, 132, 215, 215, isDark ? [94, 64, 44] : [142, 100, 68]);
  for (let py = 132; py < 216; py += 14) {
    bgRect(stage, 0, py, 215, py, isDark ? [68, 46, 32] : [112, 78, 52]);
    bgRect(stage, 0, py + 1, 215, py + 1, isDark ? [112, 78, 52] : [162, 118, 82]);
  }
  bgRect(stage, 28, 138, 188, 200, isDark ? [34, 56, 48] : [48, 82, 68]);
  bgRect(stage, 31, 140, 185, 198, isDark ? [44, 72, 62] : [60, 102, 84]);
  bgRect(stage, 32, 141, 184, 197, isDark ? [34, 56, 48] : [48, 82, 68]);
  bgRect(stage, 30, 139, 34, 141, [198, 160, 92]);
  bgRect(stage, 182, 139, 186, 141, [198, 160, 92]);
  bgRect(stage, 30, 197, 34, 199, [198, 160, 92]);
  bgRect(stage, 182, 197, 186, 199, [198, 160, 92]);
}

export const onceStory: ProjectStoryDefinition = {
  id: 'once',
  width: STORY_W,
  height: STORY_H,
  duration: 7.0,
  render(t, ctx) {
    const a = getAssets();
    const actors: StoryActor[] = [
      { vol: a.tome, x: -4, y: 4, z: 0, partId: 2 },
      { vol: a.inkwell, x: 64, y: -22, z: 0, partId: 3 },
    ];

    const quillWriteP = seg(t, 0.8, 3.6);
    const treeRise = easeOutBack(seg(t, 1.5, 2.5));
    const castleRise = easeOutBack(seg(t, 2.0, 3.2));
    const crystalRise = easeOutBack(seg(t, 2.6, 3.55));
    const heroWalkP = easeInOutCubic(seg(t, 3.9, 5.5));
    const statsPop = seg(t, 5.5, 6.2);

    if (treeRise > 0.02) {
      actors.push({ vol: a.tree, x: -24, y: -16, z: lerp(-20, 12, treeRise), partId: 4 });
    }
    if (castleRise > 0.02) {
      actors.push({ vol: a.castle, x: 26, y: -8, z: lerp(-38, 12, castleRise), partId: 5 });
    }
    if (crystalRise > 0.02) {
      actors.push({ vol: a.crystal, x: 6, y: 22, z: lerp(-12, 12, crystalRise), partId: 6 });
    }

    let qx = 64;
    let qy = -24;
    let qz = 10;
    let qRoll = -0.18;
    if (t < 0.8) {
      qx = lerp(64, -20, easeInOutCubic(seg(t, 0.0, 0.8)));
      qy = lerp(-24, 8, easeInOutCubic(seg(t, 0.0, 0.8)));
      qz = 20 + Math.sin(t * 5) * 2.4;
      qRoll = 0.25;
    } else if (t < 3.6) {
      qx = lerp(-24, 36, quillWriteP) + Math.sin(quillWriteP * Math.PI * 6) * 5;
      qy = 6 + Math.cos(quillWriteP * Math.PI * 5) * 9;
      qz = 15 + Math.abs(Math.sin(quillWriteP * Math.PI * 7)) * 4.4;
      qRoll = 0.34 + Math.sin(t * 10) * 0.08;
    } else {
      const parkP = easeInOutCubic(seg(t, 3.6, 4.35));
      qx = lerp(36, 64, parkP);
      qy = lerp(8, -24, parkP);
      qz = lerp(20, 11, parkP) + (parkP < 1 ? Math.sin(parkP * Math.PI) * 18 : 0);
      qRoll = lerp(0.34, -0.16, parkP);
    }

    actors.push({
      vol: a.quill,
      x: qx,
      y: qy,
      z: qz,
      roll: qRoll,
      partId: 7,
      castShadow: t < 3.6,
    });

    const hx = lerp(-48, -8, heroWalkP);
    const hy = lerp(12, 6, heroWalkP);
    let hpose: HumanPose = 'stand';
    let hz = 12;
    let hyaw = -Math.PI * 0.45;
    if (t < 3.9) {
      hz = 12;
      hpose = 'stand';
    } else if (t < 5.5) {
      const step = Math.floor((t - 3.9) * 5.2) % 2;
      hpose = step === 0 ? 'walkA' : 'walkB';
      hz = 12 + Math.abs(Math.sin((t - 3.9) * 8.2)) * 2.2;
      hyaw = -Math.PI * 0.52;
    } else {
      hpose = 'stand';
      hz = 12;
      hyaw = smoothAngleLerp(-Math.PI * 0.52, -0.45, easeInOutCubic(seg(t, 5.5, 6.0)));
    }

    actors.push({ vol: a.hero[hpose], x: hx, y: hy, z: hz, yaw: hyaw, partId: 8 });

    if (t >= 5.55) {
      const hpZ = 52 + easeOutBack(clamp01Range(statsPop * 1.4)) * 7;
      const enZ = 56 + easeOutBack(clamp01Range((statsPop - 0.15) * 1.4)) * 7;
      const coinZ = 52 + easeOutBack(clamp01Range((statsPop - 0.3) * 1.4)) * 7;
      actors.push({ vol: a.statHeart, x: hx - 16, y: hy, z: hpZ, partId: 9, castShadow: false });
      actors.push({ vol: a.statEnergy, x: hx, y: hy, z: enZ, partId: 10, castShadow: false });
      actors.push({ vol: a.statCoin, x: hx + 16, y: hy, z: coinZ, partId: 11, castShadow: false });
    }

    renderDiorama(ctx, CAM, actors, {
      backdrop: () => drawLibraryWorld(ctx.stage, ctx.isDark),
      shadowMinY: 132,
      afterOutlines: () => {
        if (t >= 0.85 && t <= 3.55) {
          const sp = (t * 3.6) % 1;
          const p = projectWorldPoint(CAM, qx - 2, qy, qz - 2);
          splatFxDiscZ(ctx.fx, ctx.stage, p.x, p.y, 4.4 * (1 - sp * 0.6), 210, 4, p.depth + 8);
        }
        if (t >= 2.0 && t <= 3.1) {
          const sp = seg(t, 2.0, 3.1);
          const p = projectWorldPoint(CAM, 26, 0, 16 + sp * 8);
          splatFxDiscZ(ctx.fx, ctx.stage, p.x, p.y, 6.0 * (1 - sp * 0.5), 185, 2, p.depth + 12);
        }
      },
    });
  },
};

function clamp01Range(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
