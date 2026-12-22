// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ReasoningEffort：精密触感推理深度选择器。
 * 支持液态肩峰步进滑块（stepped）、滑动胶囊分段器（segmented）、输入栏下拉（popover）、
 * 极简图标循环钮（icon）、思考预算遥测卡（budget）、四档对比卡片（cards），
 * 以及精密旋钮（dial）、共振频谱（spectrum）、星轨跃迁（orbit）、航空拨片（rack）与点阵脉冲（matrix）。
 */

import { cn } from "@/lib/utils";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { cva } from "class-variance-authority";
import { Check, ChevronDown } from "lucide-react";
import {
  createContext,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const REASONING_EFFORT_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const DEFAULT_REASONING_OPTIONS: ReasoningEffortOption[] = [
  {
    value: "low",
    label: "快速",
    description: "日常问答与快速润色",
    latency: "~1s",
    tokenBudget: "2K",
    bars: 1,
  },
  {
    value: "medium",
    label: "均衡",
    description: "兼顾思考质量与响应速度",
    latency: "~4s",
    tokenBudget: "8K",
    badge: "默认",
    bars: 2,
  },
  {
    value: "high",
    label: "深度",
    description: "复杂代码、数学与逻辑",
    latency: "~12s",
    tokenBudget: "24K",
    bars: 3,
  },
  {
    value: "max",
    label: "极致",
    description: "长程架构推演与全面反思",
    latency: "~30s",
    tokenBudget: "64K",
    bars: 4,
  },
];

export const reasoningEffortItemVariants = cva(
  "flex cursor-pointer flex-col items-start gap-2 rounded-xl border border-solid p-3.5 text-left font-sans transition-[background-color,border-color,color,box-shadow,transform] duration-(--ui-duration-fast) active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-45",
  {
    variants: {
      active: {
        true: "border-foreground/30 bg-card text-foreground ring-1 ring-foreground/10 shadow-[0_8px_22px_-14px_rgba(15,23,42,0.2)] dark:border-white/25 dark:ring-white/12 dark:shadow-[0_10px_26px_-14px_rgba(0,0,0,0.7)]",
        false:
          "border-border/75 bg-card/65 text-muted-foreground hover:border-foreground/20 hover:bg-card hover:text-foreground dark:border-white/[0.08] dark:bg-white/[0.02] dark:hover:border-white/18",
      },
    },
    defaultVariants: {
      active: false,
    },
  },
);
/** 推理思考深度档位 */
export type ReasoningEffortLevel = "low" | "medium" | "high" | "max";

/** 展示变体 */
export type ReasoningEffortVariant =
  | "stepped"
  | "segmented"
  | "popover"
  | "icon"
  | "budget"
  | "cards"
  | "dial"
  | "spectrum"
  | "orbit"
  | "rack"
  | "matrix";

export interface ReasoningEffortOption {
  value: ReasoningEffortLevel;
  label: string;
  description: string;
  latency: string;
  /** 可选思考预算 Token 估值（如 "2K" / "8K" / "24K" / "64K"） */
  tokenBudget?: string;
  /** 可选推荐或场景徽标（如 "默认"） */
  badge?: string;
  bars: 1 | 2 | 3 | 4;
}

/** 组件内部生成的文案；含变量的文案为函数 */
export interface ReasoningEffortLabels {
  /** 外层 fieldset 的无障碍名称 */
  group: string;
  /** stepped 滑块的无障碍名称 */
  stepped: string;
  /** segmented 单选组名称 */
  segmented: string;
  /** cards 单选组名称 */
  cards: string;
  /** dial 旋钮名称 */
  dial: string;
  /** spectrum 档位条名称 */
  spectrum: string;
  /** orbit 档位轨名称 */
  orbit: string;
  /** rack 拨片组名称 */
  rack: string;
  /** rack 单个拨片名称；stage 为罗马数字序号 */
  rackStage: (stage: string, label: string) => string;
  /** matrix 档位条名称 */
  matrix: string;
  /** popover 触发按钮名称 */
  popoverTrigger: (label: string) => string;
  /** popover 面板标题 */
  popoverTitle: string;
  /** popover 面板右上角刻度说明 */
  popoverScale: string;
  /** icon 循环按钮名称 */
  iconTrigger: (label: string) => string;
  /** budget 卡片标题 */
  budgetTitle: string;
  /** budget 滑轨名称 */
  budgetTrack: string;
  /** budget 卡「预计思考量」行标题 */
  budgetTokens: string;
  /** budget 卡思考量数值，budget 为档位的 tokenBudget */
  budgetTokensValue: (budget: string) => string;
  /** budget 卡「预计等待」行标题 */
  budgetLatency: string;
}

export interface ReasoningEffortProps extends Omit<
  ComponentProps<"fieldset">,
  "children" | "onChange"
> {
  /** 受控当前推理深度 */
  value?: ReasoningEffortLevel;
  /** 非受控初始推理深度，默认 "medium" */
  defaultValue?: ReasoningEffortLevel;
  /** 展示变体，默认 "segmented" */
  variant?: ReasoningEffortVariant;
  /** stepped 形态肩峰浮层内展示的模型版本号前缀，默认 "4.7" */
  modelLabel?: string;
  /** 是否在紧凑变体中附带预计耗时提示 */
  showMeta?: boolean;
  /** 禁用切换 */
  disabled?: boolean;
  /** 档位配置（文案、耗时、预算）；省略时使用内置 4 档配置 DEFAULT_REASONING_OPTIONS */
  options?: ReasoningEffortOption[];
  /** 覆盖组件内部文案 */
  labels?: Partial<ReasoningEffortLabels>;
  /** 档位变更回调 */
  onValueChange?: (value: ReasoningEffortLevel) => void;
}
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

const paintSpectrumCanvas = (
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

const paintOrbitCanvas = (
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

const paintMatrixCanvas = (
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
interface EffortSpring {
  value: number;
  velocity: number;
  target: number;
}

const createEffortSpring = (initial: number): EffortSpring => ({
  value: initial,
  velocity: 0,
  target: initial,
});

const stepSpring = (
  s: EffortSpring,
  dt: number,
  stiffness = 260,
  damping = 22,
  reduced = false,
): boolean => {
  if (reduced) {
    s.value = s.target;
    s.velocity = 0;
    return true;
  }
  const accel = (s.target - s.value) * stiffness - s.velocity * damping;
  s.velocity += accel * dt;
  s.value += s.velocity * dt;
  return Math.abs(s.target - s.value) < 0.001 && Math.abs(s.velocity) < 0.002;
};

const EFFORT_RGB_STOPS: readonly [number, number, number][] = [
  [56, 189, 248],
  [59, 130, 246],
  [139, 92, 246],
  [217, 70, 239],
];

const sampleEffortRgb = (pos: number, count = 4): [number, number, number] => {
  const maxStop = EFFORT_RGB_STOPS.length - 1;
  const scaled = count <= 1 ? 0 : (pos / (count - 1)) * maxStop;
  const clamped = Math.max(0, Math.min(maxStop, scaled));
  const lo = Math.floor(clamped);
  const hi = Math.min(maxStop, lo + 1);
  const t = clamped - lo;
  const a = EFFORT_RGB_STOPS[lo]!;
  const b = EFFORT_RGB_STOPS[hi]!;
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
};

const rgbCss = (rgb: [number, number, number], alpha = 1): string =>
  alpha >= 1
    ? `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`
    : `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;

const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);

const setupHidpiCanvas = (canvas: HTMLCanvasElement, w: number, h: number) => {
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

const observeCanvasBox = (canvas: HTMLCanvasElement, fallbackW: number, fallbackH: number) => {
  const measure = () => {
    const rect = canvas.getBoundingClientRect();
    return {
      w: Math.max(240, Math.round(rect.width || fallbackW)),
      h: Math.max(64, Math.round(rect.height || fallbackH)),
    };
  };
  let box = measure();
  const ro =
    typeof ResizeObserver === "function"
      ? new ResizeObserver(() => {
          box = measure();
        })
      : null;
  ro?.observe(canvas);
  return {
    get: () => box,
    disconnect: () => ro?.disconnect(),
  };
};

const attachLoopPauseObservers = (
  canvas: HTMLCanvasElement,
  onVisibilityChange: (inView: boolean, docVisible: boolean) => void,
) => {
  let inView = true;
  let docVisible = typeof document === "undefined" || !document.hidden;
  const io =
    typeof IntersectionObserver === "function"
      ? new IntersectionObserver(([entry]) => {
          inView = entry ? entry.isIntersecting || entry.intersectionRatio > 0 : true;
          onVisibilityChange(inView, docVisible);
        })
      : null;
  io?.observe(canvas);
  const onDoc = () => {
    docVisible = !document.hidden;
    onVisibilityChange(inView, docVisible);
  };
  if (typeof document !== "undefined") document.addEventListener("visibilitychange", onDoc);
  return () => {
    io?.disconnect();
    if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onDoc);
  };
};

const startEffortCanvasLoop = (
  canvas: HTMLCanvasElement,
  onFrame: (dt: number, now: number, reduced: boolean) => void,
) => {
  const reduced = prefersReducedMotion();
  let active = true;
  let raf = 0;
  let visible = typeof document === "undefined" || !document.hidden;
  let last = performance.now();

  const stop = () => {
    if (raf !== 0) {
      window.cancelAnimationFrame(raf);
      raf = 0;
    }
  };
  const schedule = () => {
    if (active && !reduced && visible && raf === 0) raf = window.requestAnimationFrame(tick);
  };
  const tick = (now: number) => {
    raf = 0;
    if (!active) return;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    onFrame(dt, now, reduced);
    schedule();
  };

  const detach = attachLoopPauseObservers(canvas, (inView, docVisible) => {
    visible = inView && docVisible;
    if (visible) {
      last = performance.now();
      schedule();
    } else {
      stop();
    }
  });
  tick(last);
  return () => {
    active = false;
    stop();
    detach();
  };
};

const resolveRadioArrowIndex = (key: string, idx: number, len: number): number | null => {
  if (len <= 0) return null;
  if (key === "ArrowRight" || key === "ArrowDown") return (idx + 1) % len;
  if (key === "ArrowLeft" || key === "ArrowUp") return (idx - 1 + len) % len;
  if (key === "Home") return 0;
  if (key === "End") return len - 1;
  return null;
};

const handleRadioArrowKey = <T extends { value: V }, V>(
  event: { key: string; preventDefault: () => void },
  idx: number,
  options: readonly T[],
  disabled: boolean,
  onSelect: (value: V) => void,
  refs: { current: (HTMLButtonElement | null)[] },
) => {
  if (disabled) return;
  const nextIdx = resolveRadioArrowIndex(event.key, idx, options.length);
  if (nextIdx === null) return;
  event.preventDefault();
  const next = options[nextIdx];
  if (next) onSelect(next.value);
  refs.current[nextIdx]?.focus();
};

const DIAL_CENTER = 86;
const DIAL_ARC_R = 68;
const DIAL_MIN_DEG = -135;
const DIAL_MAX_DEG = 135;
const DIAL_SPAN_DEG = DIAL_MAX_DEG - DIAL_MIN_DEG;
const DIAL_ARC_LEN = (DIAL_ARC_R * Math.PI * DIAL_SPAN_DEG) / 180;
const DIAL_TICK_COUNT = 37;

const dialPolar = (deg: number, radius: number) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: DIAL_CENTER + radius * Math.cos(rad), y: DIAL_CENTER + radius * Math.sin(rad) };
};

const DIAL_FULL_ARC = (() => {
  const start = dialPolar(DIAL_MIN_DEG, DIAL_ARC_R);
  const end = dialPolar(DIAL_MAX_DEG, DIAL_ARC_R);
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${DIAL_ARC_R} ${DIAL_ARC_R} 0 1 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
})();

const ORBIT_SHELL_RADII = [20, 35, 50, 65] as const;

const orbitIndexFromPointer = (
  rect: DOMRect,
  clientX: number,
  clientY: number,
  count: number,
): number => {
  const dist = Math.hypot(
    clientX - (rect.left + rect.width / 2),
    clientY - (rect.top + rect.height / 2),
  );
  const scale = rect.width > 0 ? 156 / rect.width : 1;
  const r = dist * scale;
  let best = 0;
  let bestDiff = Infinity;
  const n = Math.min(count, ORBIT_SHELL_RADII.length);
  for (let i = 0; i < n; i += 1) {
    const diff = Math.abs(r - ORBIT_SHELL_RADII[i]!);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = i;
    }
  }
  return best;
};

const dialPosFromPointer = (rect: DOMRect, clientX: number, clientY: number, count: number) => {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const rawDeg = (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI + 90;
  const normalized = rawDeg > 180 ? rawDeg - 360 : rawDeg;
  const clamped = Math.min(DIAL_MAX_DEG, Math.max(DIAL_MIN_DEG, normalized));
  const ratio = (clamped - DIAL_MIN_DEG) / DIAL_SPAN_DEG;
  return ratio * Math.max(1, count - 1);
};
const useDialSpring = (targetIdx: number, dragPos: number | null) => {
  const [pos, setPos] = useState(targetIdx);
  const springRef = useRef(createEffortSpring(targetIdx));
  const dragRef = useRef(false);
  const rafRef = useRef(0);
  const lastRef = useRef(0);

  useEffect(() => {
    const s = springRef.current;
    s.target = dragPos ?? targetIdx;
    dragRef.current = dragPos !== null;
    if (rafRef.current) return;
    const reduced = prefersReducedMotion();
    lastRef.current = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastRef.current) / 1000));
      lastRef.current = now;
      const dragging = dragRef.current;
      const settled = stepSpring(s, dt, dragging ? 420 : 250, dragging ? 32 : 21, reduced);
      setPos(s.value);
      rafRef.current = settled ? 0 : window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);
  }, [targetIdx, dragPos]);

  useEffect(() => () => window.cancelAnimationFrame(rafRef.current), []);

  return pos;
};

const DialTickLines = ({
  activeDeg,
  accent,
}: {
  activeDeg: number;
  accent: [number, number, number];
}) => (
  <>
    {Array.from({ length: DIAL_TICK_COUNT }).map((_, i) => {
      const deg = DIAL_MIN_DEG + (i / (DIAL_TICK_COUNT - 1)) * DIAL_SPAN_DEG;
      const major = i % 12 === 0;
      const p1 = dialPolar(deg, major ? 74 : 76);
      const p2 = dialPolar(deg, major ? 82 : 80);
      const lit = deg <= activeDeg + 1;
      return (
        <line
          key={deg}
          x1={p1.x}
          y1={p1.y}
          x2={p2.x}
          y2={p2.y}
          strokeWidth={major ? 1.8 : 1}
          strokeLinecap="round"
          stroke={lit ? rgbCss(accent, major ? 1 : 0.75) : "rgba(255,255,255,0.2)"}
        />
      );
    })}
  </>
);

const DialGaugeRing = ({
  pos,
  count,
  accent,
}: {
  pos: number;
  count: number;
  accent: [number, number, number];
}) => {
  const ratio = count <= 1 ? 0 : Math.max(0, Math.min(1, pos / (count - 1)));
  const activeDeg = DIAL_MIN_DEG + ratio * DIAL_SPAN_DEG;
  const dashOffset = DIAL_ARC_LEN * (1 - ratio);

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 172 172"
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
    >
      <path
        d={DIAL_FULL_ARC}
        fill="none"
        strokeWidth={4.5}
        strokeLinecap="round"
        className="stroke-white/10"
      />
      <path
        d={DIAL_FULL_ARC}
        fill="none"
        strokeWidth={4.5}
        strokeLinecap="round"
        stroke={rgbCss(accent)}
        strokeDasharray={DIAL_ARC_LEN}
        strokeDashoffset={dashOffset}
        style={{ filter: `drop-shadow(0 0 6px ${rgbCss(accent, 0.72)})` }}
      />
      <DialTickLines activeDeg={activeDeg} accent={accent} />
    </svg>
  );
};

const DialMachinedCap = ({
  deg,
  accent,
  opt,
}: {
  deg: number;
  accent: [number, number, number];
  opt: ReasoningEffortOption;
}) => (
  <div className="relative flex size-[104px] items-center justify-center rounded-full border border-solid border-white/15 bg-[conic-gradient(from_210deg,#2a2e3b,#171a23,#323747,#151821,#2a2e3b)] shadow-[0_14px_28px_-10px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.22)]">
    <span
      aria-hidden="true"
      style={{ transform: `rotate(${deg.toFixed(2)}deg)` }}
      className="pointer-events-none absolute inset-1.5 rounded-full"
    >
      <span
        style={{
          backgroundColor: rgbCss(accent),
          boxShadow: `0 0 10px ${rgbCss(accent, 0.9)}`,
        }}
        className="absolute top-1 left-1/2 h-3 w-1 -translate-x-1/2 rounded-full"
      />
    </span>
    <div className="flex size-[66px] flex-col items-center justify-center rounded-full border border-solid border-white/10 bg-[#0b0d13] shadow-[inset_0_2px_8px_rgba(0,0,0,0.85)]">
      <span className="text-xs font-semibold tracking-tight text-white">{opt.label}</span>
      <span className="font-mono text-[10px] text-[#c3c8da] tabular-nums">
        {opt.tokenBudget ?? opt.latency}
      </span>
    </div>
  </div>
);

interface DialDetentsProps {
  options: ReasoningEffortOption[];
  current: ReasoningEffortLevel;
  accent: [number, number, number];
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}

const DialDetentPills = ({ options, current, accent, disabled, onSelect }: DialDetentsProps) => (
  <div className="inline-flex items-center gap-1 rounded-full border border-solid border-white/10 bg-[#12141c] p-1 shadow-[0_10px_24px_-12px_rgba(15,23,42,0.45)]">
    {options.map((item) => {
      const active = item.value === current;
      return (
        <button
          key={item.value}
          type="button"
          aria-pressed={active}
          disabled={disabled}
          onClick={() => onSelect(item.value)}
          style={active ? { boxShadow: `inset 0 0 0 1px ${rgbCss(accent, 0.55)}` } : undefined}
          className={cn(
            `inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border-0 px-3 font-sans text-[11px] font-medium transition-colors duration-(--ui-duration-fast) disabled:cursor-not-allowed disabled:opacity-45 ${REASONING_EFFORT_FOCUS_RING}`,
            active ? "bg-white/14 text-white" : "bg-transparent text-[#b8bfd4] hover:text-white",
          )}
        >
          <span>{item.label}</span>
        </button>
      );
    })}
  </div>
);

interface ReasoningDialProps {
  current: ReasoningEffortLevel;
  options: ReasoningEffortOption[];
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}

const DialHiddenRange = ({
  opt,
  activeIdx,
  options,
  disabled,
  onSelect,
}: {
  opt: ReasoningEffortOption;
  activeIdx: number;
  options: ReasoningEffortOption[];
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}) => (
  <input
    type="range"
    aria-label={useEffortLabels().dial}
    aria-valuetext={`${opt.label} ${opt.tokenBudget ?? ""}`.trim()}
    min={0}
    max={Math.max(0, options.length - 1)}
    step={1}
    value={activeIdx}
    disabled={disabled}
    onChange={(e) => {
      const next = options[Number(e.target.value)]?.value;
      if (next) onSelect(next);
    }}
    className="pointer-events-none absolute inset-0 m-0 size-full appearance-none rounded-full opacity-0"
  />
);

interface DialSurfaceProps extends ReasoningDialProps {
  activeIdx: number;
  springPos: number;
  opt: ReasoningEffortOption;
  deg: number;
  accent: [number, number, number];
  dragPos: number | null;
  setDragPos: (next: number | null) => void;
}

const DialWheelSurface = (p: DialSurfaceProps) => {
  const updatePointer = (e: ReactPointerEvent<HTMLDivElement>) => {
    const nextPos = dialPosFromPointer(
      e.currentTarget.getBoundingClientRect(),
      e.clientX,
      e.clientY,
      p.options.length,
    );
    p.setDragPos(nextPos);
    const snapped = p.options[Math.round(nextPos)]?.value;
    if (snapped && snapped !== p.current) p.onSelect(snapped);
  };

  return (
    <div
      onPointerDown={(e) => {
        if (p.disabled) return;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        updatePointer(e);
      }}
      onPointerMove={(e) => p.dragPos !== null && updatePointer(e)}
      onPointerUp={() => p.setDragPos(null)}
      onPointerCancel={() => p.setDragPos(null)}
      className={cn(
        "relative flex size-[172px] touch-none items-center justify-center rounded-full border border-solid border-white/12 bg-[radial-gradient(circle_at_35%_25%,#222634,#0e1017_72%)] shadow-[0_22px_48px_-18px_rgba(15,23,42,0.55),inset_0_1px_1px_rgba(255,255,255,0.14)] select-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
        p.disabled
          ? "cursor-not-allowed opacity-50"
          : p.dragPos !== null
            ? "cursor-grabbing"
            : "cursor-grab",
      )}
    >
      <DialGaugeRing pos={p.springPos} count={p.options.length} accent={p.accent} />
      <DialMachinedCap deg={p.deg} accent={p.accent} opt={p.opt} />
      <DialHiddenRange
        opt={p.opt}
        activeIdx={p.activeIdx}
        options={p.options}
        disabled={p.disabled}
        onSelect={p.onSelect}
      />
    </div>
  );
};

const ReasoningEffortDial = (p: ReasoningDialProps) => {
  const [dragPos, setDragPos] = useState<number | null>(null);
  const activeIdx = Math.max(
    0,
    p.options.findIndex((o) => o.value === p.current),
  );
  const springPos = useDialSpring(activeIdx, dragPos);
  const clampedIdx = Math.max(0, Math.min(p.options.length - 1, Math.round(springPos)));
  const opt = p.options[clampedIdx] ?? p.options[0]!;
  const ratio =
    p.options.length <= 1 ? 0 : Math.max(0, Math.min(1, springPos / (p.options.length - 1)));
  const deg = DIAL_MIN_DEG + ratio * DIAL_SPAN_DEG;
  const accent = sampleEffortRgb(springPos, p.options.length);

  return (
    <div className="flex flex-col items-center gap-4">
      <DialWheelSurface
        {...p}
        activeIdx={activeIdx}
        springPos={springPos}
        opt={opt}
        deg={deg}
        accent={accent}
        dragPos={dragPos}
        setDragPos={setDragPos}
      />
      <DialDetentPills
        options={p.options}
        current={p.current}
        accent={accent}
        disabled={p.disabled}
        onSelect={p.onSelect}
      />
    </div>
  );
};
const useSpectrumLoop = (
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  targetIdx: number,
  count: number,
) => {
  const springRef = useRef(createEffortSpring(targetIdx));

  useEffect(() => {
    springRef.current.target = targetIdx;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const box = observeCanvasBox(canvas, 340, 86);
    const stopLoop = startEffortCanvasLoop(canvas, (dt, now, reduced) => {
      stepSpring(springRef.current, dt, 240, 21, reduced);
      const { w, h } = box.get();
      const ctx = setupHidpiCanvas(canvas, w, h);
      if (ctx) paintSpectrumCanvas(ctx, w, h, springRef.current.value, count, now / 1000, reduced);
    });
    return () => {
      stopLoop();
      box.disconnect();
    };
  }, [canvasRef, targetIdx, count]);
};

interface ReasoningExpressiveProps {
  current: ReasoningEffortLevel;
  options: ReasoningEffortOption[];
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}

interface SpectrumStripProps {
  options: ReasoningEffortOption[];
  activeIdx: number;
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}

const SpectrumTouchStrip = ({ options, activeIdx, disabled, onSelect }: SpectrumStripProps) => (
  <EffortRadioStrip
    options={options}
    activeIdx={activeIdx}
    disabled={disabled}
    label={useEffortLabels().spectrum}
    showTopGlow
    surfaceClass="relative grid grid-cols-4 border-t border-solid border-white/10 bg-[#0c0e14]"
    buttonClass="flex cursor-pointer flex-col items-center gap-0.5 border-0 border-r border-solid border-white/[0.06] bg-transparent px-2 py-2.5 font-sans transition-colors last:border-r-0 disabled:cursor-not-allowed disabled:opacity-45"
    activeClass="bg-white/[0.06] text-white"
    idleClass="text-[#b6bdd2] hover:bg-white/[0.03] hover:text-white"
    metaClass="font-mono text-[10px] text-[#a5adc4] tabular-nums"
    onSelect={onSelect}
  />
);

const SpectrumScrubCanvas = (p: ReasoningExpressiveProps & { activeIdx: number }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scrubbing, setScrubbing] = useState(false);
  useSpectrumLoop(canvasRef, p.activeIdx, p.options.length);

  const pickByX = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(0.999, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const next = p.options[Math.floor(ratio * p.options.length)]?.value;
    if (next && next !== p.current) p.onSelect(next);
  };

  return (
    <div
      onPointerDown={(e) => {
        if (p.disabled) return;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        setScrubbing(true);
        pickByX(e);
      }}
      onPointerMove={(e) => scrubbing && pickByX(e)}
      onPointerUp={() => setScrubbing(false)}
      onPointerCancel={() => setScrubbing(false)}
      className={cn(
        "relative h-[88px] w-full touch-none select-none",
        p.disabled
          ? "cursor-not-allowed opacity-50"
          : scrubbing
            ? "cursor-grabbing"
            : "cursor-ew-resize",
      )}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="block size-full" />
    </div>
  );
};

const ReasoningEffortSpectrum = (p: ReasoningExpressiveProps) => {
  const activeIdx = Math.max(
    0,
    p.options.findIndex((o) => o.value === p.current),
  );
  const opt = p.options[activeIdx] ?? p.options[0]!;

  return (
    <div className="w-full max-w-[376px] overflow-hidden rounded-2xl border border-solid border-white/12 bg-[linear-gradient(180deg,#161923_0%,#0f1118_100%)] shadow-[0_22px_48px_-18px_rgba(15,23,42,0.55),inset_0_1px_0_rgba(255,255,255,0.12)]">
      <div className="flex items-center justify-between px-4 pt-3 pb-1 text-[11px]">
        <span className="font-mono tracking-wider text-[#b6bdd2] uppercase">RESONANCE EQ</span>
        <span className="font-mono text-white tabular-nums">
          {opt.label} · {opt.tokenBudget ?? "—"} · {opt.latency}
        </span>
      </div>
      <SpectrumScrubCanvas {...p} activeIdx={activeIdx} />
      <SpectrumTouchStrip
        options={p.options}
        activeIdx={activeIdx}
        disabled={p.disabled}
        onSelect={p.onSelect}
      />
    </div>
  );
};

const useOrbitLoop = (canvasRef: React.RefObject<HTMLCanvasElement | null>, targetIdx: number) => {
  const springRef = useRef(createEffortSpring(targetIdx));

  useEffect(() => {
    springRef.current.target = targetIdx;
    const canvas = canvasRef.current;
    if (!canvas) return;
    return startEffortCanvasLoop(canvas, (dt, now, reduced) => {
      stepSpring(springRef.current, dt, 220, 20, reduced);
      const ctx = setupHidpiCanvas(canvas, 156, 156);
      if (ctx) paintOrbitCanvas(ctx, 156, springRef.current.value, now / 1000, reduced);
    });
  }, [canvasRef, targetIdx]);
};

interface OrbitNotchItemProps {
  opt: ReasoningEffortOption;
  idx: number;
  count: number;
  active: boolean;
  disabled: boolean;
  buttonRef: (el: HTMLButtonElement | null) => void;
  onSelect: () => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => void;
}

const OrbitNotchItem = ({ buttonRef, ...p }: OrbitNotchItemProps) => {
  const rgb = sampleEffortRgb(p.idx, p.count);
  return (
    <button
      ref={buttonRef}
      type="button"
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="radio"
      aria-checked={p.active}
      tabIndex={p.active ? 0 : -1}
      disabled={p.disabled}
      onClick={p.onSelect}
      onKeyDown={p.onKeyDown}
      className={cn(
        `relative flex w-full cursor-pointer items-center justify-between gap-2 overflow-hidden rounded-xl border border-solid px-3 py-2 text-left font-sans transition-[background-color,border-color] duration-(--ui-duration-fast) disabled:cursor-not-allowed disabled:opacity-45 ${REASONING_EFFORT_FOCUS_RING}`,
        p.active
          ? "border-white/18 bg-white/[0.09] text-white"
          : "border-transparent bg-transparent text-[#b6bdd2] hover:bg-white/[0.04] hover:text-white",
      )}
    >
      <span
        aria-hidden="true"
        style={{
          backgroundColor: p.active ? rgbCss(rgb) : "rgba(255,255,255,0.16)",
          boxShadow: p.active ? `0 0 10px ${rgbCss(rgb, 0.9)}` : undefined,
        }}
        className="h-4 w-1 shrink-0 rounded-full transition-colors"
      />
      <span className="inline-flex min-w-0 flex-1 items-center gap-2">
        <span className="font-mono text-[10px] text-[#b6bdd2] tabular-nums">0{p.idx + 1}</span>
        <span className="text-xs font-medium text-white">{p.opt.label}</span>
      </span>
      <span className="font-mono text-[10.5px] text-[#c2c8dc] tabular-nums">
        {p.opt.tokenBudget ?? "—"} · {p.opt.latency}
      </span>
    </button>
  );
};

const OrbitNotchRail = ({
  options,
  activeIdx,
  disabled,
  onSelect,
}: {
  options: ReasoningEffortOption[];
  activeIdx: number;
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}) => {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const labels = useEffortLabels();
  return (
    <div
      role="radiogroup"
      aria-label={labels.orbit}
      className="flex w-full min-w-0 flex-1 flex-col gap-1"
    >
      {options.map((opt, idx) => (
        <OrbitNotchItem
          key={opt.value}
          opt={opt}
          idx={idx}
          count={options.length}
          active={idx === activeIdx}
          disabled={disabled}
          buttonRef={(el) => {
            refs.current[idx] = el;
          }}
          onSelect={() => onSelect(opt.value)}
          onKeyDown={(e) => handleRadioArrowKey(e, idx, options, disabled, onSelect, refs)}
        />
      ))}
    </div>
  );
};

const ReasoningEffortOrbit = (p: ReasoningExpressiveProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeIdx = Math.max(
    0,
    p.options.findIndex((o) => o.value === p.current),
  );
  useOrbitLoop(canvasRef, activeIdx);

  const pickOrbit = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (p.disabled) return;
    const idx = orbitIndexFromPointer(
      e.currentTarget.getBoundingClientRect(),
      e.clientX,
      e.clientY,
      p.options.length,
    );
    const next = p.options[idx]?.value;
    if (next && next !== p.current) p.onSelect(next);
  };

  return (
    <div className="flex w-full max-w-[404px] flex-col items-center gap-4 rounded-2xl border border-solid border-white/12 bg-[radial-gradient(circle_at_24%_50%,#191d2b_0%,#0c0e15_70%)] p-4 shadow-[0_22px_48px_-18px_rgba(15,23,42,0.58),inset_0_1px_0_rgba(255,255,255,0.12)] sm:flex-row">
      <div className="flex flex-col items-center gap-1">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          onPointerDown={pickOrbit}
          className={cn(
            "block size-[156px] shrink-0",
            p.disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
          )}
        />
        <span className="font-mono text-[10px] tracking-widest text-[#b6bdd2] uppercase tabular-nums">
          ORBIT 0{activeIdx + 1} / 0{p.options.length}
        </span>
      </div>
      <OrbitNotchRail
        options={p.options}
        activeIdx={activeIdx}
        disabled={p.disabled}
        onSelect={p.onSelect}
      />
    </div>
  );
};
const BAR_HEIGHTS = ["h-1.5", "h-2", "h-2.5", "h-3"] as const;

const ReasoningSignalBars = ({ bars, active }: { bars: number; active: boolean }) => (
  <span aria-hidden="true" className="inline-flex h-3 items-end gap-[2px]">
    {BAR_HEIGHTS.map((height, idx) => {
      const lit = idx < bars;
      return (
        <span
          key={height}
          className={cn(
            "w-[2.5px] rounded-full transition-colors",
            height,
            lit
              ? active
                ? "bg-foreground"
                : "bg-muted-foreground/75"
              : "bg-foreground/15 dark:bg-white/14",
          )}
        />
      );
    })}
  </span>
);

const PopoverOptionRow = ({
  opt,
  active,
  onPick,
}: {
  opt: ReasoningEffortOption;
  active: boolean;
  onPick: () => void;
}) => (
  <button
    type="button"
    aria-label={`${opt.label} ${opt.latency}${opt.tokenBudget ? ` ${opt.tokenBudget}` : ""}`}
    aria-pressed={active}
    onClick={onPick}
    className={cn(
      "flex w-full cursor-pointer items-start justify-between gap-3 rounded-lg border-0 px-2.5 py-2 text-left font-sans transition-colors",
      active
        ? "bg-secondary/90 text-foreground"
        : "bg-transparent text-foreground hover:bg-secondary/55",
      REASONING_EFFORT_FOCUS_RING,
    )}
  >
    <span className="flex min-w-0 items-start gap-2.5">
      <span className="mt-0.5 shrink-0">
        <ReasoningSignalBars bars={opt.bars} active={active} />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
          <span>{opt.label}</span>
          {opt.badge && (
            <span className="rounded bg-background/90 px-1.5 py-0.5 text-[10px] font-normal text-muted-foreground ring-1 ring-inset ring-border/80 dark:bg-white/8 dark:ring-white/10">
              {opt.badge}
            </span>
          )}
        </span>
        <span className="text-[11px] leading-snug text-muted-foreground">{opt.description}</span>
      </span>
    </span>
    <span className="flex shrink-0 items-center gap-2 pt-0.5">
      <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {opt.latency}
        {opt.tokenBudget ? ` · ${opt.tokenBudget}` : ""}
      </span>
      <span aria-hidden="true" className="inline-flex size-3.5 items-center justify-center">
        {active && <Check className="size-3.5 text-foreground" />}
      </span>
    </span>
  </button>
);

const PopoverTriggerButton = ({
  activeOpt,
  showMeta,
  disabled,
  className,
  ...props
}: ComponentProps<"button"> & {
  activeOpt: ReasoningEffortOption;
  showMeta: boolean;
}) => (
  <button
    type="button"
    disabled={disabled}
    aria-label={useEffortLabels().popoverTrigger(activeOpt.label)}
    className={cn(
      "inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border border-solid border-border/90 bg-card px-3 font-sans text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-secondary/65 disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/12 dark:hover:bg-white/[0.06]",
      REASONING_EFFORT_FOCUS_RING,
      className,
    )}
    {...props}
  >
    <ReasoningSignalBars bars={activeOpt.bars} active />
    <span>{activeOpt.label}</span>
    {showMeta && (
      <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {activeOpt.latency}
      </span>
    )}
    <ChevronDown aria-hidden="true" className="size-3 text-muted-foreground" />
  </button>
);

interface ReasoningPopoverProps {
  current: ReasoningEffortLevel;
  options: ReasoningEffortOption[];
  showMeta: boolean;
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}

const ReasoningEffortPopover = (p: ReasoningPopoverProps) => {
  const labels = useEffortLabels();
  const [open, setOpen] = useState(false);
  const activeOpt = p.options.find((item) => item.value === p.current) ?? p.options[0]!;

  return (
    <BasePopover.Root open={open} onOpenChange={setOpen}>
      <BasePopover.Trigger
        render={
          <PopoverTriggerButton activeOpt={activeOpt} showMeta={p.showMeta} disabled={p.disabled} />
        }
      />
      <BasePopover.Portal>
        <BasePopover.Positioner
          side="bottom"
          align="start"
          sideOffset={8}
          collisionPadding={12}
          className="z-(--ui-z-popover)"
        >
          <BasePopover.Popup
            data-slot="reasoning-effort-popover"
            className="w-72 overflow-hidden rounded-xl border border-solid border-border/90 bg-popover/98 p-1.5 text-popover-foreground shadow-[0_14px_36px_-12px_rgba(15,23,42,0.24)] backdrop-blur-xl outline-none dark:border-white/12 dark:shadow-[0_18px_42px_-12px_rgba(0,0,0,0.82)]"
          >
            <div className="flex items-center justify-between px-2.5 pt-1 pb-1.5">
              <span className="text-[11px] font-medium text-muted-foreground">
                {labels.popoverTitle}
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">
                {labels.popoverScale}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              {p.options.map((opt) => (
                <PopoverOptionRow
                  key={opt.value}
                  opt={opt}
                  active={opt.value === p.current}
                  onPick={() => {
                    p.onSelect(opt.value);
                    setOpen(false);
                  }}
                />
              ))}
            </div>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
};
interface SegmentedProps {
  current: ReasoningEffortLevel;
  options: ReasoningEffortOption[];
  showMeta: boolean;
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}

const SegmentedButton = ({
  opt,
  active,
  showMeta,
  disabled,
  buttonRef,
  onSelect,
  onKeyDown,
}: {
  opt: ReasoningEffortOption;
  active: boolean;
  showMeta: boolean;
  disabled: boolean;
  buttonRef: (node: HTMLButtonElement | null) => void;
  onSelect: () => void;
  onKeyDown: (e: ReactKeyboardEvent<HTMLButtonElement>) => void;
}) => (
  <button
    ref={buttonRef}
    type="button"
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
    role="radio"
    aria-checked={active}
    tabIndex={active ? 0 : -1}
    disabled={disabled}
    onClick={onSelect}
    onKeyDown={onKeyDown}
    className={cn(
      `relative z-10 inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-transparent px-3 font-sans text-xs font-medium transition-colors duration-(--ui-duration-normal) disabled:cursor-not-allowed disabled:opacity-45 ${REASONING_EFFORT_FOCUS_RING}`,
      active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
    )}
  >
    <ReasoningSignalBars bars={opt.bars} active={active} />
    <span>{opt.label}</span>
    {showMeta && (
      <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
        {opt.latency}
      </span>
    )}
  </button>
);

const useSegmentedPill = (
  trackRef: React.RefObject<HTMLDivElement | null>,
  refs: React.RefObject<(HTMLButtonElement | null)[]>,
  activeIdx: number,
) => {
  const [pill, setPill] = useState({ left: 0, width: 0, ready: false });
  useEffect(() => {
    const sync = () => {
      const el = refs.current[activeIdx];
      if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth, ready: true });
    };
    sync();
    if (typeof ResizeObserver !== "function") return;
    const ro = new ResizeObserver(sync);
    if (trackRef.current) ro.observe(trackRef.current);
    const activeEl = refs.current[activeIdx];
    if (activeEl) ro.observe(activeEl);
    return () => ro.disconnect();
  }, [trackRef, refs, activeIdx]);
  return pill;
};

const ReasoningEffortSegmented = (p: SegmentedProps) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeIdx = Math.max(
    0,
    p.options.findIndex((o) => o.value === p.current),
  );
  const pill = useSegmentedPill(trackRef, refs, activeIdx);
  const labels = useEffortLabels();

  return (
    <div
      ref={trackRef}
      role="radiogroup"
      aria-label={labels.segmented}
      className="relative inline-flex items-center rounded-full border border-solid border-border/90 bg-muted/75 p-1 shadow-[inset_0_1px_2px_rgba(15,23,42,0.05)] dark:border-white/10 dark:bg-white/[0.05]"
    >
      {pill.ready && (
        <span
          aria-hidden="true"
          style={{ width: pill.width, transform: `translateX(${pill.left - 4}px)` }}
          className="pointer-events-none absolute top-1 bottom-1 left-1 rounded-full border border-solid border-black/[0.06] bg-card shadow-[0_1px_3px_rgba(15,23,42,0.12)] transition-[transform,width] duration-(--ui-duration-normal) ease-[cubic-bezier(0.22,1,0.36,1)] dark:border-white/14 dark:bg-white/[0.12] dark:shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
        />
      )}
      {p.options.map((opt, idx) => (
        <SegmentedButton
          key={opt.value}
          opt={opt}
          active={opt.value === p.current}
          showMeta={p.showMeta}
          disabled={p.disabled}
          buttonRef={(node) => {
            refs.current[idx] = node;
          }}
          onSelect={() => p.onSelect(opt.value)}
          onKeyDown={(e) => handleRadioArrowKey(e, idx, p.options, p.disabled, p.onSelect, refs)}
        />
      ))}
    </div>
  );
};

const IconFloatingTip = ({ opt, open }: { opt: ReasoningEffortOption; open: boolean }) => (
  <div
    role="tooltip"
    aria-hidden={!open}
    className={cn(
      "pointer-events-none absolute bottom-full mb-2 rounded-full border border-solid border-border/90 bg-popover px-2.5 py-1 font-sans text-[11px] font-medium whitespace-nowrap text-popover-foreground shadow-md transition-[opacity,transform] duration-(--ui-duration-fast) dark:border-white/12",
      open ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0",
    )}
  >
    {opt.label}
    {opt.tokenBudget ? ` · ${opt.tokenBudget}` : ""}
  </div>
);

const ReasoningEffortIcon = ({
  current,
  options,
  disabled,
  onSelect,
}: {
  current: ReasoningEffortLevel;
  options: ReasoningEffortOption[];
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}) => {
  const [tipOpen, setTipOpen] = useState(false);
  const labels = useEffortLabels();
  const idx = Math.max(
    0,
    options.findIndex((o) => o.value === current),
  );
  const opt = options[idx] ?? options[0]!;

  return (
    <div className="relative inline-flex items-center justify-center">
      <IconFloatingTip opt={opt} open={tipOpen} />
      <button
        type="button"
        disabled={disabled}
        aria-label={labels.iconTrigger(opt.label)}
        onClick={() => {
          const next = options[(idx + 1) % options.length];
          if (next) onSelect(next.value);
          setTipOpen(true);
        }}
        onMouseEnter={() => setTipOpen(true)}
        onMouseLeave={() => setTipOpen(false)}
        onFocus={() => setTipOpen(true)}
        onBlur={() => setTipOpen(false)}
        className={cn(
          `inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-solid border-border/90 bg-card text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.08)] transition-[background-color,border-color,transform] duration-(--ui-duration-fast) hover:border-foreground/25 hover:bg-secondary/60 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/12 dark:hover:bg-white/[0.08] ${REASONING_EFFORT_FOCUS_RING}`,
        )}
      >
        <ReasoningSignalBars bars={opt.bars} active />
      </button>
    </div>
  );
};

const BUDGET_TICKS = [4, 5.5, 7, 8.5] as const;

const BudgetTicks = ({
  options,
  activeIdx,
}: {
  options: ReasoningEffortOption[];
  activeIdx: number;
}) => (
  <>
    {options.map((opt, idx) => {
      const stopRatio = options.length <= 1 ? 0 : idx / (options.length - 1);
      const h = BUDGET_TICKS[idx] ?? 6;
      return (
        <span
          key={opt.value}
          aria-hidden="true"
          style={{ left: `calc((100% - 20px) * ${stopRatio} + 10px)`, height: h }}
          className={cn(
            "pointer-events-none absolute top-1/2 z-10 w-[1.5px] -translate-x-1/2 -translate-y-1/2 rounded-full",
            idx === activeIdx
              ? "bg-black/45"
              : idx < activeIdx
                ? "bg-white/50"
                : "bg-black/20 dark:bg-white/25",
          )}
        />
      );
    })}
  </>
);

const BudgetTrack = ({
  options,
  activeIdx,
  activeLabel,
  disabled,
  onSelect,
}: {
  options: ReasoningEffortOption[];
  activeIdx: number;
  activeLabel: string;
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}) => {
  const ratio = options.length <= 1 ? 0 : activeIdx / (options.length - 1);
  const labels = useEffortLabels();

  return (
    <div className="relative h-5 w-full rounded-full bg-foreground/[0.08] shadow-[inset_0_1px_1px_rgba(15,23,42,0.06)] focus-within:ring-2 focus-within:ring-[#006aff]/70 dark:bg-white/[0.1]">
      <span
        aria-hidden="true"
        style={{ width: `calc((100% - 20px) * ${ratio} + 20px)` }}
        className="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#006aff] to-[#0059d4] shadow-[inset_0_1px_1px_rgba(255,255,255,0.22)] transition-[width] duration-(--ui-duration-normal) ease-out"
      />
      <BudgetTicks options={options} activeIdx={activeIdx} />
      <span
        aria-hidden="true"
        style={{ left: `calc((100% - 20px) * ${ratio} + 2px)` }}
        className="pointer-events-none absolute top-0.5 size-4 rounded-full bg-gradient-to-b from-white to-[#f3f4f6] shadow-[0_1px_2px_rgba(0,0,0,0.2)] transition-[left] duration-(--ui-duration-normal) ease-out"
      />
      <input
        type="range"
        aria-label={labels.budgetTrack}
        aria-valuetext={activeLabel}
        min={0}
        max={Math.max(0, options.length - 1)}
        step={1}
        value={activeIdx}
        disabled={disabled}
        onChange={(e) => {
          const next = options[Number(e.target.value)]?.value;
          if (next) onSelect(next);
        }}
        className="absolute inset-0 z-20 m-0 size-full cursor-pointer appearance-none opacity-0 disabled:cursor-not-allowed"
      />
    </div>
  );
};

const ReasoningEffortBudget = ({
  current,
  options,
  disabled,
  onSelect,
}: {
  current: ReasoningEffortLevel;
  options: ReasoningEffortOption[];
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}) => {
  const activeIdx = Math.max(
    0,
    options.findIndex((o) => o.value === current),
  );
  const opt = options[activeIdx] ?? options[0]!;
  const labels = useEffortLabels();

  return (
    <div className="flex w-full max-w-[320px] flex-col gap-3.5 rounded-2xl border border-solid border-border/90 bg-card p-4 shadow-[0_8px_28px_-14px_rgba(15,23,42,0.14)] dark:border-white/12 dark:shadow-[0_16px_38px_-14px_rgba(0,0,0,0.72)]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">{labels.budgetTitle}</span>
        <span className="rounded-md bg-secondary/85 px-2 py-0.5 text-xs font-medium text-foreground dark:bg-white/10">
          {opt.label}
        </span>
      </div>
      <BudgetTrack
        options={options}
        activeIdx={activeIdx}
        activeLabel={opt.label}
        disabled={disabled}
        onSelect={onSelect}
      />
      <div className="flex flex-col gap-1.5 border-t border-solid border-border/75 pt-3 text-xs dark:border-white/10">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">{labels.budgetTokens}</span>
          <span className="font-mono font-medium text-foreground tabular-nums">
            {opt.tokenBudget ? labels.budgetTokensValue(opt.tokenBudget) : "—"}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">{labels.budgetLatency}</span>
          <span className="font-mono font-medium text-foreground tabular-nums">{opt.latency}</span>
        </div>
      </div>
    </div>
  );
};
const STEPPED_W = 248;
const STEPPED_BUMP_H = 22;
const STEPPED_TRACK_H = 34;
const STEPPED_H = STEPPED_BUMP_H + STEPPED_TRACK_H;
const STEPPED_R = STEPPED_TRACK_H / 2;
const STEPPED_PAD = 2.5;
const THUMB_REST_W = STEPPED_TRACK_H - STEPPED_PAD * 2;
const THUMB_DRAG_W = THUMB_REST_W + 7;
const TICK_HEIGHTS = [5, 6.8, 8.6, 10.4] as const;

const f = (n: number) => n.toFixed(2);

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

const stopCenterX = (index: number, count: number) => {
  const span = STEPPED_W - STEPPED_R * 2;
  const t = count <= 1 ? 0 : index / (count - 1);
  return STEPPED_R + span * t;
};

interface ShellGeometry {
  path: string;
  labelX: number;
  bumpTop: number;
}

const buildFlatPillPath = () => {
  const r = STEPPED_R;
  const yTop = STEPPED_BUMP_H;
  const yBot = STEPPED_H;
  return (
    `M ${f(r)} ${f(yTop)} L ${f(STEPPED_W - r)} ${f(yTop)} ` +
    `A ${f(r)} ${f(r)} 0 0 1 ${f(STEPPED_W - r)} ${f(yBot)} ` +
    `L ${f(r)} ${f(yBot)} A ${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(yTop)} Z`
  );
};

const computeFootPoint = (edgeX: number, capCx: number, cy: number, phi: number, sign: -1 | 1) => {
  if (phi <= 0.001) return { x: edgeX, y: STEPPED_BUMP_H, onCap: false };
  return {
    x: capCx + sign * STEPPED_R * Math.sin(phi),
    y: cy - STEPPED_R * Math.cos(phi),
    onCap: true,
  };
};

const buildSteppedShell = (thumbCenter: number, open: number, plateauW: number): ShellGeometry => {
  if (open <= 0.002) {
    return { path: buildFlatPillPath(), labelX: thumbCenter, bumpTop: STEPPED_BUMP_H };
  }

  const r = STEPPED_R;
  const cxR = STEPPED_W - r;
  const cy = STEPPED_BUMP_H + r;
  const yPeak = STEPPED_BUMP_H - STEPPED_BUMP_H * open + 0.5;
  const halfP = Math.max(22, plateauW / 2);
  const shoulder = 13 + 7 * open;
  const center = Math.min(STEPPED_W - halfP - 8, Math.max(halfP + 8, thumbCenter));

  const phiL = 0.56 * smoothstep(r + 14, r - 14, center - halfP - shoulder);
  const phiR = 0.56 * smoothstep(cxR - 14, cxR + 14, center + halfP + shoulder);
  const fL = computeFootPoint(Math.max(r, center - halfP - shoulder), r, cy, phiL, -1);
  const fR = computeFootPoint(Math.min(cxR, center + halfP + shoulder), cxR, cy, phiR, 1);

  const pLx = center - halfP;
  const pRx = center + halfP;
  const sL = Math.max(8, pLx - fL.x);
  const sR = Math.max(8, fR.x - pRx);

  const start = fL.onCap
    ? `M ${f(fL.x)} ${f(fL.y)}`
    : `M ${f(r)} ${f(STEPPED_BUMP_H)} L ${f(fL.x)} ${f(STEPPED_BUMP_H)}`;
  const endR = fR.onCap
    ? `A ${f(r)} ${f(r)} 0 0 1 ${f(cxR)} ${f(STEPPED_H)}`
    : `L ${f(cxR)} ${f(STEPPED_BUMP_H)} A ${f(r)} ${f(r)} 0 0 1 ${f(cxR)} ${f(STEPPED_H)}`;
  const endL = fL.onCap
    ? `A ${f(r)} ${f(r)} 0 0 1 ${f(fL.x)} ${f(fL.y)}`
    : `A ${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(STEPPED_BUMP_H)}`;

  const path =
    `${start} ` +
    `C ${f(fL.x + sL * 0.52)} ${f(fL.y)}, ${f(pLx - sL * 0.42)} ${f(yPeak)}, ${f(pLx)} ${f(yPeak)} ` +
    `L ${f(pRx)} ${f(yPeak)} ` +
    `C ${f(pRx + sR * 0.42)} ${f(yPeak)}, ${f(fR.x - sR * 0.52)} ${f(fR.y)}, ${f(fR.x)} ${f(fR.y)} ` +
    `${endR} L ${f(r)} ${f(STEPPED_H)} ${endL} Z`;

  return { path, labelX: center, bumpTop: yPeak };
};

const posFromClientX = (rect: DOMRect, clientX: number, count: number) => {
  const rel = ((clientX - rect.left) / Math.max(1, rect.width)) * STEPPED_W;
  const span = STEPPED_W - STEPPED_R * 2;
  const ratio = Math.min(1, Math.max(0, (rel - STEPPED_R) / span));
  return ratio * Math.max(1, count - 1);
};

interface SteppedAnim {
  pos: number;
  open: number;
  reveal: number;
}

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

const useSteppedMotion = (targetIdx: number, dragging: boolean, engaged: boolean) => {
  const [anim, setAnim] = useState<SteppedAnim>({ pos: targetIdx, open: 0, reveal: 0 });
  const stateRef = useRef<SteppedAnim>({ pos: targetIdx, open: 0, reveal: 0 });

  useEffect(() => {
    if (dragging) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const targetOpen = engaged ? 1 : 0;
    const start = { ...stateRef.current };
    const t0 = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = reduced ? 999 : now - t0;
      const pT = Math.min(1, dt / 220);
      const oT = Math.min(1, dt / 210);
      const rT = engaged ? Math.min(1, Math.max(0, (dt - 55) / 135)) : Math.min(1, dt / 95);
      const next: SteppedAnim = {
        pos: start.pos + (targetIdx - start.pos) * easeOutCubic(pT),
        open: start.open + (targetOpen - start.open) * easeOutCubic(oT),
        reveal: start.reveal + (targetOpen - start.reveal) * easeOutCubic(rT),
      };
      stateRef.current = next;
      setAnim(next);
      if (pT < 1 || oT < 1 || rT < 1) raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [targetIdx, dragging, engaged]);

  const setDragPos = (nextPos: number) => {
    const next = { pos: nextPos, open: 1, reveal: 1 };
    stateRef.current = next;
    setAnim(next);
  };

  return { anim, setDragPos };
};
const ShellSvg = ({ path, gradId }: { path: string; gradId: string }) => (
  <svg
    aria-hidden="true"
    viewBox={`0 0 ${STEPPED_W} ${STEPPED_H}`}
    className="pointer-events-none absolute inset-0 size-full overflow-visible"
  >
    <defs>
      <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
        <stop
          offset="0%"
          className="[stop-color:rgba(226,228,233,0.75)] dark:[stop-color:rgba(255,255,255,0.09)]"
        />
        <stop
          offset="100%"
          className="[stop-color:rgba(232,234,238,0.5)] dark:[stop-color:rgba(255,255,255,0.13)]"
        />
      </linearGradient>
    </defs>
    <path
      d={path}
      fill={`url(#${gradId})`}
      strokeWidth={0.75}
      vectorEffect="non-scaling-stroke"
      className="stroke-black/[0.09] dark:stroke-white/[0.11]"
    />
  </svg>
);

const tickToneClass = (onThumb: boolean, isActive: boolean, insideFill: boolean) => {
  if (onThumb) return "bg-black/45";
  if (isActive) return "bg-[#70b0ff]";
  return insideFill ? "bg-white/45" : "bg-black/20 dark:bg-white/25";
};

const DetentTicks = ({
  count,
  activeIdx,
  thumbLeft,
  thumbRight,
}: {
  count: number;
  activeIdx: number;
  thumbLeft: number;
  thumbRight: number;
}) => (
  <>
    {Array.from({ length: count }).map((_, idx) => {
      const cx = stopCenterX(idx, count);
      const onThumb = cx >= thumbLeft + 3 && cx <= thumbRight - 3;
      const height = TICK_HEIGHTS[idx] ?? 8;
      return (
        <span
          key={`${idx}-${height}`}
          aria-hidden="true"
          style={{ left: cx - 0.75, top: STEPPED_BUMP_H + (STEPPED_TRACK_H - height) / 2, height }}
          className={cn(
            "pointer-events-none absolute z-20 w-[1.5px] rounded-full transition-colors duration-(--ui-duration-fast)",
            tickToneClass(onThumb, idx === activeIdx, cx < thumbRight),
          )}
        />
      );
    })}
  </>
);

interface SteppedVisualProps {
  gradId: string;
  modelLabel: string;
  levelLabel: string;
  count: number;
  activeIdx: number;
  anim: SteppedAnim;
  dragging: boolean;
}

const ShoulderLabel = ({
  x,
  reveal,
  modelLabel,
  levelLabel,
}: {
  x: number;
  reveal: number;
  modelLabel: string;
  levelLabel: string;
}) => (
  <div
    aria-hidden="true"
    style={{
      left: x,
      top: 3,
      opacity: reveal,
      filter: `blur(${((1 - reveal) * 2.5).toFixed(2)}px)`,
      transform: `translate(-50%, ${((1 - reveal) * 3).toFixed(2)}px)`,
    }}
    className="pointer-events-none absolute z-30 flex items-center gap-1 font-sans text-[11px] leading-[14px] font-medium tracking-[-0.01em] whitespace-nowrap"
  >
    <span className="text-foreground">{modelLabel}</span>
    <span className="text-muted-foreground">{levelLabel}</span>
  </div>
);

const SteppedVisuals = (p: SteppedVisualProps) => {
  const thumbW = THUMB_REST_W + (THUMB_DRAG_W - THUMB_REST_W) * (p.dragging ? p.anim.open : 0);
  const thumbCenter = stopCenterX(p.anim.pos, p.count);
  const thumbLeft = Math.min(
    STEPPED_W - STEPPED_PAD - thumbW,
    Math.max(STEPPED_PAD, thumbCenter - thumbW / 2),
  );
  const thumbRight = thumbLeft + thumbW;
  const fillW = Math.min(STEPPED_W, thumbRight + STEPPED_PAD);
  const plateauW = Math.max(66, (p.modelLabel.length + p.levelLabel.length) * 9 + 24);
  const shell = buildSteppedShell(thumbLeft + thumbW / 2, p.anim.open, plateauW);

  return (
    <>
      <ShellSvg path={shell.path} gradId={p.gradId} />
      <ShoulderLabel
        x={shell.labelX}
        reveal={p.anim.reveal}
        modelLabel={p.modelLabel}
        levelLabel={p.levelLabel}
      />
      <div
        aria-hidden="true"
        style={{ top: STEPPED_BUMP_H, width: fillW, height: STEPPED_TRACK_H }}
        className="pointer-events-none absolute left-0 z-10 rounded-full bg-gradient-to-r from-[#006aff] to-[#0059d4] shadow-[inset_0_1px_1px_rgba(255,255,255,0.22)]"
      />
      <div
        aria-hidden="true"
        style={{
          top: STEPPED_BUMP_H + STEPPED_PAD,
          left: thumbLeft,
          width: thumbW,
          height: THUMB_REST_W,
        }}
        className="pointer-events-none absolute z-10 rounded-full bg-gradient-to-b from-white to-[#f3f4f6] shadow-[0_1px_2px_rgba(0,0,0,0.14),0_0_0_0.5px_rgba(0,0,0,0.06)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.34)]"
      />
      <DetentTicks
        count={p.count}
        activeIdx={p.activeIdx}
        thumbLeft={thumbLeft}
        thumbRight={thumbRight}
      />
      <span
        aria-hidden="true"
        style={{ top: STEPPED_BUMP_H, height: STEPPED_TRACK_H }}
        className="pointer-events-none absolute inset-x-0 z-30 rounded-full transition-shadow duration-(--ui-duration-fast) group-has-[:focus-visible]/stepped:ring-2 group-has-[:focus-visible]/stepped:ring-ring group-has-[:focus-visible]/stepped:ring-offset-2"
      />
    </>
  );
};

interface ReasoningSteppedProps {
  current: ReasoningEffortLevel;
  options: ReasoningEffortOption[];
  modelLabel: string;
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}

const useSteppedInput = (p: ReasoningSteppedProps) => {
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const activeIdx = Math.max(
    0,
    p.options.findIndex((o) => o.value === p.current),
  );
  const { anim, setDragPos } = useSteppedMotion(
    activeIdx,
    dragging,
    dragging || hovered || focused,
  );

  const updatePointer = (e: PointerEvent<HTMLDivElement>) => {
    const pos = posFromClientX(
      e.currentTarget.getBoundingClientRect(),
      e.clientX,
      p.options.length,
    );
    setDragPos(pos);
    const snapped = p.options[Math.round(pos)]?.value;
    if (snapped && snapped !== p.current) p.onSelect(snapped);
  };

  return {
    dragging,
    activeIdx,
    anim,
    setFocused,
    handlers: {
      onPointerEnter: () => setHovered(true),
      onPointerLeave: () => setHovered(false),
      onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
        if (p.disabled) return;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        setDragging(true);
        updatePointer(e);
      },
      onPointerMove: (e: PointerEvent<HTMLDivElement>) => dragging && updatePointer(e),
      onPointerUp: () => setDragging(false),
      onPointerCancel: () => setDragging(false),
    },
  };
};

const ReasoningEffortStepped = (p: ReasoningSteppedProps) => {
  const gradId = useId();
  const s = useSteppedInput(p);
  const activeOpt = p.options[Math.round(s.anim.pos)] ?? p.options[s.activeIdx] ?? p.options[0]!;
  const labels = useEffortLabels();

  return (
    <div
      style={{ width: STEPPED_W, height: STEPPED_H }}
      {...s.handlers}
      className={cn(
        "group/stepped relative touch-none select-none",
        p.disabled
          ? "cursor-not-allowed opacity-50"
          : s.dragging
            ? "cursor-grabbing"
            : "cursor-grab",
      )}
    >
      <SteppedVisuals
        gradId={gradId}
        modelLabel={p.modelLabel}
        levelLabel={activeOpt.label}
        count={p.options.length}
        activeIdx={s.activeIdx}
        anim={s.anim}
        dragging={s.dragging}
      />
      <input
        type="range"
        aria-label={labels.stepped}
        aria-valuetext={`${p.modelLabel} ${activeOpt.label}`}
        min={0}
        max={Math.max(0, p.options.length - 1)}
        step={1}
        value={s.activeIdx}
        disabled={p.disabled}
        onFocus={() => s.setFocused(true)}
        onBlur={() => s.setFocused(false)}
        onChange={(e) => {
          const next = p.options[Number(e.target.value)]?.value;
          if (next) p.onSelect(next);
        }}
        style={{ top: STEPPED_BUMP_H, height: STEPPED_TRACK_H }}
        className="pointer-events-none absolute inset-x-0 z-30 m-0 w-full appearance-none rounded-full opacity-0"
      />
    </div>
  );
};
interface EffortRadioStripProps {
  options: ReasoningEffortOption[];
  activeIdx: number;
  disabled: boolean;
  label: string;
  surfaceClass: string;
  buttonClass: string;
  activeClass: string;
  idleClass: string;
  metaClass: string;
  showTopGlow?: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}

const MatrixTickerBar = ({
  activeIdx,
  opt,
  rgb,
}: {
  activeIdx: number;
  opt: ReasoningEffortOption;
  rgb: [number, number, number];
}) => (
  <div className="flex items-center justify-between border-b border-solid border-white/[0.08] px-4 py-2.5 font-mono text-[10.5px] tabular-nums">
    <span className="inline-flex items-center gap-2 font-medium text-white">
      <span
        aria-hidden="true"
        style={{ backgroundColor: rgbCss(rgb), boxShadow: `0 0 8px ${rgbCss(rgb, 0.9)}` }}
        className="size-1.5 rounded-full"
      />
      EFFORT // 0{activeIdx + 1} {opt.label}
    </span>
    <span className="text-[#b8bfd4]">
      {opt.tokenBudget ?? "—"} · {opt.latency}
    </span>
  </div>
);

const EffortRadioStrip = (p: EffortRadioStripProps) => {
  const accent = sampleEffortRgb(p.activeIdx, p.options.length);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  return (
    <div role="radiogroup" aria-label={p.label} className={p.surfaceClass}>
      {p.showTopGlow && (
        <span
          aria-hidden="true"
          style={{
            width: `${100 / Math.max(1, p.options.length)}%`,
            transform: `translateX(${p.activeIdx * 100}%)`,
            backgroundColor: rgbCss(accent),
            boxShadow: `0 0 12px ${rgbCss(accent, 0.85)}`,
          }}
          className="pointer-events-none absolute top-0 left-0 h-[2px] transition-transform duration-(--ui-duration-normal) ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        />
      )}
      {p.options.map((opt, idx) => {
        const active = idx === p.activeIdx;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              refs.current[idx] = el;
            }}
            type="button"
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
            role="radio"
            aria-label={`${opt.label} ${opt.tokenBudget ?? opt.latency}`}
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            data-engaged={idx <= p.activeIdx ? "true" : "false"}
            disabled={p.disabled}
            onClick={() => p.onSelect(opt.value)}
            onKeyDown={(e) => handleRadioArrowKey(e, idx, p.options, p.disabled, p.onSelect, refs)}
            className={cn(
              p.buttonClass,
              REASONING_EFFORT_FOCUS_RING,
              active ? p.activeClass : p.idleClass,
            )}
          >
            <span className="text-[11px] font-medium">{opt.label}</span>
            <span className={p.metaClass}>{opt.tokenBudget ?? opt.latency}</span>
          </button>
        );
      })}
    </div>
  );
};
const RACK_NUMERALS = ["I", "II", "III", "IV"] as const;

