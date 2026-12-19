import {
  createVolume,
  MAT_CHROME,
  MAT_GLASS,
  MAT_MATTE,
  MAT_SATIN,
  type Volume,
} from 'ply2d';

const CHARCOAL: [number, number, number] = [36, 38, 44];
const SLATE: [number, number, number] = [56, 60, 70];
const GRAPHITE: [number, number, number] = [26, 28, 33];
const BONE: [number, number, number] = [224, 219, 208];
const BONE_DARK: [number, number, number] = [188, 181, 168];
const PAPER: [number, number, number] = [238, 232, 218];
const CRIMSON: [number, number, number] = [166, 54, 64];
const CRIMSON_BRIGHT: [number, number, number] = [202, 74, 86];
const COBALT: [number, number, number] = [58, 94, 158];
const COBALT_BRIGHT: [number, number, number] = [88, 130, 202];
const STEEL: [number, number, number] = [152, 158, 168];
const GLASS_TINT: [number, number, number] = [110, 146, 198];
const SCREEN_DARK: [number, number, number] = [24, 30, 42];
const BRASS: [number, number, number] = [184, 152, 92];

export function buildHeroRigVolume(): Volume {
  const v = createVolume(22, 20, 18, { name: 'hero-rig' });

  v.fillBox(1, 1, 0, 20, 18, 1, GRAPHITE, MAT_MATTE);
  v.clear(1, 1, 0).clear(20, 1, 0).clear(1, 18, 0).clear(20, 18, 0);

  v.fillBox(3, 3, 2, 18, 16, 2, [34, 62, 54], MAT_MATTE);
  v.fillBox(5, 6, 2, 16, 6, 2, BRASS, MAT_CHROME);
  v.fillBox(5, 10, 2, 13, 10, 2, COBALT_BRIGHT, MAT_SATIN);
  v.fillBox(15, 9, 2, 16, 11, 2, CRIMSON_BRIGHT, MAT_SATIN, true);

  v.fillBox(2, 12, 3, 19, 17, 3, SLATE, MAT_MATTE);
  v.fillBox(3, 13, 4, 18, 16, 4, BONE_DARK, MAT_MATTE);
  v.fillBox(3, 13, 4, 4, 13, 4, CRIMSON_BRIGHT, MAT_SATIN);
  v.fillBox(7, 16, 4, 14, 16, 4, COBALT, MAT_SATIN);
  v.fillBox(17, 14, 4, 18, 15, 4, COBALT_BRIGHT, MAT_SATIN);

  v.fillBox(3, 2, 3, 18, 11, 15, BONE, MAT_SATIN);
  v.fillBox(4, 3, 4, 17, 10, 14, CHARCOAL, MAT_MATTE);
  v.fillBox(3, 2, 16, 18, 10, 16, BONE_DARK, MAT_SATIN);
  v.fillBox(6, 3, 16, 7, 5, 16, COBALT, MAT_MATTE);
  v.fillBox(10, 3, 16, 11, 5, 16, COBALT, MAT_MATTE);
  v.fillBox(14, 3, 16, 15, 5, 16, COBALT, MAT_MATTE);

  v.fillBox(4, 11, 6, 17, 11, 14, BONE_DARK, MAT_MATTE);
  v.fillBox(5, 11, 7, 16, 11, 13, SCREEN_DARK, MAT_GLASS);
  v.fillBox(6, 11, 11, 11, 11, 11, COBALT_BRIGHT, MAT_SATIN, true);
  v.fillBox(6, 11, 9, 14, 11, 9, [216, 224, 240], MAT_SATIN, true);
  v.fillBox(6, 11, 8, 9, 11, 8, CRIMSON_BRIGHT, MAT_SATIN, true);

  v.set(16, 11, 5, CRIMSON_BRIGHT, MAT_SATIN, true);
  v.fillBox(5, 11, 5, 10, 11, 5, GRAPHITE, MAT_MATTE);

  v.fillBox(3, 5, 7, 3, 8, 11, CRIMSON, MAT_SATIN);
  v.fillBox(18, 5, 7, 18, 8, 11, COBALT, MAT_SATIN);

  return v.build({ normals: true, name: 'hero-rig' });
}

