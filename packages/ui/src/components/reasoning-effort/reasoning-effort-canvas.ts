/**
 * ReasoningEffort 60fps Canvas 仪器渲染器：
 * 为 spectrum（24 段谐波声学均衡器）、orbit（引力星轨与拖尾卫星）和 matrix（20×5 OLED 流光点阵）
 * 提供单帧同步、丝滑弹簧插值的高帧率绘制。
 */
import { ORBIT_SHELL_RADII, rgbCss, sampleEffortRgb } from "./reasoning-effort-core-spring.js";

const fillRoundedBar = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) => {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, rr);
  ctx.fill();
};

export const paintSpectrumCanvas = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pos: number,
  count: number,
  time: number,
  reduced: boolean,
) => {
  ctx.clearRect(0, 0, w, h);
  const bars = 24;
  const padX = 12;
  const gap = 5;
  const barW = (w - padX * 2 - gap * (bars - 1)) / bars;
  const fillRatio = (pos + 1) / Math.max(1, count);
  const maxBarIdx = fillRatio * bars;
  const activeRgb = sampleEffortRgb(pos, count);

  for (let i = 0; i < bars; i += 1) {
    const t = i / (bars - 1);
    const lit = Math.max(0, Math.min(1, maxBarIdx - i));
    const wave = reduced ? 0 : Math.sin(time * (2.6 + pos * 0.9) - i * 0.42) * 0.12;
    const harmonic = 0.24 + t * 0.68 + wave * lit;
    const barH = Math.max(
      8,
      (h - 14) * Math.min(1, Math.max(0.14, lit > 0.05 ? harmonic : 0.16 + t * 0.24)),
    );
    const x = padX + i * (barW + gap);
    const y = h - 4 - barH;
    const colRgb = sampleEffortRgb(t * 3);

    if (lit > 0.04) {
      const grad = ctx.createLinearGradient(0, h, 0, y);
      grad.addColorStop(0, rgbCss(colRgb, 0.32 * lit));
      grad.addColorStop(0.55, rgbCss(colRgb, 0.85 * lit));
      grad.addColorStop(1, rgbCss(activeRgb, lit));
      ctx.fillStyle = grad;
      fillRoundedBar(ctx, x, y, barW, barH, barW / 2);
      ctx.fillStyle = `rgba(255,255,255,${(0.75 * lit).toFixed(2)})`;
      fillRoundedBar(ctx, x, Math.max(2, y - 3.5), barW, 2.2, 1.1);
    } else {
      ctx.fillStyle = "rgba(255,255,255,0.1)";
      fillRoundedBar(ctx, x, y, barW, barH, barW / 2);
    }
  }
};

const drawOrbitSatellite = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  angle: number,
  rgb: [number, number, number],
  emphasis: number,
) => {
  const trailLen = 0.85 + emphasis * 0.7;
  for (let s = 14; s >= 1; s -= 1) {
    const a = angle - (s / 14) * trailLen;
    const alpha = (1 - s / 15) * (0.28 + emphasis * 0.42);
    ctx.beginPath();
    ctx.arc(
      cx + Math.cos(a) * radius,
      cy + Math.sin(a) * radius,
      1.4 + (1 - s / 14) * 1.8,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = rgbCss(rgb, alpha);
    ctx.fill();
  }
  const sx = cx + Math.cos(angle) * radius;
  const sy = cy + Math.sin(angle) * radius;
  const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, 12 + emphasis * 6);
  glow.addColorStop(0, rgbCss(rgb, 0.95));
  glow.addColorStop(0.45, rgbCss(rgb, 0.32));
  glow.addColorStop(1, rgbCss(rgb, 0));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sx, sy, 12 + emphasis * 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(sx, sy, 2.6 + emphasis * 1.1, 0, Math.PI * 2);
  ctx.fill();
};

