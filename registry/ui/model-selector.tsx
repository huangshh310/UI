// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ModelSelector：多供应商模型与推理深度浮层选择器。
 * 模型目录由使用者提供（data，可经 adapter 转换），集成供应商筛选、1-9 快捷键、
 * 离散推理深度滑块、深度思考 / 联网开关与加载 / 空 / 错误状态。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { Popover } from "@base-ui/react/popover";
import { cva } from "class-variance-authority";
import { Check, ChevronDown, Globe, HelpCircle, Search, X } from "lucide-react";
import {
  type ComponentProps,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const MODEL_SELECTOR_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const MODEL_SELECTOR_POPUP_CLASSES =
  "w-[340px] max-w-[calc(100vw-24px)] origin-(--transform-origin) overflow-hidden rounded-2xl border border-solid border-border/90 bg-popover/98 text-popover-foreground shadow-[0_14px_38px_-10px_rgba(15,23,42,0.16),0_2px_8px_-2px_rgba(15,23,42,0.06)] backdrop-blur-xl transition-[transform,opacity] duration-(--ui-duration-normal) ease-(--ui-ease-out) outline-none data-ending-style:-translate-y-1 data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:-translate-y-1 data-starting-style:scale-[0.97] data-starting-style:opacity-0 dark:border-white/12 dark:shadow-[0_22px_48px_-12px_rgba(0,0,0,0.78)]";

export const MODEL_SELECTOR_KEYCAP_CLASSES =
  "inline-flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-[5px] border border-solid border-border/90 bg-background px-1 font-mono text-[10.5px] font-medium leading-none text-muted-foreground shadow-[0_1px_0_0_rgba(15,23,42,0.08)] dark:border-white/12 dark:bg-white/[0.06] dark:shadow-[0_1px_0_0_rgba(0,0,0,0.45)]";

export const modelSelectorTriggerVariants = cva(
  `group inline-flex cursor-pointer items-center gap-1.5 border border-solid font-sans font-medium text-foreground select-none transition-[background-color,border-color,transform] duration-(--ui-duration-fast) active:scale-[0.98] data-popup-open:border-foreground/20 data-popup-open:bg-secondary/80 disabled:pointer-events-none disabled:opacity-50 ${MODEL_SELECTOR_FOCUS_RING}`,
  {
    variants: {
      variant: {
        pill: "rounded-full border-border bg-card shadow-xs hover:border-foreground/20 hover:bg-secondary/60 dark:border-white/12 dark:hover:border-white/22",
        ghost:
          "rounded-lg border-transparent bg-transparent hover:bg-secondary/70 data-popup-open:border-border/70 dark:hover:bg-white/[0.08]",
        glass:
          "rounded-full border-border bg-popover/90 shadow-xs backdrop-blur-xl hover:border-foreground/20 dark:border-white/12 dark:bg-popover/80",
      },
      size: {
        sm: "h-7 px-2 text-xs",
        md: "h-8 px-2.5 text-xs",
      },
    },
    defaultVariants: {
      variant: "pill",
      size: "md",
    },
  },
);
export type ReasoningEffort = "fast" | "balanced" | "deep" | "xhigh" | "max";

export interface EffortLevelOption {
  value: ReasoningEffort;
  /** 档位显示名称（如 快速 / 均衡 / 深度 / 超高 / 极致） */
  label: string;
  /** 可选高亮色系：默认蓝调，最高档可用 violet 呈现星尘高光 */
  accent?: "blue" | "violet";
}

export type ModelProviderId =
  | "anthropic"
  | "openai"
  | "google"
  | "deepseek"
  | "xai"
  | "mistral"
  | "qwen"
  | "custom"
  | (string & {});

export type ModelCapabilityTag = "reasoning" | "vision" | "fast" | "code";

export type ModelSelectorVariant = "pill" | "ghost" | "glass";

export type ModelSelectorSize = "sm" | "md";

export type ModelSelectorAlign = "start" | "center" | "end";

export type ModelSelectorSide = "top" | "bottom";

export interface ModelOption {
  id: string;
  /** 模型显示名 */
  name: string;
  /** 模型供应商显示名 */
  provider?: string;
  /** 供应商图标键，省略时自动依据 provider 名称匹配 */
  providerId?: ModelProviderId;
  /** 一句话场景定位（悬停或详情展示） */
  description?: string;
  /** 上下文窗口标记（如 200K / 1M） */
  contextWindow?: string;
  /** 可选短标签（如 推荐 / New / 开源） */
  badge?: string;
  /** 可选吞吐或延迟提示 */
  speedHint?: string;
  /** 能力徽章标签 */
  capabilities?: ModelCapabilityTag[];
  /** 是否支持调节推理深度与深度思考，默认 true */
  supportsReasoning?: boolean;
}

/** 列表条目别名 */
export type ModelSelectorItem = ModelOption;

/** 组件数据模型：由使用者提供，或经 adapter 从自有接口数据转换 */
export type ModelSelectorData = readonly ModelOption[];

export interface ModelSelectorValue {
  modelId: string;
  provider?: string;
  effort: ReasoningEffort;
  extendedThinking: boolean;
  webSearch: boolean;
}

/** 组件内部生成的全部文案 */
export interface ModelSelectorLabels extends DataStateLabels {
  triggerPrefix: string;
  placeholder: string;
  searchAria: string;
  searchPlaceholder: string;
  clearSearch: string;
  providerFilter: string;
  allProviders: string;
  otherProvider: string;
  modelList: string;
  groupedModelList: string;
  noMatches: string;
  effortTitle: string;
  effortHelpAria: string;
  effortHelpText: string;
  effortFaster: string;
  effortStronger: string;
  effortFixed: string;
  effortRecommended: string;
  thinking: string;
  webSearch: string;
}

export interface ModelSelectorBaseProps
  extends
    Omit<ComponentProps<"button">, "children" | "value" | "defaultValue" | "onChange">,
    DataStatusProps {
  /** 受控浮层开关 */
  open?: boolean;
  /** 非受控初始浮层开关，默认 false */
  defaultOpen?: boolean;
  /** 浮层开关变化回调 */
  onOpenChange?: (open: boolean) => void;
  /** 受控模型 ID */
  modelId?: string;
  /** 非受控默认模型 ID */
  defaultModelId?: string;
  /** 受控推理深度 */
  effort?: ReasoningEffort;
  /** 非受控默认推理深度，默认 balanced */
  defaultEffort?: ReasoningEffort;
  /** 自定义离散推理深度档位列表 */
  effortLevels?: EffortLevelOption[];
  /** 在滑块下方标注推荐的目标档位，默认 balanced */
  recommendedEffort?: ReasoningEffort;
  /** 推理深度问号气泡说明文本（覆盖 labels.effortHelpText） */
  effortHelpText?: string;
  /** 受控深度思考开关 */
  extendedThinking?: boolean;
  /** 非受控默认深度思考状态，默认 true */
  defaultExtendedThinking?: boolean;
  /** 是否展示深度思考开关，默认 true */
  showThinkingToggle?: boolean;
  /** 深度思考开关文案（覆盖 labels.thinking） */
  thinkingLabel?: string;
  /** 触发器视觉变体：pill 发丝胶囊、ghost 无框输入栏触发器、glass 毛玻璃胶囊 */
  variant?: ModelSelectorVariant;
  /** 触发器尺寸密度，默认 md */
  size?: ModelSelectorSize;
  /** 浮层水平对齐方式，默认 start */
  align?: ModelSelectorAlign;
  /** 浮层弹出方向，默认 bottom；嵌入输入栏底部时建议设为 top */
  side?: ModelSelectorSide;
  /** 当存在多个供应商时是否显示顶部供应商筛选胶囊，默认 true */
  showProviderTabs?: boolean;
  /** 是否在列表内按供应商小标题分组展示，默认 false */
  groupByProvider?: boolean;
  /** 是否展示推理深度离散滑块，默认 true（兼容 showEffortSlider） */
  showEffortToggle?: boolean;
  /** showEffortToggle 的语义别名 */
  showEffortSlider?: boolean;
  /** 是否展示联网检索开关，默认 false */
  showWebSearchToggle?: boolean;
  /** 受控联网开关状态 */
  webSearch?: boolean;
  /** 非受控初始联网开关状态，默认 false */
  defaultWebSearch?: boolean;
  /** 是否在浮层顶部启用搜索过滤框，默认 true */
  searchable?: boolean;
  /** 是否在浮层打开时支持 1-9 数字键快速切换模型，默认 true */
  enableShortcuts?: boolean;
  /** 任意配置项变更回调 */
  onValueChange?: (next: ModelSelectorValue) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<ModelSelectorLabels>;
}

export type ModelSelectorProps<TSource = ModelSelectorData> = ModelSelectorBaseProps &
  DataSourceProps<ModelSelectorData, TSource>;
export const DEFAULT_EFFORT_LEVELS: EffortLevelOption[] = [
  { value: "fast", label: "快速" },
  { value: "balanced", label: "均衡" },
  { value: "deep", label: "深度" },
  { value: "xhigh", label: "超高" },
  { value: "max", label: "极致", accent: "violet" },
];

const EFFORT_LABELS: Record<ReasoningEffort, string> = {
  fast: "快速",
  balanced: "均衡",
  deep: "深度",
  xhigh: "超高",
  max: "极致",
};

const computeEffortMeta = (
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

interface EffortSpringState {
  current: number;
  velocity: number;
  violet: number;
  targetRatio: number;
  targetViolet: number;
  dragging: boolean;
}

const stepEffortSpring = (s: EffortSpringState, dt: number, reduced: boolean) => {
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

const paintEffortVisual = (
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

const startEffortVisualLoop = (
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

const drawEffortTrackFrame = (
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
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

interface SpringVisualArgs {
  trackRef: React.RefObject<HTMLDivElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  thumbRef: React.RefObject<HTMLSpanElement | null>;
  stops: number;
  targetRatio: number;
  targetViolet: number;
  dragging: boolean;
}

const useSpringEffortVisual = ({
  trackRef,
  canvasRef,
  thumbRef,
  stops,
  targetRatio,
  targetViolet,
  dragging,
}: SpringVisualArgs) => {
  const springRef = useRef<EffortSpringState>({
    current: targetRatio,
    velocity: 0,
    violet: targetViolet,
    targetRatio,
    targetViolet,
    dragging,
  });

  useEffect(() => {
    const s = springRef.current;
    s.targetRatio = targetRatio;
    s.targetViolet = targetViolet;
    s.dragging = dragging;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const track = trackRef.current;
    if (!canvas || !ctx || !track) return;
    return startEffortVisualLoop(track, canvas, ctx, thumbRef, springRef, stops);
  }, [trackRef, canvasRef, thumbRef, stops, targetRatio, targetViolet, dragging]);
};

const EffortHelpBadge = ({ helpText, helpAria }: { helpText: string; helpAria: string }) => {
  const [shown, setShown] = useState(false);

  return (
    <div className="relative ms-auto flex items-center">
      <button
        type="button"
        aria-label={helpAria}
        aria-expanded={shown}
        onClick={() => setShown((prev) => !prev)}
        onMouseEnter={() => setShown(true)}
        onMouseLeave={() => setShown(false)}
        onFocus={() => setShown(true)}
        onBlur={() => setShown(false)}
        className={cn(
          `inline-flex size-5 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-muted-foreground transition-colors hover:bg-secondary/80 hover:text-foreground ${MODEL_SELECTOR_FOCUS_RING}`,
        )}
      >
        <HelpCircle aria-hidden="true" className="size-3.5" />
      </button>
      {shown && (
        <div
          role="tooltip"
          className="pointer-events-none absolute right-0 bottom-7 z-(--ui-z-tooltip) w-52 rounded-lg border border-solid border-border bg-popover px-2.5 py-2 text-[11px] leading-relaxed text-popover-foreground shadow-lg dark:border-white/12"
        >
          {helpText}
        </div>
      )}
    </div>
  );
};

const EffortHeader = ({
  label,
  isViolet,
  disabled,
  helpText,
  labels,
}: {
  label: string;
  isViolet: boolean;
  disabled: boolean;
  helpText: string;
  labels: ModelSelectorLabels;
}) => (
  <>
    <div className="flex items-center gap-1.5 text-xs">
      <span className="text-muted-foreground">{labels.effortTitle}</span>
      <span
        className={cn(
          "font-medium transition-colors duration-(--ui-duration-normal)",
          isViolet && !disabled ? "text-violet-600 dark:text-violet-400" : "text-foreground",
        )}
      >
        {disabled ? labels.effortFixed : label}
      </span>
      <EffortHelpBadge helpText={helpText} helpAria={labels.effortHelpAria} />
    </div>
    <div className="-mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
      <span>{labels.effortFaster}</span>
      <span>{labels.effortStronger}</span>
    </div>
  </>
);

interface EffortTrackProps {
  levels: EffortLevelOption[];
  activeIdx: number;
  label: string;
  effortTitle: string;
  ratio: number;
  isViolet: boolean;
  disabled: boolean;
  onChange: (next: ReasoningEffort) => void;
}

const useEffortPointerDrag = (p: EffortTrackProps) => {
  const [dragRatio, setDragRatio] = useState<number | null>(null);
  const updateFromEvent = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (p.disabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nextRatio = clamp01((e.clientX - rect.left - 16) / Math.max(1, rect.width - 32));
    setDragRatio(nextRatio);
    const idx = Math.round(nextRatio * Math.max(0, p.levels.length - 1));
    const nextVal = p.levels[idx]?.value;
    if (nextVal && idx !== p.activeIdx) p.onChange(nextVal);
  };
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (p.disabled) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    e.currentTarget
      .querySelector<HTMLInputElement>("input[type='range']")
      ?.focus({ preventScroll: true });
    updateFromEvent(e);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragRatio !== null) updateFromEvent(e);
  };
  const stopDrag = () => setDragRatio(null);
  return { dragRatio, onPointerDown, onPointerMove, stopDrag };
};

const EffortHiddenInput = (
  p: Pick<
    EffortTrackProps,
    "levels" | "activeIdx" | "label" | "effortTitle" | "disabled" | "onChange"
  >,
) => (
  <input
    type="range"
    aria-label={p.effortTitle}
    aria-valuetext={p.label}
    min={0}
    max={Math.max(0, p.levels.length - 1)}
    step={1}
    value={p.activeIdx}
    disabled={p.disabled}
    onChange={(event) => {
      const next = p.levels[Number(event.target.value)]?.value;
      if (next) p.onChange(next);
    }}
    className="pointer-events-none absolute inset-0 m-0 size-full appearance-none opacity-0"
  />
);

const trackCursor = (disabled: boolean, dragging: boolean) =>
  disabled ? "cursor-not-allowed" : dragging ? "cursor-grabbing" : "cursor-grab";

const EffortTrack = (p: EffortTrackProps) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const { dragRatio, onPointerDown, onPointerMove, stopDrag } = useEffortPointerDrag(p);
  const liveRatio = dragRatio ?? p.ratio;
  const liveViolet = p.disabled ? 0 : p.isViolet ? 1 : clamp01((liveRatio - 0.72) / 0.28);
  const isDragging = dragRatio !== null;
  useSpringEffortVisual({
    trackRef,
    canvasRef,
    thumbRef,
    stops: p.levels.length,
    targetRatio: liveRatio,
    targetViolet: liveViolet,
    dragging: isDragging,
  });

  return (
    <div
      ref={trackRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stopDrag}
      onPointerCancel={stopDrag}
      className={cn(
        "relative h-[30px] w-full touch-none overflow-hidden rounded-full bg-foreground/[0.06] select-none focus-within:ring-1 focus-within:ring-ring focus-within:ring-inset dark:bg-white/[0.09]",
        trackCursor(p.disabled, isDragging),
      )}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
      />
      <span
        ref={thumbRef}
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0.5 left-0 w-7 rounded-full border border-solid border-white/80 bg-background shadow-[0_2px_6px_rgba(15,23,42,0.2),inset_0_1px_0_rgba(255,255,255,0.9)] will-change-transform dark:border-white/35 dark:bg-neutral-100",
          liveViolet > 0.5 && "shadow-[0_2px_10px_rgba(139,92,246,0.42)]",
        )}
      />
      <EffortHiddenInput {...p} />
    </div>
  );
};

interface EffortSliderProps {
  levels: EffortLevelOption[];
  value: ReasoningEffort;
  recommended?: ReasoningEffort;
  helpText: string;
  labels: ModelSelectorLabels;
  disabled?: boolean;
  onChange: (next: ReasoningEffort) => void;
}

const EffortSliderSection = (p: EffortSliderProps) => {
  const disabled = p.disabled ?? false;
  const m = computeEffortMeta(p.levels, p.value, p.recommended ?? "balanced");

  return (
    <div
      data-slot="model-selector-effort"
      className={cn(
        "flex flex-col gap-2 border-t border-solid border-border/80 px-3 pt-2.5 pb-2 dark:border-white/10",
        disabled && "opacity-55",
      )}
    >
      <EffortHeader
        label={m.current.label}
        isViolet={m.isViolet}
        disabled={disabled}
        helpText={p.helpText}
        labels={p.labels}
      />
      <EffortTrack
        levels={p.levels}
        activeIdx={m.activeIdx}
        label={m.current.label}
        effortTitle={p.labels.effortTitle}
        ratio={m.ratio}
        isViolet={m.isViolet}
        disabled={disabled}
        onChange={p.onChange}
      />
      {m.recRatio >= 0 && (
        <div className="relative h-3.5 text-[10.5px] text-muted-foreground/85">
          <span
            style={{ left: `calc((100% - 2rem) * ${m.recRatio} + 1rem)` }}
            className="absolute -translate-x-1/2 whitespace-nowrap"
          >
            {p.labels.effortRecommended}
          </span>
        </div>
      )}
    </div>
  );
};
const onSearchArrowKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  event.preventDefault();
  const popup = event.currentTarget.closest('[data-slot="model-selector-popup"]');
  const buttons = popup?.querySelectorAll<HTMLButtonElement>("fieldset button:not(:disabled)");
  if (!buttons?.length) return;
  (event.key === "ArrowDown" ? buttons[0] : buttons[buttons.length - 1])?.focus();
};

