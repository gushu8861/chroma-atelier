import { useEffect, useState, useRef, useMemo } from 'react';
import { Keyboard, RotateCcw, ArrowRight, Trophy, CheckCircle2 } from 'lucide-react';

type Category = 'zh' | 'en' | 'code';
interface PromptItem { id: string; label: string; text: string; }

const PROMPTS: Record<Category, PromptItem[]> = {
  zh: [
    { id: 'zh-1', label: '宋词 · 意境', text: '落霞与孤鹜齐飞，秋水共长天一色。设计亦如山水，留白处方见气韵。' },
    { id: 'zh-2', label: '造物 · 秩序', text: '好的界面从不急于喧哗，它在明度、比例与节奏之中，替阅读者保留呼吸的空间。' },
    { id: 'zh-3', label: '器物 · 雅色', text: '天青釉色如雨过云破，朱砂印泥落纸沉厚，传统矿物色彩历久而弥新。' },
  ],
  en: [
    { id: 'en-1', label: 'Design Craft', text: 'Good design is as little design as possible. Less, but better, because it concentrates on the essential aspects.' },
    { id: 'en-2', label: 'Typography', text: 'Typography exists to honor content. Clear hierarchy and balanced spacing turn plain words into quiet clarity.' },
    { id: 'en-3', label: 'Color Rhythm', text: 'Every surface needs room to breathe. Restraint in accent colors gives meaningful moments undeniable weight.' },
  ],
  code: [
    { id: 'code-1', label: 'TypeScript', text: 'const clamp = (n: number, min = 0, max = 100) => Math.min(max, Math.max(min, n));' },
    { id: 'code-2', label: 'React Hook', text: 'const [count, setCount] = useState<number>(0); const inc = () => setCount((c) => c + 1);' },
    { id: 'code-3', label: 'CSS Tokens', text: 'background: color-mix(in srgb, var(--bg) 86%, transparent); backdrop-filter: blur(12px);' },
  ],
};

interface BestEntry { category: Category; speed: number; accuracy: number; date: string; }
const BEST_KEY = 'chroma-atelier:typing-best';
function loadBest(): BestEntry[] {
  try { const raw = localStorage.getItem(BEST_KEY); const parsed = raw ? JSON.parse(raw) : []; return Array.isArray(parsed) ? parsed : []; } catch { return []; }
}

