/**
 * ModelSelector 推理深度滑块 Canvas 渲染器：
 * 连续插值蓝→星尘紫渐变、流动星云高光、微闪烁星尘粒子与分段刻度点。
 */

import type { EffortLevelOption, ReasoningEffort } from "./model-selector.types.js";

export const DEFAULT_EFFORT_LEVELS: EffortLevelOption[] = [
  { value: "fast", label: "快速" },
  { value: "balanced", label: "均衡" },
  { value: "deep", label: "深度" },
  { value: "xhigh", label: "超高" },
  { value: "max", label: "极致", accent: "violet" },
];

export const EFFORT_LABELS: Record<ReasoningEffort, string> = {
  fast: "快速",
  balanced: "均衡",
  deep: "深度",
  xhigh: "超高",
  max: "极致",
};

export const computeEffortMeta = (
  levels: EffortLevelOption[],
  value: ReasoningEffort,
  recommended: ReasoningEffort,
) => {
  const activeIdx = Math.max(
    0,
    levels.findIndex((item) => item.value === value),
  );
  const current = levels[activeIdx] ?? levels[0]!;
  const maxStep = Math.max(1, levels.length - 1);
  const ratio = levels.length <= 1 ? 0 : activeIdx / maxStep;
  const recIdx = levels.findIndex((item) => item.value === recommended);
  const recRatio = recIdx >= 0 && levels.length > 1 ? recIdx / maxStep : -1;
  return { activeIdx, current, ratio, recRatio, isViolet: current.accent === "violet" };
};

interface SparkleSpec {
  x: number;
  y: number;
  r: number;
  p: number;
}

const SPARKLES: SparkleSpec[] = [
  { x: 0.32, y: 0.3, r: 0.95, p: 0.2 },
  { x: 0.44, y: 0.68, r: 1.25, p: 1.1 },
  { x: 0.55, y: 0.26, r: 1.05, p: 2.0 },
  { x: 0.66, y: 0.62, r: 1.35, p: 2.9 },
  { x: 0.75, y: 0.34, r: 1.1, p: 3.8 },
  { x: 0.84, y: 0.66, r: 1.4, p: 4.7 },
  { x: 0.91, y: 0.32, r: 1.0, p: 5.5 },
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const mixRgba = (
  a: [number, number, number, number],
  b: [number, number, number, number],
  t: number,
) =>
  `rgba(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(
    lerp(a[2], b[2], t),
  )},${lerp(a[3], b[3], t).toFixed(3)})`;

const drawGradientFill = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  fillW: number,
  violetMix: number,
  time: number,
) => {
  const grad = ctx.createLinearGradient(0, 0, Math.max(40, fillW), 0);
  grad.addColorStop(0, mixRgba([59, 130, 246, 0.08], [99, 102, 241, 0.14], violetMix));
  grad.addColorStop(0.38, mixRgba([96, 165, 250, 0.46], [129, 140, 248, 0.66], violetMix));
  grad.addColorStop(0.74, mixRgba([59, 130, 246, 0.76], [147, 51, 234, 0.86], violetMix));
  grad.addColorStop(1, mixRgba([37, 99, 235, 0.92], [168, 85, 247, 0.98], violetMix));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, fillW, h);

  // 顶部柔和微光流带，增强液态光轨质感
  const sheenX = ((time * 42) % (w + 90)) - 45;
  const sheen = ctx.createLinearGradient(sheenX - 36, 0, sheenX + 36, 0);
  sheen.addColorStop(0, "rgba(255,255,255,0)");
  sheen.addColorStop(0.5, `rgba(255,255,255,${(0.16 + violetMix * 0.14).toFixed(2)})`);
  sheen.addColorStop(1, "rgba(255,255,255,0)");
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, fillW, h);
  ctx.clip();
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, fillW, h);
  ctx.restore();
};

const drawTrackStops = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  stops: number,
  fillW: number,
) => {
  const pad = 16;
  for (let i = 0; i < stops; i += 1) {
    const t = stops <= 1 ? 0 : i / (stops - 1);
    const cx = pad + (w - pad * 2) * t;
    ctx.beginPath();
    ctx.arc(cx, h / 2, 1.5, 0, Math.PI * 2);
    ctx.fillStyle = cx < fillW - 14 ? "rgba(255,255,255,0.56)" : "rgba(130,138,154,0.42)";
    ctx.fill();
  }
};

