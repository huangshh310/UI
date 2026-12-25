// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AiReasoning：AI 深度思考与思维链（Chain-of-Thought）推理组件。
 * 支持五种无框流式变体（collapsible / tools / ticker / timer / sources）以及经典 card / ghost / inline 变体。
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
import {
  Check,
  ChevronDown,
  ChevronUp,
  FileText,
  Globe,
  Loader2,
  Pencil,
  Search,
  Sparkles,
  Terminal,
  Wrench,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type CSSProperties,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const REASONING_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const REASONING_EASE = [0.22, 1, 0.36, 1] as const;

export const REASONING_COLLAPSE_TRANSITION = {
  duration: 0.24,
  ease: REASONING_EASE,
};

export const REASONING_SHIMMER_GRADIENT =
  "linear-gradient(90deg, var(--ui-muted-foreground) 0%, var(--ui-muted-foreground) 30%, color-mix(in oklab, var(--ui-muted-foreground) 42%, transparent) 45%, color-mix(in oklab, var(--ui-muted-foreground) 42%, transparent) 55%, var(--ui-muted-foreground) 70%, var(--ui-muted-foreground) 100%)";

export const REASONING_SHIMMER_KEYFRAMES = [
  { backgroundPosition: "100% 0", offset: 0 },
  { backgroundPosition: "100% 0", offset: 0.18 },
  { backgroundPosition: "0% 0", offset: 0.82 },
  { backgroundPosition: "0% 0", offset: 1 },
];

export const DEFAULT_AI_REASONING_LABELS: AiReasoningLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无推理步骤",
  thinking: "正在深度推理…",
  completed: "已完成深度推理",
  streamThinking: "思考中…",
  thoughtVerb: "已思考",
  thoughtDuration: (seconds) => `${seconds} 秒`,
  streamRegionAria: "推理思考内容",
  toolsWorking: "执行工具中…",
  toolsUsedVerb: (count) => `已调用 ${count} 个工具`,
  toolsRegionAria: "工具调用记录",
  timerThinking: "思考中",
  sourcesSearching: "正在检索来源…",
  sourcesFoundVerb: (count) => `已找到 ${count} 条来源`,
  sourcesRegionAria: "检索来源列表",
  traceRegionAria: "推理轨迹列表",
  stepCount: (count) => `${count} 步`,
};

const BORDERLESS_SHELL = "w-[360px] max-w-full bg-transparent text-foreground";

export const REASONING_SHELL_CLASS: Record<AiReasoningVariant, string> = {
  card: "rounded-2xl border border-solid border-border/85 bg-card text-card-foreground shadow-sm dark:border-white/10 dark:shadow-md",
  ghost:
    "rounded-2xl border border-solid border-border/70 bg-muted/35 text-card-foreground dark:border-white/10 dark:bg-white/[0.03]",
  inline: "rounded-xl border-0 bg-transparent text-foreground",
  stream: BORDERLESS_SHELL,
  collapsible: BORDERLESS_SHELL,
  tools: BORDERLESS_SHELL,
  ticker: BORDERLESS_SHELL,
  timer: BORDERLESS_SHELL,
  sources: BORDERLESS_SHELL,
};
/** 推理阶段：进行中或已完成 */
export type AiReasoningPhase = "thinking" | "completed";

/** 视觉与交互变体：传统卡片/柔光/行内，以及五种无框流式推理形态 */
export type AiReasoningVariant =
  "card" | "ghost" | "inline" | "stream" | "collapsible" | "tools" | "ticker" | "timer" | "sources";

/** tools 变体支持的语义工具图标 */
export type AiReasoningToolIcon = "search" | "read" | "terminal" | "edit" | "globe" | "tool";

/** tools 变体单步执行状态 */
export type AiReasoningStepStatus = "running" | "done" | "failed";

/** 一条思维链、工具调用或检索来源步骤 */
export interface AiReasoningStep {
  id: string;
  title: string;
  detail?: string;
  /** 进行中展示的临时详情（如检索查询词），完成后平滑切换为 detail */
  runningDetail?: string;
  /** 步骤耗时读数（如 "1.6s"） */
  duration?: string;
  /** 步骤执行时长（毫秒），用于 tools 变体实时计时与按序推进 */
  durationMs?: number;
  /** 步骤标签（如工具名或类别） */
  tag?: string;
  /** tools 变体工具图标类型 */
  icon?: AiReasoningToolIcon;
  /** tools 变体最终或当前执行状态 */
  status?: AiReasoningStepStatus;
  /** sources 变体外部链接（仅允许 http / https 协议） */
  href?: string;
  /** sources 变体展示域名（如 "owasp.org"） */
  domain?: string;
  /** sources 变体圆形徽标文字（默认取域名首字母） */
  badge?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiReasoningLabels extends DataStateLabels {
  /** 传统卡片推理进行中的默认标题 */
  thinking: string;
  /** 传统卡片推理完成的默认标题 */
  completed: string;
  /** collapsible / stream 形态进行中的微光标题 */
  streamThinking: string;
  /** 完成态动词（如「已思考」） */
  thoughtVerb: string;
  /** 完成态耗时格式化 */
  thoughtDuration: (seconds: number) => string;
  /** collapsible 形态可滚动推演区域无障碍名称 */
  streamRegionAria: string;
  /** tools 形态进行中的微光标题 */
  toolsWorking: string;
  /** tools 形态完成态动词（如「已调用 4 个工具」） */
  toolsUsedVerb: (count: number) => string;
  /** tools 形态时间线区域无障碍名称 */
  toolsRegionAria: string;
  /** timer 形态进行中标题前缀（如「思考中」） */
  timerThinking: string;
  /** sources 形态进行中微光标题 */
  sourcesSearching: string;
  /** sources 形态完成态摘要文案 */
  sourcesFoundVerb: (count: number) => string;
  /** sources 形态列表区域无障碍名称 */
  sourcesRegionAria: string;
  /** ticker / timer 展开轨迹区域无障碍名称 */
  traceRegionAria: string;
  /** 步骤计数 */
  stepCount: (count: number) => string;
}

export interface AiReasoningBaseProps extends DataStatusProps {
  /** 推理阶段 */
  phase?: AiReasoningPhase;
  /** 视觉与交互变体 */
  variant?: AiReasoningVariant;
  /** 自定义标题（默认按 phase 与 variant 取 labels） */
  title?: ReactNode;
  /** 推理总耗时读数（如 "2.6s"），未提供时在流式模式下使用实测秒数 */
  duration?: string;
  /** 思考 Token 计数读数（如 "486 tok"），未提供时不展示 */
  tokens?: string;
  /** 自播放逐条揭示的固定间隔（毫秒）；设置后按步骤依次揭示 */
  stepMs?: number;
  /** 自播放逐条揭示的各步延迟（毫秒数组），优先于 stepMs */
  delays?: readonly number[];
  /** 推理完成后是否等待 360ms 自动折叠正文 */
  collapseOnDone?: boolean;
  /** collapsible / stream 形态正文视口最大高度（像素），默认 180 */
  maxHeight?: number;
  /** 推理完成时回调实测耗时（秒，至少 1 秒） */
  onDone?: (seconds: number) => void;
  /** 受控展开状态 */
  expanded?: boolean;
  /** 非受控初始展开状态 */
  defaultExpanded?: boolean;
  /** 展开状态变化回调 */
  onExpandedChange?: (expanded: boolean) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiReasoningLabels>;
  /** 自定义类名 */
  className?: string;
  /** 根节点内联样式 */
  style?: CSSProperties;
}

/** 思维链步骤由使用者提供（data），或经 adapter 从自有结构转换 */
export type AiReasoningProps<TSource = AiReasoningStep[]> = AiReasoningBaseProps &
  DataSourceProps<AiReasoningStep[], TSource>;
const COLLAPSE_BEAT_MS = 360;
const FADE_EDGE_PX = 16;

function safeExternalHref(raw?: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : null;
  } catch {
    return null;
  }
}

