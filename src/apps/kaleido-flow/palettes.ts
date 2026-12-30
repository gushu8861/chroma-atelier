export interface StudioPalette {
  id: string;
  name: string;
  bg: string;
  colors: string[];
}

export const STUDIO_PALETTES: StudioPalette[] = [
  { id: 'celadon', name: '青瓷烟雨', bg: '#0c1317', colors: ['#5eead4', '#2dd4bf', '#38bdf8', '#99f6e4', '#bae6fd'] },
  { id: 'cinnabar', name: '朱砂金箔', bg: '#160d0b', colors: ['#f87171', '#fb923c', '#facc15', '#fbbf24', '#fecaca'] },
  { id: 'aurora', name: '极光星幕', bg: '#090d16', colors: ['#34d399', '#22d3ee', '#818cf8', '#c084fc', '#f472b6'] },
  { id: 'ink', name: '松烟水墨', bg: '#f5f2eb', colors: ['#1c1917', '#44403c', '#78716c', '#0f766e', '#b45309'] },
  { id: 'lotus', name: '荷风晚霞', bg: '#140c16', colors: ['#f472b6', '#fb7185', '#f9a8d4', '#c084fc', '#fde68a'] },
  { id: 'bamboo', name: '翠竹清风', bg: '#0b1410', colors: ['#4ade80', '#22c55e', '#a3e635', '#2dd4bf', '#dcfce7'] },
  { id: 'indigo', name: '靛蓝星河', bg: '#090e1a', colors: ['#60a5fa', '#3b82f6', '#818cf8', '#e0e7ff', '#38bdf8'] },
  { id: 'amber', name: '琥珀暮光', bg: '#14100a', colors: ['#fbbf24', '#f59e0b', '#fb923c', '#fde68a', '#f87171'] },
];