export function buildOnceVolume(): Volume {
  const v = createVolume(16, 20, 11, { name: 'once-tome' });

  v.fillBox(2, 2, 0, 13, 17, 1, CRIMSON, MAT_MATTE);
  v.set(13, 2, 1, BRASS, MAT_CHROME).set(13, 17, 1, BRASS, MAT_CHROME);

  v.fillBox(3, 3, 2, 12, 16, 7, PAPER, MAT_MATTE);
  v.fillBox(1, 2, 1, 2, 17, 8, [120, 38, 46], MAT_MATTE);
  v.fillBox(1, 5, 1, 1, 5, 8, BRASS, MAT_CHROME);
  v.fillBox(1, 14, 1, 1, 14, 8, BRASS, MAT_CHROME);

  v.fillBox(5, 6, 4, 10, 13, 4, COBALT_BRIGHT, MAT_SATIN, true);
  v.fillBox(7, 17, 4, 8, 19, 4, COBALT, MAT_SATIN);

  v.fillBox(2, 2, 8, 13, 17, 9, CRIMSON, MAT_MATTE);
  v.fillBox(5, 6, 10, 10, 13, 10, [140, 42, 52], MAT_SATIN);
  v.fillBox(6, 7, 10, 9, 12, 10, BONE, MAT_SATIN);
  v.fillBox(7, 8, 10, 8, 11, 10, COBALT_BRIGHT, MAT_GLASS, true);
  v.fillBox(13, 9, 3, 14, 10, 6, BRASS, MAT_CHROME);

  return v.bevel(1).build({ normals: true, name: 'once-tome' });
}

export function buildRelayVolume(): Volume {
  const v = createVolume(20, 18, 12, { name: 'relay-hub' });

  v.fillBox(2, 2, 0, 17, 14, 1, GRAPHITE, MAT_MATTE);
  v.fillBox(1, 2, 1, 18, 14, 7, CHARCOAL, MAT_SATIN);

  v.fillCylinder(10, 8, 3, 5, 4.2, COBALT, MAT_SATIN);
  v.fillCylinder(10, 8, 4, 4, 2.2, COBALT_BRIGHT, MAT_GLASS, true);

  v.fillBox(6, 14, 2, 13, 16, 7, STEEL, MAT_CHROME);
  v.fillBox(7, 16, 3, 12, 16, 6, GLASS_TINT, MAT_GLASS, true);
  v.fillBox(8, 16, 4, 11, 16, 5, [190, 220, 255], MAT_GLASS, true);

  v.set(3, 15, 5, CRIMSON_BRIGHT, MAT_SATIN, true);
  v.fillBox(1, 4, 3, 1, 12, 3, COBALT, MAT_MATTE);
  v.fillBox(1, 4, 5, 1, 12, 5, COBALT, MAT_MATTE);
  v.fillBox(18, 4, 3, 18, 12, 3, COBALT, MAT_MATTE);
  v.fillBox(18, 4, 5, 18, 12, 5, COBALT, MAT_MATTE);

  v.fillCylinder(6, 6, 8, 10, 2.8, SLATE, MAT_CHROME);
  v.fillCylinder(6, 6, 10, 10, 1.3, CRIMSON_BRIGHT, MAT_SATIN);
  v.fillCylinder(14, 6, 8, 10, 2.8, SLATE, MAT_CHROME);
  v.fillCylinder(14, 6, 10, 10, 1.3, COBALT_BRIGHT, MAT_SATIN);

  return v.build({ normals: true, name: 'relay-hub' });
}

