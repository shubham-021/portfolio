import {
  createVolume,
  MAT_CHROME,
  MAT_GLASS,
  MAT_MATTE,
  MAT_SATIN,
  type Color3,
  type MaterialId,
  type Volume,
  type VolumeBuilder,
} from 'ply2d';

const CHARCOAL: Color3 = [36, 38, 44];
const SLATE: Color3 = [56, 60, 70];
const GRAPHITE: Color3 = [26, 28, 33];
const BONE: Color3 = [224, 219, 208];
const BONE_DARK: Color3 = [188, 181, 168];
const PAPER: Color3 = [238, 232, 218];
const PAPER_EDGE: Color3 = [212, 205, 190];
const CRIMSON: Color3 = [166, 54, 64];
const CRIMSON_BRIGHT: Color3 = [202, 74, 86];
const COBALT: Color3 = [58, 94, 158];
const COBALT_BRIGHT: Color3 = [88, 130, 202];
const STEEL: Color3 = [152, 158, 168];
const GLASS_TINT: Color3 = [110, 146, 198];
const SCREEN_DARK: Color3 = [24, 30, 42];
const BRASS: Color3 = [184, 152, 92];
const PCB_GREEN: Color3 = [34, 62, 54];
const SPINE_DARK: Color3 = [120, 38, 46];

function box2(
  v: VolumeBuilder,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  color: Color3,
  material: MaterialId = MAT_MATTE,
  emissive = false
) {
  v.fillBox(
    x0 * 2,
    y0 * 2,
    z0 * 2,
    x1 * 2 + 1,
    y1 * 2 + 1,
    z1 * 2 + 1,
    color,
    material,
    emissive
  );
}

export function buildHeroRigVolume(): Volume {
  const v = createVolume(44, 40, 36, { name: 'hero-rig' });

  box2(v, 1, 1, 0, 20, 18, 1, GRAPHITE, MAT_MATTE);
  v.clear(2, 2, 0).clear(2, 3, 0).clear(3, 2, 0);
  v.clear(41, 2, 0).clear(41, 3, 0).clear(40, 2, 0);
  v.clear(2, 37, 0).clear(2, 36, 0).clear(3, 37, 0);
  v.clear(41, 37, 0).clear(41, 36, 0).clear(40, 37, 0);
  v.clear(2, 2, 1).clear(41, 2, 1).clear(2, 37, 1).clear(41, 37, 1);
  v.clear(2, 2, 2).clear(41, 2, 2).clear(2, 37, 2).clear(41, 37, 2);
  v.clear(2, 2, 3).clear(41, 2, 3).clear(2, 37, 3).clear(41, 37, 3);
  v.fillBox(6, 37, 1, 37, 37, 1, SLATE, MAT_MATTE);

  v.fillBox(6, 6, 4, 37, 33, 5, PCB_GREEN, MAT_MATTE);
  v.fillBox(9, 12, 5, 34, 12, 5, BRASS, MAT_CHROME);
  v.fillBox(14, 12, 5, 14, 24, 5, BRASS, MAT_CHROME);
  v.fillBox(26, 12, 5, 26, 20, 5, BRASS, MAT_CHROME);
  v.fillBox(9, 20, 5, 26, 20, 5, COBALT_BRIGHT, MAT_SATIN);
  v.fillBox(10, 25, 5, 20, 28, 5, GRAPHITE, MAT_MATTE);
  v.fillBox(12, 24, 5, 12, 24, 5, STEEL, MAT_CHROME);
  v.fillBox(15, 24, 5, 15, 24, 5, STEEL, MAT_CHROME);
  v.fillBox(18, 24, 5, 18, 24, 5, STEEL, MAT_CHROME);
  v.fillBox(29, 18, 5, 33, 23, 5, CRIMSON_BRIGHT, MAT_SATIN, true);
  v.fillBox(10, 32, 5, 16, 32, 5, BRASS, MAT_CHROME);
  v.fillBox(20, 32, 5, 26, 32, 5, BRASS, MAT_CHROME);

  box2(v, 2, 12, 3, 19, 17, 3, SLATE, MAT_MATTE);
  v.clear(4, 35, 6).clear(4, 35, 7).clear(39, 35, 6).clear(39, 35, 7);
  v.fillBox(6, 25, 8, 37, 33, 9, BONE_DARK, MAT_MATTE);
  for (let x = 7; x <= 35; x += 3) {
    const col = x === 7 ? CRIMSON_BRIGHT : x === 34 ? COBALT_BRIGHT : BONE;
    v.fillBox(x, 26, 9, x + 1, 27, 9, col, MAT_SATIN);
  }
  for (let x = 7; x <= 32; x += 3) {
    v.fillBox(x, 29, 9, x + 1, 30, 9, BONE, MAT_SATIN);
  }
  v.fillBox(34, 29, 9, 36, 30, 9, COBALT_BRIGHT, MAT_SATIN);
  v.fillBox(7, 32, 9, 9, 32, 9, SLATE, MAT_MATTE);
  v.fillBox(11, 32, 9, 13, 32, 9, SLATE, MAT_MATTE);
  v.fillBox(15, 32, 9, 28, 32, 9, COBALT, MAT_SATIN);
  v.fillBox(30, 32, 9, 32, 32, 9, SLATE, MAT_MATTE);
  v.fillBox(34, 32, 9, 36, 32, 9, SLATE, MAT_MATTE);

  box2(v, 3, 2, 3, 18, 11, 15, BONE, MAT_SATIN);
  box2(v, 4, 3, 4, 17, 10, 14, CHARCOAL, MAT_MATTE);
  v.fillBox(6, 4, 6, 6, 4, 33, BONE_DARK, MAT_MATTE);
  v.fillBox(37, 4, 6, 37, 4, 33, BONE_DARK, MAT_MATTE);

  box2(v, 3, 2, 16, 18, 10, 16, BONE_DARK, MAT_SATIN);
  v.clear(6, 4, 33).clear(37, 4, 33).clear(6, 21, 33).clear(37, 21, 33);
  for (const vx of [11, 19, 27]) {
    v.fillBox(vx, 6, 33, vx + 1, 12, 33, COBALT, MAT_MATTE);
  }
  v.fillBox(11, 14, 33, 31, 14, 33, BONE, MAT_SATIN);

  box2(v, 4, 11, 6, 17, 11, 14, BONE_DARK, MAT_MATTE);
  v.fillBox(9, 23, 13, 34, 23, 28, GRAPHITE, MAT_MATTE);
  v.fillBox(10, 23, 14, 33, 23, 27, SCREEN_DARK, MAT_GLASS);
  v.set(11, 23, 26, [52, 68, 96], MAT_GLASS).set(12, 23, 26, [52, 68, 96], MAT_GLASS);
  v.fillBox(12, 23, 24, 23, 23, 24, COBALT_BRIGHT, MAT_SATIN, true);
  v.fillBox(25, 23, 24, 28, 23, 24, [156, 184, 230], MAT_SATIN, true);
  v.fillBox(14, 23, 21, 29, 23, 21, [224, 230, 244], MAT_SATIN, true);
  v.fillBox(14, 23, 19, 24, 23, 19, [224, 230, 244], MAT_SATIN, true);
  v.fillBox(12, 23, 16, 20, 23, 16, CRIMSON_BRIGHT, MAT_SATIN, true);
  v.fillBox(22, 23, 16, 23, 23, 16, PAPER, MAT_SATIN, true);

  v.fillBox(10, 23, 10, 22, 23, 11, GRAPHITE, MAT_MATTE);
  v.fillBox(12, 23, 10, 20, 23, 10, CHARCOAL, MAT_MATTE);
  v.set(23, 23, 10, STEEL, MAT_CHROME);
  v.fillBox(32, 23, 10, 33, 23, 11, CRIMSON_BRIGHT, MAT_SATIN, true);

  v.fillBox(6, 10, 14, 6, 17, 23, CRIMSON, MAT_SATIN);
  v.fillBox(6, 11, 15, 6, 16, 22, CRIMSON_BRIGHT, MAT_SATIN);
  v.fillBox(37, 10, 14, 37, 17, 23, COBALT, MAT_SATIN);
  v.fillBox(37, 11, 15, 37, 16, 22, COBALT_BRIGHT, MAT_SATIN);

  return v.build({ normals: true, name: 'hero-rig' });
}

