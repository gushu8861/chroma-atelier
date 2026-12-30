export type VoiceId =
  | 'rain'
  | 'thunder'
  | 'wind'
  | 'waves'
  | 'fire'
  | 'stream'
  | 'chime'
  | 'crickets'
  | 'pink'
  | 'brown'
  | 'white'
  | 'binaural';

export interface VoiceDef {
  id: VoiceId;
  name: string;
  english: string;
  desc: string;
  defaultVol: number;
  category: 'nature' | 'texture' | 'focus';
}

export const VOICES: VoiceDef[] = [
  { id: 'rain', name: '细雨檐声', english: 'Eave Rain', desc: '滤波粉噪模拟绵密雨帘', defaultVol: 0.55, category: 'nature' },
  { id: 'thunder', name: '远山低雷', english: 'Thunder', desc: '偶发滚雷与厚重空气感', defaultVol: 0.0, category: 'nature' },
  { id: 'wind', name: '山林松风', english: 'Pine Wind', desc: '低频呼吸调制的柔风', defaultVol: 0.28, category: 'nature' },
  { id: 'waves', name: '潮汐海浪', english: 'Ocean Waves', desc: '周期起落的海岸浪声', defaultVol: 0.0, category: 'nature' },
  { id: 'fire', name: '炉边篝火', english: 'Campfire', desc: '暖音底噪与轻柔木柴暖感', defaultVol: 0.15, category: 'nature' },
  { id: 'stream', name: '空谷溪水', english: 'Mountain Stream', desc: '清澈高频水波流动声', defaultVol: 0.0, category: 'nature' },
  { id: 'chime', name: '庭院竹铃', english: 'Bamboo Chime', desc: '五声音阶泛音偶发轻鸣', defaultVol: 0.2, category: 'texture' },
  { id: 'crickets', name: '夏夜虫鸣', english: 'Night Crickets', desc: '远景柔和节奏夜鸣', defaultVol: 0.0, category: 'nature' },
  { id: 'pink', name: '温润粉噪', english: 'Pink Noise', desc: '每倍频等能量均衡底噪', defaultVol: 0.1, category: 'texture' },
  { id: 'brown', name: '深沉棕噪', english: 'Brown Noise', desc: '低频醇厚，掩蔽低音干扰', defaultVol: 0.0, category: 'texture' },
  { id: 'white', name: '清冽白噪', english: 'White Noise', desc: '全频段均匀遮蔽杂音', defaultVol: 0.0, category: 'texture' },
  { id: 'binaural', name: '双耳节拍', english: 'Binaural Beat', desc: '左右耳微差频助眠/专注', defaultVol: 0.0, category: 'focus' },
];

export type BinauralMode = 'gamma40' | 'alpha10' | 'theta4';

export interface ScenePreset {
  id: string;
  name: string;
  desc: string;
  volumes: Partial<Record<VoiceId, number>>;
  binaural?: BinauralMode;
}

export const AMBIENT_PRESETS: ScenePreset[] = [
  { id: 'rainy-study', name: '雨夜书房', desc: '细雨打檐、炉火轻燃与偶发远雷', volumes: { rain: 0.65, fire: 0.35, thunder: 0.22, wind: 0.18, pink: 0.1 } },
  { id: 'bamboo-zen', name: '竹庭静坐', desc: '清风穿竹、溪水潺潺与五声竹铃', volumes: { wind: 0.48, stream: 0.42, chime: 0.45, rain: 0.12 } },
  { id: 'deep-focus', name: '深度专注', desc: '温润粉噪搭配 40Hz Gamma 双耳节拍', volumes: { pink: 0.45, brown: 0.25, binaural: 0.22, rain: 0.15 }, binaural: 'gamma40' },
  { id: 'ocean-breeze', name: '观海听涛', desc: '潮汐起落配柔风与轻微竹铃', volumes: { waves: 0.7, wind: 0.3, chime: 0.18, pink: 0.08 } },
  { id: 'summer-night', name: '夏夜纳凉', desc: '清澈溪流与远景夏夜虫鸣', volumes: { crickets: 0.42, stream: 0.35, wind: 0.22, chime: 0.2 } },
  { id: 'alpha-reading', name: '松弛阅读', desc: '10Hz Alpha 波配合细雨与棕噪', volumes: { rain: 0.4, brown: 0.35, binaural: 0.2, fire: 0.2 }, binaural: 'alpha10' },
  { id: 'sleep-drift', name: '安眠入梦', desc: '海浪、深棕噪与 4Hz Theta 波', volumes: { waves: 0.5, brown: 0.52, binaural: 0.18 }, binaural: 'theta4' },
  { id: 'silence', name: '一键归零', desc: '静音所有轨道重新调配', volumes: {} },
];

export interface BreathPattern {
  id: 'box' | '478';
  name: string;
  desc: string;
  phases: { label: string; seconds: number }[];
}

export const BREATH_PATTERNS: BreathPattern[] = [
  { id: 'box', name: '方块呼吸 4-4-4-4', desc: '快速平稳心率与专注状态', phases: [{ label: '吸气', seconds: 4 }, { label: '屏息', seconds: 4 }, { label: '呼气', seconds: 4 }, { label: '屏息', seconds: 4 }] },
  { id: '478', name: '放松呼吸 4-7-8', desc: '缓解紧绷，适合午休或睡前', phases: [{ label: '吸气', seconds: 4 }, { label: '屏息', seconds: 7 }, { label: '呼气', seconds: 8 }] },
];