export function buildGlooVolume(): Volume {
  const v = createVolume(16, 16, 14, { name: 'gloo-cap' });

  v.fillBox(2, 2, 0, 13, 13, 3, GRAPHITE, MAT_MATTE);
  v.fillBox(3, 3, 4, 12, 12, 5, BONE_DARK, MAT_MATTE);

  v.fillBox(7, 4, 5, 8, 11, 8, CRIMSON_BRIGHT, MAT_SATIN);
  v.fillBox(4, 7, 5, 11, 8, 8, CRIMSON_BRIGHT, MAT_SATIN);

  v.fillBox(2, 2, 6, 13, 13, 9, SLATE, MAT_SATIN);
  v.fillBox(3, 3, 10, 12, 12, 12, CHARCOAL, MAT_SATIN);
  v.fillBox(4, 4, 13, 11, 11, 13, COBALT, MAT_SATIN);

  v.fillBox(4, 13, 7, 7, 13, 8, COBALT_BRIGHT, MAT_GLASS, true);
  v.fillBox(9, 13, 7, 11, 13, 8, CRIMSON_BRIGHT, MAT_GLASS, true);

  v.fillBox(7, 6, 13, 8, 9, 13, PAPER, MAT_SATIN, true);
  v.fillBox(6, 7, 13, 9, 8, 13, PAPER, MAT_SATIN, true);

  return v.bevel(1).build({ normals: true, name: 'gloo-cap' });
}

export function buildDailyLogVolume(): Volume {
  const v = createVolume(18, 18, 11, { name: 'dailylog-stack' });

  v.fillBox(1, 2, 0, 15, 16, 2, BONE_DARK, MAT_MATTE);
  v.fillBox(2, 1, 3, 16, 15, 5, PAPER, MAT_MATTE);
  v.fillBox(1, 2, 6, 15, 16, 8, PAPER, MAT_MATTE);

  v.fillBox(3, 4, 8, 13, 5, 8, CRIMSON_BRIGHT, MAT_SATIN);
  v.fillBox(3, 7, 8, 8, 7, 8, CHARCOAL, MAT_MATTE);
  v.fillBox(3, 9, 8, 7, 9, 8, SLATE, MAT_MATTE);
  v.fillBox(3, 11, 8, 8, 11, 8, SLATE, MAT_MATTE);
  v.fillBox(10, 7, 8, 13, 10, 8, COBALT, MAT_SATIN);
  v.fillBox(10, 12, 8, 13, 12, 8, SLATE, MAT_MATTE);
  v.fillBox(3, 13, 8, 13, 13, 8, BONE_DARK, MAT_MATTE);

  v.fillCylinder(13, 4, 9, 10, 2.1, STEEL, MAT_CHROME);
  v.fillCylinder(13, 4, 10, 10, 1.1, COBALT_BRIGHT, MAT_GLASS, true);

  return v.build({ normals: true, name: 'dailylog-stack' });
}

export function buildSubstrateVolume(): Volume {
  const v = createVolume(16, 16, 18, { name: 'substrate-cube' });

  v.fillBox(1, 1, 0, 14, 14, 2, GRAPHITE, MAT_MATTE);
  v.fillBox(3, 1, 1, 12, 14, 1, STEEL, MAT_CHROME);

  v.fillBox(2, 2, 3, 13, 13, 5, CRIMSON, MAT_SATIN);
  v.fillBox(4, 4, 4, 11, 11, 4, BRASS, MAT_CHROME);

  v.fillBox(1, 1, 6, 14, 14, 8, CHARCOAL, MAT_MATTE);
  v.fillBox(2, 2, 7, 13, 13, 7, COBALT_BRIGHT, MAT_SATIN, true);

  v.fillBox(2, 2, 9, 13, 13, 12, BONE, MAT_MATTE);
  v.fillBox(4, 4, 11, 5, 5, 11, CRIMSON_BRIGHT, MAT_SATIN);
  v.fillBox(10, 4, 11, 11, 5, 11, COBALT, MAT_SATIN);
  v.fillBox(4, 10, 11, 5, 11, 11, COBALT, MAT_SATIN);
  v.fillBox(10, 10, 11, 11, 11, 11, CRIMSON_BRIGHT, MAT_SATIN);

  v.fillBox(2, 2, 13, 13, 13, 15, COBALT, MAT_SATIN);
  v.fillBox(4, 4, 14, 11, 11, 16, GLASS_TINT, MAT_GLASS, true);

  return v.bevel(1).build({ normals: true, name: 'substrate-cube' });
}

