import {
  ACID,
  DIRT,
  EMPTY,
  FIRE,
  GLASS,
  GUNPOWDER,
  ICE,
  IRON,
  LAVA,
  LIGHTNING,
  MATERIAL_BY_ID,
  OIL,
  PLANT,
  SALT,
  SAND,
  SEED,
  SMOKE,
  STEAM,
  STONE,
  VINE,
  WATER,
  WOOD,
  isLiquidLike,
} from './materials';

export const GRID_W = 160;
export const GRID_H = 100;

export type BrushShape = 'circle' | 'square' | 'spray';

export interface SandStats {
  total: number;
  byCategory: Record<string, number>;
  avgTemp: number;
}

export class SandEngine {
  readonly width = GRID_W;
  readonly height = GRID_H;
  grid = new Uint8Array(GRID_W * GRID_H);
  colorVar = new Int8Array(GRID_W * GRID_H);
  life = new Uint8Array(GRID_W * GRID_H);
  temp = new Float32Array(GRID_W * GRID_H);

  wind = 0; // -1 left, 0 calm, 1 right
  gravity = 1; // 1 down, -1 anti-gravity
  private undoStack: { grid: Uint8Array; colorVar: Int8Array; life: Uint8Array; temp: Float32Array }[] = [];

  constructor() {
    this.temp.fill(22);
  }

  idx(x: number, y: number): number {
    return y * this.width + x;
  }

  inBounds(x: number, y: number): boolean {
    return x >= 0 && x < this.width && y >= 0 && y < this.height;
  }

  saveSnapshot(): void {
    this.undoStack.push({
      grid: new Uint8Array(this.grid),
      colorVar: new Int8Array(this.colorVar),
      life: new Uint8Array(this.life),
      temp: new Float32Array(this.temp),
    });
    if (this.undoStack.length > 10) this.undoStack.shift();
  }

  undo(): boolean {
    const snap = this.undoStack.pop();
    if (!snap) return false;
    this.grid.set(snap.grid);
    this.colorVar.set(snap.colorVar);
    this.life.set(snap.life);
    this.temp.set(snap.temp);
    return true;
  }

  clear(): void {
    this.saveSnapshot();
    this.grid.fill(EMPTY);
    this.colorVar.fill(0);
    this.life.fill(0);
    this.temp.fill(22);
  }

  setCell = (x: number, y: number, el: number): void => {
    if (!this.inBounds(x, y)) return;
    const i = this.idx(x, y);
    this.grid[i] = el;
    this.colorVar[i] = Math.floor((Math.random() - 0.5) * 30);
    const def = MATERIAL_BY_ID[el];
    this.temp[i] = def ? def.baseTemp : 22;
    if (el === FIRE) this.life[i] = 24 + Math.floor(Math.random() * 28);
    else if (el === LIGHTNING) this.life[i] = 6 + Math.floor(Math.random() * 6);
    else if (el === SMOKE) this.life[i] = 48 + Math.floor(Math.random() * 52);
    else if (el === STEAM) this.life[i] = 60 + Math.floor(Math.random() * 60);
    else this.life[i] = 0;
  };