const RackRockerHardware = ({
  engaged,
  delayMs,
  ledRgb,
}: {
  engaged: boolean;
  delayMs: number;
  ledRgb: [number, number, number];
}) => (
  <>
    <span
      aria-hidden="true"
      style={
        engaged
          ? {
              backgroundColor: rgbCss(ledRgb),
              boxShadow: `0 0 10px ${rgbCss(ledRgb, 0.9)}, inset 0 1px 1px rgba(255,255,255,0.65)`,
              transitionDelay: `${delayMs}ms`,
            }
          : { transitionDelay: `${delayMs}ms` }
      }
      className="size-2.5 rounded-full bg-black/20 transition-[background-color,box-shadow] duration-(--ui-duration-normal) dark:bg-white/15"
    />
    <span
      aria-hidden="true"
      className="relative flex h-12 w-9 items-center justify-center rounded-lg border border-solid border-black/15 bg-[#12141c] p-1 shadow-[inset_0_3px_6px_rgba(0,0,0,0.65)] dark:border-white/10 dark:bg-[#090b10]"
    >
      <span
        style={{ transitionDelay: `${delayMs}ms` }}
        className={cn(
          "flex h-6 w-full flex-col items-center justify-center gap-0.5 rounded-[5px] border border-solid transition-transform duration-(--ui-duration-normal) ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none",
          engaged
            ? "-translate-y-2 border-white/60 bg-[linear-gradient(180deg,#ffffff_0%,#d8dce6_100%)] shadow-[0_6px_10px_-3px_rgba(0,0,0,0.65)] dark:border-white/35 dark:bg-[linear-gradient(180deg,#444a5e_0%,#252936_100%)]"
            : "translate-y-2 border-white/15 bg-[linear-gradient(180deg,#2d313e_0%,#1c1f29_100%)] opacity-85",
        )}
      >
        <span className="h-[1px] w-3.5 rounded-full bg-black/30 dark:bg-white/40" />
        <span className="h-[1px] w-3.5 rounded-full bg-black/30 dark:bg-white/40" />
      </span>
    </span>
  </>
);