const SearchField = ({
  query,
  labels,
  onChange,
}: {
  query: string;
  labels: ModelSelectorLabels;
  onChange: (next: string) => void;
}) => (
  <div
    data-slot="model-selector-search"
    className="flex items-center gap-2 border-b border-solid border-border/80 px-3 py-2 dark:border-white/10"
  >
    <Search aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
    <input
      type="search"
      aria-label={labels.searchAria}
      value={query}
      placeholder={labels.searchPlaceholder}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={onSearchArrowKey}
      className="h-5 w-full border-0 bg-transparent font-sans text-xs text-foreground outline-none placeholder:text-muted-foreground/75"
    />
    {query && (
      <button
        type="button"
        aria-label={labels.clearSearch}
        onClick={() => onChange("")}
        className="inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded border-0 bg-transparent text-muted-foreground hover:text-foreground"
      >
        <X aria-hidden="true" className="size-3" />
      </button>
    )}
  </div>
);

const ModelRowMeta = ({
  contextWindow,
  active,
  shortcut,
}: {
  contextWindow?: string;
  active: boolean;
  shortcut?: number;
}) => (
  <span className="flex shrink-0 items-center gap-2">
    {contextWindow && (
      <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {contextWindow}
      </span>
    )}
    {active ? (
      <span className="inline-flex size-[18px] items-center justify-center">
        <Check aria-hidden="true" className="size-3.5 text-foreground" />
      </span>
    ) : shortcut !== undefined ? (
      <kbd className={MODEL_SELECTOR_KEYCAP_CLASSES}>{shortcut}</kbd>
    ) : (
      <span aria-hidden="true" className="inline-flex size-[18px]" />
    )}
  </span>
);