export function buildOnceVolume(): Volume {
  const v = createVolume(32, 40, 22, { name: 'once-tome' });

  box2(v, 2, 2, 0, 13, 17, 1, CRIMSON, MAT_MATTE);
  v.fillBox(25, 4, 2, 27, 4, 3, BRASS, MAT_CHROME);
  v.fillBox(27, 4, 2, 27, 6, 3, BRASS, MAT_CHROME);
  v.fillBox(25, 35, 2, 27, 35, 3, BRASS, MAT_CHROME);
  v.fillBox(27, 33, 2, 27, 35, 3, BRASS, MAT_CHROME);

  box2(v, 3, 3, 2, 12, 16, 7, PAPER, MAT_MATTE);
  for (let z = 5; z <= 14; z += 2) {
    v.fillBox(25, 6, z, 25, 33, z, PAPER_EDGE, MAT_MATTE);
    v.fillBox(6, 33, z, 25, 33, z, PAPER_EDGE, MAT_MATTE);
    v.fillBox(6, 6, z, 25, 6, z, PAPER_EDGE, MAT_MATTE);
  }

  box2(v, 1, 2, 1, 2, 17, 8, SPINE_DARK, MAT_MATTE);
  for (const ry of [9, 14, 25, 30]) {
    v.fillBox(2, ry, 2, 3, ry + 1, 17, BRASS, MAT_CHROME);
  }

  box2(v, 5, 6, 4, 10, 13, 4, COBALT_BRIGHT, MAT_SATIN, true);

  v.fillBox(14, 34, 8, 17, 38, 9, COBALT, MAT_SATIN);
  v.fillBox(14, 39, 8, 14, 39, 9, COBALT, MAT_SATIN);
  v.fillBox(17, 39, 8, 17, 39, 9, COBALT, MAT_SATIN);

  box2(v, 2, 2, 8, 13, 17, 9, CRIMSON, MAT_MATTE);
  v.fillBox(7, 6, 19, 24, 6, 19, SPINE_DARK, MAT_MATTE);
  v.fillBox(7, 33, 19, 24, 33, 19, SPINE_DARK, MAT_MATTE);
  v.fillBox(7, 6, 19, 7, 33, 19, SPINE_DARK, MAT_MATTE);
  v.fillBox(24, 6, 19, 24, 33, 19, SPINE_DARK, MAT_MATTE);
  v.fillBox(25, 4, 18, 27, 4, 19, BRASS, MAT_CHROME);
  v.fillBox(27, 4, 18, 27, 6, 19, BRASS, MAT_CHROME);
  v.fillBox(25, 35, 18, 27, 35, 19, BRASS, MAT_CHROME);
  v.fillBox(27, 33, 18, 27, 35, 19, BRASS, MAT_CHROME);

  box2(v, 5, 6, 10, 10, 13, 10, [140, 42, 52], MAT_SATIN);
  v.fillBox(11, 13, 20, 20, 26, 21, BONE, MAT_SATIN);
  v.fillBox(12, 14, 21, 19, 25, 21, BRASS, MAT_CHROME);
  v.fillBox(13, 15, 21, 18, 24, 21, BONE, MAT_SATIN);
  v.fillBox(14, 16, 21, 17, 23, 21, COBALT_BRIGHT, MAT_GLASS, true);
  v.fillBox(15, 18, 21, 16, 21, 21, [190, 224, 255], MAT_GLASS, true);

  box2(v, 13, 9, 3, 14, 10, 6, BRASS, MAT_CHROME);
  v.fillBox(28, 19, 8, 29, 20, 11, BRASS, MAT_CHROME);

  return v.bevel(1).build({ normals: true, name: 'once-tome' });
}