function useLatestRef<T>(value: T) {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  });
  return ref;
}

/** 展开状态的受控 / 非受控合一管理 */
function useReasoningExpanded(
  props: Pick<AiReasoningBaseProps, "expanded" | "defaultExpanded" | "onExpandedChange">,
  fallbackDefault: boolean,
) {
  const { expanded: propExpanded, defaultExpanded, onExpandedChange } = props;
  const [inner, setInner] = useState(defaultExpanded ?? fallbackDefault);
  const expanded = propExpanded ?? inner;
  const setExpanded = useCallback(
    (next: boolean) => {
      if (propExpanded === undefined) setInner(next);
      onExpandedChange?.(next);
    },
    [propExpanded, onExpandedChange],
  );
  return { expanded, setExpanded };
}

function getStepDelay(index: number, delays?: readonly number[], stepMs?: number) {
  if (delays && delays.length > 0) {
    return delays[index] ?? delays[delays.length - 1] ?? 850;
  }
  return stepMs ?? 850;
}

function sumDelaysMs(total: number, delays?: readonly number[], stepMs?: number) {
  let sum = 0;
  for (let i = 0; i < total; i += 1) sum += getStepDelay(i, delays, stepMs);
  return sum;
}

function resolveEffectivePhase(autoPlay: boolean, finished: boolean, phase?: AiReasoningPhase) {
  if (!autoPlay) return phase ?? "completed";
  return finished ? "completed" : "thinking";
}

/** 通用逐条揭示流式推演（适用于 collapsible / ticker / sources） */
function useReasoningStream(opts: {
  total: number;
  autoPlay: boolean;
  stepMs?: number;
  delays?: readonly number[];
  phase?: AiReasoningPhase;
  collapseOnDone: boolean;
  onDone?: (seconds: number) => void;
  onAutoCollapse: () => void;
}) {
  const { total, autoPlay, stepMs, delays, phase, collapseOnDone, onDone, onAutoCollapse } = opts;
  const [revealed, setRevealed] = useState(() => (autoPlay && total > 0 ? 1 : total));
  const [finished, setFinished] = useState(() => !autoPlay || total === 0);
  const [measuredSeconds, setMeasuredSeconds] = useState(1);
  const callbacksRef = useLatestRef({ onDone, onAutoCollapse });

  useEffect(() => {
    if (!autoPlay || total <= 0) return;
    const startedAt = Date.now();
    const timers: ReturnType<typeof setTimeout>[] = [];
    let acc = 0;
    for (let i = 1; i < total; i += 1) {
      acc += getStepDelay(i, delays, stepMs);
      const nextCount = i + 1;
      timers.push(setTimeout(() => setRevealed(nextCount), acc));
    }
    timers.push(
      setTimeout(() => {
        const secs = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
        setMeasuredSeconds(secs);
        setFinished(true);
        callbacksRef.current.onDone?.(secs);
        if (collapseOnDone) callbacksRef.current.onAutoCollapse();
      }, acc + COLLAPSE_BEAT_MS),
    );
    return () => timers.forEach(clearTimeout);
  }, [autoPlay, total, stepMs, delays, collapseOnDone, callbacksRef]);

  return {
    visibleCount: autoPlay ? Math.min(revealed, total) : total,
    effectivePhase: resolveEffectivePhase(autoPlay, finished, phase),
    measuredSeconds,
  };
}

function scheduleToolTimeline(args: {
  steps: readonly AiReasoningStep[];
  delays?: readonly number[];
  stepMs?: number;
  onAdvance: (nextIdx: number) => void;
  onTickMs: (ms: number) => void;
  onComplete: (seconds: number) => void;
}) {
  const totalStart = Date.now();
  let stepStart = totalStart;
  const timers: ReturnType<typeof setTimeout>[] = [];
  let acc = 0;

  for (let i = 0; i < args.steps.length; i += 1) {
    acc += args.steps[i]?.durationMs ?? getStepDelay(i, args.delays, args.stepMs);
    const nextIdx = i + 1;
    timers.push(
      setTimeout(() => {
        stepStart = Date.now();
        args.onTickMs(0);
        args.onAdvance(nextIdx);
      }, acc),
    );
  }
  const tick = setInterval(() => args.onTickMs(Date.now() - stepStart), 100);
  timers.push(
    setTimeout(() => {
      clearInterval(tick);
      args.onComplete(Math.max(1, Math.round((Date.now() - totalStart) / 1000)));
    }, acc + COLLAPSE_BEAT_MS),
  );
  return () => {
    clearInterval(tick);
    timers.forEach(clearTimeout);
  };
}

/** Tool timeline 专用：逐条进入运行态并实时累加毫秒耗时，全部完成后自动折叠 */
function useToolTimelineStream(opts: {
  steps: readonly AiReasoningStep[];
  autoPlay: boolean;
  stepMs?: number;
  delays?: readonly number[];
  phase?: AiReasoningPhase;
  collapseOnDone: boolean;
  onDone?: (seconds: number) => void;
  onAutoCollapse: () => void;
}) {
  const { steps, autoPlay, stepMs, delays, phase, collapseOnDone, onDone, onAutoCollapse } = opts;
  const total = steps.length;
  const [activeIndex, setActiveIndex] = useState(() => (autoPlay && total > 0 ? 0 : total));
  const [liveMs, setLiveMs] = useState(0);
  const [finished, setFinished] = useState(() => !autoPlay || total === 0);
  const [measuredSeconds, setMeasuredSeconds] = useState(1);
  const callbacksRef = useLatestRef({ onDone, onAutoCollapse });

  useEffect(() => {
    if (!autoPlay || total <= 0) return;
    return scheduleToolTimeline({
      steps,
      delays,
      stepMs,
      onAdvance: setActiveIndex,
      onTickMs: setLiveMs,
      onComplete: (secs) => {
        setMeasuredSeconds(secs);
        setFinished(true);
        callbacksRef.current.onDone?.(secs);
        if (collapseOnDone) callbacksRef.current.onAutoCollapse();
      },
    });
  }, [autoPlay, total, steps, stepMs, delays, collapseOnDone, callbacksRef]);

  return {
    visibleCount: autoPlay ? Math.min(activeIndex + 1, total) : total,
    activeIndex: autoPlay ? activeIndex : total,
    liveMs,
    effectivePhase: resolveEffectivePhase(autoPlay, finished, phase),
    measuredSeconds,
  };
}

/** Elapsed timer 专用：每秒递增整数秒计时，结束后切为完成态并支持展开轨迹 */
function useElapsedTimerStream(opts: {
  total: number;
  autoPlay: boolean;
  stepMs?: number;
  delays?: readonly number[];
  phase?: AiReasoningPhase;
  onDone?: (seconds: number) => void;
}) {
  const { total, autoPlay, stepMs, delays, phase, onDone } = opts;
  const targetMs = autoPlay && total > 0 ? sumDelaysMs(total, delays, stepMs) : 0;
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [finished, setFinished] = useState(() => !autoPlay || total === 0);
  const [measuredSeconds, setMeasuredSeconds] = useState(() =>
    Math.max(1, Math.round(targetMs / 1000)),
  );
  const onDoneRef = useLatestRef(onDone);

  useEffect(() => {
    if (!autoPlay || total <= 0) return;
    const started = Date.now();
    const tick = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - started) / 1000));
    }, 250);
    const doneTimer = setTimeout(() => {
      clearInterval(tick);
      const secs = Math.max(1, Math.round((Date.now() - started) / 1000));
      setElapsedSeconds(secs);
      setMeasuredSeconds(secs);
      setFinished(true);
      onDoneRef.current?.(secs);
    }, targetMs);
    return () => {
      clearInterval(tick);
      clearTimeout(doneTimer);
    };
  }, [autoPlay, total, targetMs, onDoneRef]);

  return {
    elapsedSeconds,
    effectivePhase: resolveEffectivePhase(autoPlay, finished, phase),
    measuredSeconds,
  };
}