const ModelOptionRow = ({
  item,
  active,
  shortcut,
  showProviderIcon,
  onSelect,
}: {
  item: ModelOption;
  active: boolean;
  shortcut?: number;
  showProviderIcon: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    data-slot="model-selector-option"
    aria-pressed={active}
    aria-label={`${item.name}${item.provider ? `（${item.provider}）` : ""}`}
    title={item.description}
    onClick={onSelect}
    className={cn(
      `flex min-h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border-0 px-2 py-1.5 text-left font-sans transition-colors duration-(--ui-duration-fast) select-none ${MODEL_SELECTOR_FOCUS_RING}`,
      active
        ? "bg-secondary/90 text-foreground dark:bg-white/[0.1]"
        : "bg-transparent text-foreground hover:bg-secondary/65 dark:hover:bg-white/[0.06]",
    )}
  >
    <span className="flex min-w-0 flex-1 items-center gap-2">
      {showProviderIcon && (
        <ProviderMark
          providerId={resolveProviderId(item)}
          className={cn("size-3.5", active ? "text-foreground" : "text-muted-foreground")}
        />
      )}
      <span className="truncate text-[13px] font-medium">{item.name}</span>
      {item.badge && (
        <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-normal text-muted-foreground dark:bg-white/10">
          {item.badge}
        </span>
      )}
    </span>
    <ModelRowMeta contextWindow={item.contextWindow} active={active} shortcut={shortcut} />
  </button>
);

const groupModelsByProvider = (models: readonly ModelOption[], otherLabel: string) => {
  const map = new Map<string, ModelOption[]>();
  for (const item of models) {
    const key = item.provider ?? otherLabel;
    const list = map.get(key) ?? [];
    list.push(item);
    map.set(key, list);
  }
  let seq = 0;
  return Array.from(map.entries()).map(
    ([provider, items]) => [provider, items.map((item) => ({ item, idx: seq++ }))] as const,
  );
};

interface ModelOptionListProps {
  models: readonly ModelOption[];
  selectedId: string;
  groupByProvider: boolean;
  enableShortcuts: boolean;
  showProviderIcons: boolean;
  labels: ModelSelectorLabels;
  onSelect: (id: string) => void;
}

const GroupedModelList = ({
  models,
  selectedId,
  labels,
  shortcutFor,
  onSelect,
}: Pick<ModelOptionListProps, "models" | "selectedId" | "labels" | "onSelect"> & {
  shortcutFor: (idx: number) => number | undefined;
}) => (
  <fieldset
    aria-label={labels.groupedModelList}
    data-slot="model-selector-list"
    className="m-0 flex max-h-[280px] flex-col gap-2 overflow-y-auto border-0 p-1.5"
  >
    {groupModelsByProvider(models, labels.otherProvider).map(([provider, entries]) => (
      <div key={provider} className="flex flex-col gap-0.5">
        <span className="px-2 pt-1 font-mono text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
          {provider}
        </span>
        {entries.map(({ item, idx }) => (
          <ModelOptionRow
            key={item.id}
            item={item}
            active={item.id === selectedId}
            shortcut={shortcutFor(idx)}
            showProviderIcon={false}
            onSelect={() => onSelect(item.id)}
          />
        ))}
      </div>
    ))}
  </fieldset>
);

const ModelOptionList = (p: ModelOptionListProps) => {
  if (p.models.length === 0) {
    return (
      <p className="m-0 px-3 py-5 text-center text-xs text-muted-foreground">
        {p.labels.noMatches}
      </p>
    );
  }
  const shortcutFor = (idx: number) => (p.enableShortcuts && idx < 9 ? idx + 1 : undefined);
  if (p.groupByProvider) {
    return (
      <GroupedModelList
        models={p.models}
        selectedId={p.selectedId}
        labels={p.labels}
        shortcutFor={shortcutFor}
        onSelect={p.onSelect}
      />
    );
  }
  return (
    <fieldset
      aria-label={p.labels.modelList}
      data-slot="model-selector-list"
      className="m-0 flex max-h-[280px] flex-col gap-0.5 overflow-y-auto border-0 p-1.5"
    >
      {p.models.map((item, idx) => (
        <ModelOptionRow
          key={item.id}
          item={item}
          active={item.id === p.selectedId}
          shortcut={shortcutFor(idx)}
          showProviderIcon={p.showProviderIcons}
          onSelect={() => p.onSelect(item.id)}
        />
      ))}
    </fieldset>
  );
};

const SwitchRow = ({
  label,
  checked,
  disabled,
  icon,
  onToggle,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  onToggle: () => void;
}) => (
  <div
    className={cn(
      "flex items-center justify-between gap-3 px-3 py-2",
      disabled && "pointer-events-none opacity-50",
    )}
  >
    <span className="inline-flex items-center gap-1.5 text-[13px] text-foreground">
      {icon}
      <span>{label}</span>
    </span>
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      disabled={disabled}
      onClick={onToggle}
      className={cn(
        `relative inline-flex h-[18px] w-8 shrink-0 cursor-pointer items-center rounded-full border-0 p-0.5 transition-colors duration-(--ui-duration-normal) ${MODEL_SELECTOR_FOCUS_RING}`,
        checked ? "bg-foreground" : "bg-foreground/18 dark:bg-white/22",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "block size-3.5 rounded-full bg-background shadow-xs transition-transform duration-(--ui-duration-normal)",
          checked ? "translate-x-3.5" : "translate-x-0",
        )}
      />
    </button>
  </div>
);

interface FooterSwitchesProps {
  showThinking: boolean;
  thinkingLabel: string;
  extendedThinking: boolean;
  thinkingDisabled: boolean;
  onThinkingToggle: () => void;
  showWebSearch: boolean;
  webSearchLabel: string;
  webSearch: boolean;
  onWebSearchToggle: () => void;
}

const SelectorFooterSwitches = (p: FooterSwitchesProps) => (
  <div
    data-slot="model-selector-switches"
    className="divide-y divide-border/70 border-t border-solid border-border/80 dark:divide-white/8 dark:border-white/10"
  >
    {p.showThinking && (
      <SwitchRow
        label={p.thinkingLabel}
        checked={p.extendedThinking && !p.thinkingDisabled}
        disabled={p.thinkingDisabled}
        onToggle={p.onThinkingToggle}
      />
    )}
    {p.showWebSearch && (
      <SwitchRow
        label={p.webSearchLabel}
        checked={p.webSearch}
        icon={<Globe aria-hidden="true" className="size-3.5 text-muted-foreground" />}
        onToggle={p.onWebSearchToggle}
      />
    )}
  </div>
);
const PROVIDER_KEYWORDS: [string, ModelProviderId][] = [
  ["anthropic", "anthropic"],
  ["claude", "anthropic"],
  ["openai", "openai"],
  ["gpt", "openai"],
  ["google", "google"],
  ["gemini", "google"],
  ["deepseek", "deepseek"],
  ["xai", "xai"],
  ["grok", "xai"],
  ["mistral", "mistral"],
  ["qwen", "qwen"],
];

const resolveProviderId = (
  model: Pick<ModelOption, "provider" | "providerId">,
): ModelProviderId => {
  if (model.providerId) return model.providerId;
  const raw = (model.provider ?? "").toLowerCase();
  for (const [kw, id] of PROVIDER_KEYWORDS) {
    if (raw.includes(kw)) return id;
  }
  return "custom";
};

const PROVIDER_PATHS: Record<string, string> = {
  anthropic:
    "M13.827 3.52h3.603L24 20h-3.603l-6.57-16.48zm-7.258 0h3.767L16.906 20h-3.674l-1.343-3.461H5.017l-1.344 3.46H0L6.57 3.522zm4.132 9.959L8.453 7.687 6.205 13.48H10.7z",
  openai:
    "M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z",
  google:
    "M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z",
  deepseek:
    "M23.748 4.482c-.254-.124-.364.113-.512.234-.051.039-.094.09-.137.136-.372.397-.806.657-1.373.626-.829-.046-1.537.214-2.163.848-.133-.782-.575-1.248-1.247-1.548-.352-.156-.708-.311-.955-.65-.172-.241-.219-.51-.305-.774-.055-.16-.11-.323-.293-.35-.2-.031-.278.136-.356.276-.313.572-.434 1.202-.422 1.84.027 1.436.633 2.58 1.838 3.393.137.093.172.187.129.323-.082.28-.18.552-.266.833-.055.179-.137.217-.329.14a5.526 5.526 0 01-1.736-1.18c-.857-.828-1.631-1.742-2.597-2.458a11.365 11.365 0 00-.689-.471c-.985-.957.13-1.743.388-1.836.27-.098.093-.432-.779-.428-.872.004-1.67.295-2.687.684a3.055 3.055 0 01-.465.137 9.597 9.597 0 00-2.883-.102c-1.885.21-3.39 1.102-4.497 2.623C.082 8.606-.231 10.684.152 12.85c.403 2.284 1.569 4.175 3.36 5.653 1.858 1.533 3.997 2.284 6.438 2.14 1.482-.085 3.133-.284 4.994-1.86.47.234.962.327 1.78.397.63.059 1.236-.03 1.705-.128.735-.156.684-.837.419-.961-2.155-1.004-1.682-.595-2.113-.926 1.096-1.296 2.746-2.642 3.392-7.003.05-.347.007-.565 0-.845-.004-.17.035-.237.23-.256a4.173 4.173 0 001.545-.475c1.396-.763 1.96-2.015 2.093-3.517.02-.23-.004-.467-.247-.588zM11.581 18c-2.089-1.642-3.102-2.183-3.52-2.16-.392.024-.321.471-.235.763.09.288.207.486.371.739.114.167.192.416-.113.603-.673.416-1.842-.14-1.897-.167-1.361-.802-2.5-1.86-3.301-3.307-.774-1.393-1.224-2.887-1.298-4.482-.02-.386.093-.522.477-.592a4.696 4.696 0 011.529-.039c2.132.312 3.946 1.265 5.468 2.774.868.86 1.525 1.887 2.202 2.891.72 1.066 1.494 2.082 2.48 2.914.348.292.625.514.891.677-.802.09-2.14.11-3.054-.614zm1-6.44a.306.306 0 01.415-.287.302.302 0 01.2.288.306.306 0 01-.31.307.303.303 0 01-.304-.308zm3.11 1.596c-.2.081-.399.151-.59.16a1.245 1.245 0 01-.798-.254c-.274-.23-.47-.358-.552-.758a1.73 1.73 0 01.016-.588c.07-.327-.008-.537-.239-.727-.187-.156-.426-.199-.688-.199a.559.559 0 01-.254-.078c-.11-.054-.2-.19-.114-.358.028-.054.16-.186.192-.21.356-.202.767-.136 1.146.016.352.144.618.408 1.001.782.391.451.462.576.685.914.176.265.336.537.445.848.067.195-.019.354-.25.452z",
  xai: "M6.469 8.776L16.512 23h-4.464L2.005 8.776H6.47zm-.004 7.9l2.233 3.164L6.467 23H2l4.465-6.324zM22 2.582V23h-3.659V7.764L22 2.582zM22 1l-9.952 14.095-2.233-3.163L17.533 1H22z",
  mistral:
    "M3.428 3.4h3.429v3.428h3.429v3.429h3.429V6.828h3.427V3.4h3.43v13.714H24v3.429H13.714v-3.428h-3.428v-3.429h-3.43v3.428h3.43v3.429H0v-3.429h3.428V3.4zm10.286 13.715h3.428v-3.429h-3.427v3.429z",
  qwen: "M19.713 2.825h-5.907c0-.251-.066-.503-.196-.728L12.819.728A1.46 1.46 0 0 0 11.559 0h-1.58c-.52 0-1 .275-1.26.728l-2.42 4.19a1.45 1.45 0 0 0 0 1.453l.791 1.37c.26.448.74.727 1.26.727h11.36c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451l-.79-1.37a1.46 1.46 0 0 0-1.26-.728zM.195 9.905l2.951 5.115a1.46 1.46 0 0 0-.531.531l-.791 1.37a1.45 1.45 0 0 0 0 1.452l.79 1.37c.26.448.74.727 1.26.727h4.84c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451L5.086 7.083a1.46 1.46 0 0 0-1.26-.728h-1.58c-.52 0-1 .276-1.26.728l-.79 1.37a1.45 1.45 0 0 0 0 1.452m15.888 13.367 2.951-5.115c.217.125.469.196.728.196h1.582c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451l-2.42-4.191a1.46 1.46 0 0 0-1.259-.728h-1.582c-.52 0-1 .276-1.259.728l-5.678 9.838a1.45 1.45 0 0 0 0 1.452l.79 1.37c.26.448.74.727 1.26.727h1.582c.52 0 1-.275 1.26-.728z",
  custom: "M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm3 4v8h8V8H8z",
};

export const ProviderMark = ({
  providerId,
  className,
}: {
  providerId: ModelProviderId;
  className?: string;
}) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="currentColor"
    fillRule="evenodd"
    className={cn("size-3.5 shrink-0", className)}
  >
    <path d={PROVIDER_PATHS[providerId] ?? PROVIDER_PATHS.custom} />
  </svg>
);

