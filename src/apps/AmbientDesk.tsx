import { useEffect, useRef, useState, useCallback } from 'react';
import { Volume2, VolumeX, Play, Pause, RotateCcw, Headphones } from 'lucide-react';

interface ChannelDef {
  id: 'rain' | 'wind' | 'fire' | 'thunder' | 'chime' | 'noise';
  name: string;
  desc: string;
  defaultVol: number;
}

const CHANNELS: ChannelDef[] = [
  { id: 'rain', name: '细雨檐声', desc: '滤波粉噪模拟绵密雨帘', defaultVol: 0.55 },
  { id: 'wind', name: '山林松风', desc: '低频呼吸调制的柔风', defaultVol: 0.28 },
  { id: 'fire', name: '炉边篝火', desc: '暖音底噪与轻柔木柴爆裂', defaultVol: 0.0 },
  { id: 'thunder', name: '远山低雷', desc: '偶发滚雷与厚重空气感', defaultVol: 0.0 },
  { id: 'chime', name: '庭院竹铃', desc: '五声音阶泛音偶发轻鸣', defaultVol: 0.2 },
  { id: 'noise', name: '温润粉噪', desc: '均衡屏蔽外界杂音干扰', defaultVol: 0.15 },
];

const PRESETS: Record<string, { label: string; values: Record<ChannelDef['id'], number> }> = {
  rainy: { label: '雨夜阅读', values: { rain: 0.65, wind: 0.22, fire: 0.3, thunder: 0.2, chime: 0.1, noise: 0.1 } },
  forest: { label: '山林冥想', values: { rain: 0.2, wind: 0.55, fire: 0.0, thunder: 0.0, chime: 0.45, noise: 0.0 } },
  focus: { label: '深度专注', values: { rain: 0.3, wind: 0.0, fire: 0.0, thunder: 0.0, chime: 0.0, noise: 0.55 } },
};

type TimerMode = 'focus' | 'short' | 'long';
const TIMER_SECONDS: Record<TimerMode, number> = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };

function createNoiseBuffer(ctx: AudioContext, type: 'pink' | 'brown' | 'white', seconds = 3): AudioBuffer {
  const size = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
  const out = buffer.getChannelData(0);
  if (type === 'white') {
    for (let i = 0; i < size; i++) out[i] = Math.random() * 2 - 1;
  } else if (type === 'pink') {
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < size; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
      b6 = white * 0.115926;
    }
  } else {
    let last = 0;
    for (let i = 0; i < size; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      out[i] = last * 1.9;
    }
  }
  return buffer;
}

