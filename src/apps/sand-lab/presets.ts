import {
  ACID,
  DIRT,
  FIRE,
  GLASS,
  GUNPOWDER,
  ICE,
  IRON,
  LAVA,
  OIL,
  PLANT,
  SALT,
  SAND,
  SEED,
  STONE,
  VINE,
  WATER,
  WOOD,
} from './materials';

export type PresetId =
  | 'waterfall'
  | 'volcano'
  | 'alchemy'
  | 'rainforest'
  | 'icefire'
  | 'citadel';

export interface ScenePreset {
  id: PresetId;
  name: string;
  desc: string;
  build: (set: (x: number, y: number, el: number) => void, w: number, h: number) => void;
}

export const SCENE_PRESETS: ScenePreset[] = [
  {
    id: 'waterfall',
    name: '山谷瀑布',
    desc: '三级石阶、清泉池塘、沙坡与岸边植被',
    build: (set) => {
      for (let x = 16; x < 64; x++) { set(x, 30, STONE); set(x, 31, STONE); set(x, 32, STONE); }
      for (let x = 48; x < 108; x++) { set(x, 54, STONE); set(x, 55, STONE); }
      for (let x = 20; x < 140; x++) { set(x, 90, STONE); set(x, 91, STONE); set(x, 92, STONE); }
      for (let y = 72; y <= 92; y++) { set(20, y, STONE); set(21, y, STONE); set(138, y, STONE); set(139, y, STONE); }
      for (let x = 22; x < 58; x++) for (let y = 14; y < 30; y++) set(x, y, WATER);
      for (let x = 56; x < 92; x++) for (let y = 46; y < 54; y++) if (Math.random() < 0.8) set(x, y, SAND);
      for (let x = 86; x < 130; x++) { set(x, 89, DIRT); set(x, 88, DIRT); if (Math.random() < 0.65) set(x, 87, PLANT); }
      for (let x = 104; x < 126; x += 5) set(x, 56, VINE);
      for (let x = 34; x < 56; x += 6) set(x, 86, SEED);
    },
  },
  {
    id: 'volcano',
    name: '火山熔洞',
    desc: '岩浆口、黑曜石斜坡与上方冰川水库',
    build: (set) => {
      // Volcano cone
      for (let y = 42; y < 96; y++) {
        const spread = Math.floor((y - 42) * 0.85);
        const left = 72 - 12 - spread;
        const right = 88 + spread;
        for (let x = left; x <= left + 6; x++) set(x, y, STONE);
        for (let x = right - 6; x <= right; x++) set(x, y, STONE);
      }
      // Lava chamber
      for (let x = 66; x < 94; x++) for (let y = 50; y < 90; y++) set(x, y, LAVA);
      // Hanging ice shelf above
      for (let x = 18; x < 50; x++) for (let y = 16; y < 24; y++) set(x, y, ICE);
      for (let x = 112; x < 144; x++) for (let y = 18; y < 24; y++) set(x, y, WATER);
      for (let x = 110; x < 146; x++) { set(x, 24, IRON); set(x, 25, IRON); }
      for (let x = 0; x < 160; x++) set(x, 96, STONE);
    },
  },
  {
    id: 'alchemy',
    name: '炼金工坊',
    desc: '琉璃烧瓶、灯油槽、酸液反应池与玄铁架',
    build: (set) => {
      // Iron shelves
      for (let x = 16; x < 144; x++) set(x, 86, IRON);
      for (let x = 22; x < 62; x++) set(x, 46, IRON);
      for (let x = 98; x < 138; x++) set(x, 46, IRON);
      // Glass vessel left (Acid)
      for (let y = 20; y < 46; y++) { set(28, y, GLASS); set(56, y, GLASS); }
      for (let x = 28; x <= 56; x++) set(x, 45, GLASS);
      for (let x = 30; x < 55; x++) for (let y = 28; y < 44; y++) set(x, y, ACID);
      // Glass vessel right (Oil + Fire fuse)
      for (let y = 20; y < 46; y++) { set(104, y, GLASS); set(132, y, GLASS); }
      for (let x = 104; x <= 132; x++) set(x, 45, GLASS);
      for (let x = 106; x < 131; x++) for (let y = 30; y < 44; y++) set(x, y, OIL);
      // Center reaction basin with Sand & Salt
      for (let y = 60; y < 86; y++) { set(60, y, GLASS); set(100, y, GLASS); }
      for (let x = 62; x < 98; x++) for (let y = 74; y < 85; y++) set(x, y, (x + y) % 2 === 0 ? SAND : SALT);
      // Wood bridge above basin
      for (let x = 62; x < 98; x++) { set(x, 56, WOOD); set(x, 57, WOOD); }
    },
  },
  {
    id: 'rainforest',
    name: '雨林生态',
    desc: '沃土层、垂挂藤蔓、种子萌发与细雨池塘',
    build: (set) => {
      for (let x = 0; x < 160; x++) {
        for (let y = 84; y < 98; y++) set(x, y, y > 90 ? STONE : DIRT);
      }
      // Canopy beams
      for (let x = 14; x < 72; x++) { set(x, 26, WOOD); set(x, 27, WOOD); }
      for (let x = 86; x < 146; x++) { set(x, 32, WOOD); set(x, 33, WOOD); }
      // Vines hanging down
      for (let x = 20; x < 68; x += 6) for (let y = 28; y < 52 + (x % 14); y++) set(x, y, VINE);
      for (let x = 92; x < 142; x += 7) for (let y = 34; y < 58 + (x % 12); y++) set(x, y, VINE);
      // Pond
      for (let x = 58; x < 104; x++) {
        for (let y = 78; y < 84; y++) set(x, y, WATER);
      }
      // Bushes & seeds
      for (let x = 18; x < 54; x++) if (Math.random() < 0.7) { set(x, 82, PLANT); set(x, 83, PLANT); }
      for (let x = 108; x < 144; x++) if (Math.random() < 0.7) { set(x, 82, PLANT); set(x, 83, PLANT); }
      for (let x = 24; x < 136; x += 12) set(x, 76, SEED);
    },
  },
  {
    id: 'icefire',
    name: '冰火两重天',
    desc: '寒冰高墙与炽热熔岩相持，水蒸气蒸腾',
    build: (set) => {
      for (let x = 0; x < 160; x++) { set(x, 94, STONE); set(x, 95, STONE); }
      // Left ice mountain
      for (let x = 10; x < 66; x++) {
        for (let y = 34; y < 94; y++) {
          if (y > 34 + Math.abs(x - 38) * 1.1) set(x, y, ICE);
        }
      }
      // Right lava basin
      for (let x = 94; x < 150; x++) {
        for (let y = 52; y < 94; y++) set(x, y, LAVA);
      }
      // Center thin glass divider
      for (let y = 44; y < 94; y++) { set(79, y, WOOD); set(80, y, WOOD); }
      // Salt sprinkling over ice
      for (let x = 24; x < 52; x++) if (Math.random() < 0.5) set(x, 22, SALT);
      // Flame spark at divider
      set(81, 66, FIRE); set(82, 65, FIRE);
    },
  },
  {
    id: 'citadel',
    name: '爆破城墙',
    desc: '火药库、木质城楼、玄铁导火索与石垛',
    build: (set) => {
      for (let x = 0; x < 160; x++) { set(x, 94, STONE); set(x, 95, STONE); }
      // Castle stone wall
      for (let x = 52; x < 110; x++) {
        for (let y = 48; y < 94; y++) {
          if (y < 54 && (x % 10 < 4)) continue;
          if (x > 64 && x < 98 && y > 64 && y < 86) set(x, y, GUNPOWDER);
          else if (y > 58 && y < 64 && x > 62 && x < 100) set(x, y, WOOD);
          else set(x, y, STONE);
        }
      }
      // Iron fuse line from left
      for (let x = 18; x < 64; x++) set(x, 76, GUNPOWDER);
      for (let x = 14; x < 24; x++) set(x, 75, IRON);
      // Watch towers
      for (let y = 26; y < 48; y++) { set(56, y, WOOD); set(104, y, WOOD); }
      for (let x = 50; x < 110; x++) set(x, 26, WOOD);
      // Ready spark
      set(18, 74, FIRE); set(19, 74, FIRE);
    },
  },
];