interface RackBevelToggleProps {
  opt: ReasoningEffortOption;
  idx: number;
  count: number;
  activeIdx: number;
  disabled: boolean;
  buttonRef: (el: HTMLButtonElement | null) => void;
  onSelect: () => void;
  onKeyDown: (e: ReactKeyboardEvent<HTMLButtonElement>) => void;
}

const RackBevelToggle = ({
  opt,
  idx,
  count,
  activeIdx,
  disabled,
  buttonRef,
  onSelect,
  onKeyDown,
}: RackBevelToggleProps) => {
  const active = idx === activeIdx;
  const engaged = idx <= activeIdx;
  const ledRgb = sampleEffortRgb(idx, count);
  const delayMs = engaged ? idx * 32 : Math.max(0, count - 1 - idx) * 24;
  const labels = useEffortLabels();

  return (
    <button
      ref={buttonRef}
      type="button"
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="radio"
      aria-label={labels.rackStage(RACK_NUMERALS[idx] ?? String(idx + 1), opt.label)}
      aria-checked={active}
      tabIndex={active ? 0 : -1}
      data-engaged={engaged ? "true" : "false"}
      disabled={disabled}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      className={cn(
        `group/toggle flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-solid px-2 py-2.5 font-sans transition-colors duration-(--ui-duration-fast) disabled:cursor-not-allowed disabled:opacity-45 ${REASONING_EFFORT_FOCUS_RING}`,
        "border-black/[0.08] bg-black/[0.03] hover:bg-black/[0.06] dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:bg-white/[0.06]",
      )}
    >
      <RackRockerHardware engaged={engaged} delayMs={delayMs} ledRgb={ledRgb} />
      <span className="flex flex-col items-center gap-0.5">
        <span className="font-mono text-[10px] font-semibold text-muted-foreground">
          {RACK_NUMERALS[idx] ?? idx + 1}
        </span>
        <span className="text-[11px] font-semibold text-foreground">{opt.label}</span>
      </span>
    </button>
  );
};

