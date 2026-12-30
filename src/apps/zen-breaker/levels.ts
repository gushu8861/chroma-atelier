import { LevelDef } from './types';

export const LEVELS: LevelDef[] = [
  { id: 1, name: '初霁 · 檐影', subtitle: '轻松起手，熟悉角度与反弹', themeColor: '#3b82f6', palette: ['#60a5fa', '#38bdf8', '#818cf8', '#a78bfa'], grid: ['..111111..', '.22222222.', '.11?11?11.', '..111111..'] },
  { id: 2, name: '青瓷 · 菱窗', subtitle: '对称菱格与隐藏道具砖', themeColor: '#14b8a6', palette: ['#2dd4bf', '#5eead4', '#0ea5e9', '#38bdf8'], grid: ['....22....', '...2?12...', '..21312...', '.213t312..', '..21312...', '...2?12...'] },
  { id: 3, name: '赤壁 · 烽火', subtitle: '引爆爆裂砖触发连锁清理', themeColor: '#ef4444', palette: ['#f87171', '#fb923c', '#facc15', '#ec4899'], grid: ['22t2222t22', '2111111112', '21t2aa2t12', '2111??1112', '1111111111'] },
  { id: 4, name: '竹影 · 游廊', subtitle: '横向移动砖块考验预判', themeColor: '#10b981', palette: ['#34d399', '#10b981', '#84cc16', '#22c55e'], grid: ['1111111111', '.m..??..m.', '2222222222', '.m..tt..m.', '1111111111'] },
  { id: 5, name: '琉璃 · 拱门', subtitle: '精钢立柱不可击毁，寻找切入口', themeColor: '#8b5cf6', palette: ['#a78bfa', '#c084fc', '#f472b6', '#818cf8'], grid: ['s22222222s', 's2a?tt?a2s', 's21111112s', 's..3333..s', 's.m.22.m.s'] },
  { id: 6, name: '霜降 · 棋局', subtitle: '错落装甲砖阵与高密度得分', themeColor: '#0ea5e9', palette: ['#38bdf8', '#7dd3fc', '#93c5fd', '#6366f1'], grid: ['a.2.a.2.a.', '.2.t.?.t.2', '2.a.2.a.2.', '.?.2.m.2.?', '1.2.1.2.1.', '2.1.2.1.2.'] },
  { id: 7, name: '朱雀 · 展翼', subtitle: '双翼爆破，中心护甲重重', themeColor: '#f97316', palette: ['#fb923c', '#f59e0b', '#ef4444', '#facc15'], grid: ['t.22..22.t', '22a2222a22', '212t??t212', '.22a33a22.', '..211112..', '...m..m...'] },
  { id: 8, name: '幽兰 · 阶梯', subtitle: '层层递进的装甲与移动守卫', themeColor: '#ec4899', palette: ['#f472b6', '#fb7185', '#c084fc', '#818cf8'], grid: ['aa........', '22aa......', '1122aa....', 't?1122aa..', 's.t?1122aa', '..m..m..m.'] },
  { id: 9, name: '玄武 · 堡垒', subtitle: '厚实钢墙保护内部火药库', themeColor: '#64748b', palette: ['#94a3b8', '#38bdf8', '#f59e0b', '#fb7185'], grid: ['saa2222aas', 'sa?tttt?as', 's22111122s', 's.s.mm.s.s', '2222222222'] },
  { id: 10, name: '金秋 · 星环', subtitle: '环状阵型与高密度连锁爆破', themeColor: '#eab308', palette: ['#facc15', '#fbbf24', '#fb923c', '#f472b6'], grid: ['..22aa22..', '.2t?22?t2.', '2a2s..s2a2', '2a2.mm.2a2', '.2t?22?t2.', '..22aa22..'] },
  { id: 11, name: '碧海 · 潮汐', subtitle: '三层移动波浪考验持续控球', themeColor: '#06b6d4', palette: ['#22d3ee', '#38bdf8', '#2dd4bf', '#818cf8'], grid: ['m..m..m..m', '222t??t222', '.m..m..m..', 'a22222222a', 'm..m..m..m', '1111221111'] },
  { id: 12, name: '熔岩 · 裂隙', subtitle: '火药矩阵引爆时场面壮观', themeColor: '#dc2626', palette: ['#ef4444', '#f97316', '#facc15', '#fb7185'], grid: ['at2t22t2ta', '2222??2222', 's.at22ta.s', '2t22aa22t2', '222m..m222'] },
  { id: 13, name: '紫禁 · 九宫', subtitle: '精钢隔断九宫格，精准切角', themeColor: '#9333ea', palette: ['#a855f7', '#d946ef', '#f472b6', '#6366f1'], grid: ['22s2t2s22', '2?s2a2s?2', 'sss.m.sss', '2as?2?sa2', '22s2t2s22', '111111111'] },
  { id: 14, name: '寒夜 · 矩阵', subtitle: '全装甲防线，善用穿透道具', themeColor: '#2563eb', palette: ['#60a5fa', '#818cf8', '#38bdf8', '#2dd4bf'], grid: ['aaa?tt?aaa', 'a.a2222a.a', 'att2mm2tta', 's..a22a..s', '2222??2222', 'm.m.22.m.m'] },
  { id: 15, name: '天工 · 终章', subtitle: '最终挑战：复合防线与连环爆破', themeColor: '#f59e0b', palette: ['#facc15', '#fb923c', '#f43f5e', '#a855f7'], grid: ['satt??ttas', 'a22a22a22a', 't2ms..sm2t', 'a22t??t22a', 's.m.aa.m.s', '2222tt2222'] },
];