interface ProviderSummary {
  name: string;
  providerId: string;
  count: number;
}

const extractProviders = (models: readonly ModelOption[]): ProviderSummary[] => {
  const map = new Map<string, ProviderSummary>();
  for (const m of models) {
    if (!m.provider) continue;
    const prev = map.get(m.provider);
    if (prev) {
      prev.count += 1;
    } else {
      map.set(m.provider, { name: m.provider, providerId: resolveProviderId(m), count: 1 });
    }
  }
  return Array.from(map.values());
};

const ProviderTabButton = ({
  active,
  providerId,
  label,
  onClick,
}: {
  active: boolean;
  providerId?: ModelProviderId;
  label: string;
  onClick: () => void;
}) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={cn(
      `inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-solid px-1.5 font-sans text-[11px] font-medium transition-colors ${MODEL_SELECTOR_FOCUS_RING}`,
      active
        ? "border-foreground/15 bg-foreground text-background"
        : "border-transparent bg-transparent text-muted-foreground hover:bg-secondary/75 hover:text-foreground",
    )}
  >
    {providerId && <ProviderMark providerId={providerId} className="size-3 opacity-85" />}
    <span>{label}</span>
  </button>
);

const ProviderTabStrip = ({
  providers,
  activeProvider,
  labels,
  onSelect,
}: {
  providers: ProviderSummary[];
  activeProvider: string;
  labels: ModelSelectorLabels;
  onSelect: (provider: string) => void;
}) => (
  <fieldset
    aria-label={labels.providerFilter}
    data-slot="model-selector-providers"
    className="m-0 flex flex-wrap items-center gap-1 border-0 border-b border-solid border-border/80 px-2 py-1.5 dark:border-white/10"
  >
    <ProviderTabButton
      active={activeProvider === "all"}
      label={labels.allProviders}
      onClick={() => onSelect("all")}
    />
    {providers.map((p) => (
      <ProviderTabButton
        key={p.name}
        active={activeProvider === p.name}
        providerId={p.providerId}
        label={p.name}
        onClick={() => onSelect(p.name)}
      />
    ))}
  </fieldset>
);
const IGNORED_TAGS = new Set(["INPUT", "TEXTAREA", "SELECT"]);

