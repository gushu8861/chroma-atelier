import { useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, RotateCcw, Shuffle, Volume2 } from 'lucide-react';
import { SoundProfile, TypingAudio } from './audio';
import { CORPUS, CorpusCategory } from './corpus';
import { computeSparklinePoints, loadErrorMap, loadHistory, saveErrorMap, saveHistory, TypingSessionRecord } from './stats';

export function TypingFlow() {
  const audioRef = useRef<TypingAudio | null>(null);
  if (!audioRef.current) audioRef.current = new TypingAudio();

  const [category, setCategory] = useState<CorpusCategory | 'custom'>('zh');
  const [itemIndex, setItemIndex] = useState(0);
  const [customText, setCustomText] = useState('在安静的节拍中保持专注，每一次按键都清晰有力。');
  const [soundProfile, setSoundProfile] = useState<SoundProfile>('mechanical');
  const [input, setInput] = useState('');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const [errorsCount, setErrorsCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [speedSamples, setSpeedSamples] = useState<number[]>([]);
  const [history, setHistory] = useState<TypingSessionRecord[]>(loadHistory);
  const [errorMap, setErrorMap] = useState<Record<string, number>>(loadErrorMap);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const filtered = useMemo(() => (category === 'custom' ? [] : CORPUS.filter((c) => c.category === category)), [category]);
  const activeItem = category === 'custom'
    ? { id: 'custom', category: 'zh' as CorpusCategory, title: '自定义文本', author: '用户', text: customText.trim() || '请输入练习文本' }
    : filtered[itemIndex % Math.max(1, filtered.length)] ?? CORPUS[0];

  const target = activeItem.text;
  const isZh = category === 'zh' || (category === 'custom' && /[\u4e00-\u9fa5]/.test(target));
  const unit: 'CPM' | 'WPM' = isZh ? 'CPM' : 'WPM';

  useEffect(() => { if (audioRef.current) audioRef.current.profile = soundProfile; }, [soundProfile]);
  useEffect(() => {
    if (!startedAt || finishedAt) return;
    const id = window.setInterval(() => {
      const elapsedMin = Math.max(0.01, (Date.now() - startedAt) / 60000);
      const val = isZh ? Math.round(input.length / elapsedMin) : Math.round(input.length / 5 / elapsedMin);
      setSpeedSamples((prev) => [...prev.slice(-24), val]);
    }, 1000);
    return () => window.clearInterval(id);
  }, [startedAt, finishedAt, input.length, isZh]);

  const reset = (nextIdx?: number) => {
    if (typeof nextIdx === 'number') setItemIndex(nextIdx);
    setInput(''); setStartedAt(null); setFinishedAt(null);
    setErrorsCount(0); setCombo(0); setMaxCombo(0); setSpeedSamples([]);
    inputRef.current?.focus();
  };

  const handleInputChange = (val: string) => {
    if (finishedAt) return;
    if (!startedAt && val.length > 0) setStartedAt(Date.now());
    if (val.length > input.length) {
      const idx = val.length - 1;
      const correct = val[idx] === target[idx];
      audioRef.current?.key(correct);
      if (correct) {
        setCombo((c) => { const nc = c + 1; setMaxCombo((m) => Math.max(m, nc)); return nc; });
      } else {
        setCombo(0); setErrorsCount((e) => e + 1);
        if (target[idx]) {
          setErrorMap((prev) => {
            const key = target[idx] === ' ' ? '空格' : target[idx];
            const next = { ...prev, [key]: (prev[key] || 0) + 1 };
            saveErrorMap(next);
            return next;
          });
        }
      }
    }
    setInput(val);
    if (val.length >= target.length && startedAt) {
      const now = Date.now();
      setFinishedAt(now);
      const durSec = Math.max(1, Math.round((now - startedAt) / 1000));
      const speed = isZh ? Math.round(target.length / (durSec / 60)) : Math.round(target.length / 5 / (durSec / 60));
      const accuracy = Math.round(([...target].filter((ch, i) => val[i] === ch).length / Math.max(1, target.length)) * 100);
      const rec: TypingSessionRecord = { id: `${now}`, date: new Date().toLocaleDateString('zh-CN'), title: activeItem.title, category, speed, unit, accuracy, durationSec: durSec };
      setHistory((prev) => { const next = [rec, ...prev].slice(0, 20); saveHistory(next); return next; });
    }
  };

  const elapsedSec = startedAt ? Math.max(1, Math.round(((finishedAt ?? Date.now()) - startedAt) / 1000)) : 0;
  const speedNow = startedAt && input.length > 0 ? (isZh ? Math.round(input.length / (elapsedSec / 60)) : Math.round(input.length / 5 / (elapsedSec / 60))) : 0;
  const accuracyNow = input.length > 0 ? Math.round(([...input].filter((ch, i) => target[i] === ch).length / input.length) * 100) : 100;
  const topErrors = Object.entries(errorMap).sort((a, b) => b[1] - a[1]).slice(0, 10);

  return (
    <section className="container app-section">
      <div className="section-head">
        <div>
          <span className="eyebrow">指尖律动 · Practice Suite</span>
          <h2>多语种打字节奏训练场</h2>
          <p className="muted">涵盖古文诗词、英文雅句、代码练习与自定义文本，配备机械/打字机键音、实时速度曲线与错键热力分析。</p>
        </div>
        <div className="hero-actions">
          <button type="button" className="btn btn-secondary" onClick={() => reset((itemIndex + 1) % Math.max(1, filtered.length))} disabled={category === 'custom'}><Shuffle size={15} /><span>换一段</span></button>
          <button type="button" className="btn btn-secondary" onClick={() => reset()}><RotateCcw size={15} /><span>重置</span></button>
        </div>
      </div>

      <div className="typing-toolbar card">
        <div className="tab-row" style={{ marginBottom: 0 }}>
          {(['zh', 'en', 'code', 'custom'] as const).map((c) => (
            <button key={c} type="button" className={`tab-btn ${category === c ? 'active' : ''}`} onClick={() => { setCategory(c); reset(0); }}>
              {c === 'zh' ? '中文诗词' : c === 'en' ? '英文雅句' : c === 'code' ? '代码训练' : '自定义'}
            </button>
          ))}
        </div>
        <div className="sound-select">
          <Volume2 size={15} className="muted" />
          {(['mechanical', 'typewriter', 'soft', 'mute'] as SoundProfile[]).map((p) => (
            <button key={p} type="button" className={`chip-btn ${soundProfile === p ? 'active' : ''}`} onClick={() => setSoundProfile(p)}>
              {p === 'mechanical' ? '机械轴' : p === 'typewriter' ? '打字机' : p === 'soft' ? '轻柔' : '静音'}
            </button>
          ))}
        </div>
      </div>

      {category === 'custom' && (
        <div className="card" style={{ marginTop: 14 }}>
          <label className="muted" style={{ display: 'block', marginBottom: 6, fontSize: 13 }}>粘贴你想练习的任意段落：</label>
          <textarea className="custom-corpus-input" rows={2} value={customText} onChange={(e) => { setCustomText(e.target.value); reset(); }} />
        </div>
      )}

      <div className="breaker-hud" style={{ marginTop: 14 }}>
        <div className="hud-pill"><span className="muted">速度 ({unit})</span><strong>{speedNow}</strong></div>
        <div className="hud-pill"><span className="muted">准确率</span><strong>{accuracyNow}%</strong></div>
        <div className="hud-pill"><span className="muted">连击</span><strong>{combo}</strong></div>
        <div className="hud-pill"><span className="muted">最高连击</span><strong>{maxCombo}</strong></div>
        <div className="hud-pill"><span className="muted">失误</span><strong>{errorsCount}</strong></div>
        <div className="hud-pill"><span className="muted">用时</span><strong>{elapsedSec}s</strong></div>
      </div>

      <div className="card typing-stage" onClick={() => inputRef.current?.focus()}>
        <div className="typing-meta">
          <span className="pill"><Keyboard size={13} /> {activeItem.title}</span>
          <span className="muted">{activeItem.author}</span>
        </div>
        <div className="typing-display" aria-label="目标文本">
          {[...target].map((ch, idx) => (
            <span key={idx} className={`t-char ${idx < input.length ? (input[idx] === ch ? 'correct' : 'wrong') : idx === input.length ? 'cursor' : ''}`}>{ch}</span>
          ))}
        </div>
        <textarea ref={inputRef} className="typing-hidden-input" value={input} onChange={(e) => handleInputChange(e.target.value)} placeholder="点击这里开始输入……" autoFocus spellCheck={false} />
        {finishedAt && (
          <div className="typing-done-banner">
            <strong>练习完成！速度 {speedNow} {unit} · 准确率 {accuracyNow}% · 用时 {elapsedSec} 秒</strong>
            <button type="button" className="btn btn-primary" onClick={() => reset((itemIndex + 1) % Math.max(1, filtered.length))}>再来一段</button>
          </div>
        )}
      </div>

      <div className="two-col-grid" style={{ marginTop: 18 }}>
        <div className="card">
          <h3>实时速度曲线 ({unit})</h3>
          {speedSamples.length < 2 ? <p className="muted" style={{ fontSize: 13 }}>输入超过 2 秒后自动绘制速度波动趋势。</p> : (
            <svg viewBox="0 0 360 88" className="sparkline-svg" aria-label="速度曲线">
              <polyline fill="none" stroke="var(--accent-brand, #3b82f6)" strokeWidth="2.5" strokeLinejoin="round" points={computeSparklinePoints(speedSamples, 360, 88)} />
            </svg>
          )}
        </div>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>错键热力 Top 10</h3>
            {topErrors.length > 0 && <button type="button" className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => { setErrorMap({}); saveErrorMap({}); }}>清空统计</button>}
          </div>
          {topErrors.length === 0 ? <p className="muted" style={{ fontSize: 13 }}>暂无失误记录，继续保持。</p> : (
            <div className="heatmap-row">{topErrors.map(([k, count]) => <div key={k} className="heat-pill"><strong>{k}</strong><span className="muted">×{count}</span></div>)}</div>
          )}
        </div>
      </div>

      {history.length > 0 && (
        <div className="card" style={{ marginTop: 18 }}>
          <h3>近期练习记录</h3>
          <div className="lb-list">
            {history.slice(0, 6).map((h) => (
              <div key={h.id} className="lb-row"><strong>{h.title}</strong><span>{h.speed} {h.unit}</span><span className="muted">准确率 {h.accuracy}%</span><span className="muted">{h.durationSec}s</span><span className="muted">{h.date}</span></div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