export function AmbientDesk() {
  const [audioOn, setAudioOn] = useState(false);
  const [volumes, setVolumes] = useState<Record<ChannelDef['id'], number>>(() => {
    const init = {} as Record<ChannelDef['id'], number>;
    CHANNELS.forEach((c) => { init[c.id] = c.defaultVol; });
    return init;
  });
  const [timerMode, setTimerMode] = useState<TimerMode>('focus');
  const [secondsLeft, setSecondsLeft] = useState(TIMER_SECONDS.focus);
  const [timerRunning, setTimerRunning] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const gainsRef = useRef<Partial<Record<ChannelDef['id'], GainNode>>>({});
  const intervalsRef = useRef<number[]>([]);
  const volumesRef = useRef(volumes);

  useEffect(() => {
    volumesRef.current = volumes;
    const ctx = ctxRef.current;
    if (!ctx) return;
    const now = ctx.currentTime;
    for (const key of Object.keys(volumes) as ChannelDef['id'][]) {
      const g = gainsRef.current[key];
      if (g) g.gain.setTargetAtTime(volumes[key] * 0.65, now, 0.08);
    }
  }, [volumes]);

  const stopAudio = useCallback(() => {
    intervalsRef.current.forEach((id) => window.clearInterval(id));
    intervalsRef.current = [];
    if (ctxRef.current) { ctxRef.current.close().catch(() => {}); ctxRef.current = null; }
    gainsRef.current = {};
    setAudioOn(false);
  }, []);

  const playBell = useCallback(() => {
    const ctx = ctxRef.current ?? new AudioContext();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(261.63, ctx.currentTime + 1.8);
    g.gain.setValueAtTime(0.001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.2);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 2.3);
  }, []);

  const startAudio = useCallback(() => {
    if (ctxRef.current) return;
    const ctx = new AudioContext();
    ctxRef.current = ctx;
    const addLoop = (id: ChannelDef['id'], buf: AudioBuffer, filterType: BiquadFilterType, freq: number, q = 0.8) => {
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const filter = ctx.createBiquadFilter(); filter.type = filterType; filter.frequency.value = freq; filter.Q.value = q;
      const gain = ctx.createGain(); gain.gain.value = volumesRef.current[id] * 0.65;
      src.connect(filter); filter.connect(gain); gain.connect(ctx.destination); src.start();
      gainsRef.current[id] = gain;
      return filter;
    };
    const pink = createNoiseBuffer(ctx, 'pink', 4);
    const brown = createNoiseBuffer(ctx, 'brown', 4);
    addLoop('rain', pink, 'bandpass', 1400, 0.55);
    const windFilter = addLoop('wind', pink, 'lowpass', 380, 1.2);
    addLoop('fire', brown, 'lowpass', 240, 0.9);
    const thunderGain = ctx.createGain(); thunderGain.gain.value = volumesRef.current.thunder * 0.65; thunderGain.connect(ctx.destination); gainsRef.current.thunder = thunderGain;
    const chimeGain = ctx.createGain(); chimeGain.gain.value = volumesRef.current.chime * 0.65; chimeGain.connect(ctx.destination); gainsRef.current.chime = chimeGain;
    addLoop('noise', pink, 'lowpass', 900, 0.5);

    const lfo = ctx.createOscillator(); const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.11; lfoGain.gain.value = 180;
    lfo.connect(lfoGain); lfoGain.connect(windFilter.frequency); lfo.start();

    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    const chimeId = window.setInterval(() => {
      if (!ctxRef.current || volumesRef.current.chime <= 0.02 || Math.random() > 0.45) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator(); const env = ctx.createGain();
      osc.type = 'sine'; osc.frequency.value = pentatonic[Math.floor(Math.random() * pentatonic.length)];
      env.gain.setValueAtTime(0.0001, now); env.gain.exponentialRampToValueAtTime(0.14, now + 0.02); env.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);
      osc.connect(env); env.connect(chimeGain); osc.start(now); osc.stop(now + 2.7);
    }, 2800);

    const thunderId = window.setInterval(() => {
      if (!ctxRef.current || volumesRef.current.thunder <= 0.02 || Math.random() > 0.35) return;
      const now = ctx.currentTime;
      const src = ctx.createBufferSource(); src.buffer = brown;
      const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.setValueAtTime(110, now);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, now); env.gain.exponentialRampToValueAtTime(0.55, now + 1.1); env.gain.exponentialRampToValueAtTime(0.0001, now + 4.0);
      src.connect(filter); filter.connect(env); env.connect(thunderGain); src.start(now); src.stop(now + 4.1);
    }, 6500);

    intervalsRef.current = [chimeId, thunderId];
    setAudioOn(true);
  }, []);

  useEffect(() => () => stopAudio(), [stopAudio]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => { if (prev <= 1) { setTimerRunning(false); playBell(); return 0; } return prev - 1; });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, playBell]);

  const switchMode = (mode: TimerMode) => { setTimerMode(mode); setTimerRunning(false); setSecondsLeft(TIMER_SECONDS[mode]); };
  const totalSec = TIMER_SECONDS[timerMode];
  const progress = 1 - secondsLeft / totalSec;
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const ringR = 86;
  const ringC = 2 * Math.PI * ringR;

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow"><Headphones size={13} /> WEB AUDIO SOUNDSCAPE · 声景合成</p>
            <h2>声景与专注钟 · Ambient Desk</h2>
            <p className="section-desc">完全由浏览器 Web Audio API 实时合成的 6 轨自然声景（零外部音频文件），搭配极简番茄专注计时器。</p>
          </div>
          <div className="app-toolbar">
            <button type="button" className={`btn btn-sm ${audioOn ? 'btn-primary' : 'btn-outline'}`} onClick={audioOn ? stopAudio : startAudio}>
              {audioOn ? <Volume2 size={15} /> : <VolumeX size={15} />}{audioOn ? '声音已开启' : '开启声景'}
            </button>
          </div>
        </div>
        <div className="ambient-layout">
          <div className="ambient-mixer-card">
            <div className="ambient-presets">
              <span className="muted">氛围预设：</span>
              {Object.entries(PRESETS).map(([key, p]) => (
                <button key={key} type="button" className="filter-chip" onClick={() => { setVolumes({ ...p.values }); if (!audioOn) startAudio(); }}>{p.label}</button>
              ))}
            </div>
            <div className="ambient-channels">
              {CHANNELS.map((ch) => {
                const pct = Math.round(volumes[ch.id] * 100);
                return (
                  <label key={ch.id} className="channel-row">
                    <div className="channel-meta"><strong>{ch.name}</strong><span className="muted">{ch.desc}</span></div>
                    <div className="channel-slider">
                      <input type="range" min={0} max={100} value={pct} onChange={(e) => setVolumes((prev) => ({ ...prev, [ch.id]: Number(e.target.value) / 100 }))} />
                      <span className="mono">{pct}%</span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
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
              <button type="button" className="btn btn-primary" onClick={() => setTimerRunning((r) => !r)}>
                {timerRunning ? <Pause size={15} /> : <Play size={15} />}{timerRunning ? '暂停' : '开始专注'}
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => { setTimerRunning(false); setSecondsLeft(TIMER_SECONDS[timerMode]); }}>
                <RotateCcw size={14} /> 重置
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