/** 按顶部/底部淡出状态拼接 CSS mask-image */
function buildFadeMaskImage(fadeTop: boolean, fadeBottom: boolean) {
  if (!fadeTop && !fadeBottom) return undefined;
  const stops = [
    ...(fadeTop ? [`transparent 0px`, `black ${FADE_EDGE_PX}px`] : ["black 0px"]),
    ...(fadeBottom ? [`black calc(100% - ${FADE_EDGE_PX}px)`, "transparent 100%"] : ["black 100%"]),
  ];
  return `linear-gradient(${stops.join(", ")})`;
}

/** 展开后跟踪滚动位置，动态切换顶部与底部 16px 边缘淡出 */
function useScrollFadeState(
  ref: RefObject<HTMLDivElement | null>,
  active: boolean,
  capped: boolean,
) {
  const [fades, setFades] = useState({ top: false, bottom: false });
  const sync = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setFades({
      top: el.scrollTop > 1,
      bottom: el.scrollTop + el.clientHeight < el.scrollHeight - 1,
    });
  }, [ref]);

  useEffect(() => {
    const el = ref.current;
    if (!active || !capped || !el) return;
    el.scrollTop = 0;
    const raf = requestAnimationFrame(sync);
    return () => cancelAnimationFrame(raf);
  }, [ref, active, capped, sync]);

  return {
    fades: active && capped ? fades : { top: false, bottom: false },
    onScroll: sync,
  };
}
const SHIMMER_BASE_STYLE: CSSProperties = {
  backgroundColor: "var(--ui-muted-foreground)",
  backgroundImage: REASONING_SHIMMER_GRADIENT,
  backgroundSize: "300% 100%",
  backgroundRepeat: "no-repeat",
  backgroundPosition: "100% 0",
};

