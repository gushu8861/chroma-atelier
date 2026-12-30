import { useEffect, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Headphones,
  BookmarkPlus,
  Trash2,
  CheckCircle2,
  Circle,
  Plus,
  Wind,
} from 'lucide-react';
import { AmbientAudioEngine } from './audioEngine';
import { AMBIENT_PRESETS, BREATH_PATTERNS, BinauralMode, VOICES, VoiceId } from './voices';

type TimerMode = 'focus' | 'short' | 'long';
const TIMER_SECONDS: Record<TimerMode, number> = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };
const KEY_PRESETS = 'chroma-atelier:ambient-presets';
const KEY_STATS = 'chroma-atelier:ambient-focus-days';
const KEY_TASKS = 'chroma-atelier:ambient-tasks';

interface SavedPreset {
  id: string;
  name: string;
  volumes: Record<VoiceId, number>;
}

interface FocusTask {
  id: string;
  text: string;
  done: boolean;
}

function defaultVolumes(): Record<VoiceId, number> {
  const out = {} as Record<VoiceId, number>;
  VOICES.forEach((v) => { out[v.id] = v.defaultVol; });
  return out;
}

function defaultPans(): Record<VoiceId, number> {
  const out = {} as Record<VoiceId, number>;
  VOICES.forEach((v) => { out[v.id] = 0; });
  return out;
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function AmbientDeskStudio() {
  const [audioOn, setAudioOn] = useState(false);
  const [volumes, setVolumes] = useState<Record<VoiceId, number>>(defaultVolumes);
  const [pans, setPans] = useState<Record<VoiceId, number>>(defaultPans);
  const [binaural, setBinaural] = useState<BinauralMode>('gamma40');
  const [customPresets, setCustomPresets] = useState<SavedPreset[]>(() => loadJson(KEY_PRESETS, []));
  const [presetName, setPresetName] = useState('');

  const [timerMode, setTimerMode] = useState<TimerMode>('focus');
  const [secondsLeft, setSecondsLeft] = useState(TIMER_SECONDS.focus);
  const [running, setRunning] = useState(false);
  const [focusMinutesMap, setFocusMinutesMap] = useState<Record<string, number>>(() => loadJson(KEY_STATS, {}));
  const [tasks, setTasks] = useState<FocusTask[]>(() =>
    loadJson(KEY_TASKS, [
      { id: 't-1', text: '整理今日核心设计稿与色板', done: false },
      { id: 't-2', text: '完成一个 25 分钟深度专注周期', done: false },
    ])
  );
  const [taskInput, setTaskInput] = useState('');

  const [breathOn, setBreathOn] = useState(false);
  const [breathId, setBreathId] = useState<'box' | '478'>('box');
  const [breathIdx, setBreathIdx] = useState(0);
  const [breathSec, setBreathSec] = useState(4);

  const engineRef = useRef<AmbientAudioEngine | null>(null);
  if (!engineRef.current) engineRef.current = new AmbientAudioEngine(volumes, pans);

  useEffect(() => () => { engineRef.current?.stop(); }, []);
  useEffect(() => { localStorage.setItem(KEY_PRESETS, JSON.stringify(customPresets)); }, [customPresets]);
  useEffect(() => { localStorage.setItem(KEY_STATS, JSON.stringify(focusMinutesMap)); }, [focusMinutesMap]);
  useEffect(() => { localStorage.setItem(KEY_TASKS, JSON.stringify(tasks)); }, [tasks]);

  const toggleAudio = () => {
    const eng = engineRef.current!;
    if (audioOn) { eng.stop(); setAudioOn(false); }
    else { eng.start(binaural); setAudioOn(true); }
  };

  const applyPreset = (vols: Partial<Record<VoiceId, number>>, bin?: BinauralMode) => {
    const next = defaultVolumes();
    VOICES.forEach((v) => { next[v.id] = vols[v.id] ?? 0; engineRef.current?.setVolume(v.id, next[v.id]); });
    setVolumes(next);
    if (bin) { setBinaural(bin); engineRef.current?.setBinauralMode(bin); }
    if (!audioOn && Object.values(next).some((v) => v > 0)) {
      engineRef.current?.start(bin ?? binaural);
      setAudioOn(true);
    }
  };

  const updateVol = (id: VoiceId, val: number) => {
    setVolumes((prev) => ({ ...prev, [id]: val }));
    engineRef.current?.setVolume(id, val);
  };

  const updatePan = (id: VoiceId, val: number) => {
    setPans((prev) => ({ ...prev, [id]: val }));
    engineRef.current?.setPan(id, val);
  };

  const saveCustomPreset = () => {
    const name = presetName.trim() || `自定义 ${customPresets.length + 1}`;
    setCustomPresets((prev) => [{ id: `${Date.now()}`, name, volumes: { ...volumes } }, ...prev].slice(0, 8));
    setPresetName('');
  };

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          engineRef.current?.playBell();
          if (timerMode === 'focus') {
            const today = new Date().toISOString().slice(0, 10);
            setFocusMinutesMap((m) => ({ ...m, [today]: (m[today] ?? 0) + 25 }));
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, timerMode]);

  const activeBreath = BREATH_PATTERNS.find((b) => b.id === breathId)!;
  useEffect(() => {
    if (!breathOn) return;
    const id = window.setInterval(() => {
      setBreathSec((prev) => {
        if (prev <= 1) {
          const nextIdx = (breathIdx + 1) % activeBreath.phases.length;
          setBreathIdx(nextIdx);
          return activeBreath.phases[nextIdx].seconds;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [breathOn, breathIdx, activeBreath]);

  const switchMode = (m: TimerMode) => { setTimerMode(m); setRunning(false); setSecondsLeft(TIMER_SECONDS[m]); };
  const totalSec = TIMER_SECONDS[timerMode];
  const progress = 1 - secondsLeft / totalSec;
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const ringR = 82;
  const ringC = 2 * Math.PI * ringR;

  const todayKey = new Date().toISOString().slice(0, 10);
  const todayMins = focusMinutesMap[todayKey] ?? 0;

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">
              <Headphones size={13} /> WEB AUDIO STUDIO · 12 轨实时合成
            </p>
            <h2>声景与专注钟 · Ambient Desk Studio</h2>
            <p className="section-desc">
              零外部音频文件的 12 轨程序化自然声景混音台，支持左右声道定位、双耳节拍、自定义预设、呼吸节律引导与本地专注统计。
            </p>
          </div>
          <div className="app-toolbar">
            <span className="mono muted">今日专注 {todayMins} 分钟</span>
            <button type="button" className={`btn btn-sm ${audioOn ? 'btn-primary' : 'btn-outline'}`} onClick={toggleAudio}>
              {audioOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
              {audioOn ? '声音运行中' : '开启声景'}
            </button>
          </div>
        </div>

        <div className="ambient-layout">
          <div className="ambient-mixer-card">
            <div className="ambient-presets">
              <span className="muted">意境预设：</span>
              {AMBIENT_PRESETS.map((p) => (
                <button key={p.id} type="button" className="filter-chip" onClick={() => applyPreset(p.volumes, p.binaural)} title={p.desc}>
                  {p.name}
                </button>
              ))}
            </div>

            {customPresets.length > 0 && (
              <div className="ambient-presets">
                <span className="muted">我的预设：</span>
                {customPresets.map((p) => (
                  <span key={p.id} className="filter-chip" style={{ gap: '0.35rem' }}>
                    <button type="button" style={{ border: 0, background: 'transparent', padding: 0, cursor: 'pointer', fontSize: 'inherit' }} onClick={() => applyPreset(p.volumes)}>
                      {p.name}
                    </button>
                    <button type="button" style={{ border: 0, background: 'transparent', padding: 0, cursor: 'pointer', display: 'inline-flex' }} onClick={() => setCustomPresets((list) => list.filter((x) => x.id !== p.id))} aria-label="删除预设">
                      <Trash2 size={11} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="ambient-channels">
              {VOICES.map((v) => {
                const pct = Math.round(volumes[v.id] * 100);
                return (
                  <div key={v.id} className="channel-row" style={{ gridTemplateColumns: '165px minmax(0, 1fr) 92px' }}>
                    <div className="channel-meta">
                      <strong>{v.name}</strong>
                      <span className="muted">{v.desc}</span>
                    </div>
                    <div className="channel-slider">
                      <input type="range" min={0} max={100} value={pct} onChange={(e) => updateVol(v.id, Number(e.target.value) / 100)} aria-label={`${v.name}音量`} />
                      <span className="mono">{pct}%</span>
                    </div>
                    <div className="channel-slider" style={{ gap: '0.35rem' }}>
                      <span className="mono muted" style={{ width: 'auto', fontSize: '0.68rem' }}>L</span>
                      <input type="range" min={-100} max={100} value={Math.round(pans[v.id] * 100)} onChange={(e) => updatePan(v.id, Number(e.target.value) / 100)} aria-label={`${v.name}声像`} />
                      <span className="mono muted" style={{ width: 'auto', fontSize: '0.68rem' }}>R</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '1rem', paddingTop: '0.9rem', borderTop: '1px solid var(--border)', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="muted" style={{ fontSize: '0.8rem' }}>双耳频差：</span>
                {(['gamma40', 'alpha10', 'theta4'] as BinauralMode[]).map((m) => (
                  <button key={m} type="button" className={`filter-chip ${binaural === m ? 'is-selected' : ''}`} onClick={() => { setBinaural(m); engineRef.current?.setBinauralMode(m); }}>
                    {m === 'gamma40' ? '40Hz 专注' : m === 'alpha10' ? '10Hz 放松' : '4Hz 安眠'}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '0.45rem' }}>
                <input type="text" className="name-input" style={{ minWidth: 140 }} placeholder="预设名称..." value={presetName} onChange={(e) => setPresetName(e.target.value)} />
                <button type="button" className="btn btn-outline btn-sm" onClick={saveCustomPreset}>
                  <BookmarkPlus size={14} /> 保存
                </button>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <aside className="app-side-card pomodoro-card">
              <div className="segmented">
                <button type="button" className={timerMode === 'focus' ? 'is-active' : ''} onClick={() => switchMode('focus')}>专注 25m</button>
                <button type="button" className={timerMode === 'short' ? 'is-active' : ''} onClick={() => switchMode('short')}>短休 5m</button>
                <button type="button" className={timerMode === 'long' ? 'is-active' : ''} onClick={() => switchMode('long')}>长休 15m</button>
              </div>
              <div className="pomo-ring-wrap">
                <svg viewBox="0 0 200 200" className="pomo-ring" aria-hidden="true">
                  <circle cx="100" cy="100" r={ringR} className="pomo-track" />
                  <circle cx="100" cy="100" r={ringR} className="pomo-progress" strokeDasharray={ringC} strokeDashoffset={ringC * (1 - progress)} />
                </svg>
                <div className="pomo-time mono">{mins}:{secs}</div>
              </div>
              <div className="pomo-actions">
                <button type="button" className="btn btn-primary" onClick={() => setRunning((r) => !r)}>
                  {running ? <Pause size={15} /> : <Play size={15} />}{running ? '暂停' : '开始专注'}
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => { setRunning(false); setSecondsLeft(TIMER_SECONDS[timerMode]); }}>
                  <RotateCcw size={14} /> 重置
                </button>
              </div>
            </aside>

            <aside className="app-side-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h3><Wind size={15} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />呼吸节律</h3>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => { setBreathOn((b) => !b); setBreathIdx(0); setBreathSec(activeBreath.phases[0].seconds); }}>
                  {breathOn ? '停止' : '开始'}
                </button>
              </div>
              <div className="segmented">
                {BREATH_PATTERNS.map((bp) => (
                  <button key={bp.id} type="button" className={breathId === bp.id ? 'is-active' : ''} style={{ flex: 1, justifyContent: 'center' }} onClick={() => { setBreathId(bp.id); setBreathIdx(0); setBreathSec(bp.phases[0].seconds); }}>
                    {bp.name}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.65rem 0.9rem', borderRadius: 8, background: 'var(--bg)' }}>
                <strong>{breathOn ? activeBreath.phases[breathIdx].label : '准备就绪'}</strong>
                <span className="mono">{breathOn ? `${breathSec}s` : activeBreath.desc}</span>
              </div>
            </aside>

            <aside className="app-side-card">
              <h3>专注清单</h3>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <input type="text" className="hex-input" value={taskInput} onChange={(e) => setTaskInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && taskInput.trim()) { setTasks((t) => [...t, { id: `${Date.now()}`, text: taskInput.trim(), done: false }]); setTaskInput(''); } }} placeholder="添加一项小任务..." />
                <button type="button" className="btn btn-outline btn-sm" onClick={() => { if (!taskInput.trim()) return; setTasks((t) => [...t, { id: `${Date.now()}`, text: taskInput.trim(), done: false }]); setTaskInput(''); }}>
                  <Plus size={14} />
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {tasks.map((task) => (
                  <div key={task.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', fontSize: '0.84rem' }}>
                    <button type="button" style={{ border: 0, background: 'transparent', padding: 0, display: 'inline-flex', alignItems: 'center', gap: '0.45rem', cursor: 'pointer', textAlign: 'left', textDecoration: task.done ? 'line-through' : 'none', opacity: task.done ? 0.55 : 1 }} onClick={() => setTasks((list) => list.map((x) => (x.id === task.id ? { ...x, done: !x.done } : x)))}>
                      {task.done ? <CheckCircle2 size={14} /> : <Circle size={14} />}
                      {task.text}
                    </button>
                    <button type="button" style={{ border: 0, background: 'transparent', cursor: 'pointer', opacity: 0.5 }} onClick={() => setTasks((list) => list.filter((x) => x.id !== task.id))} aria-label="删除任务">
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