interface ReasoningTactileProps {
  current: ReasoningEffortLevel;
  options: ReasoningEffortOption[];
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}

const ReasoningEffortRack = (p: ReasoningTactileProps) => {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const labels = useEffortLabels();
  const activeIdx = Math.max(
    0,
    p.options.findIndex((o) => o.value === p.current),
  );
  const opt = p.options[activeIdx] ?? p.options[0]!;
  const rgb = sampleEffortRgb(activeIdx, p.options.length);

  return (
    <div className="flex w-full max-w-[356px] flex-col gap-3 rounded-2xl border border-solid border-black/12 bg-[linear-gradient(180deg,#f7f8fb_0%,#e7eaf1_100%)] p-3.5 shadow-[0_18px_40px_-18px_rgba(15,23,42,0.28),inset_0_1px_0_rgba(255,255,255,0.95)] dark:border-white/12 dark:bg-[linear-gradient(180deg,#232631_0%,#151720_100%)] dark:shadow-[0_22px_48px_-18px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.12)]">
      <div className="flex items-center justify-between px-1 font-mono text-[10.5px] tabular-nums">
        <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
          <span
            aria-hidden="true"
            style={{ backgroundColor: rgbCss(rgb), boxShadow: `0 0 8px ${rgbCss(rgb, 0.8)}` }}
            className="size-1.5 rounded-full"
          />
          STAGE 0{activeIdx + 1}/0{p.options.length}
        </span>
        <span className="text-muted-foreground">
          {opt.label} · {opt.tokenBudget ?? "—"} · {opt.latency}
        </span>
      </div>
      <div role="radiogroup" aria-label={labels.rack} className="grid grid-cols-4 gap-2">
        {p.options.map((item, idx) => (
          <RackBevelToggle
            key={item.value}
            opt={item}
            idx={idx}
            count={p.options.length}
            activeIdx={activeIdx}
            disabled={p.disabled}
            buttonRef={(el) => {
              refs.current[idx] = el;
            }}
            onSelect={() => p.onSelect(item.value)}
            onKeyDown={(e) => handleRadioArrowKey(e, idx, p.options, p.disabled, p.onSelect, refs)}
          />
        ))}
      </div>
    </div>
  );
};

