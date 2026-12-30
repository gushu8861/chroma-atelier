import { LEVELS } from './levels';
import { BreakerSfx } from './sfx';
import {
  Ball,
  Brick,
  BrickKind,
  FallingPowerUp,
  FloatingText,
  GameSnapshot,
  Particle,
  POWER_UP_META,
  PowerUpKind,
} from './types';

export const LOGICAL_W = 800;
export const LOGICAL_H = 520;
const BASE_PADDLE_W = 112;
const PADDLE_H = 14;
const PADDLE_Y = LOGICAL_H - 34;
const BALL_SPEED = 360;
const POWER_KEYS: PowerUpKind[] = ['multi', 'wide', 'pierce', 'slow', 'shield', 'magnet'];

export class ZenBreakerEngine {
  public sfx = new BreakerSfx();
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onSnapshot: (snap: GameSnapshot) => void;
  private onSaveRun?: (score: number, stage: number, maxCombo: number) => void;

  private status: GameSnapshot['status'] = 'ready';
  private score = 0;
  private bestScore = 0;
  private lives = 3;
  private stageIndex = 0;
  private combo = 0;
  private maxCombo = 0;
  private powerUpsCollected = 0;
  private unlocked = new Set<string>();

  private paddleX = (LOGICAL_W - BASE_PADDLE_W) / 2;
  private paddleTargetX = (LOGICAL_W - BASE_PADDLE_W) / 2;
  private paddleW = BASE_PADDLE_W;

  private balls: Ball[] = [];
  private bricks: Brick[] = [];
  private powerUps: FallingPowerUp[] = [];
  private particles: Particle[] = [];
  private texts: FloatingText[] = [];
  private activeTimers = new Map<PowerUpKind, number>();

  private keys = new Set<string>();
  private shakeTimer = 0;
  private shakeAmp = 0;
  private hitstop = 0;
  private raf = 0;
  private lastTs = 0;
  private lastSnapTs = 0;

  constructor(
    canvas: HTMLCanvasElement,
    onSnapshot: (snap: GameSnapshot) => void,
    initialBest: number,
    initialUnlocked: string[],
    onSaveRun?: (score: number, stage: number, maxCombo: number) => void
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D unavailable');
    this.ctx = context;
    this.onSnapshot = onSnapshot;
    this.bestScore = initialBest;
    this.unlocked = new Set(initialUnlocked);
    this.onSaveRun = onSaveRun;
    this.loadStage(0, true);
    this.render();
    this.emitSnapshot(true);
  }

