/**
 * matt-reasoning-effort 60fps 阻尼弹簧与 Canvas/SVG 实时动画控制器。
 * 使用 ResizeObserver 缓存画布尺寸，并结合 IntersectionObserver 与 visibilitychange 自动暂停离屏动画。
 */
import {
  DIAL_ARC_LEN,
  DIAL_MIN_DEG,
  DIAL_SPAN_DEG,
  rgbCss,
  sampleEffortRgb,
  type ReasoningEffortVariant,
} from "./reasoning-effort-data.js";
import { paintMatrix, paintOrbit, paintSpectrum } from "./reasoning-effort-painters.js";

const reducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);

const prepCanvas = (canvas: HTMLCanvasElement, w: number, h: number) => {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
};

const applyDialFrame = (host: HTMLElement, pos: number, count: number): void => {
  const ratio = count <= 1 ? 0 : Math.max(0, Math.min(1, pos / (count - 1)));
  const deg = DIAL_MIN_DEG + ratio * DIAL_SPAN_DEG;
  const accent = sampleEffortRgb(pos, count);
  const needle = host.querySelector<HTMLElement>("[data-dial-needle]");
  if (needle) needle.style.transform = `rotate(${deg.toFixed(2)}deg)`;
  const arc = host.querySelector<SVGPathElement>("[data-dial-arc]");
  if (arc) {
    arc.setAttribute("stroke", rgbCss(accent));
    arc.setAttribute("stroke-dashoffset", (DIAL_ARC_LEN * (1 - ratio)).toFixed(2));
    arc.style.filter = `drop-shadow(0 0 6px ${rgbCss(accent, 0.72)})`;
  }
  const dot = host.querySelector<HTMLElement>("[data-dial-needle] > span");
  if (dot) {
    dot.style.backgroundColor = rgbCss(accent);
    dot.style.boxShadow = `0 0 10px ${rgbCss(accent, 0.9)}`;
  }
  host.querySelectorAll<SVGLineElement>("[data-dial-tick]").forEach((tick) => {
    const lit = Number(tick.dataset.dialTick) <= deg + 1;
    const major = tick.dataset.major === "true";
    tick.setAttribute("stroke", lit ? rgbCss(accent, major ? 1 : 0.75) : "rgba(255,255,255,0.2)");
  });
};

export class EffortMotionController {
  private pos = 1;
  private velocity = 0;
  private target = 1;
  private dragPos: number | null = null;
  private count = 4;
  private variant: ReasoningEffortVariant = "segmented";
  private raf = 0;
  private last = 0;
  private canvasW = 344;
  private canvasH = 84;
  private observedCanvas: HTMLCanvasElement | null = null;
  private ro: ResizeObserver | null = null;
  private io: IntersectionObserver | null = null;
  private visible = true;
  private visibilityBound = false;

  constructor(private readonly host: HTMLElement) {}

  update(variant: ReasoningEffortVariant, target: number, count: number, immediate = false): void {
    const variantChanged = this.variant !== variant;
    this.variant = variant;
    this.target = target;
    this.count = count;
    if (immediate || variantChanged) {
      this.pos = target;
      this.velocity = 0;
      this.dragPos = null;
      this.observeCanvas();
    }
    this.ensureRunning();
  }

  setDrag(pos: number | null): void {
    this.dragPos = pos;
    this.ensureRunning();
  }

  stop(): void {
    this.cancelRaf();
    this.ro?.disconnect();
    this.ro = null;
    this.io?.disconnect();
    this.io = null;
    this.observedCanvas = null;
    if (this.visibilityBound && typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", this.handleVisibility);
      this.visibilityBound = false;
    }
  }

  private cancelRaf(): void {
    if (this.raf) window.cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private readonly handleVisibility = (): void => {
    if (document.hidden || !this.visible) this.cancelRaf();
    else this.ensureRunning();
  };

  private bindVisibilityGuards(): void {
    if (!this.visibilityBound && typeof document !== "undefined") {
      document.addEventListener("visibilitychange", this.handleVisibility);
      this.visibilityBound = true;
    }
    if (!this.io && typeof IntersectionObserver === "function") {
      this.io = new IntersectionObserver((entries) => {
        const entry = entries[0];
        if (!entry) return;
        this.visible = entry.isIntersecting;
        this.handleVisibility();
      });
      this.io.observe(this.host);
    }
  }

  private observeCanvas(): void {
    const canvas = this.host.querySelector<HTMLCanvasElement>("canvas");
    if (canvas === this.observedCanvas) return;
    this.ro?.disconnect();
    this.ro = null;
    this.observedCanvas = canvas;
    if (!canvas) return;
    const measure = () => {
      const rect = canvas.getBoundingClientRect();
      this.canvasW = Math.max(240, Math.round(rect.width || 344));
      this.canvasH = Math.max(64, Math.round(rect.height || 84));
    };
    measure();
    if (typeof ResizeObserver === "function") {
      this.ro = new ResizeObserver(measure);
      this.ro.observe(canvas);
    }
  }

  private ensureRunning(): void {
    if (!["dial", "spectrum", "orbit", "matrix"].includes(this.variant)) {
      this.stop();
      return;
    }
    this.observeCanvas();
    this.bindVisibilityGuards();
    if (this.raf) return;
    this.last = performance.now();
    this.stepFrame(this.last);
  }

  private shouldContinue(goal: number, dragging: boolean, reduced: boolean): boolean {
    if (reduced || !this.visible) return false;
    if (typeof document !== "undefined" && document.hidden) return false;
    if (this.variant !== "dial" || dragging) return true;
    return Math.abs(goal - this.pos) >= 0.001 || Math.abs(this.velocity) >= 0.002;
  }

  private stepFrame = (now: number): void => {
    const reduced = reducedMotion();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.last) / 1000));
    this.last = now;
    const goal = this.dragPos ?? this.target;
    const dragging = this.dragPos !== null;
    if (reduced) {
      this.pos = goal;
      this.velocity = 0;
    } else {
      const k = dragging ? 420 : 250;
      const d = dragging ? 32 : 21;
      this.velocity += ((goal - this.pos) * k - this.velocity * d) * dt;
      this.pos += this.velocity * dt;
    }
    this.paint(now / 1000, reduced);
    const keepGoing = this.shouldContinue(goal, dragging, reduced);
    this.raf = keepGoing ? window.requestAnimationFrame(this.stepFrame) : 0;
  };

  private paint(time: number, reduced: boolean): void {
    if (this.variant === "dial") {
      applyDialFrame(this.host, this.pos, this.count);
      return;
    }
    const canvas = this.observedCanvas;
    if (!canvas) return;
    if (this.variant === "orbit") {
      const ctx = prepCanvas(canvas, 156, 156);
      if (ctx) paintOrbit(ctx, 156, this.pos, time, reduced);
      return;
    }
    const ctx = prepCanvas(canvas, this.canvasW, this.canvasH);
    if (!ctx) return;
    if (this.variant === "spectrum") {
      paintSpectrum(ctx, this.canvasW, this.canvasH, this.pos, this.count, time, reduced);
    } else {
      paintMatrix(ctx, this.canvasW, this.canvasH, this.pos, this.count, time, reduced);
    }
  }
}
