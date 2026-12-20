// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ThinkingOrb：零依赖 WebGL 液态丝绸思考球，支持 9 种 AI 认知态流体色温平滑形变、柔和凹槽托盘、呼吸光环与状态胶囊。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";

export const DEFAULT_THINKING_ORB_LABELS: ThinkingOrbLabels = {
  working: "处理中",
  searching: "检索中",
  solving: "求解中",
  listening: "聆听中",
  connecting: "连接中",
  weaving: "编织上下文",
  composing: "组织回答",
  breathing: "静候待命",
  shaping: "构思塑形",
  ariaLabel: (label) => `智能体状态球：${label}`,
};

export interface OrbThemeAccent {
  dot: string;
  glow: string;
  haloTint: string;
}

/** 与 WebGL 流体球色温严格对齐的克制指示点与氛围光晕色 */
export const ORB_STATE_ACCENTS: Record<ThinkingOrbState, OrbThemeAccent> = {
  working: { dot: "#3b82f6", glow: "rgba(59,130,246,0.28)", haloTint: "rgba(96,165,250,0.18)" },
  searching: { dot: "#0ea5e9", glow: "rgba(14,165,233,0.28)", haloTint: "rgba(56,189,248,0.18)" },
  solving: { dot: "#4f6df5", glow: "rgba(79,109,245,0.26)", haloTint: "rgba(99,132,246,0.17)" },
  listening: { dot: "#2563eb", glow: "rgba(37,99,235,0.28)", haloTint: "rgba(147,197,253,0.22)" },
  connecting: {
    dot: "#64748b",
    glow: "rgba(100,116,139,0.24)",
    haloTint: "rgba(148,163,184,0.16)",
  },
  weaving: { dot: "#14b8a6", glow: "rgba(20,184,166,0.26)", haloTint: "rgba(45,212,191,0.17)" },
  composing: { dot: "#d97706", glow: "rgba(217,119,6,0.26)", haloTint: "rgba(251,191,36,0.16)" },
  breathing: { dot: "#94a3b8", glow: "rgba(148,163,184,0.22)", haloTint: "rgba(168,194,224,0.16)" },
  shaping: { dot: "#10b981", glow: "rgba(16,185,129,0.26)", haloTint: "rgba(52,211,153,0.17)" },
};

export const thinkingOrbFrameVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center rounded-full transition-[transform,box-shadow,border-color] duration-(--ui-duration-fast)",
  {
    variants: {
      variant: {
        minimal: "",
        framed:
          "border border-solid border-foreground/[0.08] bg-secondary/75 shadow-[inset_0_2px_8px_rgba(15,23,42,0.07),0_1px_2px_rgba(15,23,42,0.04)] dark:border-white/[0.1] dark:bg-white/[0.04] dark:shadow-[inset_0_2px_10px_rgba(0,0,0,0.48),0_1px_0_rgba(255,255,255,0.06)]",
        halo: "border border-solid border-foreground/[0.07] bg-card/65 shadow-[0_10px_30px_-14px_rgba(15,23,42,0.16)] backdrop-blur-md dark:border-white/[0.1] dark:bg-white/[0.03] dark:shadow-[0_14px_34px_-14px_rgba(0,0,0,0.68)]",
      },
      interactive: {
        true: "cursor-pointer hover:scale-[1.035] active:scale-[0.985]",
        false: "",
      },
    },
    defaultVariants: {
      variant: "minimal",
      interactive: false,
    },
  },
);

export const thinkingOrbRootVariants = cva("inline-flex shrink-0 items-center justify-center", {
  variants: {
    hasLabel: {
      true: "",
      false: "relative",
    },
    placement: {
      bottom: "flex-col gap-3",
      right: "flex-row gap-2.5",
    },
  },
  defaultVariants: {
    hasLabel: false,
    placement: "bottom",
  },
});

export const thinkingOrbLabelVariants = cva(
  "inline-flex items-center gap-2 font-sans text-xs font-medium tracking-tight text-foreground/85",
  {
    variants: {
      placement: {
        bottom:
          "rounded-full border border-solid border-border/90 bg-card/90 px-3 py-1 shadow-xs backdrop-blur-sm dark:border-white/10 dark:bg-card/80",
        right: "text-foreground/90",
      },
    },
    defaultVariants: {
      placement: "bottom",
    },
  },
);
/** ThinkingOrb 支持的 9 种智能体认知状态 */
export type ThinkingOrbState =
  | "working"
  | "searching"
  | "solving"
  | "listening"
  | "connecting"
  | "weaving"
  | "composing"
  | "breathing"
  | "shaping";