  public startLoop() {
    this.lastTs = performance.now();
    const tick = (ts: number) => {
      const dt = Math.min(0.032, (ts - this.lastTs) / 1000);
      this.lastTs = ts;
      this.update(dt);
      this.render();
      if (ts - this.lastSnapTs > 85) {
        this.emitSnapshot(false);
        this.lastSnapTs = ts;
      }
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  public destroy() { cancelAnimationFrame(this.raf); }

  public setKey(code: string, down: boolean) {
    if (down) this.keys.add(code);
    else this.keys.delete(code);
    if (down && code === 'Space') this.launchOrResume();
  }

  public setPointerX(clientX: number) {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width) return;
    const norm = ((clientX - rect.left) / rect.width) * LOGICAL_W;
    this.paddleTargetX = Math.max(0, Math.min(LOGICAL_W - this.paddleW, norm - this.paddleW / 2));
  }

  public launchOrResume() {
    this.sfx.unlock();
    if (this.status === 'ready') {
      this.status = 'playing';
      this.releaseStuckBalls();
      this.emitSnapshot(true);
    } else if (this.status === 'playing') {
      this.releaseStuckBalls();
    } else if (this.status === 'paused') {
      this.status = 'playing';
      this.emitSnapshot(true);
    } else if (this.status === 'stage_clear') {
      if (this.stageIndex + 1 < LEVELS.length) {
        this.loadStage(this.stageIndex + 1, false);
        this.status = 'playing';
        this.releaseStuckBalls();
      } else {
        this.status = 'victory';
      }
      this.emitSnapshot(true);
    } else if (this.status === 'gameover' || this.status === 'victory') {
      this.restartGame(0);
    }
  }

  public togglePause() {
    if (this.status === 'playing') {
      this.status = 'paused';
      this.emitSnapshot(true);
    } else if (this.status === 'paused') {
      this.status = 'playing';
      this.emitSnapshot(true);
    }
  }

  public selectStage(idx: number) {
    this.sfx.unlock();
    this.restartGame(Math.max(0, Math.min(LEVELS.length - 1, idx)));
  }

  public restartGame(startStage = 0) {
    this.score = 0;
    this.lives = 3;
    this.combo = 0;
    this.maxCombo = 0;
    this.activeTimers.clear();
    this.paddleW = BASE_PADDLE_W;
    this.loadStage(startStage, true);
    this.status = 'ready';
    this.emitSnapshot(true);
  }

  private loadStage(idx: number, resetScoreState: boolean) {
    this.stageIndex = idx;
    const def = LEVELS[idx];
    this.bricks = [];
    this.powerUps = [];
    this.particles = [];
    this.texts = [];
    this.combo = 0;
    if (resetScoreState) this.activeTimers.clear();

    const rows = def.grid.length;
    const cols = def.grid[0].length;
    const padX = 36;
    const topY = 58;
    const gap = 6;
    const bw = (LOGICAL_W - padX * 2 - gap * (cols - 1)) / cols;
    const bh = 22;
    let id = 1;

    for (let r = 0; r < rows; r++) {
      const row = def.grid[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === '.') continue;
        let kind: BrickKind = 'standard';
        let hp = 1;
        let color = def.palette[r % def.palette.length];
        if (ch === '2') hp = 2;
        else if (ch === '3') hp = 3;
        else if (ch === '4') hp = 4;
        else if (ch === 'a') { kind = 'armored'; hp = 3; color = '#94a3b8'; }
        else if (ch === 't') { kind = 'tnt'; hp = 1; color = '#ef4444'; }
        else if (ch === 's') { kind = 'steel'; hp = 999; color = '#475569'; }
        else if (ch === 'm') { kind = 'moving'; hp = 2; color = '#14b8a6'; }
        else if (ch === '?') { kind = 'mystery'; hp = 1; color = '#f59e0b'; }
        const x = padX + c * (bw + gap);
        const y = topY + r * (bh + gap);
        this.bricks.push({
          id: id++, x, y, w: bw, h: bh, kind, hp, maxHp: hp, color, alive: true,
          vx: kind === 'moving' ? (r % 2 === 0 ? 78 : -78) : 0,
          minX: 20, maxX: LOGICAL_W - bw - 20, hitFlash: 0,
        });
      }
    }
    this.paddleX = (LOGICAL_W - this.paddleW) / 2;
    this.paddleTargetX = this.paddleX;
    this.resetBall();
    if (idx >= 4) this.unlock('stage_5');
    if (idx >= 9) this.unlock('stage_10');
  }

  private resetBall() {
    this.balls = [{
      x: this.paddleX + this.paddleW / 2,
      y: PADDLE_Y - 10,
      vx: BALL_SPEED * 0.65,
      vy: -BALL_SPEED * 0.85,
      r: 7,
      stuck: true,
      stuckOffset: 0,
      trail: [],
    }];
  }

  private releaseStuckBalls() {
    for (const b of this.balls) {
      if (b.stuck) {
        b.stuck = false;
        const spread = (b.stuckOffset / Math.max(1, this.paddleW / 2)) * 0.7;
        const angle = -Math.PI / 2 + spread + (Math.random() - 0.5) * 0.2;
        b.vx = Math.cos(angle) * BALL_SPEED;
        b.vy = Math.sin(angle) * BALL_SPEED;
      }
    }
  }

  private unlock(id: string) {
    if (!this.unlocked.has(id)) {
      this.unlocked.add(id);
      this.texts.push({ x: LOGICAL_W / 2, y: 38, vy: -18, text: '成就解锁!', color: '#facc15', life: 1.4, maxLife: 1.4 });
    }
  }