const useMatrixLoop = (
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  targetIdx: number,
  count: number,
) => {
  const springRef = useRef(createEffortSpring(targetIdx));

  useEffect(() => {
    springRef.current.target = targetIdx;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const box = observeCanvasBox(canvas, 344, 78);
    const stopLoop = startEffortCanvasLoop(canvas, (dt, now, reduced) => {
      stepSpring(springRef.current, dt, 240, 22, reduced);
      const { w, h } = box.get();
      const ctx = setupHidpiCanvas(canvas, w, h);
      if (ctx) paintMatrixCanvas(ctx, w, h, springRef.current.value, count, now / 1000, reduced);
    });
    return () => {
      stopLoop();
      box.disconnect();
    };
  }, [canvasRef, targetIdx, count]);
};

const MatrixZoneStrip = ({
  options,
  activeIdx,
  disabled,
  onSelect,
}: {
  options: ReasoningEffortOption[];
  activeIdx: number;
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}) => (
  <EffortRadioStrip
    options={options}
    activeIdx={activeIdx}
    disabled={disabled}
    label={useEffortLabels().matrix}
    surfaceClass="grid grid-cols-4 border-t border-solid border-white/[0.08] bg-[#10131c]"
    buttonClass="flex cursor-pointer flex-col items-center gap-0.5 border-0 border-r border-solid border-white/[0.06] bg-transparent px-2 py-2 font-mono transition-colors last:border-r-0 disabled:cursor-not-allowed disabled:opacity-45"
    activeClass="bg-white/[0.09] text-white"
    idleClass="text-[#b6bdd2] hover:bg-white/[0.04] hover:text-white"
    metaClass="text-[9.5px] text-[#a5adc4] tabular-nums"
    onSelect={onSelect}
  />
);