export function buildRelayVolume(): Volume {
  const v = createVolume(40, 36, 24, { name: 'relay-hub' });

  box2(v, 2, 2, 0, 17, 14, 1, GRAPHITE, MAT_MATTE);
  box2(v, 1, 2, 1, 18, 14, 7, CHARCOAL, MAT_SATIN);
  v.fillBox(2, 4, 15, 37, 4, 15, SLATE, MAT_SATIN);
  v.fillBox(2, 29, 15, 37, 29, 15, SLATE, MAT_SATIN);

  v.fillCylinder(19.5, 16.5, 6, 11, 8.4, COBALT, MAT_SATIN);
  v.fillCylinder(19.5, 16.5, 8, 9, 4.6, COBALT_BRIGHT, MAT_GLASS, true);

  box2(v, 6, 14, 2, 13, 16, 7, STEEL, MAT_CHROME);
  v.fillBox(13, 33, 5, 26, 33, 14, GRAPHITE, MAT_MATTE);
  v.fillBox(14, 33, 6, 25, 33, 13, GLASS_TINT, MAT_GLASS, true);
  v.fillBox(16, 33, 8, 23, 33, 11, [190, 220, 255], MAT_GLASS, true);
  v.set(17, 33, 11, [240, 248, 255], MAT_GLASS, true);

  v.fillBox(6, 29, 10, 7, 30, 11, CRIMSON_BRIGHT, MAT_SATIN, true);
  v.set(9, 29, 10, COBALT_BRIGHT, MAT_SATIN, true);
  v.set(31, 29, 10, SLATE, MAT_CHROME);
  v.set(33, 29, 10, SLATE, MAT_CHROME);

  for (const lz of [5, 7, 9, 11]) {
    v.fillBox(2, 8, lz, 2, 25, lz, COBALT, MAT_MATTE);
    v.fillBox(37, 8, lz, 37, 25, lz, COBALT, MAT_MATTE);
  }
  v.fillBox(3, 8, 5, 3, 25, 11, GRAPHITE, MAT_MATTE);
  v.fillBox(36, 8, 5, 36, 25, 11, GRAPHITE, MAT_MATTE);

  v.fillCylinder(12, 12, 16, 21, 5.6, SLATE, MAT_CHROME);
  v.fillCylinder(12, 12, 20, 21, 2.8, CRIMSON_BRIGHT, MAT_SATIN);
  v.fillCylinder(12, 12, 21, 21, 1.1, BONE, MAT_CHROME);

  v.fillCylinder(28, 12, 16, 21, 5.6, SLATE, MAT_CHROME);
  v.fillCylinder(28, 12, 20, 21, 2.8, COBALT_BRIGHT, MAT_SATIN);
  v.fillCylinder(28, 12, 21, 21, 1.1, BONE, MAT_CHROME);

  return v.build({ normals: true, name: 'relay-hub' });
}

export function buildGlooVolume(): Volume {
  const v = createVolume(32, 32, 28, { name: 'gloo-cap' });

  box2(v, 2, 2, 0, 13, 13, 3, GRAPHITE, MAT_MATTE);
  box2(v, 3, 3, 4, 12, 12, 5, BONE_DARK, MAT_MATTE);

  box2(v, 7, 4, 5, 8, 11, 8, CRIMSON_BRIGHT, MAT_SATIN);
  box2(v, 4, 7, 5, 11, 8, 8, CRIMSON_BRIGHT, MAT_SATIN);

  box2(v, 2, 2, 6, 13, 13, 9, SLATE, MAT_SATIN);
  box2(v, 3, 3, 10, 12, 12, 12, CHARCOAL, MAT_SATIN);
  box2(v, 4, 4, 13, 11, 11, 13, COBALT, MAT_SATIN);

  v.fillBox(7, 27, 13, 24, 27, 18, GRAPHITE, MAT_MATTE);
  v.fillBox(8, 27, 14, 14, 27, 17, COBALT_BRIGHT, MAT_GLASS, true);
  v.set(9, 27, 16, [210, 232, 255], MAT_GLASS, true);
  v.fillBox(18, 27, 14, 23, 27, 17, CRIMSON_BRIGHT, MAT_GLASS, true);
  v.set(19, 27, 16, [255, 200, 206], MAT_GLASS, true);

  v.fillBox(15, 10, 27, 16, 21, 27, PAPER, MAT_SATIN, true);
  v.fillBox(10, 15, 27, 21, 16, 27, PAPER, MAT_SATIN, true);

  return v.bevel(1).build({ normals: true, name: 'gloo-cap' });
}

