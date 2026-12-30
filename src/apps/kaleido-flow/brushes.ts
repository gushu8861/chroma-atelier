export type BrushKind = 'ink' | 'neon' | 'ribbon' | 'splatter' | 'stamp';

export interface BrushMeta {
  id: BrushKind;
  name: string;
  desc: string;
}

export const BRUSHES: BrushMeta[] = [
  { id: 'ink', name: '宣墨', desc: '柔和渐变笔锋' },
  { id: 'neon', name: '流光', desc: '高饱和霓虹辉光' },
  { id: 'ribbon', name: '丝带', desc: '多股并行织带' },
  { id: 'splatter', name: '泼彩', desc: '随机墨点飞溅' },
  { id: 'stamp', name: '几何印', desc: '菱形与星芒印记' },
];

export function drawStrokeSegment(
  ctx: CanvasRenderingContext2D,
  kind: BrushKind,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string,
  size: number
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (kind === 'ink') {
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = size;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  } else if (kind === 'neon') {
    ctx.shadowColor = color;
    ctx.shadowBlur = size * 3.2;
    ctx.lineWidth = Math.max(1.2, size * 0.7);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  } else if (kind === 'ribbon') {
    ctx.globalAlpha = 0.52;
    ctx.lineWidth = Math.max(1, size * 0.45);
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = (-dy / len) * (size * 1.4);
    const ny = (dx / len) * (size * 1.4);
    [-1, 0, 1].forEach((offset) => {
      ctx.beginPath();
      ctx.moveTo(x0 + nx * offset, y0 + ny * offset);
      ctx.lineTo(x1 + nx * offset, y1 + ny * offset);
      ctx.stroke();
    });
  } else if (kind === 'splatter') {
    ctx.globalAlpha = 0.65;
    const drops = Math.max(2, Math.round(size * 0.9));
    for (let i = 0; i < drops; i++) {
      ctx.beginPath();
      ctx.arc(x1 + (Math.random() - 0.5) * size * 4, y1 + (Math.random() - 0.5) * size * 4, Math.random() * size * 0.75 + 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'stamp') {
    ctx.globalAlpha = 0.78;
    const r = size * 1.4;
    ctx.translate(x1, y1);
    ctx.rotate(Math.atan2(y1 - y0, x1 - x0));
    ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.65, 0); ctx.lineTo(0, r); ctx.lineTo(-r * 0.65, 0); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