const MatrixScrubCanvas = (p: ReasoningTactileProps & { activeIdx: number }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scrubbing, setScrubbing] = useState(false);
  useMatrixLoop(canvasRef, p.activeIdx, p.options.length);

  const pickByX = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(0.999, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const next = p.options[Math.floor(ratio * p.options.length)]?.value;
    if (next && next !== p.current) p.onSelect(next);
  };

  return (
    <div
      onPointerDown={(e) => {
        if (p.disabled) return;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        setScrubbing(true);
        pickByX(e);
      }}
      onPointerMove={(e) => scrubbing && pickByX(e)}
      onPointerUp={() => setScrubbing(false)}
      onPointerCancel={() => setScrubbing(false)}
      className={cn(
        "relative h-[80px] w-full touch-none bg-[radial-gradient(circle_at_50%_100%,rgba(124,94,228,0.12),transparent_70%)] select-none",
        p.disabled
          ? "cursor-not-allowed opacity-50"
          : scrubbing
            ? "cursor-grabbing"
            : "cursor-ew-resize",
      )}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="block size-full" />
    </div>
  );
};

const ReasoningEffortMatrix = (p: ReasoningTactileProps) => {
  const activeIdx = Math.max(
    0,
    p.options.findIndex((o) => o.value === p.current),
  );
  const opt = p.options[activeIdx] ?? p.options[0]!;

  return (
    <div className="w-full max-w-[376px] overflow-hidden rounded-2xl border border-solid border-white/12 bg-[#0b0d13] shadow-[0_22px_48px_-18px_rgba(15,23,42,0.58),inset_0_1px_0_rgba(255,255,255,0.12)]">
      <MatrixTickerBar
        activeIdx={activeIdx}
        opt={opt}
        rgb={sampleEffortRgb(activeIdx, p.options.length)}
      />
      <MatrixScrubCanvas {...p} activeIdx={activeIdx} />
      <MatrixZoneStrip
        options={p.options}
        activeIdx={activeIdx}
        disabled={p.disabled}
        onSelect={p.onSelect}
      />
    </div>
  );
};
export const DEFAULT_REASONING_EFFORT_LABELS: ReasoningEffortLabels = {
  group: "推理深度",
  stepped: "推理深度",
  segmented: "推理深度分段选项",
  cards: "推理深度对比卡片",
  dial: "推理深度旋钮",
  spectrum: "共振频谱档位",
  orbit: "星轨跃迁档位",
  rack: "航空拨片档位",
  rackStage: (stage, label) => `阶段 ${stage}：${label}`,
  matrix: "点阵脉冲档位",
  popoverTrigger: (label) => `推理深度：${label}`,
  popoverTitle: "推理深度预算",
  popoverScale: "速度 ↔ 深度",
  iconTrigger: (label) => `推理深度：${label}，点击切换下一档`,
  budgetTitle: "思考预算",
  budgetTrack: "思考预算深度",
  budgetTokens: "预计思考量",
  budgetTokensValue: (budget) => `${budget} tokens`,
  budgetLatency: "预计等待",
};