export function buildDailyLogVolume(): Volume {
  const v = createVolume(36, 36, 22, { name: 'dailylog-stack' });

  box2(v, 1, 2, 0, 15, 16, 2, BONE_DARK, MAT_MATTE);
  v.fillBox(2, 4, 5, 31, 33, 5, PAPER_EDGE, MAT_MATTE);

  box2(v, 2, 1, 3, 16, 15, 5, PAPER, MAT_MATTE);
  v.fillBox(4, 2, 8, 33, 31, 8, PAPER_EDGE, MAT_MATTE);

  box2(v, 1, 2, 6, 15, 16, 8, PAPER, MAT_MATTE);
  v.fillBox(2, 4, 14, 31, 33, 14, PAPER_EDGE, MAT_MATTE);

  v.fillBox(6, 7, 17, 27, 9, 17, CRIMSON_BRIGHT, MAT_SATIN);
  v.fillBox(6, 11, 17, 27, 11, 17, CHARCOAL, MAT_MATTE);

  v.fillBox(6, 14, 17, 17, 15, 17, CHARCOAL, MAT_MATTE);
  v.fillBox(6, 17, 17, 16, 17, 17, SLATE, MAT_MATTE);
  v.fillBox(6, 19, 17, 17, 19, 17, SLATE, MAT_MATTE);
  v.fillBox(6, 21, 17, 14, 21, 17, SLATE, MAT_MATTE);
  v.fillBox(6, 23, 17, 17, 23, 17, SLATE, MAT_MATTE);

  v.fillBox(20, 14, 17, 27, 21, 17, COBALT, MAT_SATIN);
  v.fillBox(21, 15, 17, 26, 17, 17, COBALT_BRIGHT, MAT_SATIN);
  v.fillBox(22, 19, 17, 25, 19, 17, PAPER, MAT_MATTE);
  v.fillBox(20, 23, 17, 27, 23, 17, SLATE, MAT_MATTE);

  v.fillBox(6, 26, 17, 27, 26, 17, BONE_DARK, MAT_MATTE);
  v.fillBox(6, 28, 17, 13, 28, 17, SLATE, MAT_MATTE);
  v.fillBox(16, 28, 17, 27, 28, 17, SLATE, MAT_MATTE);

  v.fillCylinder(26.5, 8.5, 18, 21, 4.2, STEEL, MAT_CHROME);
  v.fillCylinder(26.5, 8.5, 20, 21, 2.3, COBALT_BRIGHT, MAT_GLASS, true);
  v.set(26, 8, 21, [200, 228, 255], MAT_GLASS, true);

  return v.build({ normals: true, name: 'dailylog-stack' });
}

export function buildDevNotesVolume(): Volume {
  const v = createVolume(36, 36, 20, { name: 'devnotes-binder' });

  v.fillBox(8, 2, 1, 27, 3, 2, STEEL, MAT_CHROME);
  v.fillBox(10, 2, 2, 14, 3, 2, COBALT_BRIGHT, MAT_SATIN);
  v.fillBox(6, 2, 1, 7, 3, 2, CRIMSON_BRIGHT, MAT_SATIN);
  v.fillBox(28, 2, 1, 29, 2, 1, BRASS, MAT_CHROME);
  v.set(30, 2, 1, CHARCOAL, MAT_MATTE);

  v.fillBox(6, 6, 0, 29, 31, 2, CHARCOAL, MAT_MATTE);
  v.fillBox(6, 6, 0, 7, 31, 2, GRAPHITE, MAT_MATTE);

  const SAGE_BRIGHT: Color3 = [68, 142, 108];
  v.fillBox(28, 8, 4, 33, 11, 6, CRIMSON_BRIGHT, MAT_SATIN);
  v.fillBox(28, 13, 4, 33, 16, 6, COBALT_BRIGHT, MAT_SATIN);
  v.fillBox(28, 18, 4, 33, 21, 6, BRASS, MAT_SATIN);
  v.fillBox(28, 23, 4, 33, 26, 6, SAGE_BRIGHT, MAT_SATIN);

  v.fillBox(7, 7, 3, 28, 30, 10, PAPER, MAT_MATTE);
  for (let z = 4; z <= 9; z += 2) {
    v.fillBox(28, 7, z, 28, 30, z, PAPER_EDGE, MAT_MATTE);
    v.fillBox(7, 30, z, 28, 30, z, PAPER_EDGE, MAT_MATTE);
    v.fillBox(7, 7, z, 28, 7, z, PAPER_EDGE, MAT_MATTE);
  }

  v.fillBox(15, 30, 3, 17, 32, 10, CRIMSON, MAT_MATTE);
  v.fillBox(15, 32, 1, 17, 34, 3, CRIMSON_BRIGHT, MAT_SATIN);
  v.clear(16, 34, 1).clear(16, 34, 2).clear(16, 34, 3);
  v.clear(15, 34, 2).clear(15, 34, 3).clear(17, 34, 2).clear(17, 34, 3);
  v.clear(15, 33, 3).clear(16, 33, 3).clear(17, 33, 3);

  v.fillBox(6, 6, 11, 29, 31, 13, SLATE, MAT_SATIN);
  v.fillBox(6, 6, 3, 7, 31, 13, GRAPHITE, MAT_MATTE);
  v.fillBox(6, 6, 14, 29, 6, 14, BONE_DARK, MAT_MATTE);
  v.fillBox(6, 31, 14, 29, 31, 14, BONE_DARK, MAT_MATTE);
  v.fillBox(29, 6, 14, 29, 31, 14, BONE_DARK, MAT_MATTE);

  v.fillBox(9, 8, 14, 26, 8, 14, BRASS, MAT_CHROME);

  v.fillBox(9, 11, 14, 26, 27, 15, GRAPHITE, MAT_MATTE);
  v.fillBox(10, 12, 15, 25, 26, 15, SCREEN_DARK, MAT_GLASS);

  v.set(11, 13, 15, CRIMSON_BRIGHT, MAT_SATIN, true);
  v.set(13, 13, 15, BRASS, MAT_SATIN, true);
  v.set(15, 13, 15, COBALT_BRIGHT, MAT_SATIN, true);

  v.fillBox(11, 16, 15, 14, 16, 15, COBALT_BRIGHT, MAT_SATIN, true);
  v.fillBox(16, 16, 15, 22, 16, 15, PAPER, MAT_SATIN, true);
  v.fillBox(13, 18, 15, 18, 18, 15, CRIMSON_BRIGHT, MAT_SATIN, true);
  v.fillBox(20, 18, 15, 23, 18, 15, BRASS, MAT_SATIN, true);
  v.fillBox(13, 20, 15, 21, 20, 15, PAPER, MAT_SATIN, true);
  v.fillBox(23, 20, 15, 24, 20, 15, COBALT_BRIGHT, MAT_SATIN, true);
  v.fillBox(11, 22, 15, 15, 22, 15, COBALT_BRIGHT, MAT_SATIN, true);
  v.fillBox(17, 22, 15, 21, 22, 15, [156, 184, 230], MAT_SATIN, true);
  v.fillBox(11, 24, 15, 16, 24, 15, BRASS, MAT_SATIN, true);
  v.fillBox(18, 24, 15, 20, 24, 15, CRIMSON_BRIGHT, MAT_SATIN, true);

  for (const ry of [9, 15, 21, 27]) {
    v.fillBox(3, ry, 1, 7, ry + 1, 1, STEEL, MAT_CHROME);
    v.fillBox(3, ry, 15, 7, ry + 1, 15, STEEL, MAT_CHROME);
    v.fillBox(7, ry, 14, 7, ry + 1, 14, STEEL, MAT_CHROME);
    v.fillBox(3, ry, 2, 3, ry + 1, 14, STEEL, MAT_CHROME);
  }

  return v.build({ normals: true, name: 'devnotes-binder' });
}

