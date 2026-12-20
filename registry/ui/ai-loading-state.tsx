// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AiLoadingState：精密 3×3 光学余晖点阵智能体加载器，
 * 搭配单层扫光动词、可选多阶段文案与 tabular-nums 实时计时器。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { type ComponentProps, useEffect, useMemo, useRef, useState } from "react";

export const aiLoadingStateVariants = cva(
  "inline-flex items-center font-sans tracking-tight select-none",
  {
    variants: {
      variant: {
        inline: "",
        pill: "rounded-full border border-solid border-border/90 bg-card/95 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_6px_18px_-10px_rgba(15,23,42,0.14)] backdrop-blur-sm dark:border-white/10 dark:bg-card/85 dark:shadow-[0_6px_20px_-10px_rgba(0,0,0,0.65)]",
        card: "rounded-xl border border-solid border-border/90 bg-card/95 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.14)] backdrop-blur-sm dark:border-white/10 dark:bg-card/85 dark:shadow-[0_10px_28px_-12px_rgba(0,0,0,0.7)]",
      },
      size: {
        sm: "gap-2 text-xs",
        md: "gap-2.5 text-[13px]",
        lg: "gap-3 text-sm",
      },
    },
    compoundVariants: [
      { variant: "pill", size: "sm", className: "px-2.5 py-1" },
      { variant: "pill", size: "md", className: "px-3.5 py-1.5" },
      { variant: "pill", size: "lg", className: "px-4 py-2" },
      { variant: "card", size: "sm", className: "px-3 py-2" },
      { variant: "card", size: "md", className: "px-3.5 py-2.5" },
      { variant: "card", size: "lg", className: "px-4 py-3" },
    ],
    defaultVariants: {
      variant: "inline",
      size: "md",
    },
  },
);

export const AI_LOADING_GRID_CLASS: Record<AiLoadingSize, string> = {
  sm: "size-3 gap-[1.5px]",
  md: "size-3.5 gap-[2px]",
  lg: "size-4 gap-[2px]",
};

export const AI_LOADING_SHIMMER_GRADIENT =
  "linear-gradient(105deg, var(--ui-muted-foreground, var(--muted-foreground)) 34%, var(--ui-foreground, var(--foreground)) 50%, var(--ui-muted-foreground, var(--muted-foreground)) 66%)";

/** 3×3 网格外圈顺时针索引顺序 */
const ORBIT_RING = [0, 1, 2, 5, 8, 7, 6, 3] as const;

const computeOrbit = (step: number): number[] => {
  const out = Array<number>(9).fill(0.12);
  out[4] = 0.24;
  const head = step % ORBIT_RING.length;
  out[ORBIT_RING[head]!] = 1;
  out[ORBIT_RING[(head + 7) % 8]!] = 0.62;
  out[ORBIT_RING[(head + 6) % 8]!] = 0.34;
  out[ORBIT_RING[(head + 5) % 8]!] = 0.18;
  return out;
};

const computeSurfer = (step: number): number[] => {
  const wave = step % 7;
  return Array.from({ length: 9 }, (_, i) => {
    const diag = Math.floor(i / 3) + (i % 3);
    const dist = Math.abs(diag - wave);
    if (dist === 0) return 1;
    if (dist === 1) return 0.56;
    if (dist === 2) return 0.26;
    return 0.12;
  });
};

const computeDots = (step: number): number[] => {
  const order = [0, 4, 8, 2, 6, 1, 7, 3, 5];
  const a = order[step % 9]!;
  const b = order[(step + 3) % 9]!;
  const c = order[(step + 6) % 9]!;
  return Array.from({ length: 9 }, (_, i) => {
    if (i === a) return 1;
    if (i === b) return 0.58;
    if (i === c) return 0.3;
    return 0.12;
  });
};

const computeDrive = (step: number): number[] => {
  const phase = step % 4;
  const colBright = [
    phase === 0 ? 1 : 0.2,
    phase === 1 || phase === 3 ? 0.94 : 0.3,
    phase === 2 ? 1 : 0.2,
  ];
  return Array.from({ length: 9 }, (_, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    return Math.min(1, colBright[col]! + (row === 1 ? 0.16 : 0));
  });
};

/** 计算 3×3 光学余晖点阵中每个单元在当前节拍下的亮度（0.12 – 1） */
export const computeMatrixOpacities = (
  pattern: AiLoadingPattern,
  step: number,
  paused: boolean,
): number[] => {
  if (paused) return [0.28, 0.68, 0.28, 0.68, 1, 0.68, 0.28, 0.68, 0.28];
  if (pattern === "orbit") return computeOrbit(step);
  if (pattern === "surfer") return computeSurfer(step);
  if (pattern === "dots") return computeDots(step);
  return computeDrive(step);
};
/** 3×3 光学点阵加载器的 4 种韵律编排 */
export type AiLoadingPattern = "drive" | "dots" | "orbit" | "surfer";

/** 展示形态：inline 无框内联、pill 精密胶囊、card 上下文状态卡 */
export type AiLoadingVariant = "inline" | "pill" | "card";