  paint(cx: number, cy: number, el: number, radius: number, shape: BrushShape): void {
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (shape === 'circle' && dx * dx + dy * dy > radius * radius) continue;
        if (shape === 'spray' && (dx * dx + dy * dy > radius * radius || Math.random() > 0.35)) continue;
        const x = cx + dx;
        const y = cy + dy;
        if (!this.inBounds(x, y)) continue;
        const i = this.idx(x, y);
        if (el === EMPTY) {
          this.setCell(x, y, EMPTY);
        } else if (el === STONE || el === WOOD || el === IRON || el === GLASS || el === ICE || el === PLANT || el === VINE) {
          if (this.grid[i] === EMPTY) this.setCell(x, y, el);
        } else if (this.grid[i] === EMPTY && (shape !== 'circle' || Math.random() < 0.78)) {
          this.setCell(x, y, el);
        }
      }
    }
  }

  private swap(a: number, b: number, moved: Uint8Array): void {
    const te = this.grid[a];
    const tc = this.colorVar[a];
    const tl = this.life[a];
    const tt = this.temp[a];
    this.grid[a] = this.grid[b];
    this.colorVar[a] = this.colorVar[b];
    this.life[a] = this.life[b];
    this.temp[a] = this.temp[b];
    this.grid[b] = te;
    this.colorVar[b] = tc;
    this.life[b] = tl;
    this.temp[b] = tt;
    moved[a] = 1;
    moved[b] = 1;
  }

  private explode(cx: number, cy: number, radius: number): void {
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dy * dy > radius * radius) continue;
        const nx = cx + dx;
        const ny = cy + dy;
        if (!this.inBounds(nx, ny)) continue;
        const el = this.grid[this.idx(nx, ny)];
        if (el === IRON || el === GLASS) continue;
        if (el === GUNPOWDER && Math.random() < 0.7) {
          this.setCell(nx, ny, FIRE);
        } else if (el === STONE && dx * dx + dy * dy > (radius * 0.7) ** 2) {
          continue;
        } else {
          this.setCell(nx, ny, Math.random() < 0.55 ? FIRE : SMOKE);
        }
      }
    }
  }

  step(): void {
    const gDir = this.gravity;
    const moved = new Uint8Array(this.width * this.height);
    const grid = this.grid;

    const yStart = gDir === 1 ? this.height - 1 : 0;
    const yEnd = gDir === 1 ? -1 : this.height;
    const yStep = gDir === 1 ? -1 : 1;

    for (let y = yStart; y !== yEnd; y += yStep) {
      const ltr = Math.random() < 0.5;
      for (let s = 0; s < this.width; s++) {
        const x = ltr ? s : this.width - 1 - s;
        const i = this.idx(x, y);
        if (moved[i]) continue;
        const el = grid[i];
        if (el === EMPTY) continue;

        const baseT = MATERIAL_BY_ID[el]?.baseTemp ?? 22;
        this.temp[i] += (baseT - this.temp[i]) * 0.008;

        if (this.wind !== 0 && (el === SMOKE || el === STEAM || el === FIRE || (el === SAND && Math.random() < 0.08))) {
          const wx = x + this.wind;
          if (this.inBounds(wx, y) && grid[this.idx(wx, y)] === EMPTY && Math.random() < 0.25) {
            this.swap(i, this.idx(wx, y), moved);
            continue;
          }
        }

        if (el === ICE) {
          for (const [dx, dy] of [[0,-1],[0,1],[1,0],[-1,0]]) {
            const nx = x + dx, ny = y + dy;
            if (!this.inBounds(nx, ny)) continue;
            const n = grid[this.idx(nx, ny)];
            if (n === FIRE || n === LAVA || n === STEAM) {
              this.setCell(x, y, WATER);
              break;
            }
            if (n === SALT && Math.random() < 0.04) {
              this.setCell(x, y, WATER);
              break;
            }
          }
          continue;
        }

        if (el === STONE || el === IRON || el === GLASS || el === WOOD) continue;

        if (el === SAND || el === SALT || el === DIRT || el === GUNPOWDER || el === SEED) {
          const ny = y + gDir;
          if (this.inBounds(x, ny)) {
            const down = this.idx(x, ny);
            const target = grid[down];
            if (el === SALT && target === WATER && Math.random() < 0.03) {
              this.setCell(x, y, EMPTY);
              continue;
            }
            if (el === SAND && (target === LAVA || target === LIGHTNING) && Math.random() < 0.08) {
              this.setCell(x, y, GLASS);
              continue;
            }
            if (el === SEED && (target === DIRT || target === WATER) && Math.random() < 0.06) {
              this.setCell(x, y, Math.random() < 0.3 ? VINE : PLANT);
              continue;
            }

            if (target === EMPTY || (isLiquidLike(target) && (MATERIAL_BY_ID[el]?.density ?? 3) > (MATERIAL_BY_ID[target]?.density ?? 2))) {
              this.swap(i, down, moved);
              continue;
            }
            const d = Math.random() < 0.5 ? -1 : 1;
            for (const dir of [d, -d]) {
              const nx = x + dir;
              if (this.inBounds(nx, ny)) {
                const diag = this.idx(nx, ny);
                const dt = grid[diag];
                if (dt === EMPTY || (isLiquidLike(dt) && (MATERIAL_BY_ID[el]?.density ?? 3) > (MATERIAL_BY_ID[dt]?.density ?? 2))) {
                  this.swap(i, diag, moved);
                  break;
                }
              }
            }
          }
          continue;
        }

        if (el === PLANT || el === VINE) {
          if (el === VINE && this.inBounds(x, y + 1) && grid[this.idx(x, y + 1)] === EMPTY && Math.random() < 0.004) {
            this.setCell(x, y + 1, VINE);
          }
          for (const [dx, dy] of [[0,-1],[0,1],[1,0],[-1,0]]) {
            const nx = x + dx, ny = y + dy;
            if (!this.inBounds(nx, ny)) continue;
            if (grid[this.idx(nx, ny)] === WATER && Math.random() < 0.035) {
              this.setCell(nx, ny, el);
              break;
            }
          }
          continue;
        }

        if (el === WATER || el === OIL || el === LAVA || el === ACID) {
          if (el === LAVA) {
            for (const [dx, dy] of [[0,-1],[0,1],[1,0],[-1,0]]) {
              const nx = x + dx, ny = y + dy;
              if (!this.inBounds(nx, ny)) continue;
              const ni = this.idx(nx, ny);
              const n = grid[ni];
              if (n === WATER) {
                this.setCell(x, y, STONE);
                this.setCell(nx, ny, STEAM);
                break;
              }
              if (n === ICE) { this.setCell(nx, ny, WATER); }
              if (n === SAND && Math.random() < 0.06) this.setCell(nx, ny, GLASS);
              if (n === GUNPOWDER) { this.explode(nx, ny, 7); break; }
              if ((n === WOOD || n === PLANT || n === VINE || n === OIL || n === SEED) && Math.random() < 0.14) {
                this.setCell(nx, ny, FIRE);
              }
            }
          } else if (el === ACID) {
            let used = false;
            for (const [dx, dy] of [[0,1],[1,0],[-1,0],[0,-1]]) {
              const nx = x + dx, ny = y + dy;
              if (!this.inBounds(nx, ny)) continue;
              const n = grid[this.idx(nx, ny)];
              if (n !== EMPTY && n !== ACID && n !== GLASS && n !== IRON && n !== WATER && n !== SMOKE && n !== STEAM) {
                if (Math.random() < (n === STONE ? 0.03 : 0.15)) {
                  this.setCell(nx, ny, Math.random() < 0.35 ? SMOKE : EMPTY);
                  if (Math.random() < 0.42) {
                    this.setCell(x, y, EMPTY);
                    used = true;
                    break;
                  }
                }
              }
            }
            if (used) continue;
          }

          const ny = y + gDir;
          if (this.inBounds(x, ny)) {
            const down = this.idx(x, ny);
            const dt = grid[down];
            if (dt === EMPTY || (isLiquidLike(dt) && (MATERIAL_BY_ID[el]?.density ?? 2) > (MATERIAL_BY_ID[dt]?.density ?? 2))) {
              this.swap(i, down, moved);
              continue;
            }
          }
          const d = Math.random() < 0.5 ? -1 : 1;
          let movedSide = false;
          for (const dir of [d, -d]) {
            if (this.inBounds(x + dir, ny) && grid[this.idx(x + dir, ny)] === EMPTY) {
              this.swap(i, this.idx(x + dir, ny), moved);
              movedSide = true;
              break;
            }
          }
          if (movedSide) continue;
          if (el !== LAVA || Math.random() < 0.35) {
            for (const dir of [d, -d]) {
              if (this.inBounds(x + dir, y) && grid[this.idx(x + dir, y)] === EMPTY) {
                this.swap(i, this.idx(x + dir, y), moved);
                break;
              }
            }
          }
        }
      }
    }

    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const i = this.idx(x, y);
        if (moved[i]) continue;
        const el = grid[i];
        if (el !== FIRE && el !== SMOKE && el !== STEAM && el !== LIGHTNING) continue;

        if (this.life[i] <= 1) {
          if (el === STEAM && Math.random() < 0.28) this.setCell(x, y, WATER);
          else if (el === FIRE && Math.random() < 0.45) this.setCell(x, y, SMOKE);
          else this.setCell(x, y, EMPTY);
          continue;
        }
        this.life[i] -= 1;

        if (el === FIRE || el === LIGHTNING) {
          let ext = false;
          for (const [dx, dy] of [[0,1],[0,-1],[1,0],[-1,0]]) {
            const nx = x + dx, ny = y + dy;
            if (!this.inBounds(nx, ny)) continue;
            const ni = this.idx(nx, ny);
            const n = grid[ni];
            if (n === WATER) {
              this.setCell(x, y, STEAM);
              this.setCell(nx, ny, STEAM);
              ext = true;
              break;
            }
            if (n === ICE) {
              this.setCell(nx, ny, WATER);
              if (el === FIRE) { this.setCell(x, y, STEAM); ext = true; break; }
            }
            if (n === GUNPOWDER) {
              this.explode(nx, ny, 7);
              ext = true;
              break;
            }
            const flam = MATERIAL_BY_ID[n]?.flammability ?? 0;
            if (flam > 0 && Math.random() < flam * 0.45) {
              this.setCell(nx, ny, FIRE);
            }
            if (el === LIGHTNING && n === SAND && Math.random() < 0.35) {
              this.setCell(nx, ny, GLASS);
            }
          }
          if (ext) continue;
        }

        const dir = Math.floor(Math.random() * 3) - 1;
        const ny = el === LIGHTNING ? y + 1 : y - 1;
        if (this.inBounds(x + dir, ny) && grid[this.idx(x + dir, ny)] === EMPTY) {
          this.swap(i, this.idx(x + dir, ny), moved);
        } else if (this.inBounds(x, ny) && grid[this.idx(x, ny)] === EMPTY) {
          this.swap(i, this.idx(x, ny), moved);
        }
      }
    }
  }

  computeStats(): SandStats {
    const byCategory: Record<string, number> = {};
    let total = 0;
    let tempSum = 0;
    for (let i = 0; i < this.grid.length; i++) {
      const el = this.grid[i];
      if (el === EMPTY) continue;
      total++;
      tempSum += this.temp[i];
      const cat = MATERIAL_BY_ID[el]?.category ?? 'solid';
      byCategory[cat] = (byCategory[cat] ?? 0) + 1;
    }
    return {
      total,
      byCategory,
      avgTemp: total > 0 ? Math.round((tempSum / total) * 10) / 10 : 22,
    };
  }

  render(ctx: CanvasRenderingContext2D, isDark: boolean, thermalMode: boolean): void {
    const bg: [number, number, number] = thermalMode
      ? [16, 12, 34]
      : isDark
        ? [22, 20, 17]
        : [244, 241, 234];
    const image = ctx.createImageData(this.width, this.height);
    const data = image.data;

    for (let i = 0; i < this.grid.length; i++) {
      const el = this.grid[i];
      const o = i * 4;
      if (el === EMPTY) {
        data[o] = bg[0]; data[o + 1] = bg[1]; data[o + 2] = bg[2]; data[o + 3] = 255;
        continue;
      }
      if (thermalMode) {
        const t = Math.max(0, Math.min(1, (this.temp[i] + 20) / 920));
        data[o] = Math.round(30 + t * 225);
        data[o + 1] = Math.round(t < 0.5 ? t * 180 : 90 + (1 - t) * 200);
        data[o + 2] = Math.round(180 * (1 - t));
        data[o + 3] = 255;
        continue;
      }
      const def = MATERIAL_BY_ID[el];
      const v = this.colorVar[i];
      let r = (def?.rgb[0] ?? 128) + v;
      let g = (def?.rgb[1] ?? 128) + v;
      let b = (def?.rgb[2] ?? 128) + v;
      if (el === FIRE || el === LAVA || el === LIGHTNING) {
        const flick = (Math.random() - 0.5) * 44;
        r = Math.min(255, Math.max(150, r + flick));
        g = Math.min(245, Math.max(40, g + flick * 1.2));
      }
      data[o] = Math.max(0, Math.min(255, r));
      data[o + 1] = Math.max(0, Math.min(255, g));
      data[o + 2] = Math.max(0, Math.min(255, b));
      data[o + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
  }
}