export function buildRacoonVolume(): Volume {
  const v = createVolume(36, 36, 14, { name: 'racoon-trackpad' });
  const TRACKPAD_TOP: Color3 = [22, 23, 27];
  const PAW_WHITE: Color3 = [240, 238, 232];
  const GROOVE: Color3 = [42, 44, 52];

  const inSquircle = (x: number, y: number): boolean => {
    const cx = 17.5;
    const cy = 17.5;
    const dx = Math.abs(x - cx);
    const dy = Math.abs(y - cy);
    if (dx > 14.5 || dy > 14.5) return false;
    const r = 5.5;
    const qx = Math.max(dx - (14.5 - r), 0);
    const qy = Math.max(dy - (14.5 - r), 0);
    return qx * qx + qy * qy <= r * r;
  };

  for (let y = 3; y <= 32; y++) {
    for (let x = 3; x <= 32; x++) {
      if (!inSquircle(x, y)) continue;
      v.set(x, y, 0, GRAPHITE, MAT_MATTE);
      v.fillBox(x, y, 1, x, y, 2, STEEL, MAT_CHROME);
      v.fillBox(x, y, 3, x, y, 8, CHARCOAL, MAT_SATIN);
      v.set(x, y, 9, TRACKPAD_TOP, MAT_GLASS);
    }
  }

  for (const [fx, fy] of [
    [8, 8],
    [26, 8],
    [8, 26],
    [26, 26],
  ]) {
    v.fillBox(fx, fy, 0, fx + 1, fy + 1, 0, SLATE, MAT_MATTE);
  }

  for (let y = 3; y <= 32; y++) {
    for (let x = 3; x <= 32; x++) {
      if (!inSquircle(x, y)) continue;
      const isEdge =
        !inSquircle(x - 1, y) ||
        !inSquircle(x + 1, y) ||
        !inSquircle(x, y - 1) ||
        !inSquircle(x, y + 1);
      if (isEdge) {
        v.set(x, y, 9, STEEL, MAT_CHROME);
      }
    }
  }

  v.fillBox(7, 7, 3, 28, 28, 4, PCB_GREEN, MAT_MATTE);
  v.fillBox(8, 8, 4, 27, 8, 4, COBALT_BRIGHT, MAT_SATIN);
  v.fillBox(8, 27, 4, 27, 27, 4, COBALT_BRIGHT, MAT_SATIN);
  v.fillBox(8, 8, 4, 8, 27, 4, COBALT_BRIGHT, MAT_SATIN);
  v.fillBox(27, 8, 4, 27, 27, 4, COBALT_BRIGHT, MAT_SATIN);
  v.fillBox(10, 13, 5, 25, 15, 6, BRASS, MAT_CHROME);
  v.fillBox(10, 20, 5, 25, 22, 6, BRASS, MAT_CHROME);
  v.fillBox(16, 16, 5, 19, 19, 6, CRIMSON_BRIGHT, MAT_SATIN, true);
  v.fillBox(13, 10, 4, 22, 10, 4, BRASS, MAT_CHROME);
  v.fillBox(13, 25, 4, 22, 25, 4, BRASS, MAT_CHROME);

  v.fillBox(5, 11, 9, 6, 24, 9, GROOVE, MAT_MATTE);
  v.fillBox(5, 13, 10, 6, 19, 10, COBALT_BRIGHT, MAT_SATIN, true);

  v.fillBox(29, 11, 9, 30, 24, 9, GROOVE, MAT_MATTE);
  v.fillBox(29, 16, 10, 30, 22, 10, CRIMSON_BRIGHT, MAT_SATIN, true);

  v.fillBox(11, 28, 9, 24, 29, 9, GROOVE, MAT_MATTE);
  v.fillBox(14, 28, 10, 21, 29, 10, BONE, MAT_SATIN, true);

  v.fillBox(13, 5, 9, 22, 6, 9, GROOVE, MAT_MATTE);
  v.fillBox(16, 5, 10, 19, 6, 10, STEEL, MAT_CHROME);

  const paintPill = (x0: number, y0: number, x1: number, y1: number) => {
    v.fillBox(x0, y0, 10, x1, y1, 10, PAW_WHITE, MAT_SATIN);
    v.clear(x0, y0, 10).clear(x1, y0, 10).clear(x0, y1, 10).clear(x1, y1, 10);
  };

  paintPill(10, 13, 12, 17);
  paintPill(14, 10, 16, 15);
  paintPill(19, 10, 21, 15);
  paintPill(23, 13, 25, 17);

  v.fillBox(15, 18, 10, 20, 18, 10, PAW_WHITE, MAT_SATIN);
  v.fillBox(13, 19, 10, 22, 19, 10, PAW_WHITE, MAT_SATIN);
  v.fillBox(12, 20, 10, 23, 23, 10, PAW_WHITE, MAT_SATIN);
  v.fillBox(13, 24, 10, 16, 24, 10, PAW_WHITE, MAT_SATIN);
  v.fillBox(19, 24, 10, 22, 24, 10, PAW_WHITE, MAT_SATIN);
  v.clear(12, 23, 10).clear(23, 23, 10);

  return v.build({ normals: true, name: 'racoon-trackpad' });
}