/** 2.25s 字形裁切扫光文本（支持 prefers-reduced-motion 静态降级） */
function ReasoningShimmerSpan({
  text,
  active,
  reduced,
  className,
}: {
  text: ReactNode;
  active: boolean;
  reduced: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const shimmerOn = active && !reduced && typeof text === "string";

  useEffect(() => {
    const el = ref.current;
    if (!shimmerOn || !el || typeof el.animate !== "function") return;
    const anim = el.animate(REASONING_SHIMMER_KEYFRAMES, {
      duration: 2250,
      iterations: Infinity,
      easing: "cubic-bezier(0.25, 0.1, 0.25, 1)",
    });
    return () => anim.cancel();
  }, [shimmerOn]);

  return (
    <span
      ref={ref}
      data-slot="ai-reasoning-shimmer"
      data-shimmer={shimmerOn ? "true" : "false"}
      className={cn("inline-block", className, shimmerOn && "bg-clip-text text-transparent")}
      style={shimmerOn ? SHIMMER_BASE_STYLE : undefined}
    >
      {text}
    </span>
  );
}

/** 12x12 折叠指示箭头（展开朝上，折叠旋转 180deg 朝下） */
function ReasoningChevron({ expanded }: { expanded: boolean }) {
  return (
    <ChevronUp
      aria-hidden="true"
      strokeWidth={1.8}
      className={cn(
        "size-3 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-normal) ease-out motion-reduce:transition-none",
        expanded ? "rotate-0" : "rotate-180",
      )}
    />
  );
}

/** 垂直轻模糊文本切换器（对齐参考组件 swap 过渡） */
function ReasoningSwapText({
  swapKey,
  reduced,
  className,
  children,
}: {
  swapKey: string | number;
  reduced: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span className={cn("relative inline-grid items-center overflow-hidden", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={swapKey}
          initial={reduced ? false : { opacity: 0, y: 4, filter: "blur(3px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(3px)" }}
          transition={reduced ? { duration: 0 } : { duration: 0.24, ease: REASONING_EASE }}
          className="col-start-1 row-start-1 inline-flex items-center truncate"
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** 等宽数字垂直滚动计数器 */
function ReasoningRollingNumber({ value, reduced }: { value: number; reduced: boolean }) {
  return (
    <span className="inline-grid overflow-hidden text-center tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={reduced ? false : { opacity: 0, y: 5, filter: "blur(2px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -5, filter: "blur(2px)" }}
          transition={reduced ? { duration: 0 } : { duration: 0.22, ease: REASONING_EASE }}
          className="col-start-1 row-start-1 inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** 双色完成摘要（主动词深中性灰 + 耗时辅助灰） */
function ReasoningSummaryLabel({ verb, suffix }: { verb: ReactNode; suffix?: ReactNode }) {
  return (
    <span className="inline-flex items-baseline gap-1">
      <span className="font-medium text-foreground/80">{verb}</span>
      {suffix !== undefined && (
        <span className="font-normal text-muted-foreground tabular-nums">{suffix}</span>
      )}
    </span>
  );
}

/** 完成态顶栏标题：优先渲染自定义 title，否则使用双色摘要 */
function ReasoningDoneLabel({
  title,
  verb,
  suffix,
}: {
  title?: ReactNode;
  verb: ReactNode;
  suffix?: ReactNode;
}) {
  if (title !== undefined) {
    return <span className="font-medium text-foreground/80">{title}</span>;
  }
  return <ReasoningSummaryLabel verb={verb} suffix={suffix} />;
}

/** 无框流式顶栏通用触发按钮 */
function ReasoningTriggerButton({
  isThinking,
  isOpen,
  regionId,
  onToggle,
  children,
}: {
  isThinking: boolean;
  isOpen: boolean;
  regionId: string;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-expanded={isOpen}
      aria-controls={isOpen ? regionId : undefined}
      data-slot="ai-reasoning-trigger"
      onClick={isThinking ? undefined : onToggle}
      className={cn(
        "m-0 inline-flex min-h-5 max-w-full self-start items-center gap-1.5 rounded border-0 bg-transparent p-0 text-left text-[13px] leading-[18px] tracking-[-0.005em]",
        REASONING_FOCUS_RING,
        isThinking ? "cursor-default" : "cursor-pointer",
      )}
    >
      {children}
      {!isThinking && <ReasoningChevron expanded={isOpen} />}
    </button>
  );
}

/** 平滑高度折叠容器 */
function ReasoningCollapsePanel({
  open,
  regionId,
  reduced,
  className,
  children,
}: {
  open: boolean;
  regionId: string;
  reduced: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          key="reasoning-panel"
          id={regionId}
          data-slot="ai-reasoning-collapsible"
          initial={reduced ? false : { opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
          transition={reduced ? { duration: 0 } : REASONING_COLLAPSE_TRANSITION}
          className={cn("overflow-hidden", className)}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** ticker 与 timer 展开态共用的左侧竖线推演轨迹列表 */
function ReasoningTraceList({
  steps,
  ariaLabel,
}: {
  steps: readonly AiReasoningStep[];
  ariaLabel: string;
}) {
  return (
    <ol
      aria-label={ariaLabel}
      data-slot="ai-reasoning-trace"
      className="m-0 mt-1.5 flex list-none flex-col gap-1 border-0 border-l border-solid border-border/80 py-0 pr-0 pl-3"
    >
      {steps.map((step) => (
        <li
          key={step.id}
          className="m-0 text-[13px] leading-5 font-normal tracking-[-0.005em] text-muted-foreground"
        >
          {step.detail ? `${step.title} ${step.detail}` : step.title}
        </li>
      ))}
    </ol>
  );
}
const ROW_HEIGHT = 40;
const ROW_GAP = 4;

interface CollapsibleHeaderProps {
  phase: AiReasoningPhase;
  title?: ReactNode;
  duration?: string;
  measuredSeconds: number;
  expanded: boolean;
  regionId: string;
  reduced: boolean;
  labels: AiReasoningLabels;
  onToggle: () => void;
}

function CollapsibleHeaderLabel(p: CollapsibleHeaderProps) {
  if (p.phase === "thinking") {
    return (
      <ReasoningShimmerSpan
        text={p.title ?? p.labels.streamThinking}
        active
        reduced={p.reduced}
        className="font-medium text-muted-foreground"
      />
    );
  }
  if (p.title !== undefined) {
    return <span className="font-medium text-foreground/80">{p.title}</span>;
  }
  const durLabel = p.duration ?? p.labels.thoughtDuration(p.measuredSeconds);
  return <ReasoningSummaryLabel verb={p.labels.thoughtVerb} suffix={durLabel} />;
}

function CollapsibleHeader(p: CollapsibleHeaderProps) {
  const isThinking = p.phase === "thinking";
  return (
    <button
      type="button"
      aria-expanded={p.expanded}
      aria-controls={p.expanded ? p.regionId : undefined}
      data-slot="ai-reasoning-trigger"
      onClick={isThinking ? undefined : p.onToggle}
      className={cn(
        "m-0 inline-flex min-h-5 self-start items-center gap-1.5 rounded border-0 bg-transparent p-0 text-left text-[13px] leading-[18px] tracking-[-0.005em]",
        REASONING_FOCUS_RING,
        isThinking ? "cursor-default" : "cursor-pointer",
      )}
    >
      <ReasoningSwapText swapKey={p.phase} reduced={p.reduced}>
        <CollapsibleHeaderLabel {...p} />
      </ReasoningSwapText>
      {!isThinking && <ReasoningChevron expanded={p.expanded} />}
    </button>
  );
}

function CollapsibleStepLine({ step, reduced }: { step: AiReasoningStep; reduced: boolean }) {
  const body = step.detail ? `${step.title} ${step.detail}` : step.title;
  return (
    <motion.li
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={reduced ? { duration: 0 } : { duration: 0.42, ease: REASONING_EASE }}
      className="m-0 line-clamp-2 min-h-10 text-[13px] leading-5 font-normal tracking-[-0.005em] text-muted-foreground"
    >
      {body}
    </motion.li>
  );
}

function computeStreamGeometry(count: number, maxHeight: number, isThinking: boolean) {
  const contentHeight = count > 0 ? count * ROW_HEIGHT + (count - 1) * ROW_GAP : 0;
  const capped = contentHeight > maxHeight;
  const height = count > 0 ? Math.min(contentHeight, maxHeight) : undefined;
  const shiftY = isThinking && capped ? maxHeight - 16 - contentHeight : 0;
  return { capped, height, shiftY };
}

function buildViewportPresentation(opts: {
  capped: boolean;
  isThinking: boolean;
  maxHeight: number;
  height: number | undefined;
  fadeTop: boolean;
  fadeBottom: boolean;
}) {
  const scrollable = !opts.isThinking && opts.capped;
  const maskImage = buildFadeMaskImage(
    opts.capped && (opts.isThinking || opts.fadeTop),
    opts.capped && (opts.isThinking || opts.fadeBottom),
  );
  const style: CSSProperties = {
    maxHeight: opts.maxHeight,
    height: opts.height,
    ...(maskImage ? { maskImage, WebkitMaskImage: maskImage } : {}),
  };
  const scrollClass = scrollable
    ? cn(
        "overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        REASONING_FOCUS_RING,
      )
    : "overflow-hidden";
  return { scrollable, style, scrollClass };
}

interface CollapsibleViewportProps {
  steps: readonly AiReasoningStep[];
  isThinking: boolean;
  expanded: boolean;
  maxHeight: number;
  reduced: boolean;
  regionAria: string;
}

function CollapsibleViewport(p: CollapsibleViewportProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { capped, height, shiftY } = computeStreamGeometry(
    p.steps.length,
    p.maxHeight,
    p.isThinking,
  );
  const { fades, onScroll } = useScrollFadeState(scrollRef, !p.isThinking && p.expanded, capped);
  const { scrollable, style, scrollClass } = buildViewportPresentation({
    capped,
    isThinking: p.isThinking,
    maxHeight: p.maxHeight,
    height,
    fadeTop: fades.top,
    fadeBottom: fades.bottom,
  });

  return (
    <div
      ref={scrollRef}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 纯滚动推演区需支持键盘滚阅
      tabIndex={scrollable && p.expanded ? 0 : undefined}
      aria-label={scrollable ? p.regionAria : undefined}
      onScroll={onScroll}
      data-slot="ai-reasoning-viewport"
      data-capped={capped ? "true" : "false"}
      style={style}
      className={cn(
        "rounded transition-[height] duration-(--ui-duration-slow) ease-out motion-reduce:transition-none",
        scrollClass,
      )}
    >
      <ol
        data-slot="ai-reasoning-steps"
        style={{ transform: `translateY(${shiftY}px)` }}
        className="m-0 flex list-none flex-col gap-1 p-0 transition-transform duration-500 ease-out motion-reduce:transition-none"
      >
        {p.steps.map((step) => (
          <CollapsibleStepLine key={step.id} step={step} reduced={p.reduced} />
        ))}
      </ol>
    </div>
  );
}

interface CollapsibleViewProps {
  steps: readonly AiReasoningStep[];
  phase: AiReasoningPhase;
  title?: ReactNode;
  duration?: string;
  measuredSeconds: number;
  maxHeight: number;
  expanded: boolean;
  regionId: string;
  reduced: boolean;
  labels: AiReasoningLabels;
  onToggle: () => void;
}

/** Variant 1 (collapsible / stream): 无框可折叠流式推演 */
function AiReasoningCollapsibleView(p: CollapsibleViewProps) {
  const isThinking = p.phase === "thinking";
  const isOpen = isThinking || p.expanded;

  return (
    <div className="flex min-h-[206px] flex-col">
      <CollapsibleHeader
        phase={p.phase}
        title={p.title}
        duration={p.duration}
        measuredSeconds={p.measuredSeconds}
        expanded={isOpen}
        regionId={p.regionId}
        reduced={p.reduced}
        labels={p.labels}
        onToggle={p.onToggle}
      />
      <ReasoningCollapsePanel
        open={isOpen && p.steps.length > 0}
        regionId={p.regionId}
        reduced={p.reduced}
      >
        <div className="mt-1.5">
          <CollapsibleViewport
            steps={p.steps}
            isThinking={isThinking}
            expanded={isOpen}
            maxHeight={p.maxHeight}
            reduced={p.reduced}
            regionAria={p.labels.streamRegionAria}
          />
        </div>
      </ReasoningCollapsePanel>
    </div>
  );
}
function ToolGlyph({ icon }: { icon?: AiReasoningToolIcon }) {
  const cls = "size-3.5 shrink-0 text-muted-foreground";
  switch (icon) {
    case "search":
      return <Search aria-hidden="true" strokeWidth={1.45} className={cls} />;
    case "read":
      return <FileText aria-hidden="true" strokeWidth={1.45} className={cls} />;
    case "terminal":
      return <Terminal aria-hidden="true" strokeWidth={1.45} className={cls} />;
    case "edit":
      return <Pencil aria-hidden="true" strokeWidth={1.45} className={cls} />;
    case "globe":
      return <Globe aria-hidden="true" strokeWidth={1.45} className={cls} />;
    default:
      return <Wrench aria-hidden="true" strokeWidth={1.45} className={cls} />;
  }
}

function ToolStatusMark({ status, reduced }: { status: AiReasoningStepStatus; reduced: boolean }) {
  if (status === "running") {
    return <span aria-hidden="true" className="inline-flex size-3.5 shrink-0" />;
  }
  const Icon = status === "failed" ? X : Check;
  return (
    <motion.span
      aria-hidden="true"
      initial={reduced ? false : { opacity: 0, scale: 0.6, filter: "blur(2px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      transition={reduced ? { duration: 0 } : { duration: 0.22, ease: REASONING_EASE }}
      className={cn(
        "inline-flex size-3.5 shrink-0 items-center justify-center",
        status === "failed" ? "text-destructive" : "text-muted-foreground",
      )}
    >
      <Icon strokeWidth={1.6} className="size-3.5" />
    </motion.span>
  );
}

function ToolRailConnectors({ isFirst, isLast }: { isFirst: boolean; isLast: boolean }) {
  return (
    <>
      {!isFirst && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-[7.5px] h-1 w-px bg-border/85"
        />
      )}
      {!isLast && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-[7.5px] h-1 w-px bg-border/85"
        />
      )}
    </>
  );
}

function ToolStepDetail({
  detailText,
  status,
  reduced,
}: {
  detailText?: string;
  status: AiReasoningStepStatus;
  reduced: boolean;
}) {
  if (!detailText) return null;
  return (
    <ReasoningSwapText swapKey={`${status}:${detailText}`} reduced={reduced} className="min-w-0">
      <span
        className={cn(
          "truncate font-normal",
          status === "failed" ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {detailText}
      </span>
    </ReasoningSwapText>
  );
}

function formatToolDuration(step: AiReasoningStep, running: boolean, liveMs: number) {
  if (running) return `${(liveMs / 1000).toFixed(1)}s`;
  if (step.duration) return step.duration;
  if (step.durationMs !== undefined) return `${(step.durationMs / 1000).toFixed(1)}s`;
  return "";
}

interface ToolRowProps {
  step: AiReasoningStep;
  status: AiReasoningStepStatus;
  liveMs: number;
  isFirst: boolean;
  isLast: boolean;
  reduced: boolean;
}

function ToolTimelineRow({ step, status, liveMs, isFirst, isLast, reduced }: ToolRowProps) {
  const running = status === "running";
  const detailText = running ? (step.runningDetail ?? step.tag) : (step.detail ?? step.tag);
  const timeText = formatToolDuration(step, running, liveMs);

  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      transition={reduced ? { duration: 0 } : { duration: 0.24, ease: REASONING_EASE }}
      data-slot="ai-reasoning-tool-step"
      data-status={status}
      className="m-0 overflow-hidden p-0"
    >
      <div className="relative flex h-7 items-center gap-2 text-[13px] leading-[18px] tracking-[-0.005em]">
        <ToolRailConnectors isFirst={isFirst} isLast={isLast} />
        <span className="inline-flex w-4 shrink-0 items-center justify-center">
          <ToolGlyph icon={step.icon} />
        </span>
        <span className="flex min-w-0 flex-1 items-center gap-1.5">
          <ReasoningShimmerSpan
            text={step.title}
            active={running}
            reduced={reduced}
            className="shrink-0 font-normal text-foreground/80"
          />
          <ToolStepDetail detailText={detailText} status={status} reduced={reduced} />
        </span>
        {timeText && (
          <span className="min-w-[30px] shrink-0 text-right text-xs leading-[18px] text-muted-foreground tabular-nums">
            {timeText}
          </span>
        )}
        <ToolStatusMark status={status} reduced={reduced} />
      </div>
    </motion.li>
  );
}

interface ToolsViewProps {
  steps: readonly AiReasoningStep[];
  visibleCount: number;
  activeIndex: number;
  liveMs: number;
  phase: AiReasoningPhase;
  title?: ReactNode;
  duration?: string;
  measuredSeconds: number;
  expanded: boolean;
  regionId: string;
  reduced: boolean;
  labels: AiReasoningLabels;
  onToggle: () => void;
}

function resolveStepStatus(
  step: AiReasoningStep,
  idx: number,
  activeIndex: number,
): AiReasoningStepStatus {
  if (idx === activeIndex) return "running";
  if (idx < activeIndex) return step.status === "failed" ? "failed" : "done";
  return step.status ?? "done";
}

function ToolsHeaderLabel(p: ToolsViewProps & { isThinking: boolean }) {
  if (p.isThinking) {
    return (
      <ReasoningShimmerSpan
        text={p.title ?? p.labels.toolsWorking}
        active
        reduced={p.reduced}
        className="font-medium text-muted-foreground"
      />
    );
  }
  const durLabel = p.duration ?? p.labels.thoughtDuration(p.measuredSeconds);
  return (
    <ReasoningDoneLabel
      title={p.title}
      verb={p.labels.toolsUsedVerb(p.steps.length)}
      suffix={durLabel}
    />
  );
}

/** Variant 2 (tools): 工具调用时间线 */
function AiReasoningToolsView(p: ToolsViewProps) {
  const isThinking = p.phase === "thinking";
  const isOpen = isThinking || p.expanded;
  const shown = p.steps.slice(0, p.visibleCount);

  return (
    <div className="flex flex-col">
      <ReasoningTriggerButton
        isThinking={isThinking}
        isOpen={isOpen}
        regionId={p.regionId}
        onToggle={p.onToggle}
      >
        <ReasoningSwapText swapKey={p.phase} reduced={p.reduced}>
          <ToolsHeaderLabel {...p} isThinking={isThinking} />
        </ReasoningSwapText>
      </ReasoningTriggerButton>

      <ReasoningCollapsePanel
        open={isOpen && shown.length > 0}
        regionId={p.regionId}
        reduced={p.reduced}
      >
        <ol
          aria-label={p.labels.toolsRegionAria}
          data-slot="ai-reasoning-tools"
          className="m-0 mt-1.5 flex list-none flex-col p-0"
        >
          {shown.map((step, idx) => (
            <ToolTimelineRow
              key={step.id}
              step={step}
              status={resolveStepStatus(step, idx, p.activeIndex)}
              liveMs={p.liveMs}
              isFirst={idx === 0}
              isLast={idx === shown.length - 1}
              reduced={p.reduced}
            />
          ))}
        </ol>
      </ReasoningCollapsePanel>
    </div>
  );
}
const CRESCENT_MASK: CSSProperties = {
  maskImage: "radial-gradient(circle at 20px 50%, transparent 9px, black 9.5px)",
  WebkitMaskImage: "radial-gradient(circle at 20px 50%, transparent 9px, black 9.5px)",
};

const MAX_SOURCE_TILES = 4;

function resolveSourceGlyph(step: AiReasoningStep) {
  if (step.badge) return step.badge.slice(0, 1).toUpperCase();
  const host = step.domain ?? step.title;
  return (
    host
      .replace(/^www\./, "")
      .slice(0, 1)
      .toUpperCase() || "•"
  );
}

function SourceCircleTile({
  step,
  cutout,
  reduced,
}: {
  step: AiReasoningStep;
  cutout?: boolean;
  reduced: boolean;
}) {
  return (
    <motion.span
      initial={reduced ? false : { opacity: 0, scale: 0.6, filter: "blur(2px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      transition={reduced ? { duration: 0 } : { duration: 0.24, ease: REASONING_EASE }}
      style={cutout ? CRESCENT_MASK : undefined}
      className="inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-solid border-border/80 bg-card text-[9px] leading-none font-semibold text-muted-foreground"
    >
      {resolveSourceGlyph(step)}
    </motion.span>
  );
}

function SourceTileStack({
  sources,
  reduced,
}: {
  sources: readonly AiReasoningStep[];
  reduced: boolean;
}) {
  if (sources.length === 0) return null;
  const shown = sources.slice(0, MAX_SOURCE_TILES);
  const overflow = Math.max(0, sources.length - MAX_SOURCE_TILES);

  return (
    <span
      aria-hidden="true"
      data-slot="ai-reasoning-source-tiles"
      className="inline-flex shrink-0 items-center"
    >
      {shown.map((src, idx) => {
        const hasFollowing = idx < shown.length - 1 || overflow > 0;
        return (
          <span key={src.id} className={cn("inline-flex", hasFollowing && "-mr-1")}>
            <SourceCircleTile step={src} cutout={hasFollowing} reduced={reduced} />
          </span>
        );
      })}
      {overflow > 0 && (
        <motion.span
          initial={reduced ? false : { opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={reduced ? { duration: 0 } : { duration: 0.22, ease: REASONING_EASE }}
          className="inline-flex h-4 items-center rounded-full bg-secondary px-1.5 text-[10.5px] leading-none font-medium text-muted-foreground tabular-nums"
        >
          +<ReasoningRollingNumber value={overflow} reduced={reduced} />
        </motion.span>
      )}
    </span>
  );
}

function SourceListRow({ step, reduced }: { step: AiReasoningStep; reduced: boolean }) {
  const safeHref = safeExternalHref(step.href);
  const rowClass = cn(
    "flex h-7 items-center gap-2 rounded-md px-1.5 text-[13px] leading-[18px] tracking-[-0.005em] no-underline transition-colors duration-(--ui-duration-fast) hover:bg-muted/60",
    REASONING_FOCUS_RING,
  );
  const content = (
    <>
      <SourceCircleTile step={step} reduced={reduced} />
      <span className="min-w-0 flex-1 truncate font-normal text-foreground/80">{step.title}</span>
      {step.domain && (
        <span className="shrink-0 text-xs leading-[18px] text-muted-foreground">{step.domain}</span>
      )}
    </>
  );

  return (
    <li className="m-0 p-0">
      {safeHref ? (
        <a href={safeHref} target="_blank" rel="noopener noreferrer" className={rowClass}>
          {content}
        </a>
      ) : (
        <div className={rowClass}>{content}</div>
      )}
    </li>
  );
}

interface TickerViewProps {
  steps: readonly AiReasoningStep[];
  visibleCount: number;
  phase: AiReasoningPhase;
  title?: ReactNode;
  duration?: string;
  measuredSeconds: number;
  expanded: boolean;
  regionId: string;
  reduced: boolean;
  labels: AiReasoningLabels;
  onToggle: () => void;
}

/** Variant 3 (ticker): 单行步骤轮播，完成后折叠为可展开轨迹 */
function AiReasoningTickerView(p: TickerViewProps) {
  const isThinking = p.phase === "thinking";
  const current = p.steps[Math.max(0, Math.min(p.visibleCount - 1, p.steps.length - 1))];
  const isOpen = !isThinking && p.expanded;
  const durLabel = p.duration ?? p.labels.thoughtDuration(p.measuredSeconds);

  return (
    <div className="flex flex-col">
      <ReasoningTriggerButton
        isThinking={isThinking}
        isOpen={isOpen}
        regionId={p.regionId}
        onToggle={p.onToggle}
      >
        <ReasoningSwapText
          swapKey={isThinking ? (current?.id ?? "thinking") : "done"}
          reduced={p.reduced}
          className="min-w-0"
        >
          {isThinking ? (
            <ReasoningShimmerSpan
              text={current?.title ?? p.labels.streamThinking}
              active
              reduced={p.reduced}
              className="truncate font-medium text-muted-foreground"
            />
          ) : (
            <ReasoningDoneLabel title={p.title} verb={p.labels.thoughtVerb} suffix={durLabel} />
          )}
        </ReasoningSwapText>
      </ReasoningTriggerButton>

      <ReasoningCollapsePanel
        open={isOpen && p.steps.length > 0}
        regionId={p.regionId}
        reduced={p.reduced}
      >
        <ReasoningTraceList steps={p.steps} ariaLabel={p.labels.traceRegionAria} />
      </ReasoningCollapsePanel>
    </div>
  );
}

interface TimerViewProps {
  steps: readonly AiReasoningStep[];
  elapsedSeconds: number;
  phase: AiReasoningPhase;
  title?: ReactNode;
  duration?: string;
  measuredSeconds: number;
  expanded: boolean;
  regionId: string;
  reduced: boolean;
  labels: AiReasoningLabels;
  onToggle: () => void;
}

function TimerActiveLabel({
  text,
  elapsedSeconds,
  reduced,
}: {
  text: ReactNode;
  elapsedSeconds: number;
  reduced: boolean;
}) {
  return (
    <span className="inline-flex items-baseline gap-1.5">
      <ReasoningShimmerSpan
        text={text}
        active
        reduced={reduced}
        className="font-medium text-muted-foreground"
      />
      {elapsedSeconds > 0 && (
        <span className="inline-flex items-baseline gap-0.5 font-normal text-muted-foreground tabular-nums">
          <ReasoningRollingNumber value={elapsedSeconds} reduced={reduced} />
          <span>秒</span>
        </span>
      )}
    </span>
  );
}

/** Variant 4 (timer): 实时整数秒滚动计时器，完成后折叠为可展开轨迹 */
function AiReasoningTimerView(p: TimerViewProps) {
  const isThinking = p.phase === "thinking";
  const isOpen = !isThinking && p.expanded;
  const durLabel = p.duration ?? p.labels.thoughtDuration(p.measuredSeconds);

  return (
    <div className="flex flex-col">
      <ReasoningTriggerButton
        isThinking={isThinking}
        isOpen={isOpen}
        regionId={p.regionId}
        onToggle={p.onToggle}
      >
        <ReasoningSwapText swapKey={p.phase} reduced={p.reduced}>
          {isThinking ? (
            <TimerActiveLabel
              text={p.title ?? p.labels.timerThinking}
              elapsedSeconds={p.elapsedSeconds}
              reduced={p.reduced}
            />
          ) : (
            <ReasoningDoneLabel title={p.title} verb={p.labels.thoughtVerb} suffix={durLabel} />
          )}
        </ReasoningSwapText>
      </ReasoningTriggerButton>

      <ReasoningCollapsePanel
        open={isOpen && p.steps.length > 0}
        regionId={p.regionId}
        reduced={p.reduced}
      >
        <ReasoningTraceList steps={p.steps} ariaLabel={p.labels.traceRegionAria} />
      </ReasoningCollapsePanel>
    </div>
  );
}

interface SourcesViewProps {
  steps: readonly AiReasoningStep[];
  visibleCount: number;
  phase: AiReasoningPhase;
  title?: ReactNode;
  expanded: boolean;
  regionId: string;
  reduced: boolean;
  labels: AiReasoningLabels;
  onToggle: () => void;
}

/** Variant 5 (sources): 新月裁切来源徽标渐进叠放，完成后点击展开来源清单 */
function AiReasoningSourcesView(p: SourcesViewProps) {
  const isThinking = p.phase === "thinking";
  const isOpen = !isThinking && p.expanded;

  return (
    <div className="flex flex-col">
      <ReasoningTriggerButton
        isThinking={isThinking}
        isOpen={isOpen}
        regionId={p.regionId}
        onToggle={p.onToggle}
      >
        <SourceTileStack sources={p.steps.slice(0, p.visibleCount)} reduced={p.reduced} />
        <ReasoningSwapText swapKey={p.phase} reduced={p.reduced}>
          {isThinking ? (
            <ReasoningShimmerSpan
              text={p.title ?? p.labels.sourcesSearching}
              active
              reduced={p.reduced}
              className="font-medium text-muted-foreground"
            />
          ) : (
            <ReasoningDoneLabel title={p.title} verb={p.labels.sourcesFoundVerb(p.steps.length)} />
          )}
        </ReasoningSwapText>
      </ReasoningTriggerButton>

      <ReasoningCollapsePanel
        open={isOpen && p.steps.length > 0}
        regionId={p.regionId}
        reduced={p.reduced}
      >
        <ul
          aria-label={p.labels.sourcesRegionAria}
          data-slot="ai-reasoning-sources"
          className="m-0 mt-1.5 -mx-1.5 flex list-none flex-col p-0"
        >
          {p.steps.map((src) => (
            <SourceListRow key={src.id} step={src} reduced={p.reduced} />
          ))}
        </ul>
      </ReasoningCollapsePanel>
    </div>
  );
}
const StepRail = ({ isActiveStep, isLast }: { isActiveStep: boolean; isLast: boolean }) => (
  <div className="flex w-4 shrink-0 flex-col items-center">
    <span
      aria-hidden="true"
      className={cn(
        "mt-1.5 size-1.5 shrink-0 rounded-full",
        isActiveStep
          ? "bg-signal"
          : "border border-solid border-muted-foreground/45 bg-card dark:border-white/30",
      )}
    />
    {!isLast && (
      <span aria-hidden="true" className="my-1 w-px flex-1 bg-border/80 dark:bg-white/10" />
    )}
  </div>
);

interface TimelineStepItemProps {
  step: AiReasoningStep;
  idx: number;
  isActiveStep: boolean;
  isLast: boolean;
  reduced: boolean;
}

const TimelineStepItem = ({ step, idx, isActiveStep, isLast, reduced }: TimelineStepItemProps) => (
  <motion.li
    initial={reduced ? false : { opacity: 0, y: 2 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: reduced ? 0 : 0.16, delay: reduced ? 0 : idx * 0.035 }}
    className="flex gap-2.5"
  >
    <StepRail isActiveStep={isActiveStep} isLast={isLast} />
    <div className={cn("flex min-w-0 flex-1 flex-col gap-0.5", !isLast && "pb-3")}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate text-[13px] font-medium text-foreground">{step.title}</span>
          {step.tag && (
            <span className="shrink-0 font-mono text-[11px] text-muted-foreground">{step.tag}</span>
          )}
        </div>
        {step.duration && (
          <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
            {step.duration}
          </span>
        )}
      </div>
      {step.detail && (
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">{step.detail}</p>
      )}
    </div>
  </motion.li>
);

const StepList = ({
  steps,
  phase,
  reduced,
}: {
  steps: readonly AiReasoningStep[];
  phase: AiReasoningPhase;
  reduced: boolean;
}) => (
  <ol data-slot="ai-reasoning-steps" className="m-0 flex list-none flex-col p-0">
    {steps.map((step, idx) => (
      <TimelineStepItem
        key={step.id}
        step={step}
        idx={idx}
        isActiveStep={phase === "thinking" && idx === steps.length - 1}
        isLast={idx === steps.length - 1}
        reduced={reduced}
      />
    ))}
  </ol>
);

const StepTimeline = ({
  regionId,
  variant,
  reduced,
  children,
}: {
  regionId: string;
  variant: AiReasoningVariant;
  reduced: boolean;
  children: ReactNode;
}) => (
  <motion.div
    key="reasoning-timeline"
    id={regionId}
    data-slot="ai-reasoning-timeline"
    initial={reduced ? false : { opacity: 0, height: 0 }}
    animate={{ opacity: 1, height: "auto" }}
    exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
    transition={reduced ? { duration: 0 } : REASONING_COLLAPSE_TRANSITION}
    className="overflow-hidden"
  >
    <div className={cn(variant === "inline" ? "pt-1.5 pb-1 pl-2" : "px-4 pt-1 pb-3.5")}>
      {children}
    </div>
  </motion.div>
);

const ReasoningStatusIcon = ({ phase }: { phase: AiReasoningPhase }) => (
  <span className="inline-flex size-4 shrink-0 items-center justify-center">
    {phase === "thinking" ? (
      <Loader2
        aria-hidden="true"
        className="size-3.5 animate-spin text-signal motion-reduce:animate-none"
      />
    ) : (
      <Sparkles aria-hidden="true" className="size-3.5 text-muted-foreground" />
    )}
  </span>
);

interface ReasoningHeaderProps {
  phase: AiReasoningPhase;
  variant: AiReasoningVariant;
  heading: ReactNode;
  meta: string;
  tokens?: string;
  expanded: boolean;
  regionId: string;
  preview?: string;
  reduced: boolean;
  onToggle: () => void;
}

const ReasoningHeader = (p: ReasoningHeaderProps) => (
  <button
    type="button"
    aria-expanded={p.expanded}
    aria-controls={p.expanded ? p.regionId : undefined}
    data-slot="ai-reasoning-trigger"
    onClick={p.onToggle}
    className={cn(
      "flex w-full cursor-pointer flex-col gap-0.5 border border-solid border-transparent bg-transparent text-left transition-colors duration-(--ui-duration-fast)",
      REASONING_FOCUS_RING,
      p.variant === "inline"
        ? "rounded-lg px-2 py-1.5 hover:bg-muted/60 dark:hover:bg-white/[0.05]"
        : "px-4 py-3 hover:bg-muted/40 dark:hover:bg-white/[0.03]",
    )}
  >
    <div className="flex w-full items-center justify-between gap-3">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <ReasoningStatusIcon phase={p.phase} />
        <ReasoningShimmerSpan
          text={p.heading}
          active={p.phase === "thinking"}
          reduced={p.reduced}
          className="text-[13px] font-medium tracking-tight text-foreground"
        />
        {p.meta && (
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{p.meta}</span>
        )}
        {p.tokens && (
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {p.tokens}
          </span>
        )}
      </div>
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
          p.expanded && "rotate-180",
        )}
      />
    </div>
    {!p.expanded && p.preview && (
      <span className="truncate pl-6 text-xs text-muted-foreground">{p.preview}</span>
    )}
  </button>
);

function ReasoningBody({
  props,
  status,
  settled,
  phase,
  variant,
  regionId,
  expanded,
  reduced,
  labels,
}: {
  props: AiReasoningBaseProps;
  status: DataStatus;
  settled: readonly AiReasoningStep[] | undefined;
  phase: AiReasoningPhase;
  variant: AiReasoningVariant;
  regionId: string;
  expanded: boolean;
  reduced: boolean;
  labels: AiReasoningLabels;
}) {
  return (
    <AnimatePresence initial={false}>
      {expanded && (
        <StepTimeline regionId={regionId} variant={variant} reduced={reduced}>
          <DataState
            status={status}
            error={props.error}
            onRetry={props.onRetry}
            loadingState={props.loadingState}
            emptyState={props.emptyState}
            errorState={props.errorState}
            labels={labels}
            skeletonRows={3}
          >
            {settled && <StepList steps={settled} phase={phase} reduced={reduced} />}
          </DataState>
        </StepTimeline>
      )}
    </AnimatePresence>
  );
}
function buildMeta(duration: string | undefined, count: number, labels: AiReasoningLabels) {
  return [duration, count > 0 ? labels.stepCount(count) : undefined].filter(Boolean).join(" · ");
}

function renderFallback(
  props: AiReasoningBaseProps,
  status: DataStatus,
  labels: AiReasoningLabels,
) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      skeletonRows={3}
    >
      {null}
    </DataState>
  );
}

interface ModeCtx {
  props: AiReasoningBaseProps;
  steps: readonly AiReasoningStep[];
  status: DataStatus;
  variant: AiReasoningVariant;
  labels: AiReasoningLabels;
  regionId: string;
  reduced: boolean;
}

function wrapRoot(c: ModeCtx, phase: AiReasoningPhase, children: ReactNode) {
  return (
    <div
      data-slot="ai-reasoning"
      data-variant={c.variant}
      data-phase={phase}
      data-status={c.status}
      aria-busy={c.status === "loading" || phase === "thinking" || undefined}
      className={cn(REASONING_SHELL_CLASS[c.variant], c.props.className)}
      style={c.props.style}
    >
      {children}
    </div>
  );
}

type StreamKind = "collapsible" | "ticker" | "sources";

function renderStreamKindView(
  c: ModeCtx & { kind: StreamKind },
  stream: { visibleCount: number; effectivePhase: AiReasoningPhase; measuredSeconds: number },
  expanded: boolean,
  onToggle: () => void,
) {
  const shared = {
    phase: stream.effectivePhase,
    title: c.props.title,
    duration: c.props.duration,
    measuredSeconds: stream.measuredSeconds,
    expanded,
    regionId: c.regionId,
    reduced: c.reduced,
    labels: c.labels,
    onToggle,
  };
  if (c.kind === "collapsible") {
    return (
      <AiReasoningCollapsibleView
        {...shared}
        steps={c.steps.slice(0, stream.visibleCount)}
        maxHeight={c.props.maxHeight ?? 180}
      />
    );
  }
  if (c.kind === "ticker") {
    return <AiReasoningTickerView {...shared} steps={c.steps} visibleCount={stream.visibleCount} />;
  }
  return <AiReasoningSourcesView {...shared} steps={c.steps} visibleCount={stream.visibleCount} />;
}

function StreamStepMode(c: ModeCtx & { kind: StreamKind }) {
  const autoPlay = c.props.stepMs !== undefined || Boolean(c.props.delays?.length);
  const defaultOpen = c.kind === "collapsible" && autoPlay;
  const { expanded, setExpanded } = useReasoningExpanded(c.props, defaultOpen);
  const onAutoCollapse = useCallback(() => setExpanded(false), [setExpanded]);
  const stream = useReasoningStream({
    total: c.status === "success" ? c.steps.length : 0,
    autoPlay: autoPlay && c.status === "success",
    stepMs: c.props.stepMs,
    delays: c.props.delays,
    phase: c.props.phase,
    collapseOnDone: c.props.collapseOnDone ?? defaultOpen,
    onDone: c.props.onDone,
    onAutoCollapse,
  });
  const body =
    c.status !== "success"
      ? renderFallback(c.props, c.status, c.labels)
      : renderStreamKindView(c, stream, expanded, () => setExpanded(!expanded));
  return wrapRoot(c, stream.effectivePhase, body);
}

function ToolsMode(c: ModeCtx) {
  const hasDurations = c.steps.some((step) => step.durationMs !== undefined);
  const autoPlay = c.props.stepMs !== undefined || Boolean(c.props.delays?.length) || hasDurations;
  const { expanded, setExpanded } = useReasoningExpanded(c.props, autoPlay);
  const onAutoCollapse = useCallback(() => setExpanded(false), [setExpanded]);
  const stream = useToolTimelineStream({
    steps: c.steps,
    autoPlay: autoPlay && c.status === "success",
    stepMs: c.props.stepMs,
    delays: c.props.delays,
    phase: c.props.phase,
    collapseOnDone: c.props.collapseOnDone ?? autoPlay,
    onDone: c.props.onDone,
    onAutoCollapse,
  });

  if (c.status !== "success") {
    return wrapRoot(c, stream.effectivePhase, renderFallback(c.props, c.status, c.labels));
  }
  return wrapRoot(
    c,
    stream.effectivePhase,
    <AiReasoningToolsView
      steps={c.steps}
      visibleCount={stream.visibleCount}
      activeIndex={stream.activeIndex}
      liveMs={stream.liveMs}
      phase={stream.effectivePhase}
      title={c.props.title}
      duration={c.props.duration}
      measuredSeconds={stream.measuredSeconds}
      expanded={expanded}
      regionId={c.regionId}
      reduced={c.reduced}
      labels={c.labels}
      onToggle={() => setExpanded(!expanded)}
    />,
  );
}

function TimerMode(c: ModeCtx) {
  const autoPlay = c.props.stepMs !== undefined || Boolean(c.props.delays?.length);
  const { expanded, setExpanded } = useReasoningExpanded(c.props, false);
  const stream = useElapsedTimerStream({
    total: c.status === "success" ? c.steps.length : 0,
    autoPlay: autoPlay && c.status === "success",
    stepMs: c.props.stepMs,
    delays: c.props.delays,
    phase: c.props.phase,
    onDone: c.props.onDone,
  });

  if (c.status !== "success") {
    return wrapRoot(c, stream.effectivePhase, renderFallback(c.props, c.status, c.labels));
  }
  return wrapRoot(
    c,
    stream.effectivePhase,
    <AiReasoningTimerView
      steps={c.steps}
      elapsedSeconds={stream.elapsedSeconds}
      phase={stream.effectivePhase}
      title={c.props.title}
      duration={c.props.duration}
      measuredSeconds={stream.measuredSeconds}
      expanded={expanded}
      regionId={c.regionId}
      reduced={c.reduced}
      labels={c.labels}
      onToggle={() => setExpanded(!expanded)}
    />,
  );
}

function ClassicTimelineMode(c: ModeCtx) {
  const phase = c.props.phase ?? "completed";
  const { expanded, setExpanded } = useReasoningExpanded(c.props, true);
  const heading = c.props.title ?? (phase === "thinking" ? c.labels.thinking : c.labels.completed);
  const meta = buildMeta(c.props.duration, c.status === "success" ? c.steps.length : 0, c.labels);

  return wrapRoot(
    c,
    phase,
    <>
      <ReasoningHeader
        phase={phase}
        variant={c.variant}
        heading={heading}
        meta={meta}
        tokens={c.props.tokens}
        expanded={expanded}
        regionId={c.regionId}
        preview={c.status === "success" ? c.steps[c.steps.length - 1]?.title : undefined}
        reduced={c.reduced}
        onToggle={() => setExpanded(!expanded)}
      />
      <ReasoningBody
        props={c.props}
        status={c.status}
        settled={c.steps}
        phase={phase}
        variant={c.variant}
        regionId={c.regionId}
        expanded={expanded}
        reduced={c.reduced}
        labels={c.labels}
      />
    </>,
  );
}

export function AiReasoning<TSource = AiReasoningStep[]>(props: AiReasoningProps<TSource>) {
  const variant: AiReasoningVariant = props.variant ?? "card";
  const reduced = Boolean(useReducedMotion());
  const regionId = useId();
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_REASONING_LABELS, ...props.labels }),
    [props.labels],
  );
  const settled = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !settled || settled.length === 0);
  const ctx: ModeCtx = { props, steps: settled ?? [], status, variant, labels, regionId, reduced };

  if (variant === "stream" || variant === "collapsible") {
    return <StreamStepMode {...ctx} kind="collapsible" />;
  }
  if (variant === "tools") return <ToolsMode {...ctx} />;
  if (variant === "ticker") return <StreamStepMode {...ctx} kind="ticker" />;
  if (variant === "timer") return <TimerMode {...ctx} />;
  if (variant === "sources") return <StreamStepMode {...ctx} kind="sources" />;
  return <ClassicTimelineMode {...ctx} />;
}