export interface EffortSpringState {
  current: number;
  velocity: number;
  violet: number;
  targetRatio: number;
  targetViolet: number;
  dragging: boolean;
}

export const stepEffortSpring = (s: EffortSpringState, dt: number, reduced: boolean) => {
  if (reduced) {
    s.current = s.targetRatio;
    s.velocity = 0;
    s.violet = s.targetViolet;
    return true;
  }
  if (s.dragging) {
    s.current += (s.targetRatio - s.current) * Math.min(1, dt * 28);
    s.velocity = 0;
    s.violet += (s.targetViolet - s.violet) * Math.min(1, dt * 14);
    return false;
  }
  const accel = (s.targetRatio - s.current) * 320 - s.velocity * 26;
  s.velocity += accel * dt;
  s.current += s.velocity * dt;
  s.violet += (s.targetViolet - s.violet) * Math.min(1, dt * 12);
  return (
    Math.abs(s.targetRatio - s.current) < 0.0008 &&
    Math.abs(s.velocity) < 0.001 &&
    Math.abs(s.targetViolet - s.violet) < 0.005
  );
};

export const paintEffortVisual = (
  track: HTMLDivElement,
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  thumb: HTMLSpanElement | null,
  s: EffortSpringState,
  stops: number,
  now: number,
) => {
  const rect = track.getBoundingClientRect();
  const w = Math.max(160, Math.round(rect.width || 280));
  const h = Math.max(24, Math.round(rect.height || 30));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
    canvas.width = w * dpr;
    canvas.height = h * dpr;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawEffortTrackFrame(ctx, w, h, s.current, stops, s.violet, now / 1000);
  if (!thumb) return;
  const clamped = Math.max(0, Math.min(1, s.current));
  const tx = clamped * Math.max(0, w - 32) + 2;
  thumb.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0) scale(${s.dragging ? 0.94 : 1})`;
};

const isEffortActive = (
  active: boolean,
  reduced: boolean,
  s: EffortSpringState,
  settled: boolean,
) =>
  active &&
  !reduced &&
  (typeof document === "undefined" || !document.hidden) &&
  (s.dragging || !settled || s.violet > 0.05);

const observeTrackResize = (track: HTMLDivElement, onResize: () => void) => {
  if (typeof ResizeObserver !== "function") return null;
  const ro = new ResizeObserver(onResize);
  ro.observe(track);
  return ro;
};

export const startEffortVisualLoop = (
  track: HTMLDivElement,
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  thumbRef: { current: HTMLSpanElement | null },
  springRef: { current: EffortSpringState },
  stops: number,
) => {
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  let active = true;
  let raf = 0;
  let last = performance.now();
  const renderNow = (now: number) =>
    paintEffortVisual(track, canvas, ctx, thumbRef.current, springRef.current, stops, now);
  const stopRaf = () => {
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
  };
  const tick = (now: number) => {
    raf = 0;
    if (!active) return;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    const settled = stepEffortSpring(springRef.current, dt, reduced);
    renderNow(now);
    if (isEffortActive(active, reduced, springRef.current, settled))
      raf = requestAnimationFrame(tick);
  };
  const onVisibility = () => {
    if (document.hidden) return stopRaf();
    if (!raf && isEffortActive(active, reduced, springRef.current, false)) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };
  renderNow(last);
  if (isEffortActive(active, reduced, springRef.current, false)) raf = requestAnimationFrame(tick);
  document.addEventListener("visibilitychange", onVisibility);
  const ro = observeTrackResize(track, () => renderNow(performance.now()));
  return () => {
    active = false;
    stopRaf();
    document.removeEventListener("visibilitychange", onVisibility);
    ro?.disconnect();
  };
};

export const drawEffortTrackFrame = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  ratio: number,
  stops: number,
  violetMix: number,
  time: number,
) => {
  ctx.clearRect(0, 0, w, h);
  const clamped = Math.max(0, Math.min(1, ratio));
  const fillW = Math.max(28, (w - 32) * clamped + 32);

  drawGradientFill(ctx, w, h, fillW, violetMix, time);
  drawTrackStops(ctx, w, h, stops, fillW);

  if (violetMix <= 0.04) return;
  for (const s of SPARKLES) {
    const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 2.8 + s.p));
    const alpha = twinkle * violetMix;
    const sx = fillW * s.x;
    const sy = h * s.y + Math.sin(time * 1.4 + s.p) * 0.9;
    ctx.beginPath();
    ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
    ctx.fill();
  }
};
