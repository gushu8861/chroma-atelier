import { useEffect, useRef, useState, useCallback } from 'react';
import { Pause, Play, RotateCcw, StepForward, Eraser, Sparkles } from 'lucide-react';

const GRID_W = 140;
const GRID_H = 92;

// Element IDs
const EMPTY = 0;
const SAND = 1;
const WATER = 2;
const WOOD = 3;
const FIRE = 4;
const SMOKE = 5;
const STONE = 6;
const PLANT = 7;
const ACID = 8;

interface ElementDef {
  id: number;
  name: string;
  swatch: string;
  desc: string;
}

const ELEMENTS: ElementDef[] = [
  { id: SAND, name: '沙子', swatch: '#D6B06C', desc: '受重力堆叠，可沉入水中' },
  { id: WATER, name: '水流', swatch: '#4B8FB5', desc: '自由流动，可灭火并灌溉植物' },
  { id: WOOD, name: '木头', swatch: '#7A5138', desc: '固体燃料，遇火缓缓燃烧' },
  { id: FIRE, name: '火焰', swatch: '#E85D2A', desc: '向上升腾，引燃木头与植物' },
  { id: SMOKE, name: '烟雾', swatch: '#7C8084', desc: '轻盈漂浮，随时间消散' },
  { id: STONE, name: '石壁', swatch: '#6B6E70', desc: '坚固不可燃，阻挡水与沙' },
  { id: PLANT, name: '植物', swatch: '#4C8B5C', desc: '吸水生长，易燃' },
  { id: ACID, name: '酸液', swatch: '#8FD14F', desc: '腐蚀沙、木、植物与石壁' },
];

const BASE_COLORS: Record<number, [number, number, number]> = {
  [SAND]: [214, 176, 108],
  [WATER]: [75, 143, 181],
  [WOOD]: [122, 81, 56],
  [FIRE]: [232, 93, 42],
  [SMOKE]: [124, 128, 132],
  [STONE]: [107, 110, 112],
  [PLANT]: [76, 139, 92],
  [ACID]: [143, 209, 79],
};

function varyColor(el: number, rOff: number): [number, number, number] {
  const base = BASE_COLORS[el];
  if (!base) return [0, 0, 0];
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return [clamp(base[0] + rOff), clamp(base[1] + rOff), clamp(base[2] + rOff)];
}

