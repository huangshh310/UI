/**
 * ThinkingOrb 的 Canvas 2D 降级流体渲染器：
 * 当运行环境不支持 WebGL 时，使用柔和的多层液态云雾径向渐变绘制同风格通透球体。
 */
import { rgbUnitToCss, type OrbFluidConfig } from "./thinking-orb-config.js";

const drawCloudLayer = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rgb: readonly [number, number, number],
  alpha: number,
) => {
  const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
  grad.addColorStop(0, rgbUnitToCss(rgb, alpha));
  grad.addColorStop(0.55, rgbUnitToCss(rgb, alpha * 0.35));
  grad.addColorStop(1, rgbUnitToCss(rgb, 0));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
};

const drawBaseSphere = (
  ctx: CanvasRenderingContext2D,
  c: number,
  r: number,
  cfg: OrbFluidConfig,
) => {
  const base = ctx.createRadialGradient(
    c - r * 0.28,
    c - r * 0.36,
    r * 0.08,
    c,
    c + r * 0.1,
    r * 1.12,
  );
  base.addColorStop(0, rgbUnitToCss(cfg.lightRgb, 0.96));
  base.addColorStop(0.45, rgbUnitToCss(cfg.midRgb, 0.95));
  base.addColorStop(1, rgbUnitToCss(cfg.deepRgb, 0.98));
  ctx.fillStyle = base;
  ctx.fillRect(c - r, c - r, r * 2, r * 2);
};

const drawGlassHighlights = (
  ctx: CanvasRenderingContext2D,
  c: number,
  r: number,
  cfg: OrbFluidConfig,
) => {
  const spec = ctx.createRadialGradient(
    c - r * 0.32,
    c - r * 0.38,
    0,
    c - r * 0.28,
    c - r * 0.34,
    r * 0.62,
  );
  spec.addColorStop(0, "rgba(255, 255, 255, 0.62)");
  spec.addColorStop(0.5, rgbUnitToCss(cfg.lightRgb, 0.18));
  spec.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = spec;
  ctx.beginPath();
  ctx.arc(c, c, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(c, c, r - 0.6, 0, Math.PI * 2);
  ctx.lineWidth = Math.max(r * 0.025, 0.8);
  ctx.strokeStyle = rgbUnitToCss(cfg.lightRgb, 0.48 * cfg.rimGlow);
  ctx.stroke();
};

/** 渲染单帧 Canvas 2D 液态云雾球（WebGL 不可用时的平滑降级） */
export const renderOrbFallback2dFrame = (
  ctx: CanvasRenderingContext2D,
  opts: { cfg: OrbFluidConfig; size: number; time: number; isDark: boolean },
) => {
  const { cfg, size, time, isDark } = opts;
  const c = size / 2;
  const breath = 1 + Math.sin(time * cfg.pulseFreq * 2.2) * cfg.pulseAmp;
  const r = size * 0.42 * breath;

  ctx.clearRect(0, 0, size, size);
  drawCloudLayer(ctx, c, c + r * 0.06, r * 1.18, cfg.midRgb, isDark ? 0.3 : 0.2);

  ctx.save();
  ctx.beginPath();
  ctx.arc(c, c, r, 0, Math.PI * 2);
  ctx.clip();

  drawBaseSphere(ctx, c, r, cfg);

  const driftA = time * 0.55;
  const driftB = -time * 0.42 + 2.1;
  drawCloudLayer(
    ctx,
    c + Math.cos(driftA) * r * 0.32,
    c + Math.sin(driftA * 0.85) * r * 0.28,
    r * 0.82,
    cfg.lightRgb,
    0.66,
  );
  drawCloudLayer(
    ctx,
    c + Math.cos(driftB) * r * 0.34,
    c + Math.sin(driftB * 0.9) * r * 0.3,
    r * 0.78,
    cfg.deepRgb,
    0.42,
  );
  drawCloudLayer(
    ctx,
    c - Math.sin(driftA * 0.7) * r * 0.25,
    c + Math.cos(driftB * 0.8) * r * 0.25,
    r * 0.72,
    cfg.midRgb,
    0.48,
  );

  drawGlassHighlights(ctx, c, r, cfg);
  ctx.restore();
};
