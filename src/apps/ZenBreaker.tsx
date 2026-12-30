import { useEffect, useRef, useState, useCallback } from 'react';
import { Play, RotateCcw, Trophy, Volume2, VolumeX, Gamepad2 } from 'lucide-react';

const CW = 640;
const CH = 420;
const BEST_KEY = 'chroma-atelier:best-zen-breaker';

interface Brick { x: number; y: number; w: number; h: number; hp: number; maxHp: number; color: string; }
interface Ball { x: number; y: number; vx: number; vy: number; r: number; }
interface Particle { x: number; y: number; vx: number; vy: number; life: number; color: string; }
interface PowerUp { x: number; y: number; vy: number; type: 'multi' | 'wide'; }

const ROW_COLORS = ['#A8322D', '#C98A2C', '#2E5E63', '#563D5E', '#6B8E88'];

function buildBricks(level: number): Brick[] {
  const cols = 9;
  const rows = Math.min(5, 3 + Math.floor((level + 1) / 2));
  const gap = 8;
  const padX = 28;
  const padTop = 44;
  const bw = (CW - padX * 2 - gap * (cols - 1)) / cols;
  const bh = 22;
  const list: Brick[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (level % 3 === 2 && r === 2 && (c === 3 || c === 5)) continue;
      if (level % 3 === 0 && r === 0 && c % 2 === 1) continue;
      const hp = r === 0 && level >= 2 ? 2 : r < 2 && level >= 3 ? 2 : 1;
      list.push({ x: padX + c * (bw + gap), y: padTop + r * (bh + gap), w: bw, h: bh, hp, maxHp: hp, color: ROW_COLORS[r % ROW_COLORS.length] });
    }
  }
  return list;
}

function loadBest(): number {
  try { const n = Number(localStorage.getItem(BEST_KEY)); return Number.isFinite(n) && n > 0 ? n : 0; } catch { return 0; }
}

