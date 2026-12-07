"use client";

/**
 * AiLoadingState：精密 3×3 光学余晖点阵智能体加载器，
 * 搭配单层扫光动词、可选多阶段文案与 tabular-nums 实时计时器。
 */
import { cn } from "@matt-ui/utils";
import { useEffect, useRef, useState } from "react";
import type {
  AiLoadingPattern,
  AiLoadingSize,
  AiLoadingStateProps,
} from "./ai-loading-state.types.js";
import {
  AI_LOADING_GRID_CLASS,
  AI_LOADING_SHIMMER_GRADIENT,
  aiLoadingStateVariants,
  computeMatrixOpacities,
} from "./ai-loading-state.variants.js";

const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const useMatrixTick = (paused: boolean) => {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (paused || prefersReducedMotion()) return;
    const id = window.setInterval(() => setStep((n) => (n + 1) % 36), 115);
    return () => window.clearInterval(id);
  }, [paused]);
  return step;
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

const useCyclingStep = (steps: string[] | undefined, fallback: string, paused: boolean) => {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!steps || steps.length <= 1 || paused) return;
    const id = window.setInterval(() => setIndex((n) => (n + 1) % steps.length), 2400);
    return () => window.clearInterval(id);
  }, [steps, paused]);
  if (!steps || steps.length === 0) return fallback;
  return steps[index % steps.length] ?? fallback;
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
  step,
  paused,
}: {
  pattern: AiLoadingPattern;
  size: AiLoadingSize;
  step: number;
  paused: boolean;
}) => {
  const opacities = computeMatrixOpacities(pattern, step, paused);
  return (
    <span
      aria-hidden="true"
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

const ElapsedReadout = ({ seconds }: { seconds: number }) => (
  <>
    <span aria-hidden="true" className="h-3 w-px shrink-0 bg-border/80 dark:bg-white/12" />
    <span
      aria-hidden="true"
      data-slot="ai-loading-elapsed"
      className="font-mono text-[0.88em] text-muted-foreground tabular-nums"
    >
      {seconds.toFixed(1)}s
    </span>
  </>
);

const LoadingTextColumn = ({
  text,
  detail,
  isCard,
  paused,
  showElapsed,
  seconds,
}: {
  text: string;
  detail?: string;
  isCard: boolean;
  paused: boolean;
  showElapsed: boolean;
  seconds: number;
}) => (
  <span className="flex min-w-0 flex-col gap-0.5">
    <span className="inline-flex items-center gap-2">
      <ShimmerVerb text={text} paused={paused} />
      {!isCard && detail && (
        <span className="truncate text-[0.9em] text-muted-foreground">{detail}</span>
      )}
      {showElapsed && <ElapsedReadout seconds={seconds} />}
    </span>
    {isCard && detail && <span className="truncate text-xs text-muted-foreground">{detail}</span>}
  </span>
);

export const AiLoadingState = ({
  pattern = "drive",
  variant = "inline",
  size = "md",
  label = "思考中",
  detail,
  steps,
  showElapsed = true,
  elapsedSeconds,
  paused = false,
  className,
  ...props
}: AiLoadingStateProps) => {
  const step = useMatrixTick(paused);
  const seconds = useElapsedTimer(showElapsed, elapsedSeconds, paused);
  const activeLabel = useCyclingStep(steps, label, paused);
  const isCard = variant === "card";

  return (
    <output
      data-slot="ai-loading-state"
      data-pattern={pattern}
      data-variant={variant}
      aria-live="polite"
      className={cn(aiLoadingStateVariants({ variant, size }), isCard && "items-start", className)}
      {...props}
    >
      <span className={cn("inline-flex shrink-0 items-center", isCard && "mt-0.5")}>
        <PixelMatrixIcon pattern={pattern} size={size} step={step} paused={paused} />
      </span>
      <LoadingTextColumn
        text={activeLabel}
        detail={detail}
        isCard={isCard}
        paused={paused}
        showElapsed={showElapsed}
        seconds={seconds}
      />
    </output>
  );
};
