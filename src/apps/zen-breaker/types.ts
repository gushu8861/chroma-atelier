export type BrickKind = 'standard' | 'armored' | 'tnt' | 'steel' | 'moving' | 'mystery';

export type PowerUpKind = 'multi' | 'wide' | 'pierce' | 'slow' | 'shield' | 'magnet';

export interface PowerUpMeta {
  kind: PowerUpKind;
  label: string;
  short: string;
  color: string;
  durationSec: number;
}

export const POWER_UP_META: Record<PowerUpKind, PowerUpMeta> = {
  multi: { kind: 'multi', label: '三球齐发', short: '×3', color: '#38bdf8', durationSec: 0 },
  wide: { kind: 'wide', label: '宽幅挡板', short: 'W+', color: '#34d399', durationSec: 12 },
  pierce: { kind: 'pierce', label: '穿透激光球', short: '⚡', color: '#f59e0b', durationSec: 9 },
  slow: { kind: 'slow', label: '缓速时间', short: 'SL', color: '#a78bfa', durationSec: 10 },
  shield: { kind: 'shield', label: '底线护盾', short: '🛡', color: '#2dd4bf', durationSec: 16 },
  magnet: { kind: 'magnet', label: '磁力吸附', short: 'MG', color: '#fb7185', durationSec: 11 },
};

export interface Brick {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: BrickKind;
  hp: number;
  maxHp: number;
  color: string;
  alive: boolean;
  vx?: number;
  minX?: number;
  maxX?: number;
  hitFlash: number;
}

export interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  stuck: boolean;
  stuckOffset: number;
  trail: Array<{ x: number; y: number }>;
}

export interface FallingPowerUp {
  x: number;
  y: number;
  vy: number;
  kind: PowerUpKind;
  r: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface LevelDef {
  id: number;
  name: string;
  subtitle: string;
  themeColor: string;
  grid: string[];
  palette: string[];
}

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_clear', title: '初试锋芒', desc: '通关任意 1 个关卡' },
  { id: 'combo_10', title: '行云流水', desc: '单次连击达到 ×10' },
  { id: 'combo_25', title: '疾风破竹', desc: '单次连击达到 ×25' },
  { id: 'tnt_chain', title: '连锁爆破', desc: '单次引爆至少 1 枚爆裂砖' },
  { id: 'score_5k', title: '破砖高手', desc: '单局得分超过 5,000' },
  { id: 'score_15k', title: '光影宗师', desc: '单局得分超过 15,000' },
  { id: 'stage_5', title: '步步为营', desc: '推进至第 5 关或更高' },
  { id: 'stage_10', title: '十关连捷', desc: '推进至第 10 关或更高' },
  { id: 'all_clear', title: '登峰造极', desc: '通关全部 15 个关卡' },
  { id: 'power_collector', title: '道具达人', desc: '累计拾取 15 个道具' },
];

export interface LeaderboardEntry {
  score: number;
  stage: number;
  maxCombo: number;
  date: string;
}

export interface GameSnapshot {
  status: 'ready' | 'playing' | 'paused' | 'stage_clear' | 'gameover' | 'victory';
  score: number;
  bestScore: number;
  lives: number;
  stageIndex: number;
  stageName: string;
  combo: number;
  maxCombo: number;
  bricksLeft: number;
  activePowerUps: Array<{ kind: PowerUpKind; remain: number; total: number }>;
  unlockedAchievements: string[];
  powerUpsCollected: number;
}