export function TypingFlow() {
  const [category, setCategory] = useState<Category>('zh');
  const [promptIndex, setPromptIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const [nowTick, setNowTick] = useState<number>(Date.now());
  const [history, setHistory] = useState<BestEntry[]>(loadBest);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const list = PROMPTS[category];
  const prompt = list[promptIndex % list.length];
  const isFinished = finishedAt !== null;

  useEffect(() => {
    if (!startedAt || finishedAt) return;
    const id = window.setInterval(() => setNowTick(Date.now()), 200);
    return () => window.clearInterval(id);
  }, [startedAt, finishedAt]);

  const metrics = useMemo(() => {
    const target = prompt.text;
    let correct = 0, streak = 0, maxStreak = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === target[i]) { correct++; streak++; if (streak > maxStreak) maxStreak = streak; }
      else streak = 0;
    }
    const accuracy = typed.length === 0 ? 100 : Math.round((correct / typed.length) * 100);
    const elapsedMs = startedAt ? Math.max(500, (finishedAt ?? nowTick) - startedAt) : 0;
    const elapsedMin = elapsedMs / 60000;
    return {
      correct, accuracy, streak, maxStreak,
      cpm: elapsedMin > 0 ? Math.round(correct / elapsedMin) : 0,
      wpm: elapsedMin > 0 ? Math.round((correct / 5) / elapsedMin) : 0,
      elapsedSec: elapsedMs > 0 ? (elapsedMs / 1000).toFixed(1) : '0.0',
    };
  }, [typed, prompt.text, startedAt, finishedAt, nowTick]);

  const handleChange = (val: string) => {
    if (isFinished) return;
    if (!startedAt && val.length > 0) { const ts = Date.now(); setStartedAt(ts); setNowTick(ts); }
    setTyped(val);
    if (val === prompt.text || val.length >= prompt.text.length) {
      const doneTs = Date.now(); setFinishedAt(doneTs);
      const elapsedMin = Math.max(500, doneTs - (startedAt ?? doneTs)) / 60000;
      let correct = 0;
      for (let i = 0; i < prompt.text.length; i++) if (val[i] === prompt.text[i]) correct++;
      const entry: BestEntry = {
        category,
        speed: category === 'zh' ? Math.round(correct / elapsedMin) : Math.round(correct / 5 / elapsedMin),
        accuracy: Math.round((correct / prompt.text.length) * 100),
        date: new Date().toLocaleDateString('zh-CN'),
      };
      setHistory((prev) => {
        const next = [entry, ...prev].slice(0, 6);
        try { localStorage.setItem(BEST_KEY, JSON.stringify(next)); } catch { /* ignore */ }
        return next;
      });
    }
  };

  const reset = (nextCat = category, nextIdx = promptIndex) => {
    setCategory(nextCat); setPromptIndex(nextIdx); setTyped(''); setStartedAt(null); setFinishedAt(null);
    window.setTimeout(() => inputRef.current?.focus(), 30);
  };

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow"><Keyboard size={13} /> TYPING CHALLENGE · 键入韵律</p>
            <h2>指尖律动 · Typing Flow</h2>
            <p className="section-desc">支持中文雅句、英文设计格言与 TypeScript 代码片段，实时追踪 CPM/WPM、准确率与连击数。</p>
          </div>
          <div className="segmented" role="tablist" aria-label="练习类别">
            <button type="button" className={category === 'zh' ? 'is-active' : ''} onClick={() => reset('zh', 0)}>中文雅句</button>
            <button type="button" className={category === 'en' ? 'is-active' : ''} onClick={() => reset('en', 0)}>English</button>
            <button type="button" className={category === 'code' ? 'is-active' : ''} onClick={() => reset('code', 0)}>代码片段</button>
          </div>
        </div>
        <div className="play-stats-bar">
          <div className="play-stat"><span>{category === 'zh' ? '速度 (CPM)' : '速度 (WPM)'}</span><strong className="mono">{category === 'zh' ? metrics.cpm : metrics.wpm}</strong></div>
          <div className="play-stat"><span>准确率</span><strong className="mono">{metrics.accuracy}%</strong></div>
          <div className="play-stat"><span>当前连击</span><strong className="mono">{metrics.streak}</strong></div>
          <div className="play-stat"><span>用时</span><strong className="mono">{metrics.elapsedSec}s</strong></div>
        </div>
        <div className="typing-card">
          <div className="typing-top">
            <span className="pill-active">{prompt.label}</span>
            <div className="typing-btns">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => reset(category, promptIndex)}><RotateCcw size={14} /> 重来</button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => reset(category, (promptIndex + 1) % list.length)}>换一段 <ArrowRight size={14} /></button>
            </div>
          </div>
          <div className={`typing-display ${category === 'code' ? 'mono' : ''}`} aria-label="目标文本">
            {Array.from(prompt.text).map((ch, i) => {
              let cls = 'ch-pending';
              if (i < typed.length) cls = typed[i] === ch ? 'ch-ok' : 'ch-err';
              else if (i === typed.length) cls = 'ch-cursor';
              return <span key={i} className={cls}>{ch}</span>;
            })}
          </div>
          <textarea ref={inputRef} className={`typing-input ${category === 'code' ? 'mono' : ''}`} rows={3} value={typed} onChange={(e) => handleChange(e.target.value)} placeholder={category === 'zh' ? '在此输入上方句子（支持拼音输入法）...' : '在此开始键入上方文本...'} spellCheck={false} />
          {isFinished && (
            <div className="typing-done-banner">
              <CheckCircle2 size={18} />
              <span>完成！速度 <strong className="mono">{category === 'zh' ? `${metrics.cpm} CPM` : `${metrics.wpm} WPM`}</strong> · 准确率 <strong className="mono">{metrics.accuracy}%</strong> · 最长连击 <strong className="mono">{metrics.maxStreak}</strong></span>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => reset(category, (promptIndex + 1) % list.length)}>继续下一段</button>
            </div>
          )}
        </div>
        {history.length > 0 && (
          <div className="typing-history">
            <div className="history-head"><Trophy size={15} /><strong>近期成绩记录</strong></div>
            <div className="history-chips">
              {history.map((h, i) => (
                <div key={i} className="history-chip">
                  <span>{h.category === 'zh' ? '中文' : h.category === 'en' ? '英文' : '代码'}</span>
                  <strong className="mono">{h.speed} {h.category === 'zh' ? 'CPM' : 'WPM'}</strong>
                  <small className="mono muted">{h.accuracy}%</small>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
