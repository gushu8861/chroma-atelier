export const EMPTY = 0;
export const SAND = 1;
export const WATER = 2;
export const OIL = 3;
export const WOOD = 4;
export const FIRE = 5;
export const SMOKE = 6;
export const STEAM = 7;
export const ICE = 8;
export const LAVA = 9;
export const STONE = 10;
export const DIRT = 11;
export const PLANT = 12;
export const SEED = 13;
export const ACID = 14;
export const GUNPOWDER = 15;
export const GLASS = 16;
export const IRON = 17;
export const LIGHTNING = 18;
export const SALT = 19;
export const VINE = 20;

export type MaterialCategory = 'powder' | 'liquid' | 'solid' | 'gas' | 'energy' | 'life';

export interface MaterialDef {
  id: number;
  name: string;
  english: string;
  category: MaterialCategory;
  swatch: string;
  rgb: [number, number, number];
  density: number; // higher sinks through lower
  flammability: number; // 0-1
  baseTemp: number; // Celsius
  desc: string;
}

export const MATERIALS: MaterialDef[] = [
  { id: SAND, name: '沙子', english: 'Sand', category: 'powder', swatch: '#D6B06C', rgb: [214, 176, 108], density: 4, flammability: 0, baseTemp: 22, desc: '颗粒堆叠，遇高温或雷电可熔成玻璃' },
  { id: SALT, name: '细盐', english: 'Salt', category: 'powder', swatch: '#E7E4DC', rgb: [231, 228, 220], density: 3.5, flammability: 0, baseTemp: 20, desc: '溶于水，可融化冰雪' },
  { id: DIRT, name: '泥土', english: 'Dirt', category: 'powder', swatch: '#7D5B3B', rgb: [125, 91, 59], density: 4, flammability: 0, baseTemp: 18, desc: '吸收水分后可供种子生根' },
  { id: GUNPOWDER, name: '火药', english: 'Gunpowder', category: 'powder', swatch: '#454341', rgb: [69, 67, 65], density: 3.8, flammability: 1, baseTemp: 22, desc: '遇火、熔岩或雷电发生连锁爆破' },
  { id: SEED, name: '种子', english: 'Seed', category: 'life', swatch: '#A3B86C', rgb: [163, 184, 108], density: 2.8, flammability: 0.4, baseTemp: 20, desc: '落于泥土或遇水萌发植物与藤蔓' },
  { id: WATER, name: '水流', english: 'Water', category: 'liquid', swatch: '#4B8FB5', rgb: [75, 143, 181], density: 2, flammability: 0, baseTemp: 16, desc: '自由流动，可灭火、冷却熔岩成石、受热化蒸气' },
  { id: OIL, name: '灯油', english: 'Oil', category: 'liquid', swatch: '#5A4A2E', rgb: [90, 74, 46], density: 1.4, flammability: 0.85, baseTemp: 22, desc: '浮于水面，极易引燃形成剧烈火势' },
  { id: LAVA, name: '熔岩', english: 'Lava', category: 'liquid', swatch: '#E8531A', rgb: [232, 83, 26], density: 5, flammability: 0, baseTemp: 950, desc: '炽热缓流，融化冰与铁，遇水凝固成石' },
  { id: ACID, name: '酸液', english: 'Acid', category: 'liquid', swatch: '#8FD14F', rgb: [143, 209, 79], density: 2.2, flammability: 0, baseTemp: 25, desc: '强腐蚀性，溶解沙、木、植物、土与部分金属' },
  { id: WOOD, name: '木头', english: 'Wood', category: 'solid', swatch: '#7A5138', rgb: [122, 81, 56], density: 10, flammability: 0.12, baseTemp: 22, desc: '固体建材，燃烧较慢并释放烟雾' },
  { id: STONE, name: '石壁', english: 'Stone', category: 'solid', swatch: '#6B6E70', rgb: [107, 110, 112], density: 10, flammability: 0, baseTemp: 20, desc: '耐火屏障，可被酸液缓慢侵蚀' },
  { id: IRON, name: '玄铁', english: 'Iron', category: 'solid', swatch: '#4B5563', rgb: [75, 85, 99], density: 12, flammability: 0, baseTemp: 20, desc: '高耐蚀导电金属，可传导雷电' },
  { id: GLASS, name: '琉璃', english: 'Glass', category: 'solid', swatch: '#B9DDE6', rgb: [185, 221, 230], density: 10, flammability: 0, baseTemp: 22, desc: '通透耐火且耐酸，由沙受热熔炼而成' },
  { id: ICE, name: '寒冰', english: 'Ice', category: 'solid', swatch: '#A6D8F0', rgb: [166, 216, 240], density: 10, flammability: 0, baseTemp: -15, desc: '受热或遇盐融化成水，可冷却火焰' },
  { id: PLANT, name: '植物', english: 'Plant', category: 'life', swatch: '#4C8B5C', rgb: [76, 139, 92], density: 10, flammability: 0.24, baseTemp: 20, desc: '吸水向外生长，遇火迅速蔓延' },
  { id: VINE, name: '藤蔓', english: 'Vine', category: 'life', swatch: '#3B6F4B', rgb: [59, 111, 75], density: 10, flammability: 0.28, baseTemp: 20, desc: '垂直垂挂生长，营造雨林层次' },
  { id: FIRE, name: '火焰', english: 'Fire', category: 'energy', swatch: '#F07524', rgb: [240, 117, 36], density: 0, flammability: 0, baseTemp: 520, desc: '向上跳动，引燃可燃物并蒸发水流' },
  { id: LIGHTNING, name: '雷电', english: 'Lightning', category: 'energy', swatch: '#FDE047', rgb: [253, 224, 71], density: 0, flammability: 0, baseTemp: 1200, desc: '瞬时高能电弧，可沿玄铁传导并引爆火药' },
  { id: SMOKE, name: '烟雾', english: 'Smoke', category: 'gas', swatch: '#7C8084', rgb: [124, 128, 132], density: -1, flammability: 0, baseTemp: 90, desc: '燃烧副产物，随风上浮并逐渐消散' },
  { id: STEAM, name: '蒸气', english: 'Steam', category: 'gas', swatch: '#CFD8DC', rgb: [207, 216, 220], density: -1, flammability: 0, baseTemp: 108, desc: '水沸腾生成，上升遇冷后凝结回水滴' },
];

export const MATERIAL_BY_ID: Record<number, MaterialDef> = {};
for (const m of MATERIALS) MATERIAL_BY_ID[m.id] = m;

export const CATEGORY_LABELS: Record<MaterialCategory, string> = {
  powder: '颗粒',
  liquid: '流体',
  solid: '固体',
  life: '生态',
  energy: '能量',
  gas: '气体',
};

export function isSolidLike(el: number): boolean {
  return el === WOOD || el === STONE || el === IRON || el === GLASS || el === ICE || el === PLANT || el === VINE;
}

export function isLiquidLike(el: number): boolean {
  return el === WATER || el === OIL || el === LAVA || el === ACID;
}