export const paintOrbitCanvas = (
  ctx: CanvasRenderingContext2D,
  size: number,
  pos: number,
  time: number,
  reduced: boolean,
) => {
  ctx.clearRect(0, 0, size, size);
  const cx = size / 2;
  const cy = size / 2;
  const rgb = sampleEffortRgb(pos);
  const coronaR = 24 + pos * 11;
  const coreGlow = ctx.createRadialGradient(cx, cy, 2, cx, cy, coronaR);
  coreGlow.addColorStop(0, rgbCss(rgb, 0.78));
  coreGlow.addColorStop(0.45, rgbCss(rgb, 0.22));
  coreGlow.addColorStop(1, rgbCss(rgb, 0));
  ctx.fillStyle = coreGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, coronaR, 0, Math.PI * 2);
  ctx.fill();

  ORBIT_SHELL_RADII.forEach((r, idx) => {
    const dist = Math.abs(pos - idx);
    const activeGlow = Math.max(0, 1 - dist);
    const engaged = idx <= pos + 0.15;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.lineWidth = 1 + activeGlow * 1.25;
    ctx.strokeStyle =
      activeGlow > 0.08
        ? rgbCss(rgb, 0.35 + activeGlow * 0.6)
        : engaged
          ? rgbCss(rgb, 0.28)
          : "rgba(255,255,255,0.1)";
    ctx.stroke();

    if (engaged) {
      const speed = (1.35 - idx * 0.22) * (idx % 2 === 0 ? 1 : -1);
      const angle = (reduced ? 0 : time * speed) + idx * 1.65 - Math.PI / 2;
      drawOrbitSatellite(ctx, cx, cy, r, angle, sampleEffortRgb(idx), activeGlow);
    }
  });

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(cx, cy, 4.5 + pos * 0.5, 0, Math.PI * 2);
  ctx.fill();
};

const drawMatrixDot = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rowLit: number,
  shimmer: number,
  dotRgb: [number, number, number],
  activeRgb: [number, number, number],
) => {
  ctx.beginPath();
  ctx.arc(x, y, rowLit > 0.15 ? 2.8 + shimmer * 1.1 : 2.1, 0, Math.PI * 2);
  if (rowLit <= 0.08) {
    ctx.fillStyle = "rgba(255,255,255,0.1)";
    ctx.fill();
    return;
  }
  ctx.fillStyle = rgbCss(
    shimmer > 0.18 ? activeRgb : dotRgb,
    Math.min(1, 0.35 + rowLit * 0.65 + shimmer),
  );
  ctx.fill();
  if (rowLit > 0.65) {
    ctx.beginPath();
    ctx.arc(x, y, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = rgbCss(dotRgb, 0.18 * rowLit);
    ctx.fill();
  }
};

export const paintMatrixCanvas = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pos: number,
  count: number,
  time: number,
  reduced: boolean,
) => {
  ctx.clearRect(0, 0, w, h);
  const cols = 20;
  const rows = 5;
  const padX = 12;
  const padY = 10;
  const stepX = (w - padX * 2) / (cols - 1);
  const stepY = (h - padY * 2) / (rows - 1);
  const reachCol = ((pos + 1) / Math.max(1, count)) * cols;
  const sweep = reduced ? -10 : ((time * 12) % (cols + 8)) - 4;
  const activeRgb = sampleEffortRgb(pos, count);

  for (let c = 0; c < cols; c += 1) {
    const colProgress = c / (cols - 1);
    const engaged = Math.max(0, Math.min(1, reachCol - c));
    const waveOffset = reduced ? 0 : Math.sin(time * 3.1 - c * 0.35) * 0.45 * engaged;
    const heightRows = 1.15 + colProgress * 3.85 + waveOffset;
    const dotRgb = sampleEffortRgb(colProgress * 3);

    for (let r = 0; r < rows; r += 1) {
      const fromBottom = rows - 1 - r;
      const rowLit = Math.max(0, Math.min(1, heightRows - fromBottom)) * engaged;
      const shimmer = Math.max(0, 1 - Math.abs(c - sweep) * 0.42) * 0.38 * rowLit;
      drawMatrixDot(ctx, padX + c * stepX, padY + r * stepY, rowLit, shimmer, dotRgb, activeRgb);
    }
  }
};