const DEFAULT_MODEL_SELECTOR_LABELS: ModelSelectorLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无可用模型",
  triggerPrefix: "选择模型：",
  placeholder: "选择模型",
  searchAria: "搜索模型",
  searchPlaceholder: "搜索模型、供应商或能力…",
  clearSearch: "清空搜索",
  providerFilter: "按供应商筛选",
  allProviders: "全部",
  otherProvider: "其他模型",
  modelList: "可用模型列表",
  groupedModelList: "按供应商分组的可用模型",
  noMatches: "没有匹配的模型",
  effortTitle: "推理深度",
  effortHelpAria: "关于推理深度",
  effortHelpText: "模型在回答前的思考时长，档位越高推理越深入，但响应耗时相应增加。",
  effortFaster: "更快",
  effortStronger: "更强",
  effortFixed: "固定直答",
  effortRecommended: "推荐",
  thinking: "深度思考",
  webSearch: "联网检索",
};

const filterModels = (models: readonly ModelOption[], provider: string, query: string) => {
  const byProvider = provider === "all" ? models : models.filter((m) => m.provider === provider);
  const kw = query.trim().toLowerCase();
  if (!kw) return byProvider;
  return byProvider.filter((m) =>
    `${m.name} ${m.provider ?? ""} ${m.description ?? ""} ${(m.capabilities ?? []).join(" ")}`
      .toLowerCase()
      .includes(kw),
  );
};