const ReasoningEffortLabelsContext = createContext<ReasoningEffortLabels>(
  DEFAULT_REASONING_EFFORT_LABELS,
);

/** 各形态子组件读取已合并的文案 */
const useEffortLabels = () => useContext(ReasoningEffortLabelsContext);
const CardOptionContent = ({ opt, active }: { opt: ReasoningEffortOption; active: boolean }) => (
  <>
    <div className="flex w-full items-center justify-between gap-2">
      <ReasoningSignalBars bars={opt.bars} active={active} />
      <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
        <span>{opt.latency}</span>
        {opt.tokenBudget && <span>· {opt.tokenBudget}</span>}
      </span>
    </div>
    <div className="flex w-full items-center justify-between gap-1.5">
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
        <span>{opt.label}</span>
        {opt.badge && (
          <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-normal text-muted-foreground">
            {opt.badge}
          </span>
        )}
      </span>
      {active && <Check aria-hidden="true" className="size-3.5 shrink-0 text-foreground" />}
    </div>
    <span className="text-[11px] leading-snug text-muted-foreground">{opt.description}</span>
    <span
      aria-hidden="true"
      className="mt-auto h-1 w-full overflow-hidden rounded-full bg-foreground/[0.07] dark:bg-white/[0.08]"
    >
      <span
        className={cn(
          "block h-full rounded-full transition-colors",
          active ? "bg-foreground" : "bg-muted-foreground/35",
        )}
        style={{ width: `${opt.bars * 25}%` }}
      />
    </span>
  </>
);

