export type CorpusCategory = 'zh' | 'en' | 'code';

export interface CorpusItem {
  id: string;
  category: CorpusCategory;
  title: string;
  author: string;
  text: string;
}

export const CORPUS: CorpusItem[] = [
  { id: 'zh-1', category: 'zh', title: '兰亭集序', author: '王羲之', text: '是日也，天朗气清，惠风和畅。仰观宇宙之大，俯察品类之盛，所以游目骋怀，足以极视听之娱，信可乐也。' },
  { id: 'zh-2', category: 'zh', title: '赤壁赋', author: '苏轼', text: '惟江上之清风，与山间之明月，耳得之而为声，目遇之而成色，取之无禁，用之不竭，是造物者之无尽藏也。' },
  { id: 'zh-3', category: 'zh', title: '岳阳楼记', author: '范仲淹', text: '春和景明，波澜不惊，上下天光，一碧万顷；沙鸥翔集，锦鳞游泳；岸芷汀兰，郁郁青青。' },
  { id: 'zh-4', category: 'zh', title: '定风波', author: '苏轼', text: '竹杖芒鞋轻胜马，谁怕？一蓑烟雨任平生。料峭春风吹酒醒，微冷，山头斜照却相迎。' },
  { id: 'zh-5', category: 'zh', title: '逍遥游', author: '庄子', text: '水击三千里，抟扶摇而上者九万里，去以六月息者也。野马也，尘埃也，生物之以息相吹也。' },
  { id: 'zh-6', category: 'zh', title: '青玉案 · 元夕', author: '辛弃疾', text: '众里寻他千百度，蓦然回首，那人却在，灯火阑珊处。' },
  { id: 'en-1', category: 'en', title: 'Simplicity', author: 'Antoine de Saint-Exupery', text: 'Perfection is achieved not when there is nothing more to add, but when there is nothing left to take away.' },
  { id: 'en-2', category: 'en', title: 'Details', author: 'Charles Eames', text: 'The details are not the details. They make the design. Good typography and spacing quietly guide every glance.' },
  { id: 'en-3', category: 'en', title: 'Stillness', author: 'Henry David Thoreau', text: 'I went to the woods because I wished to live deliberately, to front only the essential facts of life.' },
  { id: 'en-4', category: 'en', title: 'Craft', author: 'Donald Knuth', text: 'Programs are meant to be read by humans and only incidentally for computers to execute reliably.' },
  { id: 'en-5', category: 'en', title: 'Rhythm', author: 'Focus Practice', text: 'Steady breathing keeps your shoulders relaxed while your fingers find an effortless cadence across the home row.' },
  { id: 'code-1', category: 'code', title: 'TypeScript · Debounce', author: 'TS', text: 'function debounce<T extends (...a: unknown[]) => void>(fn: T, ms = 200) { let t: number; return (...a: Parameters<T>) => { clearTimeout(t); t = window.setTimeout(() => fn(...a), ms); }; }' },
  { id: 'code-2', category: 'code', title: 'TypeScript · Clamp', author: 'TS', text: 'export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));' },
  { id: 'code-3', category: 'code', title: 'Python · List Comp', author: 'PY', text: 'def moving_avg(xs: list[float], k: int) -> list[float]: return [sum(xs[i:i+k]) / k for i in range(len(xs) - k + 1)]' },
  { id: 'code-4', category: 'code', title: 'CSS · Fluid Grid', author: 'CSS', text: '.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; }' },
  { id: 'code-5', category: 'code', title: 'SQL · Daily Aggregate', author: 'SQL', text: 'SELECT date(created_at) AS day, COUNT(*) AS sessions, ROUND(AVG(accuracy), 1) AS avg_acc FROM typing_logs GROUP BY day ORDER BY day DESC LIMIT 7;' },
];
