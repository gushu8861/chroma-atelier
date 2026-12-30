import { useEffect, useRef, useState, useCallback } from 'react';
import {
  Pause,
  Play,
  RotateCcw,
  StepForward,
  Eraser,
  Sparkles,
  Undo2,
  Thermometer,
  Wind,
  Download,
  ArrowDownUp,
} from 'lucide-react';
import { BrushShape, GRID_H, GRID_W, SandEngine, SandStats } from './engine';
import { CATEGORY_LABELS, EMPTY, MATERIALS, MaterialCategory, SAND } from './materials';
import { PresetId, SCENE_PRESETS } from './presets';

export function SandLabPro() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<SandEngine>(new SandEngine());
  const pausedRef = useRef(false);
  const thermalRef = useRef(false);
  const drawingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const selectedRef = useRef(SAND);
  const brushSizeRef = useRef(4);
  const brushShapeRef = useRef<BrushShape>('circle');

  const [selected, setSelected] = useState(SAND);
  const [catFilter, setCatFilter] = useState<MaterialCategory | 'all'>('all');
  const [brushSize, setBrushSize] = useState(4);
  const [brushShape, setBrushShape] = useState<BrushShape>('circle');
  const [paused, setPaused] = useState(false);
  const [thermal, setThermal] = useState(false);
  const [wind, setWind] = useState(0);
  const [gravity, setGravity] = useState(1);
  const [stats, setStats] = useState<SandStats>({ total: 0, byCategory: {}, avgTemp: 22 });

  useEffect(() => { selectedRef.current = selected; }, [selected]);
  useEffect(() => { brushSizeRef.current = brushSize; }, [brushSize]);
  useEffect(() => { brushShapeRef.current = brushShape; }, [brushShape]);
  useEffect(() => { pausedRef.current = paused; }, [paused]);
  useEffect(() => { thermalRef.current = thermal; }, [thermal]);
  useEffect(() => { engineRef.current.wind = wind; }, [wind]);
  useEffect(() => { engineRef.current.gravity = gravity; }, [gravity]);

  const loadScene = useCallback((id: PresetId) => {
    const preset = SCENE_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    const eng = engineRef.current;
    eng.clear();
    preset.build(eng.setCell, eng.width, eng.height);
    setStats(eng.computeStats());
  }, []);

  useEffect(() => {
    loadScene('waterfall');
    let rafId = 0;
    let frame = 0;
    const loop = () => {
      const eng = engineRef.current;
      if (!pausedRef.current) eng.step();
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        eng.render(ctx, isDark, thermalRef.current);
      }
      frame++;
      if (frame % 14 === 0) setStats(eng.computeStats());
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [loadScene]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.floor(((e.clientX - rect.left) / rect.width) * GRID_W),
      y: Math.floor(((e.clientY - rect.top) / rect.height) * GRID_H),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    engineRef.current.saveSnapshot();
    drawingRef.current = true;
    const pos = getPos(e);
    engineRef.current.paint(pos.x, pos.y, selectedRef.current, brushSizeRef.current, brushShapeRef.current);
    lastPosRef.current = pos;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPosRef.current) return;
    const pos = getPos(e);
    const { x: x0, y: y0 } = lastPosRef.current;
    const steps = Math.max(Math.abs(pos.x - x0), Math.abs(pos.y - y0), 1);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      engineRef.current.paint(
        Math.round(x0 + (pos.x - x0) * t),
        Math.round(y0 + (pos.y - y0) * t),
        selectedRef.current,
        brushSizeRef.current,
        brushShapeRef.current
      );
    }
    lastPosRef.current = pos;
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    lastPosRef.current = null;
  };

  const handleExportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `sand-lab-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const filteredMaterials = catFilter === 'all' ? MATERIALS : MATERIALS.filter((m) => m.category === catFilter);
  const activeMat = MATERIALS.find((m) => m.id === selected);

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">
              <Sparkles size={13} /> FALLING SAND PHYSICS · 20 种交互物质
            </p>
            <h2>流沙物理沙盒 · Sand Lab Pro</h2>
            <p className="section-desc">
              完整元胞自动机与热力反应矩阵：熔岩遇水化作蒸气与石壁、沙子受热熔成琉璃、雷电引爆火药、盐融寒冰、植物吸水蔓延。
            </p>
          </div>
          <div className="app-toolbar">
            <span className="mono muted">粒子 {stats.total}</span>
            <span className="mono muted">均温 {stats.avgTemp}°C</span>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setPaused((p) => !p)}>
              {paused ? <Play size={14} /> : <Pause size={14} />}{paused ? '继续' : '暂停'}
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => { setPaused(true); engineRef.current.step(); setStats(engineRef.current.computeStats()); }}>
              <StepForward size={14} /> 单步
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => { engineRef.current.undo(); setStats(engineRef.current.computeStats()); }}>
              <Undo2 size={14} /> 撤销
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleExportPng}>
              <Download size={14} /> 截图
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => { engineRef.current.clear(); setStats(engineRef.current.computeStats()); }}>
              <RotateCcw size={14} /> 清空
            </button>
          </div>
        </div>

        <div className="sand-layout">
          <div className="sand-canvas-card">
            <canvas
              ref={canvasRef}
              width={GRID_W}
              height={GRID_H}
              className="sand-canvas"
              style={{ aspectRatio: `${GRID_W} / ${GRID_H}` }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
            />
            <div className="sand-preset-bar">
              <span className="muted">场景预设：</span>
              {SCENE_PRESETS.map((p) => (
                <button key={p.id} type="button" className="filter-chip" onClick={() => loadScene(p.id)} title={p.desc}>
                  {p.name}
                </button>
              ))}
            </div>
            <div className="sand-preset-bar" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button type="button" className={`filter-chip ${thermal ? 'is-selected' : ''}`} onClick={() => setThermal((t) => !t)}>
                  <Thermometer size={12} /> 热成像视图
                </button>
                <button type="button" className={`filter-chip ${wind !== 0 ? 'is-selected' : ''}`} onClick={() => setWind((w) => (w === 0 ? 1 : w === 1 ? -1 : 0))}>
                  <Wind size={12} /> 风向：{wind === 0 ? '无风' : wind === 1 ? '向右 →' : '← 向左'}
                </button>
                <button type="button" className={`filter-chip ${gravity === -1 ? 'is-selected' : ''}`} onClick={() => setGravity((g) => (g === 1 ? -1 : 1))}>
                  <ArrowDownUp size={12} /> {gravity === 1 ? '正常重力' : '反重力'}
                </button>
              </div>
              <div className="mono muted" style={{ fontSize: '0.72rem' }}>
                {Object.entries(stats.byCategory).map(([k, v]) => `${CATEGORY_LABELS[k as MaterialCategory] ?? k}:${v}`).join(' · ')}
              </div>
            </div>
          </div>

          <aside className="app-side-card">
            <h3>物质库 ({MATERIALS.length})</h3>
            <div className="filter-bar" style={{ marginBottom: 0 }}>
              <button type="button" className={`filter-chip ${catFilter === 'all' ? 'is-selected' : ''}`} onClick={() => setCatFilter('all')}>全部</button>
              {(Object.keys(CATEGORY_LABELS) as MaterialCategory[]).map((cat) => (
                <button key={cat} type="button" className={`filter-chip ${catFilter === cat ? 'is-selected' : ''}`} onClick={() => setCatFilter(cat)}>
                  {CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>
            <div className="sand-element-grid">
              {filteredMaterials.map((el) => (
                <button key={el.id} type="button" className={`sand-el-btn ${selected === el.id ? 'is-active' : ''}`} onClick={() => setSelected(el.id)}>
                  <span style={{ background: el.swatch }} />{el.name}
                </button>
              ))}
              <button type="button" className={`sand-el-btn ${selected === EMPTY ? 'is-active' : ''}`} onClick={() => setSelected(EMPTY)}>
                <Eraser size={13} />橡皮
              </button>
            </div>
            <p className="muted side-hint">
              {selected === EMPTY ? '擦除画布上的任意元素。' : `${activeMat?.name}（${activeMat?.baseTemp}°C）：${activeMat?.desc}`}
            </p>
            <div className="segmented" style={{ alignSelf: 'stretch' }}>
              {(['circle', 'square', 'spray'] as BrushShape[]).map((sh) => (
                <button key={sh} type="button" className={brushShape === sh ? 'is-active' : ''} style={{ flex: 1, justifyContent: 'center' }} onClick={() => setBrushShape(sh)}>
                  {sh === 'circle' ? '圆形' : sh === 'square' ? '方形' : '喷雾'}
                </button>
              ))}
            </div>
            <label className="slider-group">
              <div><span>画笔半径</span><strong className="mono">{brushSize}</strong></div>
              <input type="range" min={1} max={10} value={brushSize} onChange={(e) => setBrushSize(Number(e.target.value))} />
            </label>
          </aside>
        </div>
      </div>
    </section>
  );
}