const isShortcutTarget = (event: KeyboardEvent) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return false;
  const target = event.target as HTMLElement | null;
  if (!target) return event.key >= "1" && event.key <= "9";
  if (target.isContentEditable || IGNORED_TAGS.has(target.tagName)) return false;
  return event.key >= "1" && event.key <= "9";
};

const orderGroupedModels = (models: readonly ModelOption[], otherLabel: string): ModelOption[] => {
  const map = new Map<string, ModelOption[]>();
  for (const item of models) {
    const key = item.provider ?? otherLabel;
    const list = map.get(key) ?? [];
    list.push(item);
    map.set(key, list);
  }
  return Array.from(map.values()).flat();
};

const useShortcutListener = (
  enabled: boolean,
  filtered: readonly ModelOption[],
  onPick: (id: string) => void,
) => {
  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (!isShortcutTarget(event)) return;
      const target = filtered[Number(event.key) - 1];
      if (!target) return;
      event.preventDefault();
      onPick(target.id);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled, filtered, onPick]);
};

function useControlled<T>(controlled: T | undefined, fallback: T) {
  const [inner, setInner] = useState<T>(fallback);
  return [
    controlled ?? inner,
    (next: T) => {
      if (controlled === undefined) setInner(next);
    },
  ] as const;
}