/** 尺寸阶梯 */
export type AiLoadingSize = "sm" | "md" | "lg";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiLoadingStateLabels {
  /** 未传 label 与 steps 时的默认动词文案 */
  defaultLabel: string;
  /** 耗时文本格式化 */
  elapsed: (seconds: number) => string;
}

export interface AiLoadingStateProps extends Omit<ComponentProps<"output">, "children"> {
  /** 光学点阵编排模式，默认 "drive" */
  pattern?: AiLoadingPattern;
  /** 外观变体，默认 "inline" */
  variant?: AiLoadingVariant;
  /** 尺寸大小，默认 "md" */
  size?: AiLoadingSize;
  /** 状态动词文案，省略时取 labels.defaultLabel */
  label?: string;
  /** 可选阶段说明副文案（例如「正在检索 12 份文档」） */
  detail?: string;
  /** 可选多阶段轮播动词列表；传入时自动按节奏平滑切换 */
  steps?: readonly string[];
  /** 受控的当前阶段索引（配合 steps 使用） */
  step?: number;
  /** 非受控的初始阶段索引（配合 steps 使用），默认 0 */
  defaultStep?: number;
  /** 阶段索引推进时触发 */
  onStepChange?: (step: number) => void;
  /** 阶段自动轮播间隔（毫秒），默认 2400 */
  stepInterval?: number;
  /** 是否展示实时耗时计时器，默认 true */
  showElapsed?: boolean;
  /** 受控耗时秒数；省略时自动从 0.0s 实时递增 */
  elapsedSeconds?: number;
  /** 覆盖耗时数字格式化，优先于 labels.elapsed */
  formatElapsed?: (seconds: number) => string;
  /** 暂停动画与计时，默认 false */
  paused?: boolean;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiLoadingStateLabels>;
}
const DEFAULT_AI_LOADING_LABELS: AiLoadingStateLabels = {
  defaultLabel: "思考中",
  elapsed: (seconds) => `${seconds.toFixed(1)}s`,
};

const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const useMatrixTick = (paused: boolean) => {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (paused || prefersReducedMotion()) return;
    const id = window.setInterval(() => setTick((n) => (n + 1) % 36), 115);
    return () => window.clearInterval(id);
  }, [paused]);
  return tick;
};

const useElapsedTimer = (enabled: boolean, controlled: number | undefined, paused: boolean) => {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!enabled || controlled !== undefined || paused) return;
    const start = performance.now();
    const id = window.setInterval(() => {
      setElapsed((performance.now() - start) / 1000);
    }, 100);
    return () => window.clearInterval(id);
  }, [enabled, controlled, paused]);
  return controlled ?? elapsed;
};

interface CyclingStepInput {
  steps: readonly string[] | undefined;
  fallback: string;
  step: number | undefined;
  defaultStep: number;
  onStepChange: ((next: number) => void) | undefined;
  interval: number;
  paused: boolean;
}

const useCyclingStep = ({
  steps,
  fallback,
  step,
  defaultStep,
  onStepChange,
  interval,
  paused,
}: CyclingStepInput) => {
  const [innerIndex, setInnerIndex] = useState(defaultStep);
  const current = step ?? innerIndex;
  const latestRef = useRef({ current, onStepChange });

  useEffect(() => {
    latestRef.current = { current, onStepChange };
  }, [current, onStepChange]);

  useEffect(() => {
    if (!steps || steps.length <= 1 || paused) return;
    const delay = Math.max(200, interval);
    const id = window.setInterval(() => {
      const next = (latestRef.current.current + 1) % steps.length;
      if (step === undefined) setInnerIndex(next);
      latestRef.current.onStepChange?.(next);
    }, delay);
    return () => window.clearInterval(id);
  }, [steps, step, interval, paused]);

  if (!steps || steps.length === 0) return fallback;
  const normalized = ((current % steps.length) + steps.length) % steps.length;
  return steps[normalized] ?? fallback;
};

const ShimmerVerb = ({ text, paused }: { text: string; paused: boolean }) => {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (paused || !el || typeof el.animate !== "function" || prefersReducedMotion()) return;
    const anim = el.animate(
      [
        { backgroundPosition: "100% 0", offset: 0 },
        { backgroundPosition: "100% 0", offset: 0.14 },
        { backgroundPosition: "0% 0", offset: 0.86 },
        { backgroundPosition: "0% 0", offset: 1 },
      ],
      { duration: 2200, iterations: Infinity, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    return () => anim.cancel();
  }, [paused]);

  return (
    <span
      ref={ref}
      data-slot="ai-loading-label"
      className={cn(
        "inline-block font-medium",
        paused ? "text-foreground" : "bg-clip-text text-transparent motion-reduce:text-foreground",
      )}
      style={
        paused
          ? undefined
          : {
              backgroundColor: "var(--ui-muted-foreground, var(--muted-foreground))",
              backgroundImage: AI_LOADING_SHIMMER_GRADIENT,
              backgroundSize: "240% 100%",
              backgroundRepeat: "no-repeat",
              backgroundPosition: "100% 0",
            }
      }
    >
      {text}
    </span>
  );
};