export function ZenBreaker() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'idle' | 'playing' | 'gameover' | 'cleared'>('idle');
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(loadBest);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [muted, setMuted] = useState(false);

  const mutedRef = useRef(false);
  const audioRef = useRef<AudioContext | null>(null);
  const phaseRef = useRef(phase);
  const stateRef = useRef({
    paddleX: CW / 2 - 52, paddleW: 104, wideTimer: 0,
    balls: [{ x: CW / 2, y: CH - 48, vx: 3.6, vy: -4.2, r: 7 }] as Ball[],
    bricks: buildBricks(1), particles: [] as Particle[], powerUps: [] as PowerUp[],
    score: 0, lives: 3, level: 1, combo: 0, shake: 0, keys: { left: false, right: false },
  });

  useEffect(() => { mutedRef.current = muted; }, [muted]);
  useEffect(() => { phaseRef.current = phase; }, [phase]);

  const playTone = useCallback((freq: number, dur = 0.08, type: OscillatorType = 'triangle') => {
    if (mutedRef.current) return;
    try {
      const ctx = audioRef.current ?? new AudioContext();
      audioRef.current = ctx;
      const osc = ctx.createOscillator(); const gain = ctx.createGain();
      osc.type = type; osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + dur + 0.01);
    } catch { /* ignore */ }
  }, []);

  const saveBest = useCallback((val: number) => {
    setBest((prev) => { if (val > prev) { try { localStorage.setItem(BEST_KEY, String(val)); } catch { /* ignore */ } return val; } return prev; });
  }, []);

  const startNewGame = useCallback(() => {
    const s = stateRef.current;
    s.level = 1; s.score = 0; s.lives = 3; s.combo = 0; s.paddleW = 104; s.wideTimer = 0;
    s.paddleX = CW / 2 - s.paddleW / 2; s.bricks = buildBricks(1);
    s.balls = [{ x: CW / 2, y: CH - 52, vx: 3.6, vy: -4.4, r: 7 }];
    s.particles = []; s.powerUps = [];
    setScore(0); setLives(3); setLevel(1); setPhase('playing');
  }, []);

  const nextLevel = useCallback(() => {
    const s = stateRef.current;
    s.level += 1; s.paddleW = 104; s.wideTimer = 0; s.bricks = buildBricks(s.level);
    s.balls = [{ x: s.paddleX + s.paddleW / 2, y: CH - 52, vx: 3.8 + Math.min(s.level * 0.25, 2), vy: -4.6 - Math.min(s.level * 0.25, 2), r: 7 }];
    s.powerUps = []; setLevel(s.level); setPhase('playing');
  }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') stateRef.current.keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') stateRef.current.keys.right = true;
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') stateRef.current.keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') stateRef.current.keys.right = false;
    };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, []);

  useEffect(() => {
    let rafId = 0;
    const render = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        const s = stateRef.current;
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        if (phaseRef.current === 'playing') {
          if (s.keys.left) s.paddleX -= 7;
          if (s.keys.right) s.paddleX += 7;
          s.paddleX = Math.max(8, Math.min(CW - s.paddleW - 8, s.paddleX));
          if (s.wideTimer > 0) { s.wideTimer -= 1; if (s.wideTimer === 0) s.paddleW = 104; }

          const aliveBalls: Ball[] = [];
          for (const ball of s.balls) {
            ball.x += ball.vx; ball.y += ball.vy;
            if (ball.x - ball.r < 0 || ball.x + ball.r > CW) { ball.vx *= -1; ball.x = Math.max(ball.r, Math.min(CW - ball.r, ball.x)); playTone(300, 0.05); }
            if (ball.y - ball.r < 0) { ball.vy *= -1; ball.y = ball.r; playTone(320, 0.05); }
            const py = CH - 28;
            if (ball.vy > 0 && ball.y + ball.r >= py && ball.y - ball.r <= py + 12 && ball.x >= s.paddleX - 4 && ball.x <= s.paddleX + s.paddleW + 4) {
              const rel = (ball.x - (s.paddleX + s.paddleW / 2)) / (s.paddleW / 2);
              const mag = Math.hypot(ball.vx, ball.vy);
              ball.vx = rel * mag * 0.85;
              ball.vy = -Math.max(3.2, Math.sqrt(Math.max(1, mag * mag - ball.vx * ball.vx)));
              s.combo = 0; playTone(240, 0.07, 'sine');
            }
            for (let i = s.bricks.length - 1; i >= 0; i--) {
              const b = s.bricks[i];
              if (ball.x + ball.r > b.x && ball.x - ball.r < b.x + b.w && ball.y + ball.r > b.y && ball.y - ball.r < b.y + b.h) {
                ball.vy *= -1; b.hp -= 1; s.combo += 1; s.shake = 3;
                s.score += 20 * Math.min(s.combo, 6); setScore(s.score); saveBest(s.score);
                playTone(420 + Math.min(s.combo * 45, 360), 0.08);
                for (let p = 0; p < 8; p++) s.particles.push({ x: ball.x, y: ball.y, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5, life: 24, color: b.color });
                if (b.hp <= 0) {
                  s.bricks.splice(i, 1);
                  if (Math.random() < 0.16) s.powerUps.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, vy: 2.2, type: Math.random() < 0.5 ? 'multi' : 'wide' });
                }
                break;
              }
            }
            if (ball.y - ball.r <= CH) aliveBalls.push(ball);
          }
          s.balls = aliveBalls;

          for (let i = s.powerUps.length - 1; i >= 0; i--) {
            const pu = s.powerUps[i]; pu.y += pu.vy; const py = CH - 28;
            if (pu.y >= py && pu.y <= py + 16 && pu.x >= s.paddleX && pu.x <= s.paddleX + s.paddleW) {
              playTone(680, 0.14, 'sine');
              if (pu.type === 'wide') { s.paddleW = 152; s.wideTimer = 540; }
              else if (s.balls.length > 0 && s.balls.length < 5) s.balls.push({ ...s.balls[0], vx: -s.balls[0].vx });
              s.powerUps.splice(i, 1);
            } else if (pu.y > CH) s.powerUps.splice(i, 1);
          }
          if (s.bricks.length === 0) { playTone(760, 0.25, 'triangle'); setPhase('cleared'); }
          else if (s.balls.length === 0) {
            s.lives -= 1; setLives(s.lives); playTone(140, 0.22, 'sawtooth');
            if (s.lives <= 0) setPhase('gameover');
            else s.balls = [{ x: s.paddleX + s.paddleW / 2, y: CH - 52, vx: 3.6, vy: -4.4, r: 7 }];
          }
        }
        s.particles = s.particles.filter((p) => { p.x += p.vx; p.y += p.vy; p.life -= 1; return p.life > 0; });

        ctx.save();
        if (s.shake > 0) { ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake); s.shake *= 0.72; }
        ctx.fillStyle = isDark ? '#181613' : '#F4F1EA'; ctx.fillRect(0, 0, CW, CH);
        for (const b of s.bricks) {
          ctx.fillStyle = b.color; ctx.globalAlpha = b.hp === 2 ? 1 : 0.88;
          ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 5); ctx.fill();
          if (b.hp === 2) { ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1.5; ctx.stroke(); }
        }
        ctx.globalAlpha = 1;
        for (const pu of s.powerUps) {
          ctx.fillStyle = pu.type === 'multi' ? '#C98A2C' : '#2E5E63';
          ctx.beginPath(); ctx.roundRect(pu.x - 16, pu.y - 9, 32, 18, 9); ctx.fill();
          ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(pu.type === 'multi' ? '×2' : '宽', pu.x, pu.y + 0.5);
        }
        ctx.fillStyle = isDark ? '#F2EFE9' : '#1C1A17';
        ctx.beginPath(); ctx.roundRect(s.paddleX, CH - 28, s.paddleW, 11, 6); ctx.fill();
        for (const ball of s.balls) {
          ctx.fillStyle = isDark ? '#E0AA53' : '#A8322D';
          ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
        }
        for (const p of s.particles) {
          ctx.globalAlpha = p.life / 24; ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1; ctx.restore();
      }
      rafId = window.requestAnimationFrame(render);
    };
    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [playTone, saveBest]);

  const movePaddle = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * CW;
    const s = stateRef.current;
    s.paddleX = Math.max(8, Math.min(CW - s.paddleW - 8, x - s.paddleW / 2));
  };

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow"><Gamepad2 size={13} /> ARCADE MINI-GAME · 街机小游</p>
            <h2>光影破砖 · Zen Breaker</h2>
            <p className="section-desc">极简东方配色弹球破砖，支持鼠标、触控或方向键（← / →）操控挡板，收集多球与宽板道具冲击高分。</p>
          </div>
          <div className="app-toolbar">
            <span className="mono muted">第 {level} 关</span>
            <span className="mono muted">生命 {'♥'.repeat(Math.max(0, lives))}</span>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setMuted((m) => !m)} title="切换音效">
              {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}{muted ? '静音' : '音效'}
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={startNewGame}><RotateCcw size={14} /> 重开</button>
          </div>
        </div>
        <div className="breaker-wrap">
          <div className="play-stats-bar">
            <div className="play-stat"><span>当前得分</span><strong className="mono">{score}</strong></div>
            <div className="play-stat"><Trophy size={15} /><span>历史最高</span><strong className="mono">{best}</strong></div>
          </div>
          <div className="breaker-stage">
            <canvas ref={canvasRef} width={CW} height={CH} className="breaker-canvas" onPointerMove={movePaddle} onPointerDown={movePaddle} />
            {phase === 'idle' && (
              <div className="board-overlay">
                <h3>光影破砖</h3>
                <p>击碎所有砖块晋级下一关，白色描边砖块需击打两次。</p>
                <button type="button" className="btn btn-primary" onClick={startNewGame}><Play size={15} /> 开始游戏</button>
              </div>
            )}
            {phase === 'cleared' && (
              <div className="board-overlay">
                <h3>关卡达成</h3>
                <p>已清除第 <strong className="mono">{level}</strong> 关，当前得分 <strong className="mono">{score}</strong>。</p>
                <button type="button" className="btn btn-primary" onClick={nextLevel}><Play size={15} /> 进入第 {level + 1} 关</button>
              </div>
            )}
            {phase === 'gameover' && (
              <div className="board-overlay">
                <h3>游戏结束</h3>
                <p>最终得分 <strong className="mono">{score}</strong>（最高 <strong className="mono">{best}</strong>）</p>
                <button type="button" className="btn btn-primary" onClick={startNewGame}><RotateCcw size={15} /> 再来一局</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