const resolveNextThinking = (models: readonly ModelOption[], id: string, current: boolean) =>
  models.find((item) => item.id === id)?.supportsReasoning === false ? false : current;

const useSelectorValues = (props: ModelSelectorBaseProps, models: readonly ModelOption[]) => {
  const [rawId, setInnerModel] = useControlled(
    props.modelId,
    props.defaultModelId ?? models[0]?.id ?? "",
  );
  const [effort, setInnerEffort] = useControlled<ReasoningEffort>(
    props.effort,
    props.defaultEffort ?? "balanced",
  );
  const [extendedThinking, setInnerThinking] = useControlled(
    props.extendedThinking,
    props.defaultExtendedThinking ?? true,
  );
  const [webSearch, setInnerWeb] = useControlled(props.webSearch, props.defaultWebSearch ?? false);
  const currentModel = models.find((m) => m.id === rawId) ?? models[0];
  const modelId = currentModel?.id ?? rawId;
  const emit = (mId: string, e: ReasoningEffort, th: boolean, w: boolean) =>
    props.onValueChange?.({
      modelId: mId,
      provider: models.find((i) => i.id === mId)?.provider,
      effort: e,
      extendedThinking: th,
      webSearch: w,
    });

  return {
    modelId,
    currentModel,
    effort,
    extendedThinking,
    webSearch,
    setModel: (next: string) => {
      const nextThinking = resolveNextThinking(models, next, extendedThinking);
      setInnerModel(next);
      if (nextThinking !== extendedThinking) setInnerThinking(nextThinking);
      emit(next, effort, nextThinking, webSearch);
    },
    setEffort: (next: ReasoningEffort) => {
      setInnerEffort(next);
      emit(modelId, next, extendedThinking, webSearch);
    },
    toggleThinking: () => {
      setInnerThinking(!extendedThinking);
      emit(modelId, effort, !extendedThinking, webSearch);
    },
    toggleWeb: () => {
      setInnerWeb(!webSearch);
      emit(modelId, effort, extendedThinking, !webSearch);
    },
  };
};

const useSelectorState = (props: ModelSelectorBaseProps, models: readonly ModelOption[]) => {
  const [open, setInnerOpen] = useControlled(props.open, props.defaultOpen ?? false);
  const [query, setQuery] = useState("");
  const [activeProvider, setActiveProvider] = useState("all");
  const v = useSelectorValues(props, models);
  const providers = useMemo(() => extractProviders(models), [models]);
  const filtered = useMemo(
    () => filterModels(models, activeProvider, query),
    [models, activeProvider, query],
  );

  const handleOpenChange = (next: boolean) => {
    setInnerOpen(next);
    props.onOpenChange?.(next);
    if (!next) setQuery("");
  };

  return {
    ...v,
    open,
    query,
    setQuery,
    activeProvider,
    setActiveProvider,
    providers,
    filtered,
    handleOpenChange,
    selectModel: (nextModel: string, closeOnPick: boolean) => {
      v.setModel(nextModel);
      if (closeOnPick) handleOpenChange(false);
    },
  };
};

const resolveTriggerUi = (p: ModelSelectorBaseProps) => ({
  variant: p.variant ?? "pill",
  size: p.size ?? "md",
  align: p.align ?? "start",
  side: p.side ?? "bottom",
});

const resolveFeatureUi = (p: ModelSelectorBaseProps) => ({
  showProviderTabs: p.showProviderTabs ?? true,
  groupByProvider: p.groupByProvider ?? false,
  showEffort: p.showEffortSlider ?? p.showEffortToggle ?? true,
  showThinking: p.showThinkingToggle ?? true,
  showWebSearch: p.showWebSearchToggle ?? false,
  searchable: p.searchable ?? true,
  enableShortcuts: p.enableShortcuts ?? true,
});

const resolveSelectorUi = (p: ModelSelectorBaseProps, labels: ModelSelectorLabels) => ({
  ...resolveTriggerUi(p),
  ...resolveFeatureUi(p),
  effortLevels: p.effortLevels ?? DEFAULT_EFFORT_LEVELS,
  recommendedEffort: p.recommendedEffort ?? "balanced",
  effortHelpText: p.effortHelpText ?? labels.effortHelpText,
  thinkingLabel: p.thinkingLabel ?? labels.thinking,
  labels,
});
const EMPTY_MODELS: readonly ModelOption[] = [];