/** ThinkingOrb 外观变体：极简无框、毛玻璃表圈、环境光晕 */
export type ThinkingOrbVariant = "minimal" | "framed" | "halo";

/** 认知状态文字标签相对球体的位置 */
export type ThinkingOrbLabelPlacement = "bottom" | "right";

/** 组件内部文案：9 种认知状态的说明与默认无障碍名称模板 */
export interface ThinkingOrbLabels extends Record<ThinkingOrbState, string> {
  /** 由当前状态文案生成默认 aria-label */
  ariaLabel: (label: string) => string;
}

export interface ThinkingOrbProps {
  /** 智能体当前认知状态预设，默认 "working" */
  state?: ThinkingOrbState;
  /** 外观风格：minimal 无框纯粒子、framed 玻璃表圈、halo 柔光氛围环，默认 "minimal" */
  variant?: ThinkingOrbVariant;
  /** 球体直径（像素），默认 64 */
  size?: number;
  /** 动效速率倍率，默认 1 */
  speed?: number;
  /** 强制指定明暗极性（true 为深底亮粒，false 为浅底墨粒）；省略时自动跟随页面主题 */
  dark?: boolean;
  /** 暂停当前轨道动画（保留粒子当前坐标） */
  paused?: boolean;
  /** 是否显示当前认知状态说明胶囊，默认 false */
  showLabel?: boolean;
  /** 自定义当前状态的展示文案；传入时会自动展示状态说明 */
  label?: string;
  /** 覆盖各状态的默认文案与无障碍名称模板 */
  labels?: Partial<ThinkingOrbLabels>;
  /** 状态说明的排布方位，默认 "bottom" */
  labelPlacement?: ThinkingOrbLabelPlacement;
  /** 是否启用轻微悬浮反馈（适合语音/助手触发器），默认 false */
  interactive?: boolean;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
}
/** 归一化 RGB 颜色元组（0–1），可直接传入 WebGL Uniform 或换算为 CSS 颜色 */
type RgbUnit = readonly [number, number, number];

interface OrbFluidConfig {
  /** 深层流体暗部基色（决定球体立体纵深） */
  deepRgb: [number, number, number];
  /** 中层流光主色（决定丝绸云雾氛围） */
  midRgb: [number, number, number];
  /** 顶层珠光高光色（模拟云雾受光面） */
  lightRgb: [number, number, number];
  /** 流体旋转推进速度 */
  flowSpeed: number;
  /** 域扭曲强度（控制丝带折叠丰富度） */
  warp: number;
  /** 噪声空间尺度（越大纹理越细腻） */
  scale: number;
  /** 呼吸脉冲频率 */
  pulseFreq: number;
  /** 呼吸振幅强度 */
  pulseAmp: number;
  /** 边缘菲涅尔辉光强度 */
  rimGlow: number;
}

const hex = (r: number, g: number, b: number): [number, number, number] => [
  r / 255,
  g / 255,
  b / 255,
];

const BASE_FLUID: Omit<OrbFluidConfig, "deepRgb" | "midRgb" | "lightRgb"> = {
  flowSpeed: 0.72,
  warp: 1.08,
  scale: 1.85,
  pulseFreq: 1.15,
  pulseAmp: 0.028,
  rimGlow: 0.78,
};

const makePreset = (
  deepRgb: [number, number, number],
  midRgb: [number, number, number],
  lightRgb: [number, number, number],
  overrides?: Partial<Omit<OrbFluidConfig, "deepRgb" | "midRgb" | "lightRgb">>,
): OrbFluidConfig => ({
  ...BASE_FLUID,
  deepRgb,
  midRgb,
  lightRgb,
  ...overrides,
});