const PixelMatrixIcon = ({
  pattern,
  size,
  tick,
  paused,
}: {
  pattern: AiLoadingPattern;
  size: AiLoadingSize;
  tick: number;
  paused: boolean;
}) => {
  const opacities = computeMatrixOpacities(pattern, tick, paused);
  return (
    <span
      aria-hidden="true"
      data-slot="ai-loading-matrix"
      className={cn("grid shrink-0 grid-cols-3 grid-rows-3", AI_LOADING_GRID_CLASS[size])}
    >
      {opacities.map((opacity, idx) => (
        <span
          key={idx}
          data-slot="ai-loading-cell"
          className="rounded-[1.5px] bg-foreground transition-[opacity,transform] duration-(--ui-duration-normal) ease-out"
          style={{ opacity, transform: `scale(${(0.74 + opacity * 0.26).toFixed(2)})` }}
        />
      ))}
    </span>
  );
};

const ElapsedReadout = ({ formatted }: { formatted: string }) => (
  <>
    <span aria-hidden="true" className="h-3 w-px shrink-0 bg-border/80 dark:bg-white/12" />
    <span
      aria-hidden="true"
      data-slot="ai-loading-elapsed"
      className="font-mono text-[0.88em] text-muted-foreground tabular-nums"
    >
      {formatted}
    </span>
  </>
);

const LoadingTextColumn = ({
  text,
  detail,
  isCard,
  paused,
  showElapsed,
  formattedElapsed,
}: {
  text: string;
  detail?: string;
  isCard: boolean;
  paused: boolean;
  showElapsed: boolean;
  formattedElapsed: string;
}) => (
  <span data-slot="ai-loading-content" className="flex min-w-0 flex-col gap-0.5">
    <span className="inline-flex items-center gap-2">
      <ShimmerVerb text={text} paused={paused} />
      {!isCard && detail && (
        <span data-slot="ai-loading-detail" className="truncate text-[0.9em] text-muted-foreground">
          {detail}
        </span>
      )}
      {showElapsed && <ElapsedReadout formatted={formattedElapsed} />}
    </span>
    {isCard && detail && (
      <span data-slot="ai-loading-detail" className="truncate text-xs text-muted-foreground">
        {detail}
      </span>
    )}
  </span>
);

function nativeOutputProps(props: AiLoadingStateProps) {
  const {
    pattern: _pattern,
    variant: _variant,
    size: _size,
    label: _label,
    detail: _detail,
    steps: _steps,
    step: _step,
    defaultStep: _defaultStep,
    onStepChange: _onStepChange,
    stepInterval: _stepInterval,
    showElapsed: _showElapsed,
    elapsedSeconds: _elapsedSeconds,
    formatElapsed: _formatElapsed,
    paused: _paused,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useLoadingView(props: AiLoadingStateProps) {
  const pattern = props.pattern ?? "drive";
  const variant = props.variant ?? "inline";
  const size = props.size ?? "md";
  const paused = Boolean(props.paused);
  const showElapsed = props.showElapsed ?? true;
  const mergedLabels = useMemo(
    () => ({ ...DEFAULT_AI_LOADING_LABELS, ...props.labels }),
    [props.labels],
  );
  const tick = useMatrixTick(paused);
  const seconds = useElapsedTimer(showElapsed, props.elapsedSeconds, paused);
  const activeLabel = useCyclingStep({
    steps: props.steps,
    fallback: props.label ?? mergedLabels.defaultLabel,
    step: props.step,
    defaultStep: props.defaultStep ?? 0,
    onStepChange: props.onStepChange,
    interval: props.stepInterval ?? 2400,
    paused,
  });
  const formattedElapsed = (props.formatElapsed ?? mergedLabels.elapsed)(seconds);
  return {
    pattern,
    variant,
    size,
    paused,
    showElapsed,
    tick,
    activeLabel,
    formattedElapsed,
    isCard: variant === "card",
  };
}

export const AiLoadingState = (props: AiLoadingStateProps) => {
  const view = useLoadingView(props);
  return (
    <output
      data-slot="ai-loading-state"
      data-pattern={view.pattern}
      data-variant={view.variant}
      data-paused={view.paused ? "true" : undefined}
      aria-live="polite"
      className={cn(
        aiLoadingStateVariants({ variant: view.variant, size: view.size }),
        view.isCard && "items-start",
        props.className,
      )}
      {...nativeOutputProps(props)}
    >
      <span className={cn("inline-flex shrink-0 items-center", view.isCard && "mt-0.5")}>
        <PixelMatrixIcon
          pattern={view.pattern}
          size={view.size}
          tick={view.tick}
          paused={view.paused}
        />
      </span>
      <LoadingTextColumn
        text={view.activeLabel}
        detail={props.detail}
        isCard={view.isCard}
        paused={view.paused}
        showElapsed={view.showElapsed}
        formattedElapsed={view.formattedElapsed}
      />
    </output>
  );
};