function extractTriggerProps<TSource>(props: ModelSelectorProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    open: _open,
    defaultOpen: _defaultOpen,
    onOpenChange: _onOpenChange,
    modelId: _modelId,
    defaultModelId: _defaultModelId,
    effort: _effort,
    defaultEffort: _defaultEffort,
    effortLevels: _effortLevels,
    recommendedEffort: _recommendedEffort,
    effortHelpText: _effortHelpText,
    extendedThinking: _extendedThinking,
    defaultExtendedThinking: _defaultExtendedThinking,
    showThinkingToggle: _showThinkingToggle,
    thinkingLabel: _thinkingLabel,
    variant: _variant,
    size: _size,
    align: _align,
    side: _side,
    showProviderTabs: _showProviderTabs,
    groupByProvider: _groupByProvider,
    showEffortToggle: _showEffortToggle,
    showEffortSlider: _showEffortSlider,
    showWebSearchToggle: _showWebSearchToggle,
    webSearch: _webSearch,
    defaultWebSearch: _defaultWebSearch,
    searchable: _searchable,
    enableShortcuts: _enableShortcuts,
    onValueChange: _onValueChange,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface TriggerLabelProps {
  providerId?: string;
  modelName: string;
  effortTag?: string;
  webSearch: boolean;
  showChevron: boolean;
  prefix: string;
  hasCustomAria: boolean;
}

const TriggerLabel = (p: TriggerLabelProps) => (
  <>
    {!p.hasCustomAria && <span className="sr-only">{p.prefix}</span>}
    {p.providerId && (
      <ProviderMark providerId={p.providerId} className="size-3.5 text-muted-foreground" />
    )}
    <span className="max-w-36 truncate">{p.modelName}</span>
    {p.effortTag && <span className="font-normal text-muted-foreground">{p.effortTag}</span>}
    {p.webSearch && <Globe aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />}
    {p.showChevron && (
      <ChevronDown
        aria-hidden="true"
        className="size-3 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast) group-data-popup-open:rotate-180"
      />
    )}
  </>
);

const SelectorPopupFooter = ({
  s,
  ui,
  reasoningDisabled,
}: {
  s: ReturnType<typeof useSelectorState>;
  ui: ReturnType<typeof resolveSelectorUi>;
  reasoningDisabled: boolean;
}) => (
  <>
    {ui.showEffort && (
      <EffortSliderSection
        levels={ui.effortLevels}
        value={s.effort}
        recommended={ui.recommendedEffort}
        helpText={ui.effortHelpText}
        labels={ui.labels}
        disabled={reasoningDisabled}
        onChange={s.setEffort}
      />
    )}
    {(ui.showThinking || ui.showWebSearch) && (
      <SelectorFooterSwitches
        showThinking={ui.showThinking}
        thinkingLabel={ui.thinkingLabel}
        extendedThinking={s.extendedThinking}
        thinkingDisabled={reasoningDisabled}
        onThinkingToggle={s.toggleThinking}
        showWebSearch={ui.showWebSearch}
        webSearchLabel={ui.labels.webSearch}
        webSearch={s.webSearch}
        onWebSearchToggle={s.toggleWeb}
      />
    )}
  </>
);

const SelectorPopupBody = ({
  s,
  ui,
}: {
  s: ReturnType<typeof useSelectorState>;
  ui: ReturnType<typeof resolveSelectorUi>;
}) => {
  const multiProvider = s.providers.length > 1;
  const closeOnPick = !ui.showEffort && !ui.showThinking && !ui.showWebSearch;

  return (
    <>
      {ui.searchable && <SearchField query={s.query} labels={ui.labels} onChange={s.setQuery} />}
      {ui.showProviderTabs && multiProvider && (
        <ProviderTabStrip
          providers={s.providers}
          activeProvider={s.activeProvider}
          labels={ui.labels}
          onSelect={s.setActiveProvider}
        />
      )}
      <ModelOptionList
        models={s.filtered}
        selectedId={s.modelId}
        groupByProvider={ui.groupByProvider && s.activeProvider === "all"}
        enableShortcuts={ui.enableShortcuts}
        showProviderIcons={multiProvider && s.activeProvider === "all"}
        labels={ui.labels}
        onSelect={(id) => s.selectModel(id, closeOnPick)}
      />
      <SelectorPopupFooter
        s={s}
        ui={ui}
        reasoningDisabled={s.currentModel?.supportsReasoning === false}
      />
    </>
  );
};

const SelectorPopupContent = ({
  props,
  status,
  s,
  ui,
}: {
  props: ModelSelectorBaseProps;
  status: DataStatus;
  s: ReturnType<typeof useSelectorState>;
  ui: ReturnType<typeof resolveSelectorUi>;
}) => (
  <Popover.Popup
    data-slot="model-selector-popup"
    data-status={status}
    className={MODEL_SELECTOR_POPUP_CLASSES}
  >
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={ui.labels}
      skeletonRows={4}
      className="p-3"
    >
      <SelectorPopupBody s={s} ui={ui} />
    </DataState>
  </Popover.Popup>
);

const findEffortLabel = (
  levels: ReturnType<typeof resolveSelectorUi>["effortLevels"],
  effort: ReturnType<typeof useSelectorState>["effort"],
) => levels.find((lvl) => lvl.value === effort)?.label ?? EFFORT_LABELS[effort];

const resolveTriggerModelName = (
  model: ModelOption | undefined,
  status: DataStatus,
  labels: ReturnType<typeof resolveSelectorUi>["labels"],
) => {
  if (model) return model.name;
  return status === "loading" ? labels.loading : labels.placeholder;
};

const resolveTriggerMeta = (
  s: ReturnType<typeof useSelectorState>,
  ui: ReturnType<typeof resolveSelectorUi>,
  status: DataStatus,
) => {
  const model = status === "success" ? s.currentModel : undefined;
  const canReason = Boolean(model) && model?.supportsReasoning !== false;
  return {
    providerId: model?.provider ? resolveProviderId(model) : undefined,
    modelName: resolveTriggerModelName(model, status, ui.labels),
    effortTag: ui.showEffort && canReason ? findEffortLabel(ui.effortLevels, s.effort) : undefined,
    webSearch: Boolean(model) && ui.showWebSearch && s.webSearch,
    showChevron: ui.variant !== "ghost",
    prefix: ui.labels.triggerPrefix,
  };
};

export function ModelSelector<TSource = ModelSelectorData>(props: ModelSelectorProps<TSource>) {
  const adapted = useAdaptedData(props);
  const models = adapted ?? EMPTY_MODELS;
  const status = resolveDataStatus(props.status, models.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_MODEL_SELECTOR_LABELS, ...props.labels }),
    [props.labels],
  );
  const s = useSelectorState(props, models);
  const ui = resolveSelectorUi(props, labels);
  const trigger = resolveTriggerMeta(s, ui, status);

  const shortcutTargets =
    ui.groupByProvider && s.activeProvider === "all"
      ? orderGroupedModels(s.filtered, labels.otherProvider)
      : s.filtered;
  useShortcutListener(status === "success" && s.open && ui.enableShortcuts, shortcutTargets, (id) =>
    s.selectModel(id, false),
  );

  return (
    <Popover.Root open={s.open} onOpenChange={s.handleOpenChange}>
      <Popover.Trigger
        {...extractTriggerProps(props)}
        disabled={props.disabled}
        aria-busy={status === "loading" || undefined}
        data-slot="model-selector"
        data-variant={ui.variant}
        data-status={status}
        className={cn(
          modelSelectorTriggerVariants({ variant: ui.variant, size: ui.size }),
          props.className,
        )}
      >
        <TriggerLabel {...trigger} hasCustomAria={Boolean(props["aria-label"])} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          side={ui.side}
          sideOffset={8}
          collisionPadding={16}
          align={ui.align}
          className="z-(--ui-z-popover) outline-none"
        >
          <SelectorPopupContent props={props} status={status} s={s} ui={ui} />
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