/** 9 种认知态的通透光学流体预设 */
const ORB_FLUID_CONFIGS: Record<ThinkingOrbState, OrbFluidConfig> = {
  working: makePreset(hex(28, 78, 178), hex(114, 176, 250), hex(244, 250, 255), {
    flowSpeed: 0.78,
    warp: 1.15,
    scale: 1.85,
    pulseFreq: 1.25,
    pulseAmp: 0.032,
  }),
  searching: makePreset(hex(12, 92, 148), hex(56, 189, 248), hex(236, 253, 255), {
    flowSpeed: 1.05,
    warp: 1.28,
    scale: 2.15,
    pulseFreq: 1.65,
    pulseAmp: 0.036,
    rimGlow: 0.86,
  }),
  solving: makePreset(hex(30, 52, 132), hex(96, 134, 242), hex(238, 244, 255), {
    flowSpeed: 0.92,
    warp: 1.38,
    scale: 2.25,
    pulseFreq: 1.5,
    pulseAmp: 0.025,
  }),
  listening: makePreset(hex(37, 99, 215), hex(147, 197, 253), hex(246, 251, 255), {
    flowSpeed: 0.64,
    warp: 0.96,
    scale: 1.65,
    pulseFreq: 1.9,
    pulseAmp: 0.048,
    rimGlow: 0.88,
  }),
  connecting: makePreset(hex(54, 65, 86), hex(152, 168, 192), hex(248, 250, 252), {
    flowSpeed: 0.84,
    warp: 1.05,
    scale: 1.95,
    pulseFreq: 1.35,
    pulseAmp: 0.026,
    rimGlow: 0.72,
  }),
  weaving: makePreset(hex(15, 110, 108), hex(56, 206, 190), hex(240, 253, 250), {
    flowSpeed: 0.86,
    warp: 1.42,
    scale: 2.08,
    pulseFreq: 1.15,
    pulseAmp: 0.03,
  }),
  composing: makePreset(hex(168, 86, 22), hex(245, 180, 74), hex(255, 251, 236), {
    flowSpeed: 0.72,
    warp: 1.12,
    scale: 1.82,
    pulseFreq: 1.05,
    pulseAmp: 0.032,
  }),
  breathing: makePreset(hex(72, 92, 122), hex(168, 194, 224), hex(246, 250, 255), {
    flowSpeed: 0.36,
    warp: 0.82,
    scale: 1.58,
    pulseFreq: 0.65,
    pulseAmp: 0.022,
    rimGlow: 0.68,
  }),
  shaping: makePreset(hex(12, 118, 82), hex(74, 212, 158), hex(238, 253, 246), {
    flowSpeed: 0.8,
    warp: 1.3,
    scale: 2.0,
    pulseFreq: 1.2,
    pulseAmp: 0.034,
  }),
};

const cloneOrbFluidConfig = (state: ThinkingOrbState): OrbFluidConfig => {
  const src = ORB_FLUID_CONFIGS[state] ?? ORB_FLUID_CONFIGS.working;
  return {
    ...src,
    deepRgb: [...src.deepRgb],
    midRgb: [...src.midRgb],
    lightRgb: [...src.lightRgb],
  };
};

const lerpTuple = (
  cur: [number, number, number],
  target: readonly [number, number, number],
  k: number,
) => {
  cur[0] += (target[0] - cur[0]) * k;
  cur[1] += (target[1] - cur[1]) * k;
  cur[2] += (target[2] - cur[2]) * k;
};

const lerpOrbFluidConfig = (cur: OrbFluidConfig, target: OrbFluidConfig, k: number) => {
  lerpTuple(cur.deepRgb, target.deepRgb, k);
  lerpTuple(cur.midRgb, target.midRgb, k);
  lerpTuple(cur.lightRgb, target.lightRgb, k);
  cur.flowSpeed += (target.flowSpeed - cur.flowSpeed) * k;
  cur.warp += (target.warp - cur.warp) * k;
  cur.scale += (target.scale - cur.scale) * k;
  cur.pulseFreq += (target.pulseFreq - cur.pulseFreq) * k;
  cur.pulseAmp += (target.pulseAmp - cur.pulseAmp) * k;
  cur.rimGlow += (target.rimGlow - cur.rimGlow) * k;
};