export function SandLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gridRef = useRef<Uint8Array>(new Uint8Array(GRID_W * GRID_H));
  const colorVarRef = useRef<Int8Array>(new Int8Array(GRID_W * GRID_H));
  const lifeRef = useRef<Uint8Array>(new Uint8Array(GRID_W * GRID_H));
  const pausedRef = useRef(false);
  const drawingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const brushRef = useRef<number>(3);
  const elementRef = useRef<number>(SAND);

  const [selected, setSelected] = useState<number>(SAND);
  const [brushSize, setBrushSize] = useState<number>(3);
  const [paused, setPaused] = useState(false);
  const [particleCount, setParticleCount] = useState(0);

  useEffect(() => { elementRef.current = selected; }, [selected]);
  useEffect(() => { brushRef.current = brushSize; }, [brushSize]);
  useEffect(() => { pausedRef.current = paused; }, [paused]);

  const idx = (x: number, y: number) => y * GRID_W + x;

  const setCell = (x: number, y: number, el: number) => {
    if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H) return;
    const i = idx(x, y);
    gridRef.current[i] = el;
    colorVarRef.current[i] = Math.floor((Math.random() - 0.5) * 28);
    if (el === FIRE) lifeRef.current[i] = 28 + Math.floor(Math.random() * 28);
    else if (el === SMOKE) lifeRef.current[i] = 45 + Math.floor(Math.random() * 45);
    else lifeRef.current[i] = 0;
  };

  const paintBrush = useCallback((cx: number, cy: number, el: number, radius: number) => {
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dy * dy <= radius * radius) {
          const x = cx + dx;
          const y = cy + dy;
          if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H) continue;
          const i = idx(x, y);
          if (el === EMPTY) setCell(x, y, EMPTY);
          else if (el === STONE || el === WOOD || el === PLANT) {
            if (gridRef.current[i] === EMPTY) setCell(x, y, el);
          } else if (Math.random() < 0.72 && gridRef.current[i] === EMPTY) {
            setCell(x, y, el);
          }
        }
      }
    }
  }, []);

  const loadPreset = useCallback((preset: 'waterfall' | 'bonfire' | 'acid') => {
    gridRef.current.fill(EMPTY);
    colorVarRef.current.fill(0);
    lifeRef.current.fill(0);
    if (preset === 'waterfall') {
      for (let x = 18; x < 62; x++) { setCell(x, 30, STONE); setCell(x, 31, STONE); }
      for (let x = 48; x < 98; x++) { setCell(x, 52, STONE); setCell(x, 53, STONE); }
      for (let x = 22; x < 118; x++) { setCell(x, 82, STONE); setCell(x, 83, STONE); }
      for (let y = 66; y <= 83; y++) { setCell(22, y, STONE); setCell(117, y, STONE); }
      for (let x = 52; x < 84; x++) for (let y = 46; y < 52; y++) if (Math.random() < 0.75) setCell(x, y, SAND);
      for (let x = 86; x < 108; x++) for (let y = 78; y < 82; y++) if (Math.random() < 0.6) setCell(x, y, PLANT);
      for (let x = 22; x < 58; x++) for (let y = 14; y < 29; y++) setCell(x, y, WATER);
    } else if (preset === 'bonfire') {
      for (let x = 12; x < 128; x++) { setCell(x, 84, STONE); setCell(x, 85, STONE); }
      for (let x = 16; x < 124; x++) {
        const h = Math.floor(8 + Math.sin(x * 0.08) * 4);
        for (let y = 84 - h; y < 84; y++) setCell(x, y, SAND);
      }
      for (let x = 52; x < 88; x++) for (let y = 68; y < 74; y++) setCell(x, y, WOOD);
      for (let x = 60; x < 80; x++) for (let y = 61; y < 68; y++) if (Math.random() < 0.7) setCell(x, y, FIRE);
      for (let x = 24; x < 42; x++) for (let y = 66; y < 76; y++) if (Math.random() < 0.55) setCell(x, y, PLANT);
    } else {
      for (let x = 20; x < 120; x++) { setCell(x, 84, STONE); setCell(x, 85, STONE); }
      for (let x = 28; x < 112; x++) {
        if (x < 64 || x > 76) { setCell(x, 38, WOOD); setCell(x, 39, WOOD); }
        setCell(x, 58, STONE); setCell(x, 59, STONE);
      }
      for (let x = 44; x < 96; x++) for (let y = 14; y < 26; y++) if (Math.random() < 0.65) setCell(x, y, ACID);
      for (let x = 34; x < 106; x++) for (let y = 64; y < 76; y++) if (Math.random() < 0.6) setCell(x, y, PLANT);
    }
  }, []);

  const stepSim = useCallback(() => {
    const grid = gridRef.current;
    const life = lifeRef.current;
    const moved = new Uint8Array(GRID_W * GRID_H);
    const swap = (a: number, b: number) => {
      const te = grid[a], tc = colorVarRef.current[a], tl = life[a];
      grid[a] = grid[b]; colorVarRef.current[a] = colorVarRef.current[b]; life[a] = life[b];
      grid[b] = te; colorVarRef.current[b] = tc; life[b] = tl;
      moved[a] = 1; moved[b] = 1;
    };
    const inBounds = (x: number, y: number) => x >= 0 && x < GRID_W && y >= 0 && y < GRID_H;

    for (let y = GRID_H - 1; y >= 0; y--) {
      const ltr = Math.random() < 0.5;
      for (let step = 0; step < GRID_W; step++) {
        const x = ltr ? step : GRID_W - 1 - step;
        const i = idx(x, y);
        if (moved[i]) continue;
        const el = grid[i];
        if (el === EMPTY || el === STONE || el === WOOD) continue;
        if (el === SAND) {
          if (y + 1 < GRID_H) {
            const down = idx(x, y + 1);
            if (grid[down] === EMPTY || grid[down] === WATER || grid[down] === ACID) { swap(i, down); continue; }
            const dir = Math.random() < 0.5 ? -1 : 1;
            for (const d of [dir, -dir]) {
              if (inBounds(x + d, y + 1)) {
                const diag = idx(x + d, y + 1);
                if (grid[diag] === EMPTY || grid[diag] === WATER || grid[diag] === ACID) { swap(i, diag); break; }
              }
            }
          }
        } else if (el === WATER || el === ACID) {
          if (el === ACID) {
            let dissolved = false;
            for (const [dx, dy] of [[0,1],[1,0],[-1,0],[0,-1]]) {
              const nx = x + dx, ny = y + dy;
              if (!inBounds(nx, ny)) continue;
              const t = grid[idx(nx, ny)];
              if ((t === SAND || t === WOOD || t === PLANT || t === STONE) && Math.random() < (t === STONE ? 0.035 : 0.14)) {
                setCell(nx, ny, Math.random() < 0.35 ? SMOKE : EMPTY);
                if (Math.random() < 0.45) { setCell(x, y, EMPTY); dissolved = true; break; }
              }
            }
            if (dissolved) continue;
          }
          if (y + 1 < GRID_H) {
            const down = idx(x, y + 1);
            if (grid[down] === EMPTY) { swap(i, down); continue; }
            const dir = Math.random() < 0.5 ? -1 : 1;
            let movedSide = false;
            for (const d of [dir, -dir]) {
              if (inBounds(x + d, y + 1) && grid[idx(x + d, y + 1)] === EMPTY) { swap(i, idx(x + d, y + 1)); movedSide = true; break; }
            }
            if (movedSide) continue;
            for (const d of [dir, -dir]) {
              if (inBounds(x + d, y) && grid[idx(x + d, y)] === EMPTY) { swap(i, idx(x + d, y)); break; }
            }
          }
        } else if (el === PLANT) {
          for (const [dx, dy] of [[0,-1],[1,0],[-1,0],[0,1]]) {
            const nx = x + dx, ny = y + dy;
            if (inBounds(nx, ny) && grid[idx(nx, ny)] === WATER && Math.random() < 0.04) { setCell(nx, ny, PLANT); break; }
          }
        }
      }
    }

    for (let y = 0; y < GRID_H; y++) {
      for (let x = 0; x < GRID_W; x++) {
        const i = idx(x, y);
        if (moved[i]) continue;
        const el = grid[i];
        if (el !== FIRE && el !== SMOKE) continue;
        if (life[i] <= 1) { setCell(x, y, el === FIRE && Math.random() < 0.5 ? SMOKE : EMPTY); continue; }
        life[i] -= 1;
        if (el === FIRE) {
          let ext = false;
          for (const [dx, dy] of [[0,1],[0,-1],[1,0],[-1,0]]) {
            const nx = x + dx, ny = y + dy;
            if (!inBounds(nx, ny)) continue;
            const ni = idx(nx, ny);
            if (grid[ni] === WATER) { setCell(x, y, SMOKE); setCell(nx, ny, Math.random() < 0.5 ? SMOKE : EMPTY); ext = true; break; }
            if ((grid[ni] === WOOD || grid[ni] === PLANT) && Math.random() < (grid[ni] === PLANT ? 0.14 : 0.055)) setCell(nx, ny, FIRE);
          }
          if (ext) continue;
        }
        const dir = Math.floor(Math.random() * 3) - 1;
        if (inBounds(x + dir, y - 1) && grid[idx(x + dir, y - 1)] === EMPTY) swap(i, idx(x + dir, y - 1));
        else if (inBounds(x, y - 1) && grid[idx(x, y - 1)] === EMPTY) swap(i, idx(x, y - 1));
      }
    }
  }, []);

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return 0;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const bg: [number, number, number] = isDark ? [24, 22, 19] : [245, 242, 235];
    const imageData = ctx.createImageData(GRID_W, GRID_H);
    const data = imageData.data;
    const grid = gridRef.current;
    const vars = colorVarRef.current;
    let count = 0;
    for (let i = 0; i < grid.length; i++) {
      const el = grid[i];
      const o = i * 4;
      if (el === EMPTY) { data[o] = bg[0]; data[o+1] = bg[1]; data[o+2] = bg[2]; data[o+3] = 255; }
      else {
        count++;
        let [r, g, b] = varyColor(el, vars[i]);
        if (el === FIRE) {
          const flick = (Math.random() - 0.5) * 45;
          r = Math.min(255, Math.max(180, r + flick));
          g = Math.min(220, Math.max(40, g + flick * 1.4));
        }
        data[o] = r; data[o+1] = g; data[o+2] = b; data[o+3] = 255;
      }
    }
    ctx.putImageData(imageData, 0, 0);
    return count;
  }, []);

  useEffect(() => {
    loadPreset('waterfall');
    let rafId = 0, frame = 0;
    const loop = () => {
      if (!pausedRef.current) stepSim();
      const c = renderCanvas();
      frame++;
      if (frame % 12 === 0) setParticleCount(c);
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [loadPreset, renderCanvas, stepSim]);

  const getGridPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.floor(((e.clientX - rect.left) / rect.width) * GRID_W),
      y: Math.floor(((e.clientY - rect.top) / rect.height) * GRID_H),
    };
  };

  const drawLine = (x0: number, y0: number, x1: number, y1: number) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      paintBrush(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), elementRef.current, brushRef.current);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pos = getGridPos(e);
    paintBrush(pos.x, pos.y, elementRef.current, brushRef.current);
    lastPosRef.current = pos;
  };
  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPosRef.current) return;
    const pos = getGridPos(e);
    drawLine(lastPosRef.current.x, lastPosRef.current.y, pos.x, pos.y);
    lastPosRef.current = pos;
  };
  const handlePointerUp = () => { drawingRef.current = false; lastPosRef.current = null; };
  const activeInfo = ELEMENTS.find((e) => e.id === selected);

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow"><Sparkles size={13} /> FALLING SAND PHYSICS · 沙盒模拟</p>
            <h2>流沙物理沙盒 · Sand Lab</h2>
            <p className="section-desc">在画布上自由泼洒沙子、水流、木头、火焰、植物与酸液，观察元胞自动机演化出的物理连锁反应。</p>
          </div>
          <div className="app-toolbar">
            <span className="mono muted">粒子 {particleCount}</span>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setPaused((p) => !p)}>
              {paused ? <Play size={14} /> : <Pause size={14} />}{paused ? '继续' : '暂停'}
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => { setPaused(true); stepSim(); renderCanvas(); }} title="单步演进">
              <StepForward size={14} /> 单步
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => { gridRef.current.fill(EMPTY); setParticleCount(0); }}>
              <RotateCcw size={14} /> 清空
            </button>
          </div>
        </div>
        <div className="sand-layout">
          <div className="sand-canvas-card">
            <canvas ref={canvasRef} width={GRID_W} height={GRID_H} className="sand-canvas" onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerLeave={handlePointerUp} />
            <div className="sand-preset-bar">
              <span className="muted">快捷场景：</span>
              <button type="button" className="filter-chip" onClick={() => loadPreset('waterfall')}>山谷瀑布</button>
              <button type="button" className="filter-chip" onClick={() => loadPreset('bonfire')}>林火沙丘</button>
              <button type="button" className="filter-chip" onClick={() => loadPreset('acid')}>酸蚀迷宫</button>
            </div>
          </div>
          <aside className="app-side-card">
            <h3>元素画笔</h3>
            <div className="sand-element-grid">
              {ELEMENTS.map((el) => (
                <button key={el.id} type="button" className={`sand-el-btn ${selected === el.id ? 'is-active' : ''}`} onClick={() => setSelected(el.id)}>
                  <span style={{ background: el.swatch }} />{el.name}
                </button>
              ))}
              <button type="button" className={`sand-el-btn ${selected === EMPTY ? 'is-active' : ''}`} onClick={() => setSelected(EMPTY)}>
                <Eraser size={13} />橡皮
              </button>
            </div>
            <p className="muted side-hint">{selected === EMPTY ? '擦除画布上的任意元素。' : activeInfo?.desc}</p>
            <label className="slider-group">
              <div><span>画笔半径</span><strong className="mono">{brushSize}</strong></div>
              <input type="range" min={1} max={8} value={brushSize} onChange={(e) => setBrushSize(Number(e.target.value))} />
            </label>
          </aside>
        </div>
      </div>
    </section>
  );
}