  private spawnParticles(x: number, y: number, color: string, count = 10) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 190;
      this.particles.push({
        x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        life: 0.35 + Math.random() * 0.3, maxLife: 0.65, size: 2.5 + Math.random() * 3.5, color,
      });
    }
  }

  private addScore(points: number, x: number, y: number, color = '#f8fafc') {
    const mult = 1 + Math.floor(this.combo / 4) * 0.25;
    const total = Math.round(points * mult);
    this.score += total;
    if (this.score > this.bestScore) this.bestScore = this.score;
    if (this.score >= 5000) this.unlock('score_5k');
    if (this.score >= 15000) this.unlock('score_15k');
    this.texts.push({ x, y, vy: -42, text: `+${total}`, color, life: 0.75, maxLife: 0.75 });
  }

  private update(dt: number) {
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.hitstop > 0) { this.hitstop = Math.max(0, this.hitstop - dt); return; }

    for (const p of this.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt; }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const t of this.texts) { t.y += t.vy * dt; t.life -= dt; }
    this.texts = this.texts.filter((t) => t.life > 0);

    const moveSpd = 560;
    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) this.paddleTargetX = Math.max(0, this.paddleTargetX - moveSpd * dt);
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) this.paddleTargetX = Math.min(LOGICAL_W - this.paddleW, this.paddleTargetX + moveSpd * dt);
    this.paddleX += (this.paddleTargetX - this.paddleX) * Math.min(1, dt * 18);

    if (this.status !== 'playing' && this.status !== 'ready') return;

    for (const [k, v] of this.activeTimers.entries()) {
      if (v - dt <= 0) this.activeTimers.delete(k);
      else this.activeTimers.set(k, v - dt);
    }
    const targetW = this.activeTimers.has('wide') ? BASE_PADDLE_W * 1.48 : BASE_PADDLE_W;
    this.paddleW += (targetW - this.paddleW) * Math.min(1, dt * 8);
    this.paddleX = Math.max(0, Math.min(LOGICAL_W - this.paddleW, this.paddleX));

    for (const b of this.bricks) {
      if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt * 5);
      if (b.alive && b.kind === 'moving' && b.vx) {
        b.x += b.vx * dt;
        if (b.x <= (b.minX ?? 20)) { b.x = b.minX ?? 20; b.vx = Math.abs(b.vx); }
        else if (b.x >= (b.maxX ?? LOGICAL_W - b.w - 20)) { b.x = b.maxX ?? LOGICAL_W - b.w - 20; b.vx = -Math.abs(b.vx); }
      }
    }

    const speedFactor = this.activeTimers.has('slow') ? 0.65 : 1;
    const pierce = this.activeTimers.has('pierce');
    const magnet = this.activeTimers.has('magnet');
    const shield = this.activeTimers.has('shield');

    for (const ball of this.balls) {
      if (ball.stuck) {
        ball.x = this.paddleX + this.paddleW / 2 + ball.stuckOffset;
        ball.y = PADDLE_Y - ball.r - 1;
        continue;
      }

      ball.x += ball.vx * speedFactor * dt;
      ball.y += ball.vy * speedFactor * dt;
      ball.trail.push({ x: ball.x, y: ball.y });
      if (ball.trail.length > 9) ball.trail.shift();

      if (ball.x - ball.r < 0) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); this.sfx.wallHit(); }
      else if (ball.x + ball.r > LOGICAL_W) { ball.x = LOGICAL_W - ball.r; ball.vx = -Math.abs(ball.vx); this.sfx.wallHit(); }
      if (ball.y - ball.r < 0) { ball.y = ball.r; ball.vy = Math.abs(ball.vy); this.sfx.wallHit(); }

      if (shield && ball.y + ball.r >= LOGICAL_H - 12 && ball.vy > 0) {
        ball.y = LOGICAL_H - 12 - ball.r;
        ball.vy = -Math.abs(ball.vy);
        this.spawnParticles(ball.x, LOGICAL_H - 12, '#2dd4bf', 8);
        this.sfx.wallHit();
      }

      if (ball.vy > 0 && ball.y + ball.r >= PADDLE_Y && ball.y - ball.r <= PADDLE_Y + PADDLE_H && ball.x >= this.paddleX - ball.r && ball.x <= this.paddleX + this.paddleW + ball.r) {
        this.combo = 0;
        const rel = (ball.x - (this.paddleX + this.paddleW / 2)) / (this.paddleW / 2);
        const angle = rel * 1.12;
        const mag = Math.max(BALL_SPEED, Math.hypot(ball.vx, ball.vy));
        ball.y = PADDLE_Y - ball.r - 0.5;
        if (magnet) {
          ball.stuck = true;
          ball.stuckOffset = Math.max(-this.paddleW / 2 + 10, Math.min(this.paddleW / 2 - 10, ball.x - (this.paddleX + this.paddleW / 2)));
        } else {
          ball.vx = Math.sin(angle) * mag;
          ball.vy = -Math.cos(angle) * mag;
        }
        this.sfx.paddleHit();
      }

      for (const brick of this.bricks) {
        if (!brick.alive) continue;
        if (ball.x + ball.r > brick.x && ball.x - ball.r < brick.x + brick.w && ball.y + ball.r > brick.y && ball.y - ball.r < brick.y + brick.h) {
          if (!pierce || brick.kind === 'steel') {
            const overlapL = ball.x + ball.r - brick.x;
            const overlapR = brick.x + brick.w - (ball.x - ball.r);
            const overlapT = ball.y + ball.r - brick.y;
            const overlapB = brick.y + brick.h - (ball.y - ball.r);
            if (Math.min(overlapL, overlapR) < Math.min(overlapT, overlapB)) ball.vx = -ball.vx;
            else ball.vy = -ball.vy;
          }
          this.hitBrick(brick);
          if (!pierce) break;
        }
      }
    }

    for (const pu of this.powerUps) {
      pu.y += pu.vy * dt;
      if (pu.y + pu.r >= PADDLE_Y && pu.y - pu.r <= PADDLE_Y + PADDLE_H && pu.x >= this.paddleX && pu.x <= this.paddleX + this.paddleW) {
        this.applyPowerUp(pu.kind);
        pu.y = LOGICAL_H + 50;
      }
    }
    this.powerUps = this.powerUps.filter((p) => p.y < LOGICAL_H + 24);

    this.balls = this.balls.filter((b) => b.y - b.r < LOGICAL_H + 10);
    if (this.balls.length === 0 && this.status === 'playing') {
      this.lives -= 1;
      this.combo = 0;
      this.sfx.loseLife();
      if (this.lives <= 0) {
        this.status = 'gameover';
        this.onSaveRun?.(this.score, this.stageIndex + 1, this.maxCombo);
      } else {
        this.resetBall();
      }
      this.emitSnapshot(true);
    }

    const destructibleLeft = this.bricks.filter((b) => b.alive && b.kind !== 'steel').length;
    if (destructibleLeft === 0 && this.status === 'playing') {
      this.unlock('first_clear');
      this.sfx.stageClear();
      this.addScore(500 + this.stageIndex * 100, LOGICAL_W / 2, LOGICAL_H / 2, '#facc15');
      if (this.stageIndex + 1 >= LEVELS.length) {
        this.unlock('all_clear');
        this.status = 'victory';
        this.onSaveRun?.(this.score, this.stageIndex + 1, this.maxCombo);
      } else {
        this.status = 'stage_clear';
      }
      this.emitSnapshot(true);
    }
  }

  private hitBrick(brick: Brick) {
    if (brick.kind === 'steel') { brick.hitFlash = 1; this.sfx.wallHit(); return; }
    brick.hp -= 1;
    brick.hitFlash = 1;
    this.combo += 1;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;
    if (this.combo >= 10) this.unlock('combo_10');
    if (this.combo >= 25) this.unlock('combo_25');

    if (brick.hp <= 0) {
      brick.alive = false;
      this.spawnParticles(brick.x + brick.w / 2, brick.y + brick.h / 2, brick.color, 12);
      this.addScore(brick.kind === 'armored' ? 120 : 60, brick.x + brick.w / 2, brick.y, brick.color);
      this.sfx.brickHit(this.combo, true);

      if (brick.kind === 'tnt') {
        this.triggerExplosion(brick);
      } else if (brick.kind === 'mystery' || Math.random() < 0.14) {
        const kind = POWER_KEYS[Math.floor(Math.random() * POWER_KEYS.length)];
        this.powerUps.push({ x: brick.x + brick.w / 2, y: brick.y + brick.h / 2, vy: 145, kind, r: 12 });
      }
    } else {
      this.spawnParticles(brick.x + brick.w / 2, brick.y + brick.h / 2, brick.color, 5);
      this.sfx.brickHit(this.combo, false);
    }
  }

  private triggerExplosion(center: Brick) {
    this.unlock('tnt_chain');
    this.sfx.explode();
    this.shakeTimer = 0.25;
    this.shakeAmp = 6;
    this.hitstop = 0.03;
    const cx = center.x + center.w / 2;
    const cy = center.y + center.h / 2;
    this.spawnParticles(cx, cy, '#fb923c', 26);

    for (const b of this.bricks) {
      if (!b.alive || b.id === center.id || b.kind === 'steel') continue;
      if (Math.hypot(b.x + b.w / 2 - cx, b.y + b.h / 2 - cy) < 115) {
        b.hp = 0; b.alive = false;
        this.spawnParticles(b.x + b.w / 2, b.y + b.h / 2, b.color, 9);
        this.addScore(90, b.x + b.w / 2, b.y, '#fb923c');
        if (b.kind === 'tnt') this.triggerExplosion(b);
      }
    }
  }

  private applyPowerUp(kind: PowerUpKind) {
    this.sfx.powerUp();
    this.powerUpsCollected += 1;
    if (this.powerUpsCollected >= 15) this.unlock('power_collector');
    const meta = POWER_UP_META[kind];
    this.texts.push({ x: this.paddleX + this.paddleW / 2, y: PADDLE_Y - 18, vy: -36, text: meta.label, color: meta.color, life: 1.0, maxLife: 1.0 });
    if (kind === 'multi') {
      const base = this.balls[0] ?? { x: this.paddleX + this.paddleW / 2, y: PADDLE_Y - 12, vx: BALL_SPEED * 0.4, vy: -BALL_SPEED * 0.9, r: 7 };
      [-0.35, 0.35].forEach((offset) => {
        const angle = Math.atan2(base.vy, base.vx) + offset;
        this.balls.push({ x: base.x, y: base.y, vx: Math.cos(angle) * BALL_SPEED, vy: Math.sin(angle) * BALL_SPEED, r: 7, stuck: false, stuckOffset: 0, trail: [] });
      });
    } else {
      this.activeTimers.set(kind, meta.durationSec);
    }
  }

  private render() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shakeTimer > 0) ctx.translate((Math.random() - 0.5) * this.shakeAmp * 2, (Math.random() - 0.5) * this.shakeAmp * 2);

    const bg = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    bg.addColorStop(0, '#0f172a');
    bg.addColorStop(1, '#1e293b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < LOGICAL_W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, LOGICAL_H); ctx.stroke(); }

    if (this.activeTimers.has('shield')) {
      ctx.strokeStyle = '#2dd4bf'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, LOGICAL_H - 10); ctx.lineTo(LOGICAL_W, LOGICAL_H - 10); ctx.stroke();
    }

    for (const b of this.bricks) {
      if (!b.alive) continue;
      ctx.fillStyle = b.hitFlash > 0 ? '#ffffff' : b.color;
      ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 5); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1; ctx.stroke();
      if (b.kind === 'tnt') { ctx.fillStyle = '#fef2f2'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('TNT', b.x + b.w / 2, b.y + 15); }
      else if (b.kind === 'mystery') { ctx.fillStyle = '#1e1b4b'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('?', b.x + b.w / 2, b.y + 15); }
      else if (b.kind === 'steel') { ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(b.x + 6, b.y + 6, b.w - 12, b.h - 12); }
      else if (b.hp > 1) { ctx.fillStyle = 'rgba(15,23,42,0.55)'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(String(b.hp), b.x + b.w / 2, b.y + 15); }
    }

    for (const pu of this.powerUps) {
      const meta = POWER_UP_META[pu.kind];
      ctx.fillStyle = meta.color; ctx.beginPath(); ctx.arc(pu.x, pu.y, pu.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(meta.short, pu.x, pu.y + 4);
    }

    const grad = ctx.createLinearGradient(this.paddleX, 0, this.paddleX + this.paddleW, 0);
    grad.addColorStop(0, this.activeTimers.has('magnet') ? '#fb7185' : '#38bdf8');
    grad.addColorStop(1, this.activeTimers.has('wide') ? '#34d399' : '#818cf8');
    ctx.fillStyle = grad; ctx.beginPath(); ctx.roundRect(this.paddleX, PADDLE_Y, this.paddleW, PADDLE_H, 7); ctx.fill();

    const isPierce = this.activeTimers.has('pierce');
    for (const ball of this.balls) {
      for (let i = 0; i < ball.trail.length; i++) {
        const pt = ball.trail[i];
        ctx.fillStyle = isPierce ? `rgba(245, 158, 11, ${(i / ball.trail.length) * 0.35})` : `rgba(248, 250, 252, ${(i / ball.trail.length) * 0.25})`;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, ball.r * (0.4 + (i / ball.trail.length) * 0.5), 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = isPierce ? '#fbbf24' : '#f8fafc'; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
    }

    for (const p of this.particles) { ctx.globalAlpha = Math.max(0, p.life / p.maxLife); ctx.fillStyle = p.color; ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    for (const t of this.texts) { ctx.globalAlpha = Math.max(0, t.life / t.maxLife); ctx.fillStyle = t.color; ctx.font = 'bold 14px sans-serif'; ctx.fillText(t.text, t.x, t.y); }
    ctx.globalAlpha = 1;

    if (this.status !== 'playing') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.58)'; ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center'; ctx.font = 'bold 28px sans-serif';
      const title = this.status === 'ready' ? `第 ${this.stageIndex + 1} 关 · ${LEVELS[this.stageIndex].name}` : this.status === 'paused' ? '游戏已暂停' : this.status === 'stage_clear' ? '关卡完成' : this.status === 'victory' ? '全 15 关通关!' : '游戏结束';
      ctx.fillText(title, LOGICAL_W / 2, LOGICAL_H / 2 - 14);
      ctx.fillStyle = '#cbd5e1'; ctx.font = '15px sans-serif';
      const sub = this.status === 'ready' ? '点击画布或按空格键发射光球' : this.status === 'stage_clear' ? '点击画布或按空格键进入下一关' : this.status === 'paused' ? '点击继续按钮或按空格键恢复' : '点击画布或按空格键重新挑战';
      ctx.fillText(sub, LOGICAL_W / 2, LOGICAL_H / 2 + 20);
    }
    ctx.restore();
  }

  private emitSnapshot(_force: boolean) {
    const activePowerUps: GameSnapshot['activePowerUps'] = [];
    for (const [k, remain] of this.activeTimers.entries()) {
      activePowerUps.push({ kind: k, remain, total: POWER_UP_META[k].durationSec });
    }
    this.onSnapshot({
      status: this.status, score: this.score, bestScore: this.bestScore, lives: this.lives,
      stageIndex: this.stageIndex, stageName: LEVELS[this.stageIndex].name, combo: this.combo,
      maxCombo: this.maxCombo, bricksLeft: this.bricks.filter((b) => b.alive && b.kind !== 'steel').length,
      activePowerUps, unlockedAchievements: Array.from(this.unlocked), powerUpsCollected: this.powerUpsCollected,
    });
  }
}
