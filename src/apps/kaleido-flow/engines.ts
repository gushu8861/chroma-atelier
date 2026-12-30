export interface FlowParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
}

export class FlowFieldEngine {
  public particles: FlowParticle[] = [];
  public forceMode: 'vortex' | 'attract' | 'repel' = 'vortex';
  private w: number;
  private h: number;

  constructor(w: number, h: number, colors: string[]) {
    this.w = w; this.h = h; this.seed(colors);
  }

  public seed(colors: string[], count = 180) {
    this.particles = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * this.w, y: Math.random() * this.h, vx: 0, vy: 0,
      color: colors[i % colors.length], life: 100 + Math.random() * 200,
    }));
  }

  public step(ctx: CanvasRenderingContext2D, ptrX: number, ptrY: number, bg: string, colors: string[]) {
    ctx.fillStyle = bg === '#f5f2eb' ? 'rgba(245, 242, 235, 0.08)' : 'rgba(9, 13, 22, 0.08)';
    ctx.fillRect(0, 0, this.w, this.h);
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const angle = Math.sin(p.x * 0.008) * Math.cos(p.y * 0.008) * Math.PI * 2 + Math.sin((p.x + p.y) * 0.004) * 1.4;
      let ax = Math.cos(angle) * 0.14, ay = Math.sin(angle) * 0.14;
      const dx = ptrX - p.x, dy = ptrY - p.y, d = Math.hypot(dx, dy);
      if (d > 4 && d < 220) {
        const str = (1 - d / 220) * 0.45;
        if (this.forceMode === 'attract') { ax += (dx / d) * str; ay += (dy / d) * str; }
        else if (this.forceMode === 'repel') { ax -= (dx / d) * str; ay -= (dy / d) * str; }
        else { ax += (-dy / d) * str; ay += (dx / d) * str; }
      }
      const ox = p.x, oy = p.y;
      p.vx = (p.vx + ax) * 0.94; p.vy = (p.vy + ay) * 0.94;
      p.x += p.vx * 2.2; p.y += p.vy * 2.2; p.life -= 1;
      if (p.life <= 0 || p.x < 0 || p.x > this.w || p.y < 0 || p.y > this.h) {
        p.x = Math.random() * this.w; p.y = Math.random() * this.h; p.vx = 0; p.vy = 0;
        p.life = 120 + Math.random() * 180; p.color = colors[i % colors.length]; continue;
      }
      ctx.strokeStyle = p.color; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.72;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(p.x, p.y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

export class SpirographEngine {
  private t = 0;
  private lastX = 0;
  private lastY = 0;
  private hasLast = false;

  public reset() { this.t = 0; this.hasLast = false; }

  public step(ctx: CanvasRenderingContext2D, w: number, h: number, colors: string[], ratioA: number, ratioB: number) {
    const cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.36;
    for (let s = 0; s < 6; s++) {
      const x = cx + Math.sin(this.t * ratioA) * r * 0.62 + Math.cos(this.t * ratioB) * r * 0.38;
      const y = cy + Math.cos(this.t * ratioA) * r * 0.62 + Math.sin(this.t * (ratioB + 0.5)) * r * 0.38;
      if (this.hasLast) {
        ctx.strokeStyle = colors[Math.floor(this.t * 2) % colors.length];
        ctx.lineWidth = 1.6; ctx.globalAlpha = 0.65;
        ctx.beginPath(); ctx.moveTo(this.lastX, this.lastY); ctx.lineTo(x, y); ctx.stroke();
      }
      this.lastX = x; this.lastY = y; this.hasLast = true; this.t += 0.025;
    }
    ctx.globalAlpha = 1;
  }
}

export class GravityWellEngine {
  public orbs: Array<{ x: number; y: number; vx: number; vy: number; color: string; r: number }> = [];

  public seed(w: number, h: number, colors: string[], count = 90) {
    this.orbs = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 2.2, vy: (Math.random() - 0.5) * 2.2,
      color: colors[i % colors.length], r: 2 + Math.random() * 2.5,
    }));
  }

  public step(ctx: CanvasRenderingContext2D, w: number, h: number, wellX: number, wellY: number, bg: string) {
    ctx.fillStyle = bg === '#f5f2eb' ? 'rgba(245, 242, 235, 0.14)' : 'rgba(9, 13, 22, 0.14)';
    ctx.fillRect(0, 0, w, h);
    for (const o of this.orbs) {
      const dx = wellX - o.x, dy = wellY - o.y;
      const distSq = Math.max(180, dx * dx + dy * dy);
      const force = 520 / distSq;
      o.vx += (dx / Math.sqrt(distSq)) * force; o.vy += (dy / Math.sqrt(distSq)) * force;
      o.vx *= 0.992; o.vy *= 0.992; o.x += o.vx; o.y += o.vy;
      if (o.x < 0 || o.x > w) o.vx = -o.vx;
      if (o.y < 0 || o.y > h) o.vy = -o.vy;
      ctx.fillStyle = o.color; ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath(); ctx.arc(wellX, wellY, 10, 0, Math.PI * 2); ctx.stroke();
  }
}