const rgbUnitToCss = (rgb: RgbUnit, alpha = 1): string =>
  `rgba(${Math.round(rgb[0] * 255)}, ${Math.round(rgb[1] * 255)}, ${Math.round(rgb[2] * 255)}, ${alpha})`;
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
const renderOrbFallback2dFrame = (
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
const MAX_ACTIVE_WEBGL_ORBS = 6;
let activeWebGlOrbCount = 0;

const readScopePolarity = (el: Element): boolean | null => {
  const theme = el.getAttribute("data-theme");
  if (theme === "dark" || el.classList.contains("dark")) return true;
  if (theme === "light" || el.classList.contains("light")) return false;
  return null;
};

const readDarkTheme = (target?: Element | null): boolean => {
  if (typeof document === "undefined") return false;
  const scoped = target?.closest?.("[data-theme], .dark, .light") ?? document.documentElement;
  const polarity = readScopePolarity(scoped);
  if (polarity !== null) return polarity;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
};

const useAutoDarkTheme = (
  darkProp: boolean | undefined,
  canvasRef?: React.RefObject<HTMLCanvasElement | null>,
) => {
  const [detected, setDetected] = useState(() => readDarkTheme(null));

  useEffect(() => {
    if (darkProp !== undefined || typeof document === "undefined") return;
    const sync = () => setDetected(readDarkTheme(canvasRef?.current));
    sync();
    const observer = new MutationObserver(sync);
    const opts = { attributes: true, attributeFilter: ["class", "data-theme"] };
    observer.observe(document.documentElement, opts);
    const scoped = canvasRef?.current?.closest?.("[data-theme], .dark, .light");
    if (scoped && scoped !== document.documentElement) observer.observe(scoped, opts);
    return () => observer.disconnect();
  }, [darkProp, canvasRef]);

  return darkProp ?? detected;
};

const usePrefersReducedMotion = () => {
  const ref = useRef(false);
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      ref.current = media.matches;
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  return ref;
};

const watchCanvasVisibility = (canvas: HTMLCanvasElement, onChange: (visible: boolean) => void) => {
  if (typeof IntersectionObserver !== "function") return undefined;
  const observer = new IntersectionObserver(
    ([entry]) => onChange(entry ? entry.isIntersecting || entry.intersectionRatio > 0 : true),
    { rootMargin: "100px 0px" },
  );
  observer.observe(canvas);
  return observer;
};

interface OrbPointer {
  x: number;
  y: number;
}

interface OrbRenderer {
  draw: (cfg: OrbFluidConfig, time: number, isDark: boolean, pointer: OrbPointer) => void;
  dispose: () => void;
}

const create2dRenderer = (
  canvas: HTMLCanvasElement,
  size: number,
  dpr: number,
): OrbRenderer | null => {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return {
    draw: (cfg, time, isDark) => renderOrbFallback2dFrame(ctx, { cfg, size, time, isDark }),
    dispose: () => {},
  };
};

const createOrbRenderer = (
  canvas: HTMLCanvasElement,
  size: number,
  preferWebGl: boolean,
): OrbRenderer | null => {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(size * dpr);
  canvas.height = Math.round(size * dpr);

  const webgl: OrbWebGlEngine | null =
    preferWebGl && activeWebGlOrbCount < MAX_ACTIVE_WEBGL_ORBS
      ? createOrbWebGlEngine(canvas)
      : null;
  if (webgl) {
    activeWebGlOrbCount += 1;
    let lost = false;
    const onLost = (e: Event) => {
      e.preventDefault();
      lost = true;
    };
    const onRestored = () => {
      lost = false;
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    return {
      draw: (cfg, time, isDark, pointer) => {
        if (!lost) renderOrbWebGlFrame(webgl, { cfg, time, isDark, pointer });
      },
      dispose: () => {
        canvas.removeEventListener("webglcontextlost", onLost);
        canvas.removeEventListener("webglcontextrestored", onRestored);
        disposeOrbWebGlEngine(webgl);
        activeWebGlOrbCount = Math.max(0, activeWebGlOrbCount - 1);
      },
    };
  }

  return create2dRenderer(canvas, size, dpr);
};

interface DynamicOrbState {
  state: ThinkingOrbState;
  speed: number;
  isDark: boolean;
  paused: boolean;
}

interface LoopRefs {
  dynamic: React.RefObject<DynamicOrbState>;
  config: React.RefObject<OrbFluidConfig>;
  time: React.RefObject<number>;
  last: React.RefObject<number>;
  reduced: React.RefObject<boolean>;
  pointerTarget: React.RefObject<OrbPointer>;
  pointerSmooth: React.RefObject<OrbPointer>;
}

const stepFluidState = (refs: LoopRefs, dt: number, frozen: boolean) => {
  const dyn = refs.dynamic.current;
  const target = ORB_FLUID_CONFIGS[dyn.state] ?? ORB_FLUID_CONFIGS.working;
  if (frozen) {
    refs.config.current = cloneOrbFluidConfig(dyn.state);
    return;
  }
  const k = 1 - Math.exp(-dt * 4.8);
  lerpOrbFluidConfig(refs.config.current, target, k);
  refs.time.current += dt * dyn.speed * refs.config.current.flowSpeed;
  const pk = 1 - Math.exp(-dt * 7.5);
  refs.pointerSmooth.current.x +=
    (refs.pointerTarget.current.x - refs.pointerSmooth.current.x) * pk;
  refs.pointerSmooth.current.y +=
    (refs.pointerTarget.current.y - refs.pointerSmooth.current.y) * pk;
};

const mountOrbLoop = (canvas: HTMLCanvasElement, renderer: OrbRenderer, refs: LoopRefs) => {
  let rafId: number | null = null;
  let visible = true;
  const canTick = () => visible && !refs.dynamic.current.paused && !refs.reduced.current;

  const drawFrame = (ts: number) => {
    rafId = null;
    const dyn = refs.dynamic.current;
    const dt = refs.last.current === 0 ? 0.016 : Math.min(ts - refs.last.current, 40) / 1000;
    refs.last.current = ts;
    stepFluidState(refs, dt, dyn.paused || refs.reduced.current);
    renderer.draw(refs.config.current, refs.time.current, dyn.isDark, refs.pointerSmooth.current);
    if (canTick()) rafId = window.requestAnimationFrame(drawFrame);
  };

  const sync = () => {
    if (canTick()) {
      if (rafId === null) {
        refs.last.current = 0;
        rafId = window.requestAnimationFrame(drawFrame);
      }
      return;
    }
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    const dyn = refs.dynamic.current;
    refs.config.current = cloneOrbFluidConfig(dyn.state);
    renderer.draw(refs.config.current, refs.time.current, dyn.isDark, refs.pointerSmooth.current);
  };

  const observer = watchCanvasVisibility(canvas, (nextVisible) => {
    visible = nextVisible;
    if (visible) sync();
    else if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  });

  drawFrame(performance.now());
  return {
    sync,
    cleanup: () => {
      observer?.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      refs.last.current = 0;
      renderer.dispose();
    },
  };
};

const attachPointerParallax = (
  canvas: HTMLCanvasElement,
  interactive: boolean,
  targetRef: React.RefObject<OrbPointer>,
) => {
  const host = canvas.parentElement;
  if (!interactive || !host) return undefined;
  const onMove = (e: PointerEvent) => {
    const rect = host.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetRef.current = {
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
    };
  };
  const onLeave = () => {
    targetRef.current = { x: 0, y: 0 };
  };
  host.addEventListener("pointermove", onMove);
  host.addEventListener("pointerleave", onLeave);
  return () => {
    host.removeEventListener("pointermove", onMove);
    host.removeEventListener("pointerleave", onLeave);
  };
};

interface OrbFluidLoopOptions {
  state: ThinkingOrbState;
  size: number;
  speed: number;
  isDark: boolean;
  paused: boolean;
  interactive: boolean;
}

const useOrbFluidLoop = (
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  opts: OrbFluidLoopOptions,
) => {
  const { state, size, speed, isDark, paused, interactive } = opts;
  const dynamicRef = useRef<DynamicOrbState>({ state, speed, isDark, paused });
  const configRef = useRef<OrbFluidConfig>(cloneOrbFluidConfig(state));
  const syncRef = useRef<(() => void) | null>(null);
  const timeRef = useRef(0.6);
  const lastRef = useRef(0);
  const pointerTargetRef = useRef<OrbPointer>({ x: 0, y: 0 });
  const pointerSmoothRef = useRef<OrbPointer>({ x: 0, y: 0 });
  const reducedRef = usePrefersReducedMotion();

  useEffect(() => {
    dynamicRef.current = { state, speed, isDark, paused };
    syncRef.current?.();
  }, [state, speed, isDark, paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const renderer = canvas ? createOrbRenderer(canvas, size, !dynamicRef.current.paused) : null;
    if (!canvas || !renderer) return;
    const detachPointer = attachPointerParallax(canvas, interactive, pointerTargetRef);
    const refs: LoopRefs = {
      dynamic: dynamicRef,
      config: configRef,
      time: timeRef,
      last: lastRef,
      reduced: reducedRef,
      pointerTarget: pointerTargetRef,
      pointerSmooth: pointerSmoothRef,
    };
    const loop = mountOrbLoop(canvas, renderer, refs);
    syncRef.current = loop.sync;
    return () => {
      syncRef.current = null;
      detachPointer?.();
      loop.cleanup();
    };
  }, [canvasRef, size, interactive, reducedRef]);
};
const VERTEX_SHADER = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;
varying vec2 vUv;

uniform float uTime;
uniform vec3 uDeep;
uniform vec3 uMid;
uniform vec3 uLight;
uniform float uWarp;
uniform float uScale;
uniform float uPulseFreq;
uniform float uPulseAmp;
uniform float uRimGlow;
uniform float uDark;
uniform vec2 uPointer;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  float n000 = hash(i + vec3(0.0, 0.0, 0.0));
  float n100 = hash(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash(i + vec3(1.0, 1.0, 1.0));
  float nx00 = mix(n000, n100, f.x);
  float nx10 = mix(n010, n110, f.x);
  float nx01 = mix(n001, n101, f.x);
  float nx11 = mix(n011, n111, f.x);
  return mix(mix(nx00, nx10, f.y), mix(nx01, nx11, f.y), f.z);
}

float fbm(vec3 p) {
  float v = 0.0;
  float a = 0.52;
  mat3 rot = mat3(
    0.80,  0.60,  0.00,
   -0.60,  0.80,  0.00,
    0.00,  0.00,  1.00
  );
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02 + vec3(1.7, 9.2, 4.3);
    a *= 0.5;
  }
  return v;
}

mat2 rot2(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

void main() {
  float breath = 1.0 + sin(uTime * uPulseFreq * 2.2) * uPulseAmp;
  float orbRadius = 0.84 * breath;
  vec2 p = vUv / orbRadius;
  float r = length(p);

  // 球体外侧柔和环境弥散辉光（与浅色/深色背景自然衔接）
  float aura = exp(-max(r - 0.92, 0.0) * 5.2) * (uDark > 0.5 ? 0.34 : 0.22) * uRimGlow;
  vec3 auraCol = mix(uMid, uLight, 0.35);

  float edgeMask = 1.0 - smoothstep(0.975, 1.006, r);
  if (edgeMask <= 0.001) {
    gl_FragColor = vec4(auraCol * aura, aura);
    return;
  }

  // 真实球面法线与折射曲面映射
  float z = sqrt(max(0.0, 1.0 - min(r * r, 1.0)));
  vec3 nrm = normalize(vec3(p, z));
  vec2 refractUv = p / (0.62 + 0.38 * z);
  vec3 sp = vec3(refractUv, z * 0.85);
  sp.xy = rot2(uTime * 0.22 + r * 0.38) * sp.xy;
  sp.xz = rot2(uTime * 0.16 + uPointer.x * 0.35) * sp.xz;
  sp.yz = rot2(uPointer.y * 0.3) * sp.yz;

  // 双层域扭曲液态丝绸云雾流场
  vec3 sc = sp * uScale;
  vec3 q = vec3(
    fbm(sc + vec3(uTime * 0.24, -uTime * 0.18, 0.0)),
    fbm(sc + vec3(-uTime * 0.2, uTime * 0.22, 3.1)),
    fbm(sc + vec3(uTime * 0.15, 2.4, -uTime * 0.25))
  );
  float flow = fbm(sc + (q - 0.5) * (2.2 * uWarp) + vec3(0.0, uTime * 0.18, -uTime * 0.14));
  float ridge = smoothstep(0.28, 0.82, flow);
  float silk = smoothstep(0.52, 0.92, fbm(sc * 1.15 + q * 1.8 - vec3(uTime * 0.18)));

  // 球体顶部柔光 + 底部大气纵深混合
  float skyBias = clamp(nrm.y * 0.34 + 0.56 - nrm.x * 0.14, 0.0, 1.0);
  vec3 col = mix(uDeep, uMid, smoothstep(0.14, 0.78, ridge * 0.76 + skyBias * 0.36));
  col = mix(col, uLight, smoothstep(0.42, 0.94, silk * 0.82 + skyBias * 0.28));

  // 次表面中心柔光与底部柔和曲面暗部
  float coreBloom = pow(max(z, 0.0), 1.65) * 0.16;
  col += uLight * coreBloom * (0.5 + 0.5 * ridge);
  float bottomShade = smoothstep(-0.1, -0.88, nrm.y) * (uDark > 0.5 ? 0.22 : 0.14);
  col = mix(col, uDeep * 0.72, bottomShade);

  // 柔和光学玻璃顶光与菲涅尔边缘高光
  vec3 lightDir = normalize(vec3(-0.42 + uPointer.x * 0.25, 0.56 - uPointer.y * 0.25, 0.72));
  float spec = pow(max(dot(nrm, lightDir), 0.0), 10.0) * 0.28;
  float fresnel = pow(1.0 - z, 2.7) * uRimGlow;
  col += uLight * spec;
  col = mix(col, mix(uLight, vec3(1.0), 0.55), fresnel * 0.52);

  // 合成预乘透明输出，边缘平滑抗锯齿
  vec3 finalCol = mix(auraCol * aura, col, edgeMask);
  float finalAlpha = max(edgeMask, aura);
  gl_FragColor = vec4(finalCol, finalAlpha);
}
`;

interface OrbWebGlUniforms {
  uTime: WebGLUniformLocation | null;
  uDeep: WebGLUniformLocation | null;
  uMid: WebGLUniformLocation | null;
  uLight: WebGLUniformLocation | null;
  uWarp: WebGLUniformLocation | null;
  uScale: WebGLUniformLocation | null;
  uPulseFreq: WebGLUniformLocation | null;
  uPulseAmp: WebGLUniformLocation | null;
  uRimGlow: WebGLUniformLocation | null;
  uDark: WebGLUniformLocation | null;
  uPointer: WebGLUniformLocation | null;
}

interface OrbWebGlEngine {
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  buffer: WebGLBuffer;
  uniforms: OrbWebGlUniforms;
}

const compileShader = (
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
};

const createShaderProgram = (gl: WebGLRenderingContext): WebGLProgram | null => {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  gl.deleteProgram(program);
  return null;
};

const readUniforms = (gl: WebGLRenderingContext, program: WebGLProgram): OrbWebGlUniforms => ({
  uTime: gl.getUniformLocation(program, "uTime"),
  uDeep: gl.getUniformLocation(program, "uDeep"),
  uMid: gl.getUniformLocation(program, "uMid"),
  uLight: gl.getUniformLocation(program, "uLight"),
  uWarp: gl.getUniformLocation(program, "uWarp"),
  uScale: gl.getUniformLocation(program, "uScale"),
  uPulseFreq: gl.getUniformLocation(program, "uPulseFreq"),
  uPulseAmp: gl.getUniformLocation(program, "uPulseAmp"),
  uRimGlow: gl.getUniformLocation(program, "uRimGlow"),
  uDark: gl.getUniformLocation(program, "uDark"),
  uPointer: gl.getUniformLocation(program, "uPointer"),
});

const createOrbWebGlEngine = (canvas: HTMLCanvasElement): OrbWebGlEngine | null => {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    powerPreference: "default",
  });
  if (!gl) return null;
  const program = createShaderProgram(gl);
  const buffer = gl.createBuffer();
  if (!program || !buffer) {
    if (program) gl.deleteProgram(program);
    return null;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  gl.useProgram(program);
  return { gl, program, buffer, uniforms: readUniforms(gl, program) };
};

const renderOrbWebGlFrame = (
  engine: OrbWebGlEngine,
  opts: {
    cfg: OrbFluidConfig;
    time: number;
    isDark: boolean;
    pointer: { x: number; y: number };
  },
) => {
  const { gl, uniforms } = engine;
  const { cfg, time, isDark, pointer } = opts;
  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform1f(uniforms.uTime, time);
  gl.uniform3fv(uniforms.uDeep, cfg.deepRgb);
  gl.uniform3fv(uniforms.uMid, cfg.midRgb);
  gl.uniform3fv(uniforms.uLight, cfg.lightRgb);
  gl.uniform1f(uniforms.uWarp, cfg.warp);
  gl.uniform1f(uniforms.uScale, cfg.scale);
  gl.uniform1f(uniforms.uPulseFreq, cfg.pulseFreq);
  gl.uniform1f(uniforms.uPulseAmp, cfg.pulseAmp);
  gl.uniform1f(uniforms.uRimGlow, cfg.rimGlow);
  gl.uniform1f(uniforms.uDark, isDark ? 1 : 0);
  gl.uniform2f(uniforms.uPointer, pointer.x, pointer.y);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
};

const disposeOrbWebGlEngine = (engine: OrbWebGlEngine) => {
  engine.gl.deleteBuffer(engine.buffer);
  engine.gl.deleteProgram(engine.program);
};
const ThinkingOrbDecor = ({
  variant,
  state,
}: {
  variant: ThinkingOrbVariant;
  state: ThinkingOrbState;
}) => {
  if (variant !== "halo") return null;
  const accent = ORB_STATE_ACCENTS[state] ?? ORB_STATE_ACCENTS.working;
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 rounded-full blur-xl transition-colors duration-(--ui-duration-slow)"
        style={{ background: `radial-gradient(circle, ${accent.haloTint} 0%, transparent 72%)` }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1.5 rounded-full border border-solid border-foreground/[0.06] dark:border-white/[0.08]"
      />
    </>
  );
};

const ThinkingOrbCaption = ({
  label,
  state,
  placement,
  paused,
}: {
  label: string;
  state: ThinkingOrbState;
  placement: ThinkingOrbLabelPlacement;
  paused: boolean;
}) => {
  const accent = ORB_STATE_ACCENTS[state] ?? ORB_STATE_ACCENTS.working;
  return (
    <span data-slot="thinking-orb-label" className={thinkingOrbLabelVariants({ placement })}>
      <span
        data-slot="thinking-orb-indicator"
        aria-hidden="true"
        className="relative flex size-2 shrink-0 items-center justify-center"
      >
        {!paused && (
          <span
            className="absolute inline-flex size-full animate-ping rounded-full opacity-55"
            style={{ backgroundColor: accent.dot }}
          />
        )}
        <span
          className="relative inline-flex size-1.5 rounded-full transition-colors duration-(--ui-duration-normal)"
          style={{ backgroundColor: accent.dot, boxShadow: `0 0 8px ${accent.glow}` }}
        />
      </span>
      <span>{label}</span>
    </span>
  );
};

const resolveOrbDefaults = (props: ThinkingOrbProps) => ({
  state: props.state ?? "working",
  variant: props.variant ?? "minimal",
  size: props.size ?? 64,
  speed: props.speed ?? 1,
  paused: props.paused ?? false,
  showLabel: props.showLabel ?? false,
  labelPlacement: props.labelPlacement ?? "bottom",
  interactive: props.interactive ?? false,
});

const resolveFrameSize = (size: number, variant: ThinkingOrbVariant): number => {
  if (variant === "minimal") return size;
  const pad =
    variant === "halo"
      ? Math.max(10, Math.round(size * 0.1))
      : Math.max(8, Math.round(size * 0.08));
  return size + pad;
};

interface ThinkingOrbViewProps {
  opts: ReturnType<typeof resolveOrbDefaults>;
  frameClass: string;
  frameSize: number;
  aria: string;
  resolvedLabel: string;
  hasVisibleLabel: boolean;
  className?: string;
  style?: ThinkingOrbProps["style"];
  canvasNode: React.ReactNode;
}

const ThinkingOrbView = (p: ThinkingOrbViewProps) => {
  const frameInner = (
    <>
      <ThinkingOrbDecor variant={p.opts.variant} state={p.opts.state} />
      {p.canvasNode}
    </>
  );

  if (!p.hasVisibleLabel) {
    return (
      <output
        data-slot="thinking-orb"
        data-state={p.opts.state}
        data-variant={p.opts.variant}
        aria-label={p.aria}
        className={cn(p.frameClass, p.className)}
        style={{ width: p.frameSize, height: p.frameSize, ...p.style }}
      >
        {frameInner}
      </output>
    );
  }
  return (
    <output
      data-slot="thinking-orb"
      data-state={p.opts.state}
      data-variant={p.opts.variant}
      aria-label={p.aria}
      className={cn(
        thinkingOrbRootVariants({ hasLabel: true, placement: p.opts.labelPlacement }),
        p.className,
      )}
      style={p.style}
    >
      <span
        data-slot="thinking-orb-frame"
        className={p.frameClass}
        style={{ width: p.frameSize, height: p.frameSize }}
      >
        {frameInner}
      </span>
      <ThinkingOrbCaption
        label={p.resolvedLabel}
        state={p.opts.state}
        placement={p.opts.labelPlacement}
        paused={p.opts.paused}
      />
    </output>
  );
};

export const ThinkingOrb = (props: ThinkingOrbProps) => {
  const opts = resolveOrbDefaults(props);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDark = useAutoDarkTheme(props.dark, canvasRef);
  const labels = useMemo(
    () => ({ ...DEFAULT_THINKING_ORB_LABELS, ...props.labels }),
    [props.labels],
  );

  useOrbFluidLoop(canvasRef, {
    state: opts.state,
    size: opts.size,
    speed: opts.speed,
    isDark,
    paused: opts.paused,
    interactive: opts.interactive,
  });

  const resolvedLabel = props.label ?? labels[opts.state];
  const frameSize = resolveFrameSize(opts.size, opts.variant);
  return (
    <ThinkingOrbView
      opts={opts}
      frameClass={thinkingOrbFrameVariants({
        variant: opts.variant,
        interactive: opts.interactive,
      })}
      frameSize={frameSize}
      aria={props["aria-label"] ?? labels.ariaLabel(resolvedLabel)}
      resolvedLabel={resolvedLabel}
      hasVisibleLabel={Boolean(props.label) || opts.showLabel}
      className={props.className}
      style={props.style}
      canvasNode={
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="relative block rounded-full"
          style={{ width: opts.size, height: opts.size }}
        />
      }
    />
  );
};
