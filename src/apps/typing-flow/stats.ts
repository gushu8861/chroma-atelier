export interface TypingSessionRecord {
  id: string;
  date: string;
  title: string;
  category: string;
  speed: number;
  unit: 'CPM' | 'WPM';
  accuracy: number;
  durationSec: number;
}

const LS_HISTORY = 'chroma-atelier:typing-history';
const LS_ERRORS = 'chroma-atelier:typing-errors';

export function loadHistory(): TypingSessionRecord[] {
  try {
    const raw = localStorage.getItem(LS_HISTORY);
    return raw ? (JSON.parse(raw) as TypingSessionRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveHistory(records: TypingSessionRecord[]) {
  localStorage.setItem(LS_HISTORY, JSON.stringify(records.slice(0, 20)));
}

export function loadErrorMap(): Record<string, number> {
  try {
    const raw = localStorage.getItem(LS_ERRORS);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export function saveErrorMap(map: Record<string, number>) {
  localStorage.setItem(LS_ERRORS, JSON.stringify(map));
}

export function computeSparklinePoints(values: number[], width: number, height: number): string {
  if (values.length < 2) return '';
  const max = Math.max(10, ...values);
  return values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * width;
      const y = height - (v / max) * (height - 8) - 4;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}
