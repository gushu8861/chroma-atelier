import { useEffect, useRef, useState, useCallback } from 'react';
import { Sparkles, Download, RotateCcw, Pause, Play } from 'lucide-react';

type Mode = 'kaleido' | 'flow';
const CW = 720, CH = 460;
const PALETTES = [
  ['#2E5E63', '#6B8E88', '#C98A2C', '#E8D8B0'],
  ['#A8322D', '#D49A3A', '#F2DFC4', '#6E2B31'],
  ['#2C496E', '#6E8299', '#C2745E', '#E6ECF2'],
  ['#563D5E', '#B4A1BA', '#C78A5B', '#F0E6EE'],
];
interface FlowParticle { x: number; y: number; vx: number; vy: number; color: string; }

export function KaleidoFlow() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<Mode>('kaleido');
  const [symmetry, setSymmetry] = useState(10);
  const [brushSize, setBrushSize] = useState(3);
  const [glow, setGlow] = useState(true);
  const [paletteIdx, setPaletteIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const drawingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const hueTickRef = useRef(0);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: CW / 2, y: CH / 2, active: false });
  const particlesRef = useRef<FlowParticle[]>([]);
  const pausedRef = useRef(false);
  const paletteRef = useRef(PALETTES[0]);

  useEffect(() => { pausedRef.current = paused; }, [paused]);
  useEffect(() => { paletteRef.current = PALETTES[paletteIdx]; }, [paletteIdx]);

  const initFlow = useCallback(() => {
    const colors = paletteRef.current;
    particlesRef.current = Array.from({ length: 340 }, () => ({
      x: Math.random() * CW, y: Math.random() * CH, vx: 0, vy: 0,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
  }, []);

  const clearCanvas = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#121110'; ctx.fillRect(0, 0, CW, CH);
  }, []);

  useEffect(() => { clearCanvas(); if (mode === 'flow') initFlow(); }, [mode, clearCanvas, initFlow]);

  useEffect(() => {
    if (mode !== 'flow') return;
    let rafId = 0, t = 0;
    const loop = () => {
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx && !pausedRef.current) {
        t += 0.008;
        ctx.fillStyle = 'rgba(18, 17, 16, 0.09)'; ctx.fillRect(0, 0, CW, CH);
        const ptr = pointerRef.current;
        for (const p of particlesRef.current) {
          const angle = Math.sin(p.x * 0.006 + t) * Math.cos(p.y * 0.006 - t) * Math.PI * 2;
          p.vx = p.vx * 0.88 + Math.cos(angle) * 0.34;
          p.vy = p.vy * 0.88 + Math.sin(angle) * 0.34;
          if (ptr.active) {
            const dx = ptr.x - p.x, dy = ptr.y - p.y, dist = Math.hypot(dx, dy) + 1;
            if (dist < 180) { p.vx += (-dy / dist) * 0.55 + (dx / dist) * 0.2; p.vy += (dx / dist) * 0.55 + (dy / dist) * 0.2; }
          }
          const ox = p.x, oy = p.y; p.x += p.vx; p.y += p.vy;
          if (p.x < 0) p.x += CW; if (p.x > CW) p.x -= CW; if (p.y < 0) p.y += CH; if (p.y > CH) p.y -= CH;
          if (Math.hypot(p.x - ox, p.y - oy) < 40) {
            ctx.strokeStyle = p.color; ctx.lineWidth = brushSize * 0.65; ctx.globalAlpha = 0.82;
            ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(p.x, p.y); ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
      }
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [mode, brushSize]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - rect.left) / rect.width) * CW, y: ((e.clientY - rect.top) / rect.height) * CH };
  };

  const drawKaleido = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const cx = CW / 2, cy = CH / 2;
    const colors = PALETTES[paletteIdx];
    hueTickRef.current += 1;
    const color = colors[Math.floor(hueTickRef.current / 14) % colors.length];
    ctx.save(); ctx.translate(cx, cy);
    ctx.strokeStyle = color; ctx.lineWidth = brushSize; ctx.lineCap = 'round';
    ctx.shadowBlur = glow ? 12 : 0; ctx.shadowColor = color;
    const step = (Math.PI * 2) / symmetry;
    for (let i = 0; i < symmetry; i++) {
      ctx.save(); ctx.rotate(step * i);
      ctx.beginPath(); ctx.moveTo(from.x - cx, from.y - cy); ctx.lineTo(to.x - cx, to.y - cy); ctx.stroke();
      ctx.scale(1, -1);
      ctx.beginPath(); ctx.moveTo(from.x - cx, from.y - cy); ctx.lineTo(to.x - cx, to.y - cy); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pos = getPos(e); pointerRef.current = { ...pos, active: true };
    if (mode === 'kaleido') { drawingRef.current = true; lastPosRef.current = pos; }
  };
  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pos = getPos(e); pointerRef.current = { ...pos, active: true };
    if (mode === 'kaleido' && drawingRef.current && lastPosRef.current) { drawKaleido(lastPosRef.current, pos); lastPosRef.current = pos; }
  };
  const handlePointerUp = () => { drawingRef.current = false; lastPosRef.current = null; if (mode === 'flow') pointerRef.current.active = false; };

  const handleDownload = () => {
    const canvas = canvasRef.current; if (!canvas) return;
    const a = document.createElement('a'); a.href = canvas.toDataURL('image/png'); a.download = `kaleido-flow-${mode}.png`;
    document.body.appendChild(a); a.click(); a.remove();
  };

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow"><Sparkles size={13} /> GENERATIVE ART · 生成艺术</p>
            <h2>万象画境 · Kaleido &amp; Flow</h2>
            <p className="section-desc">在径向对称万花筒与流体粒子场之间自由切换，滑动绘制几何星纹或牵引流光粒子，一键导出 PNG 壁纸。</p>
          </div>
          <div className="app-toolbar">
            <div className="segmented">
              <button type="button" className={mode === 'kaleido' ? 'is-active' : ''} onClick={() => setMode('kaleido')}>万花筒绘</button>
              <button type="button" className={mode === 'flow' ? 'is-active' : ''} onClick={() => setMode('flow')}>流体粒子场</button>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleDownload}><Download size={14} /> 保存 PNG</button>
          </div>
        </div>
        <div className="sand-layout">
          <div className="sand-canvas-card">
            <canvas ref={canvasRef} width={CW} height={CH} className="kaleido-canvas" onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerLeave={handlePointerUp} />
            <div className="sand-preset-bar">
              <span className="muted">{mode === 'kaleido' ? '提示：在黑色画布上拖动鼠标或手指即可绘出对称花纹。' : '提示：悬停或拖动鼠标可牵引粒子形成漩涡。'}</span>
            </div>
          </div>
          <aside className="app-side-card">
            <h3>画境参数</h3>
            {mode === 'kaleido' && (
              <>
                <label className="slider-group">
                  <div><span>对称轴数</span><strong className="mono">{symmetry}x</strong></div>
                  <input type="range" min={4} max={16} step={2} value={symmetry} onChange={(e) => setSymmetry(Number(e.target.value))} />
                </label>
                <label className="toggle-row"><span>柔光笔触</span><input type="checkbox" checked={glow} onChange={(e) => setGlow(e.target.checked)} /></label>
              </>
            )}
            <label className="slider-group">
              <div><span>线条粗细</span><strong className="mono">{brushSize}px</strong></div>
              <input type="range" min={1} max={8} value={brushSize} onChange={(e) => setBrushSize(Number(e.target.value))} />
            </label>
            <div>
              <span className="muted side-label">配色意境</span>
              <div className="palette-mini-grid">
                {PALETTES.map((pal, idx) => (
                  <button key={idx} type="button" className={`palette-mini-btn ${paletteIdx === idx ? 'is-active' : ''}`} onClick={() => { setPaletteIdx(idx); if (mode === 'flow') { paletteRef.current = pal; initFlow(); } }}>
                    {pal.map((c) => <span key={c} style={{ background: c }} />)}
                  </button>
                ))}
              </div>
            </div>
            <div className="side-actions">
              {mode === 'flow' && (
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setPaused((p) => !p)}>
                  {paused ? <Play size={14} /> : <Pause size={14} />}{paused ? '继续' : '暂停'}
                </button>
              )}
              <button type="button" className="btn btn-outline btn-sm" onClick={() => { clearCanvas(); if (mode === 'flow') initFlow(); }}>
                <RotateCcw size={14} /> 清空画布
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