export function buildSpideyVolume(): Volume {
  const v = createVolume(12, 12, 16, { name: 'mini-spidey' });

  const red: [number, number, number] = [214, 44, 54];
  const redDark: [number, number, number] = [158, 30, 40];
  const blue: [number, number, number] = [44, 88, 178];
  const dark: [number, number, number] = [24, 24, 30];
  const eyeWhite: [number, number, number] = [250, 250, 255];

  v.fillBox(3, 4, 0, 4, 7, 1, red, MAT_MATTE);
  v.fillBox(7, 4, 0, 8, 7, 1, red, MAT_MATTE);

  v.fillBox(3, 5, 2, 4, 6, 4, blue, MAT_MATTE);
  v.fillBox(7, 5, 2, 8, 6, 4, blue, MAT_MATTE);

  v.fillBox(3, 4, 5, 8, 7, 5, blue, MAT_MATTE);
  v.fillBox(4, 7, 5, 7, 7, 5, red, MAT_MATTE);
  v.fillBox(4, 4, 5, 7, 4, 5, red, MAT_MATTE);

  v.fillBox(3, 4, 6, 8, 7, 9, blue, MAT_MATTE);
  v.fillBox(4, 7, 6, 7, 7, 9, red, MAT_SATIN);
  v.fillBox(4, 4, 6, 7, 4, 9, red, MAT_SATIN);
  v.set(5, 7, 8, dark, MAT_MATTE).set(6, 7, 8, dark, MAT_MATTE);
  v.set(5, 7, 7, dark, MAT_MATTE).set(6, 7, 7, dark, MAT_MATTE);

  v.fillBox(2, 5, 7, 2, 6, 9, blue, MAT_MATTE);
  v.fillBox(2, 5, 8, 2, 6, 9, red, MAT_MATTE);
  v.fillBox(2, 5, 6, 2, 6, 6, red, MAT_MATTE);

  v.fillBox(9, 5, 8, 9, 6, 9, red, MAT_MATTE);
  v.fillBox(9, 7, 8, 9, 8, 8, blue, MAT_MATTE);
  v.set(9, 9, 8, red, MAT_SATIN);

  v.fillBox(3, 3, 10, 8, 8, 14, red, MAT_SATIN);
  v.fillBox(4, 4, 15, 7, 7, 15, red, MAT_SATIN);
  v.fillBox(5, 4, 15, 6, 7, 15, redDark, MAT_MATTE);

  v.fillBox(3, 8, 11, 5, 8, 13, dark, MAT_MATTE);
  v.fillBox(6, 8, 11, 8, 8, 13, dark, MAT_MATTE);
  v.set(4, 8, 12, eyeWhite, MAT_SATIN, true);
  v.set(4, 8, 13, eyeWhite, MAT_SATIN, true);
  v.set(5, 8, 12, eyeWhite, MAT_SATIN, true);
  v.set(7, 8, 12, eyeWhite, MAT_SATIN, true);
  v.set(7, 8, 13, eyeWhite, MAT_SATIN, true);
  v.set(6, 8, 12, eyeWhite, MAT_SATIN, true);

  return v.build({ normals: true, name: 'mini-spidey' });
}