const CardsGrid = ({
  options,
  current,
  disabled,
  onSelect,
}: {
  options: ReasoningEffortOption[];
  current: ReasoningEffortLevel;
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}) => {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const labels = useEffortLabels();
  return (
    <div
      role="radiogroup"
      aria-label={labels.cards}
      className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4"
    >
      {options.map((opt, idx) => {
        const active = opt.value === current;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              refs.current[idx] = el;
            }}
            type="button"
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            disabled={disabled}
            onClick={() => onSelect(opt.value)}
            onKeyDown={(e) => handleRadioArrowKey(e, idx, options, disabled, onSelect, refs)}
            className={cn(reasoningEffortItemVariants({ active }), REASONING_EFFORT_FOCUS_RING)}
          >
            <CardOptionContent opt={opt} active={active} />
          </button>
        );
      })}
    </div>
  );
};

const FIELDSET_LAYOUT: Record<ReasoningEffortVariant, string> = {
  stepped: "inline-flex",
  segmented: "inline-flex",
  popover: "inline-flex",
  icon: "inline-flex",
  budget: "flex w-full justify-center",
  cards: "flex w-full",
  dial: "flex w-full justify-center",
  spectrum: "flex w-full justify-center",
  orbit: "flex w-full justify-center",
  rack: "flex w-full justify-center",
  matrix: "flex w-full justify-center",
};

const extractEffortOpts = (props: ReasoningEffortProps) => {
  const {
    value,
    defaultValue = "medium",
    variant = "segmented",
    modelLabel = "4.7",
    showMeta = false,
    disabled = false,
    options = DEFAULT_REASONING_OPTIONS,
    onValueChange,
    labels,
    className,
    ...rest
  } = props;
  return {
    value,
    defaultValue,
    variant,
    modelLabel,
    showMeta,
    disabled,
    options,
    onValueChange,
    labels,
    className,
    rest,
  };
};

type ExtractedOpts = ReturnType<typeof extractEffortOpts>;

type VariantBase = {
  current: ReasoningEffortLevel;
  options: ReasoningEffortOption[];
  disabled: boolean;
  onSelect: (next: ReasoningEffortLevel) => void;
};

const renderVariantBody = (
  o: ExtractedOpts,
  current: ReasoningEffortLevel,
  select: (next: ReasoningEffortLevel) => void,
) => {
  const base: VariantBase = { current, options: o.options, disabled: o.disabled, onSelect: select };
  const map: Record<ReasoningEffortVariant, () => ReactNode> = {
    stepped: () => <ReasoningEffortStepped {...base} modelLabel={o.modelLabel} />,
    segmented: () => <ReasoningEffortSegmented {...base} showMeta={o.showMeta} />,
    popover: () => <ReasoningEffortPopover {...base} showMeta={o.showMeta} />,
    icon: () => <ReasoningEffortIcon {...base} />,
    budget: () => <ReasoningEffortBudget {...base} />,
    cards: () => <CardsGrid {...base} />,
    dial: () => <ReasoningEffortDial {...base} />,
    spectrum: () => <ReasoningEffortSpectrum {...base} />,
    orbit: () => <ReasoningEffortOrbit {...base} />,
    rack: () => <ReasoningEffortRack {...base} />,
    matrix: () => <ReasoningEffortMatrix {...base} />,
  };
  return map[o.variant]();
};

export const ReasoningEffortPicker = (props: ReasoningEffortProps) => {
  const o = extractEffortOpts(props);
  const [internal, setInternal] = useState<ReasoningEffortLevel>(o.defaultValue);
  const current = o.value ?? internal;
  const labels = useMemo(() => ({ ...DEFAULT_REASONING_EFFORT_LABELS, ...o.labels }), [o.labels]);

  const select = (next: ReasoningEffortLevel) => {
    if (o.disabled) return;
    if (o.value === undefined) setInternal(next);
    o.onValueChange?.(next);
  };

  return (
    <fieldset
      aria-label={labels.group}
      data-slot="reasoning-effort"
      data-variant={o.variant}
      data-value={current}
      className={cn("m-0 min-w-0 border-0 p-0", FIELDSET_LAYOUT[o.variant], o.className)}
      {...o.rest}
    >
      <ReasoningEffortLabelsContext value={labels}>
        {renderVariantBody(o, current, select)}
      </ReasoningEffortLabelsContext>
    </fieldset>
  );
};
