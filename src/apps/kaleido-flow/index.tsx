import { useEffect, useRef, useState } from 'react';
import { Download, Eraser, Redo2, Sparkles, Undo2 } from 'lucide-react';
import { BRUSHES, BrushKind, drawStrokeSegment } from './brushes';
import { FlowFieldEngine, GravityWellEngine, SpirographEngine } from './engines';
import { STUDIO_PALETTES } from './palettes';

type StudioMode = 'kaleido' | 'flow' | 'spiro' | 'gravity';
const CANVAS_W = 860;
const CANVAS_H = 520;

export function KaleidoFlow() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const ptrRef = useRef({ x: CANVAS_W / 2, y: CANVAS_H / 2 });
  const colorIdxRef = useRef(0);
  const undoRef = useRef<ImageData[]>([]);
  const redoRef = useRef<ImageData[]>([]);
  const flowRef = useRef<FlowFieldEngine | null>(null);
  const spiroRef = useRef<SpirographEngine | null>(null);
  const gravRef = useRef<GravityWellEngine | null>(null);

  const [mode, setMode] = useState<StudioMode>('kaleido');
  const [paletteId, setPaletteId] = useState(STUDIO_PALETTES[0].id);
  const [brush, setBrush] = useState<BrushKind>('neon');
  const [symmetry, setSymmetry] = useState(12);
  const [mirror, setMirror] = useState(true);
  const [brushSize, setBrushSize] = useState(4);
  const [forceMode, setForceMode] = useState<'vortex' | 'attract' | 'repel'>('vortex');
  const [ratioA, setRatioA] = useState(3);
  const [ratioB, setRatioB] = useState(7);

  const palette = STUDIO_PALETTES.find((p) => p.id === paletteId) ?? STUDIO_PALETTES[0];

  const clearCanvas = () => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    spiroRef.current?.reset();
    flowRef.current?.seed(palette.colors);
    gravRef.current?.seed(CANVAS_W, CANVAS_H, palette.colors);
  };

  useEffect(() => {
    if (!flowRef.current) flowRef.current = new FlowFieldEngine(CANVAS_W, CANVAS_H, palette.colors);
    if (!spiroRef.current) spiroRef.current = new SpirographEngine();
    if (!gravRef.current) gravRef.current = new GravityWellEngine();
    clearCanvas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paletteId, mode]);

  useEffect(() => { if (flowRef.current) flowRef.current.forceMode = forceMode; }, [forceMode]);

  useEffect(() => {
    if (mode === 'kaleido') return;
    let raf = 0;
    const loop = () => {
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) {
        if (mode === 'flow') flowRef.current?.step(ctx, ptrRef.current.x, ptrRef.current.y, palette.bg, palette.colors);
        else if (mode === 'spiro') spiroRef.current?.step(ctx, CANVAS_W, CANVAS_H, palette.colors, ratioA, ratioB);
        else if (mode === 'gravity') gravRef.current?.step(ctx, CANVAS_W, CANVAS_H, ptrRef.current.x, ptrRef.current.y, palette.bg);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [mode, palette, ratioA, ratioB]);

  const snapshotUndo = () => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    undoRef.current.push(ctx.getImageData(0, 0, CANVAS_W, CANVAS_H));
    if (undoRef.current.length > 15) undoRef.current.shift();
    redoRef.current = [];
  };

  const handleUndo = () => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || undoRef.current.length === 0) return;
    redoRef.current.push(ctx.getImageData(0, 0, CANVAS_W, CANVAS_H));
    const prev = undoRef.current.pop();
    if (prev) ctx.putImageData(prev, 0, 0);
  };

  const handleRedo = () => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || redoRef.current.length === 0) return;
    undoRef.current.push(ctx.getImageData(0, 0, CANVAS_W, CANVAS_H));
    const next = redoRef.current.pop();
    if (next) ctx.putImageData(next, 0, 0);
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - rect.left) / rect.width) * CANVAS_W, y: ((e.clientY - rect.top) / rect.height) * CANVAS_H };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(e); ptrRef.current = pt;
    if (mode !== 'kaleido') return;
    snapshotUndo(); drawingRef.current = true; lastPosRef.current = pt;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(e); ptrRef.current = pt;
    if (mode !== 'kaleido' || !drawingRef.current || !lastPosRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const cx = CANVAS_W / 2, cy = CANVAS_H / 2;
    const x0 = lastPosRef.current.x - cx, y0 = lastPosRef.current.y - cy;
    const x1 = pt.x - cx, y1 = pt.y - cy;
    const color = palette.colors[Math.floor(colorIdxRef.current) % palette.colors.length];
    colorIdxRef.current += 0.08;
    const step = (Math.PI * 2) / symmetry;
    ctx.save(); ctx.translate(cx, cy);
    for (let i = 0; i < symmetry; i++) {
      ctx.save(); ctx.rotate(i * step);
      drawStrokeSegment(ctx, brush, x0, y0, x1, y1, color, brushSize);
      if (mirror) { ctx.scale(1, -1); drawStrokeSegment(ctx, brush, x0, y0, x1, y1, color, brushSize); }
      ctx.restore();
    }
    ctx.restore(); lastPosRef.current = pt;
  };

  const onPointerUp = () => { drawingRef.current = false; lastPosRef.current = null; };

  const exportPng = (scale: 1 | 2) => {
    const src = canvasRef.current;
    if (!src) return;
    let url = src.toDataURL('image/png');
    if (scale === 2) {
      const off = document.createElement('canvas'); off.width = CANVAS_W * 2; off.height = CANVAS_H * 2;
      const octx = off.getContext('2d');
      if (octx) { octx.scale(2, 2); octx.drawImage(src, 0, 0); url = off.toDataURL('image/png'); }
    }
    const a = document.createElement('a'); a.href = url; a.download = `kaleido-${mode}-${scale}x.png`; a.click();
  };

  return (
    <section className="container app-section">
      <div className="section-head">
        <div>
          <span className="eyebrow">万象画境 · Generative Studio</span>
          <h2>四模式生成艺术工作台</h2>
          <p className="muted">集对称万花筒、矢量流场、谐波繁花规与引力星环于一体，内置 8 套东方色谱与 5 种动态笔刷。</p>
        </div>
        <div className="hero-actions">
          {mode === 'kaleido' && (<><button type="button" className="btn btn-ghost" onClick={handleUndo} aria-label="撤销"><Undo2 size={16} /></button><button type="button" className="btn btn-ghost" onClick={handleRedo} aria-label="重做"><Redo2 size={16} /></button></>)}
          <button type="button" className="btn btn-secondary" onClick={clearCanvas}><Eraser size={15} /><span>清空画布</span></button>
          <button type="button" className="btn btn-primary" onClick={() => exportPng(2)}><Download size={15} /><span>导出 2× PNG</span></button>
        </div>
      </div>

      <div className="card studio-controls">
        <div className="tab-row" style={{ marginBottom: 0 }}>
          {([['kaleido', '万花筒笔绘'], ['flow', '矢量流场'], ['spiro', '谐波繁花规'], ['gravity', '引力星环']] as const).map(([m, label]) => (
            <button key={m} type="button" className={`tab-btn ${mode === m ? 'active' : ''}`} onClick={() => setMode(m)}><Sparkles size={13} /> {label}</button>
          ))}
        </div>
        <div className="palette-strip">
          {STUDIO_PALETTES.map((p) => (
            <button key={p.id} type="button" className={`palette-chip ${paletteId === p.id ? 'active' : ''}`} onClick={() => setPaletteId(p.id)}>
              <span className="swatch-dots">{p.colors.slice(0, 3).map((c) => <i key={c} style={{ background: c }} />)}</span><span>{p.name}</span>
            </button>
          ))}
        </div>
        {mode === 'kaleido' && (
          <div className="control-inline-row">
            <div className="chip-group">{BRUSHES.map((b) => <button key={b.id} type="button" className={`chip-btn ${brush === b.id ? 'active' : ''}`} onClick={() => setBrush(b.id)} title={b.desc}>{b.name}</button>)}</div>
            <label className="range-inline"><span>对称 {symmetry}×</span><input type="range" min={4} max={24} step={2} value={symmetry} onChange={(e) => setSymmetry(Number(e.target.value))} /></label>
            <label className="range-inline"><span>笔触 {brushSize}</span><input type="range" min={1} max={12} value={brushSize} onChange={(e) => setBrushSize(Number(e.target.value))} /></label>
            <button type="button" className={`chip-btn ${mirror ? 'active' : ''}`} onClick={() => setMirror((v) => !v)}>镜像 {mirror ? '开' : '关'}</button>
          </div>
        )}
        {mode === 'flow' && (
          <div className="control-inline-row">
            {(['vortex', 'attract', 'repel'] as const).map((fm) => (
              <button key={fm} type="button" className={`chip-btn ${forceMode === fm ? 'active' : ''}`} onClick={() => setForceMode(fm)}>{fm === 'vortex' ? '漩涡牵引' : fm === 'attract' ? '向心引力' : '斥力散开'}</button>
            ))}
            <span className="muted" style={{ fontSize: 13 }}>在画布上移动鼠标即可扰动矢量场</span>
          </div>
        )}
        {mode === 'spiro' && (
          <div className="control-inline-row">
            <label className="range-inline"><span>频率 A: {ratioA}</span><input type="range" min={1} max={11} value={ratioA} onChange={(e) => { setRatioA(Number(e.target.value)); clearCanvas(); }} /></label>
            <label className="range-inline"><span>频率 B: {ratioB}</span><input type="range" min={2} max={13} value={ratioB} onChange={(e) => { setRatioB(Number(e.target.value)); clearCanvas(); }} /></label>
          </div>
        )}
        {mode === 'gravity' && <p className="muted" style={{ fontSize: 13 }}>移动鼠标改变引力奇点位置，观察星环轨道演化。</p>}
      </div>

      <div className="card studio-canvas-wrap" style={{ marginTop: 14 }}>
        <canvas ref={canvasRef} width={CANVAS_W} height={CANVAS_H} className="studio-canvas" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerLeave={onPointerUp} />
      </div>
    </section>
  );
}
