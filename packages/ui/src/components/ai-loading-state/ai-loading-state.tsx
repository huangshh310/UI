"use client";

/**
 * AiLoadingState：精密 3×3 光学余晖点阵智能体加载器，
 * 搭配单层扫光动词、可选多阶段文案与 tabular-nums 实时计时器。
 */
import { cn } from "@matt-ui/utils";
import { useEffect, useMemo, useRef, useState } from "react";
import type {
  AiLoadingPattern,
  AiLoadingSize,
  AiLoadingStateLabels,
  AiLoadingStateProps,
} from "./ai-loading-state.types.js";
import {
  AI_LOADING_GRID_CLASS,
  AI_LOADING_SHIMMER_GRADIENT,
  aiLoadingStateVariants,
  computeMatrixOpacities,
} from "./ai-loading-state.variants.js";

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