export function buildSubstrateVolume(): Volume {
  const v = createVolume(32, 32, 36, { name: 'substrate-cube' });

  box2(v, 1, 1, 0, 14, 14, 2, GRAPHITE, MAT_MATTE);
  box2(v, 3, 1, 1, 12, 14, 1, STEEL, MAT_CHROME);
  for (let p = 8; p <= 23; p += 3) {
    v.fillBox(p, 2, 2, p, 2, 3, BRASS, MAT_CHROME);
    v.fillBox(p, 29, 2, p, 29, 3, BRASS, MAT_CHROME);
  }

  box2(v, 2, 2, 3, 13, 13, 5, CRIMSON, MAT_SATIN);
  box2(v, 4, 4, 4, 11, 11, 4, BRASS, MAT_CHROME);
  v.fillBox(12, 12, 9, 19, 19, 9, CHARCOAL, MAT_MATTE);

  box2(v, 1, 1, 6, 14, 14, 8, CHARCOAL, MAT_MATTE);
  box2(v, 2, 2, 7, 13, 13, 7, COBALT_BRIGHT, MAT_SATIN, true);
  v.fillBox(4, 4, 14, 27, 4, 15, COBALT_BRIGHT, MAT_SATIN, true);
  v.fillBox(4, 27, 14, 27, 27, 15, COBALT_BRIGHT, MAT_SATIN, true);

  box2(v, 2, 2, 9, 13, 13, 12, BONE, MAT_MATTE);
  box2(v, 4, 4, 11, 5, 5, 11, CRIMSON_BRIGHT, MAT_SATIN);
  box2(v, 10, 4, 11, 11, 5, 11, COBALT, MAT_SATIN);
  box2(v, 4, 10, 11, 5, 11, 11, COBALT, MAT_SATIN);
  box2(v, 10, 10, 11, 11, 11, 11, CRIMSON_BRIGHT, MAT_SATIN);
  v.fillBox(15, 8, 23, 16, 23, 23, BONE_DARK, MAT_MATTE);
  v.fillBox(8, 15, 23, 23, 16, 23, BONE_DARK, MAT_MATTE);

  box2(v, 2, 2, 13, 13, 13, 15, COBALT, MAT_SATIN);
  box2(v, 4, 4, 14, 11, 11, 16, GLASS_TINT, MAT_GLASS, true);
  v.fillBox(11, 11, 33, 20, 20, 34, [160, 198, 245], MAT_GLASS, true);

  return v.bevel(1).build({ normals: true, name: 'substrate-cube' });
}