export const SPIDEY_HAND_VOXELS = {
  stand: [9, 9, 8] as [number, number, number],
  swing: [10, 13, 14] as [number, number, number],
};

export function buildSpideySwingVolume(): Volume {
  const v = createVolume(14, 16, 16, { name: 'mini-spidey-swing' });

  const red: [number, number, number] = [214, 44, 54];
  const redDark: [number, number, number] = [158, 30, 40];
  const blue: [number, number, number] = [44, 88, 178];
  const dark: [number, number, number] = [24, 24, 30];
  const eyeWhite: [number, number, number] = [250, 250, 255];

  v.fillBox(4, 2, 3, 5, 4, 4, blue, MAT_MATTE);
  v.fillBox(4, 1, 2, 5, 2, 3, blue, MAT_MATTE);
  v.fillBox(4, 0, 1, 5, 1, 2, red, MAT_MATTE);
  v.fillBox(4, 0, 2, 5, 0, 3, red, MAT_MATTE);

  v.fillBox(7, 6, 3, 8, 8, 4, blue, MAT_MATTE);
  v.fillBox(7, 7, 2, 8, 9, 3, blue, MAT_MATTE);
  v.fillBox(7, 6, 1, 8, 8, 2, red, MAT_MATTE);
  v.fillBox(7, 5, 1, 8, 6, 2, red, MAT_MATTE);

  v.fillBox(4, 4, 4, 9, 6, 5, blue, MAT_MATTE);
  v.fillBox(5, 4, 4, 8, 4, 4, red, MAT_MATTE);

  v.fillBox(4, 5, 5, 9, 8, 8, blue, MAT_MATTE);
  v.fillBox(5, 8, 5, 8, 8, 8, red, MAT_SATIN);
  v.fillBox(5, 5, 6, 8, 5, 8, red, MAT_SATIN);
  v.set(6, 8, 7, dark, MAT_MATTE).set(7, 8, 7, dark, MAT_MATTE);
  v.set(6, 8, 6, dark, MAT_MATTE).set(7, 8, 6, dark, MAT_MATTE);

  v.fillBox(3, 5, 7, 3, 6, 8, red, MAT_MATTE);
  v.fillBox(2, 4, 6, 3, 5, 7, blue, MAT_MATTE);
  v.fillBox(1, 3, 5, 2, 4, 6, red, MAT_SATIN);

  v.fillBox(10, 7, 7, 10, 8, 9, red, MAT_MATTE);
  v.fillBox(10, 8, 9, 10, 10, 11, blue, MAT_MATTE);
  v.fillBox(10, 10, 11, 10, 12, 13, red, MAT_SATIN);
  v.fillBox(10, 12, 13, 10, 13, 14, red, MAT_SATIN);

  v.fillBox(4, 6, 9, 9, 11, 13, red, MAT_SATIN);
  v.fillBox(5, 7, 14, 8, 10, 14, red, MAT_SATIN);
  v.fillBox(6, 7, 14, 7, 10, 14, redDark, MAT_MATTE);

  v.fillBox(4, 11, 10, 6, 11, 12, dark, MAT_MATTE);
  v.fillBox(7, 11, 10, 9, 11, 12, dark, MAT_MATTE);
  v.set(5, 11, 11, eyeWhite, MAT_SATIN, true);
  v.set(5, 11, 12, eyeWhite, MAT_SATIN, true);
  v.set(6, 11, 11, eyeWhite, MAT_SATIN, true);
  v.set(8, 11, 11, eyeWhite, MAT_SATIN, true);
  v.set(8, 11, 12, eyeWhite, MAT_SATIN, true);
  v.set(7, 11, 11, eyeWhite, MAT_SATIN, true);

  return v.build({ normals: true, name: 'mini-spidey-swing', pivot: [6.5, 6.5, 0] });
}

export type PlyArtifactId =
  | 'hero'
  | 'once'
  | 'relay'
  | 'gloo'
  | 'dailylog'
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
