import { useEffect, useRef, useState } from 'react';
import { Award, Pause, Play, RotateCcw, Trophy, Volume2, VolumeX } from 'lucide-react';
import { LOGICAL_H, LOGICAL_W, ZenBreakerEngine } from './engine';
import { LEVELS } from './levels';
import { ACHIEVEMENTS, GameSnapshot, LeaderboardEntry, POWER_UP_META } from './types';

const LS_BEST = 'chroma-atelier:breaker-best';
const LS_ACH = 'chroma-atelier:breaker-achievements';
const LS_LB = 'chroma-atelier:breaker-leaderboard';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function ZenBreaker() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<ZenBreakerEngine | null>(null);
  const [muted, setMuted] = useState(false);
  const [panel, setPanel] = useState<'stages' | 'achievements' | 'leaderboard'>('stages');
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => readJson(LS_LB, []));
  const [snap, setSnap] = useState<GameSnapshot>({
    status: 'ready',
    score: 0,
    bestScore: Number(localStorage.getItem(LS_BEST) || 0),
    lives: 3,
    stageIndex: 0,
    stageName: LEVELS[0].name,
    combo: 0,
    maxCombo: 0,
    bricksLeft: 0,
    activePowerUps: [],
    unlockedAchievements: readJson(LS_ACH, []),
    powerUpsCollected: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new ZenBreakerEngine(
      canvas,
      (next) => {
        setSnap(next);
        localStorage.setItem(LS_BEST, String(next.bestScore));
        localStorage.setItem(LS_ACH, JSON.stringify(next.unlockedAchievements));
      },
      Number(localStorage.getItem(LS_BEST) || 0),
      readJson<string[]>(LS_ACH, []),
      (score, stage, maxCombo) => {
        if (score <= 0) return;
        setLeaderboard((prev) => {
          const next = [...prev, { score, stage, maxCombo, date: new Date().toLocaleDateString('zh-CN') }]
            .sort((a, b) => b.score - a.score)
            .slice(0, 8);
          localStorage.setItem(LS_LB, JSON.stringify(next));
          return next;
        });
      }
    );
    engineRef.current = engine;
    engine.startLoop();

    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      engine.setKey(e.code, true);
    };
    const onKeyUp = (e: KeyboardEvent) => engine.setKey(e.code, false);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      engine.destroy();
    };
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    if (engineRef.current) engineRef.current.sfx.muted = next;
  };

  return (
    <section className="container app-section">
      <div className="section-head">
        <div>
          <span className="eyebrow">光影破砖 · Arcade Edition</span>
          <h2>15 关街机破砖工坊</h2>
          <p className="muted">含爆裂砖、移动砖、精钢障与神秘道具砖，配备五声音阶连击音效、成就系统与本地排行榜。</p>
        </div>
        <div className="hero-actions">
          <button type="button" className="btn btn-secondary" onClick={() => engineRef.current?.togglePause()}>
            {snap.status === 'paused' ? <Play size={16} /> : <Pause size={16} />}
            <span>{snap.status === 'paused' ? '继续' : '暂停'}</span>
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => engineRef.current?.restartGame(snap.stageIndex)}>
            <RotateCcw size={16} />
            <span>重开本关</span>
          </button>
          <button type="button" className="btn btn-ghost" onClick={toggleMute} aria-label="切换静音">
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        </div>
      </div>

      <div className="breaker-hud">
        <div className="hud-pill"><span className="muted">得分</span><strong>{snap.score.toLocaleString()}</strong></div>
        <div className="hud-pill"><span className="muted">最高</span><strong>{snap.bestScore.toLocaleString()}</strong></div>
        <div className="hud-pill"><span className="muted">关卡</span><strong>{snap.stageIndex + 1} / {LEVELS.length}</strong></div>
        <div className="hud-pill"><span className="muted">连击</span><strong>×{Math.max(1, snap.combo)}</strong></div>
        <div className="hud-pill"><span className="muted">生命</span><strong>{'●'.repeat(snap.lives)}{'○'.repeat(Math.max(0, 3 - snap.lives))}</strong></div>
        <div className="hud-pill"><span className="muted">余砖</span><strong>{snap.bricksLeft}</strong></div>
      </div>

      {snap.activePowerUps.length > 0 && (
        <div className="powerup-strip">
          {snap.activePowerUps.map((p) => {
            const meta = POWER_UP_META[p.kind];
            return (
              <div key={p.kind} className="powerup-chip" style={{ borderColor: meta.color }}>
                <span style={{ color: meta.color }}>{meta.label}</span>
                <span className="muted">{p.remain.toFixed(1)}s</span>
              </div>
            );
          })}
        </div>
      )}

      <div className="card breaker-stage-card">
        <canvas ref={canvasRef} width={LOGICAL_W} height={LOGICAL_H} className="breaker-canvas" onPointerMove={(e) => engineRef.current?.setPointerX(e.clientX)} onClick={() => engineRef.current?.launchOrResume()} />
        <p className="muted" style={{ marginTop: 10, fontSize: 13 }}>操作：移动鼠标/触摸控制挡板，或使用 ← / → / A / D；点击画布或空格键发球与暂停恢复。</p>
      </div>

      <div className="card" style={{ marginTop: 18 }}>
        <div className="tab-row">
          <button type="button" className={`tab-btn ${panel === 'stages' ? 'active' : ''}`} onClick={() => setPanel('stages')}>关卡选择 ({LEVELS.length})</button>
          <button type="button" className={`tab-btn ${panel === 'achievements' ? 'active' : ''}`} onClick={() => setPanel('achievements')}><Award size={14} /> 成就 ({snap.unlockedAchievements.length}/{ACHIEVEMENTS.length})</button>
          <button type="button" className={`tab-btn ${panel === 'leaderboard' ? 'active' : ''}`} onClick={() => setPanel('leaderboard')}><Trophy size={14} /> 本地榜</button>
        </div>

        {panel === 'stages' && (
          <div className="stage-grid">
            {LEVELS.map((lvl, idx) => (
              <button key={lvl.id} type="button" className={`stage-chip ${snap.stageIndex === idx ? 'active' : ''}`} style={{ borderColor: snap.stageIndex === idx ? lvl.themeColor : undefined }} onClick={() => engineRef.current?.selectStage(idx)}>
                <span className="stage-num">#{lvl.id}</span>
                <strong>{lvl.name}</strong>
                <span className="muted">{lvl.subtitle}</span>
              </button>
            ))}
          </div>
        )}

        {panel === 'achievements' && (
          <div className="achievement-grid">
            {ACHIEVEMENTS.map((a) => (
              <div key={a.id} className={`achievement-chip ${snap.unlockedAchievements.includes(a.id) ? 'done' : ''}`}>
                <strong>{a.title}</strong>
                <span className="muted">{a.desc}</span>
              </div>
            ))}
          </div>
        )}

        {panel === 'leaderboard' && (
          <div className="lb-list">
            {leaderboard.length === 0 ? <p className="muted">暂无战绩，完成一局即可上榜。</p> : leaderboard.map((row, i) => (
              <div key={`${row.date}-${i}`} className="lb-row">
                <span className="lb-rank">#{i + 1}</span>
                <strong>{row.score.toLocaleString()} 分</strong>
                <span className="muted">第 {row.stage} 关</span>
                <span className="muted">最高连击 ×{row.maxCombo}</span>
                <span className="muted">{row.date}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