export function buildSpideyVolume(): Volume {
  const v = createVolume(24, 24, 32, { name: 'mini-spidey' });

  const red: Color3 = [214, 44, 54];
  const redDark: Color3 = [158, 30, 40];
  const blue: Color3 = [44, 88, 178];
  const dark: Color3 = [22, 22, 28];
  const eyeWhite: Color3 = [252, 252, 255];

  box2(v, 3, 4, 0, 4, 7, 1, red, MAT_MATTE);
  box2(v, 7, 4, 0, 8, 7, 1, red, MAT_MATTE);
  v.clear(6, 15, 3).clear(9, 15, 3).clear(14, 15, 3).clear(17, 15, 3);
  v.clear(6, 8, 3).clear(9, 8, 3).clear(14, 8, 3).clear(17, 8, 3);
  v.fillBox(6, 8, 3, 9, 9, 3, redDark, MAT_MATTE);
  v.fillBox(14, 8, 3, 17, 9, 3, redDark, MAT_MATTE);

  box2(v, 3, 5, 2, 4, 6, 4, blue, MAT_MATTE);
  box2(v, 7, 5, 2, 8, 6, 4, blue, MAT_MATTE);

  box2(v, 3, 4, 5, 8, 7, 5, blue, MAT_MATTE);
  box2(v, 4, 7, 5, 7, 7, 5, red, MAT_MATTE);
  box2(v, 4, 4, 5, 7, 4, 5, red, MAT_MATTE);
  v.fillBox(10, 15, 10, 13, 15, 10, redDark, MAT_MATTE);
  v.fillBox(11, 15, 9, 12, 15, 9, red, MAT_MATTE);

  box2(v, 3, 4, 6, 8, 7, 9, blue, MAT_MATTE);
  box2(v, 4, 7, 6, 7, 7, 9, red, MAT_SATIN);
  box2(v, 4, 4, 6, 7, 4, 9, red, MAT_SATIN);
  v.fillBox(11, 15, 14, 12, 15, 16, dark, MAT_MATTE);
  v.set(10, 15, 17, dark, MAT_MATTE).set(13, 15, 17, dark, MAT_MATTE);
  v.set(9, 15, 16, dark, MAT_MATTE).set(14, 15, 16, dark, MAT_MATTE);
  v.set(10, 15, 14, dark, MAT_MATTE).set(13, 15, 14, dark, MAT_MATTE);
  v.set(9, 15, 13, dark, MAT_MATTE).set(14, 15, 13, dark, MAT_MATTE);
  v.fillBox(11, 8, 14, 12, 8, 16, dark, MAT_MATTE);
  v.set(10, 8, 16, dark, MAT_MATTE).set(13, 8, 16, dark, MAT_MATTE);
  v.set(10, 8, 14, dark, MAT_MATTE).set(13, 8, 14, dark, MAT_MATTE);

  box2(v, 2, 5, 7, 2, 6, 9, blue, MAT_MATTE);
  box2(v, 2, 5, 8, 2, 6, 9, red, MAT_MATTE);
  box2(v, 2, 5, 6, 2, 6, 6, red, MAT_MATTE);

  box2(v, 9, 5, 8, 9, 6, 9, red, MAT_MATTE);
  box2(v, 9, 7, 8, 9, 8, 8, blue, MAT_MATTE);
  v.fillBox(18, 18, 16, 19, 19, 17, red, MAT_SATIN);
  v.clear(19, 19, 16);

  box2(v, 3, 3, 10, 8, 8, 14, red, MAT_SATIN);
  v.fillBox(8, 8, 30, 15, 15, 31, red, MAT_SATIN);
  const redMid: Color3 = [184, 34, 44];
  v.fillBox(11, 8, 31, 11, 15, 31, redMid, MAT_MATTE);
  v.fillBox(8, 11, 31, 15, 11, 31, redMid, MAT_MATTE);
  for (let z = 20; z <= 29; z++) {
    v.clear(6, 6, z).clear(17, 6, z).clear(6, 17, z).clear(17, 17, z);
  }
  v.clear(8, 8, 31).clear(15, 8, 31).clear(8, 15, 31).clear(15, 15, 31);
  v.clear(6, 7, 20).clear(7, 6, 20).clear(17, 7, 20).clear(16, 6, 20);
  v.clear(6, 16, 20).clear(7, 17, 20).clear(17, 16, 20).clear(16, 17, 20);

  v.fillBox(7, 17, 22, 10, 17, 27, dark, MAT_MATTE);
  v.fillBox(10, 17, 22, 11, 17, 24, dark, MAT_MATTE);
  v.clear(7, 17, 22).clear(7, 17, 27).clear(10, 17, 27);
  v.fillBox(8, 17, 24, 9, 17, 26, eyeWhite, MAT_SATIN, true);
  v.set(10, 17, 23, eyeWhite, MAT_SATIN, true);
  v.set(9, 17, 23, eyeWhite, MAT_SATIN, true);

  v.fillBox(13, 17, 22, 16, 17, 27, dark, MAT_MATTE);
  v.fillBox(12, 17, 22, 13, 17, 24, dark, MAT_MATTE);
  v.clear(16, 17, 22).clear(16, 17, 27).clear(13, 17, 27);
  v.fillBox(14, 17, 24, 15, 17, 26, eyeWhite, MAT_SATIN, true);
  v.set(13, 17, 23, eyeWhite, MAT_SATIN, true);
  v.set(14, 17, 23, eyeWhite, MAT_SATIN, true);

  v.set(11, 17, 26, redDark, MAT_MATTE).set(12, 17, 26, redDark, MAT_MATTE);

  return v.build({ normals: true, name: 'mini-spidey' });
}

export const SPIDEY_HAND_VOXELS = {
  stand: [18.5, 19.0, 17.0] as [number, number, number],
  swing: [20.5, 27.0, 29.0] as [number, number, number],
};

export function buildSpideySwingVolume(): Volume {
  const v = createVolume(28, 32, 32, { name: 'mini-spidey-swing' });

  const red: Color3 = [214, 44, 54];
  const redDark: Color3 = [158, 30, 40];
  const blue: Color3 = [44, 88, 178];
  const dark: Color3 = [22, 22, 28];
  const eyeWhite: Color3 = [252, 252, 255];

  box2(v, 4, 2, 3, 5, 4, 4, blue, MAT_MATTE);
  box2(v, 4, 1, 2, 5, 2, 3, blue, MAT_MATTE);
  box2(v, 4, 0, 1, 5, 1, 2, red, MAT_MATTE);
  box2(v, 4, 0, 2, 5, 0, 3, red, MAT_MATTE);

  box2(v, 7, 6, 3, 8, 8, 4, blue, MAT_MATTE);
  box2(v, 7, 7, 2, 8, 9, 3, blue, MAT_MATTE);
  box2(v, 7, 6, 1, 8, 8, 2, red, MAT_MATTE);
  box2(v, 7, 5, 1, 8, 6, 2, red, MAT_MATTE);

  box2(v, 4, 4, 4, 9, 6, 5, blue, MAT_MATTE);
  box2(v, 5, 4, 4, 8, 4, 4, red, MAT_MATTE);

  box2(v, 4, 5, 5, 9, 8, 8, blue, MAT_MATTE);
  box2(v, 5, 8, 5, 8, 8, 8, red, MAT_SATIN);
  box2(v, 5, 5, 6, 8, 5, 8, red, MAT_SATIN);
  v.fillBox(13, 17, 12, 14, 17, 14, dark, MAT_MATTE);
  v.set(12, 17, 15, dark, MAT_MATTE).set(15, 17, 15, dark, MAT_MATTE);
  v.set(11, 17, 14, dark, MAT_MATTE).set(16, 17, 14, dark, MAT_MATTE);
  v.set(12, 17, 12, dark, MAT_MATTE).set(15, 17, 12, dark, MAT_MATTE);
  v.set(11, 17, 11, dark, MAT_MATTE).set(16, 17, 11, dark, MAT_MATTE);

  box2(v, 3, 5, 7, 3, 6, 8, red, MAT_MATTE);
  box2(v, 2, 4, 6, 3, 5, 7, blue, MAT_MATTE);
  box2(v, 1, 3, 5, 2, 4, 6, red, MAT_SATIN);

  box2(v, 10, 7, 7, 10, 8, 9, red, MAT_MATTE);
  box2(v, 10, 8, 9, 10, 10, 11, blue, MAT_MATTE);
  box2(v, 10, 10, 11, 10, 12, 13, red, MAT_SATIN);
  box2(v, 10, 12, 13, 10, 13, 14, red, MAT_SATIN);

  box2(v, 4, 6, 9, 9, 11, 13, red, MAT_SATIN);
  box2(v, 5, 7, 14, 8, 10, 14, red, MAT_SATIN);
  const redMid: Color3 = [184, 34, 44];
  v.fillBox(13, 14, 29, 13, 21, 29, redMid, MAT_MATTE);
  v.fillBox(10, 17, 29, 17, 17, 29, redMid, MAT_MATTE);
  for (let z = 18; z <= 27; z++) {
    v.clear(8, 12, z).clear(19, 12, z).clear(8, 23, z).clear(19, 23, z);
  }
  v.clear(10, 14, 29).clear(17, 14, 29).clear(10, 21, 29).clear(17, 21, 29);

  v.fillBox(9, 23, 20, 12, 23, 25, dark, MAT_MATTE);
  v.fillBox(12, 23, 20, 13, 23, 22, dark, MAT_MATTE);
  v.clear(9, 23, 20).clear(9, 23, 25).clear(12, 23, 25);
  v.fillBox(10, 23, 22, 11, 23, 24, eyeWhite, MAT_SATIN, true);
  v.set(12, 23, 21, eyeWhite, MAT_SATIN, true);
  v.set(11, 23, 21, eyeWhite, MAT_SATIN, true);

  v.fillBox(15, 23, 20, 18, 23, 25, dark, MAT_MATTE);
  v.fillBox(14, 23, 20, 15, 23, 22, dark, MAT_MATTE);
  v.clear(18, 23, 20).clear(18, 23, 25).clear(15, 23, 25);
  v.fillBox(16, 23, 22, 17, 23, 24, eyeWhite, MAT_SATIN, true);
  v.set(15, 23, 21, eyeWhite, MAT_SATIN, true);
  v.set(16, 23, 21, eyeWhite, MAT_SATIN, true);

  v.set(13, 23, 24, redDark, MAT_MATTE).set(14, 23, 24, redDark, MAT_MATTE);

  return v.build({ normals: true, name: 'mini-spidey-swing', pivot: [13.5, 13.5, 0] });
}

export type PlyArtifactId =
  | 'hero'
  | 'once'
  | 'relay'
  | 'gloo'
  | 'dailylog'
  | 'devnotes'
  | 'racoon'
  | 'substrate'
  | 'spidey'
  | 'spidey-swing';

const VOLUME_CACHE = new Map<PlyArtifactId, Volume>();

export function getPlyArtifactVolume(id: PlyArtifactId): Volume {
  const cached = VOLUME_CACHE.get(id);
  if (cached) return cached;

  let vol: Volume;
  switch (id) {
    case 'hero':
      vol = buildHeroRigVolume();
      break;
    case 'once':
      vol = buildOnceVolume();
      break;
    case 'relay':
      vol = buildRelayVolume();
      break;
    case 'gloo':
      vol = buildGlooVolume();
      break;
    case 'dailylog':
      vol = buildDailyLogVolume();
      break;
    case 'devnotes':
      vol = buildDevNotesVolume();
      break;
    case 'racoon':
      vol = buildRacoonVolume();
      break;
    case 'substrate':
      vol = buildSubstrateVolume();
      break;
    case 'spidey':
      vol = buildSpideyVolume();
      break;
    case 'spidey-swing':
      vol = buildSpideySwingVolume();
      break;
  }

  VOLUME_CACHE.set(id, vol);
  return vol;
}
