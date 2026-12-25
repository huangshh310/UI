// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "motion/react";
import {
  type ComponentProps,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export const tlRoot = [
  "group/tl inline-flex max-w-full items-center overflow-hidden font-sans select-none",
  "transition-[width,background-color,box-shadow] duration-(--ui-duration-slow) motion-reduce:transition-none",
].join(" ");

export const TL_SHIMMER_GRADIENT =
  "linear-gradient(90deg, var(--ui-muted-foreground) 0%, var(--ui-muted-foreground) 30%, color-mix(in oklab, var(--ui-muted-foreground) 40%, transparent) 47%, color-mix(in oklab, var(--ui-muted-foreground) 40%, transparent) 53%, var(--ui-muted-foreground) 70%, var(--ui-muted-foreground) 100%)";

export const tlSurfaceMap = {
  "clean-pill-md":
    "h-8 gap-1.5 rounded-lg bg-card pr-2.5 pl-2 text-[13px] leading-5 font-medium ring-1 ring-border shadow-xs",
  "clean-pill-sm":
    "h-[26px] gap-1.5 rounded-md bg-card pr-2 pl-1.5 text-xs leading-4 font-medium ring-1 ring-border shadow-xs",
  "classic-pill-md":
    "h-[34px] gap-2 rounded-full bg-card pr-3 pl-2.5 text-[13.5px] leading-5 font-medium ring-1 ring-border shadow-xs",
  "classic-pill-sm":
    "h-7 gap-1.5 rounded-full bg-card pr-2.5 pl-2 text-xs leading-4 font-medium ring-1 ring-border shadow-xs",
  "clean-plain-md": "h-7 gap-1.5 px-0.5 text-[13px] leading-5 font-medium",
  "clean-plain-sm": "h-6 gap-1.5 px-0.5 text-xs leading-4 font-medium",
  "classic-plain-md": "h-7 gap-2 px-0.5 text-[13.5px] leading-5 font-medium",
  "classic-plain-sm": "h-6 gap-1.5 px-0.5 text-xs leading-4 font-medium",
  "clean-minimal-md": "gap-1.5 text-[13px] leading-[18px] font-medium",
  "clean-minimal-sm": "gap-1 text-xs leading-4 font-medium",
  "classic-minimal-md": "gap-1.5 text-[13px] leading-[18px] font-medium",
  "classic-minimal-sm": "gap-1 text-xs leading-4 font-medium",
} as const;
export type ThinkingLoaderSize = "sm" | "md";
export type ThinkingLoaderVariant = "pill" | "plain" | "minimal";
export type ThinkingLoaderSurface = "clean" | "classic";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ThinkingLoaderLabels {
  /** 未传 phases 时轮播的默认阶段文案 */
  phases: readonly string[];
  /** 完成态文案，参数为思考耗时（秒） */
  done: (seconds: number) => string;
}

export interface ThinkingLoaderProps extends Omit<ComponentProps<"output">, "children"> {
  /** 轮播的阶段文案；省略时使用 labels.phases */
  phases?: readonly string[];
  /** 自动轮播间隔（毫秒），最小 200 */
  interval?: number;
  /** 受控的当前阶段索引 */
  phase?: number;
  /** 非受控的初始阶段索引 */
  defaultPhase?: number;
  /** 自动轮播推进阶段时触发；受控时由使用者回写 phase */
  onPhaseChange?: (phase: number) => void;
  /** 轮播到最后一个阶段后是否回到第一个 */
  loop?: boolean;
  /** 进入完成态：停止计时与轮播，显示完成文案 */
  done?: boolean;
  /** 思考耗时（秒）；省略时从组件挂载起计时，直到 done 为止 */
  elapsedSeconds?: number;
  size?: ThinkingLoaderSize;
  variant?: ThinkingLoaderVariant;
  /** 是否显示前置旋转/完成图标；minimal 形态默认 false，其余形态默认 true */
  showIcon?: boolean;
  surface?: ThinkingLoaderSurface;
  /** 覆盖组件内部文案 */
  labels?: Partial<ThinkingLoaderLabels>;
}
export const DEFAULT_THINKING_LOADER_LABELS: ThinkingLoaderLabels = {
  phases: ["思考中", "检索资料", "阅读来源", "生成回复"],
  done: (seconds) => `已思考 ${seconds} 秒`,
};
const RAY_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315] as const;

const TL_SHIMMER_KEYFRAMES = [
  { backgroundPosition: "100% 0", offset: 0 },
  { backgroundPosition: "100% 0", offset: 0.18 },
  { backgroundPosition: "0% 0", offset: 0.82 },
  { backgroundPosition: "0% 0", offset: 1 },
];

function subscribeMotion(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", listener);
  return () => mq.removeEventListener("change", listener);
}

function useReducedMotionPref() {
  return useSyncExternalStore(
    subscribeMotion,
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

function EightRaySpinner({
  size,
  classic,
  reduced,
}: {
  size: number;
  classic: boolean;
  reduced: boolean;
}) {
  const strokeWidth = classic ? 1.65 : 1.25;
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 16 16"
      className={cn("shrink-0", classic ? "text-card-foreground" : "text-trail-strong")}
    >
      {RAY_ANGLES.map((deg, idx) => (
        <motion.line
          key={deg}
          x1="8"
          y1="2.2"
          x2="8"
          y2="4.9"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          transform={`rotate(${deg} 8 8)`}
          initial={false}
          animate={reduced ? { opacity: 0.3 + idx * 0.08 } : { opacity: [0.22, 1, 0.22] }}
          transition={
            reduced
              ? { duration: 0 }
              : { duration: 0.8, repeat: Infinity, delay: idx * 0.1, ease: "easeInOut" }
          }
        />
      ))}
    </svg>
  );
}

function DoneCheck({
  size,
  classic,
  reduced,
}: {
  size: number;
  classic: boolean;
  reduced: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 16 16"
      className={cn("shrink-0", classic ? "text-card-foreground" : "text-trail-strong")}
    >
      <motion.path
        d="M3.5 8.4L6.6 11.4L12.6 4.8"
        fill="none"
        stroke="currentColor"
        strokeWidth={classic ? 1.8 : 1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduced ? false : { pathLength: 0, opacity: 0.4 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={reduced ? { duration: 0 } : { duration: 0.32, ease: "easeOut" }}
      />
    </svg>
  );
}

/** 从挂载起计时到 done 为止的思考耗时（秒） */
function useElapsedSeconds(done: boolean) {
  const [elapsedSec, setElapsedSec] = useState(1);
  useEffect(() => {
    if (done) return;
    const started = Date.now();
    const tick = window.setInterval(() => {
      setElapsedSec(Math.max(1, Math.round((Date.now() - started) / 1000)));
    }, 500);
    return () => window.clearInterval(tick);
  }, [done]);
  return elapsedSec;
}

const nextPhase = (current: number, count: number, loop: boolean) => {
  if (current + 1 < count) return current + 1;
  return loop ? 0 : current;
};

/** 阶段的受控 / 非受控合一：定时推进时非受控写入内部状态，并上报 onPhaseChange */
function usePhaseClock(raw: ThinkingLoaderProps, phases: readonly string[], opts: LoaderOpts) {
  const [inner, setInner] = useState(raw.defaultPhase ?? 0);
  const current = raw.phase ?? inner;
  const latest = useRef({ current, raw });
  useEffect(() => {
    latest.current = { current, raw };
  });
  const { done, interval, loop } = opts;

  useEffect(() => {
    if (done || phases.length <= 1) return;
    const timer = window.setInterval(
      () => {
        const { current: from, raw: props } = latest.current;
        const next = nextPhase(from, phases.length, loop);
        if (next === from) return;
        if (props.phase === undefined) setInner(next);
        props.onPhaseChange?.(next);
      },
      Math.max(200, interval),
    );
    return () => window.clearInterval(timer);
  }, [done, interval, loop, phases.length]);

  const safeIndex = Math.max(0, Math.min(phases.length - 1, current));
  return phases[safeIndex] ?? "";
}

function ShimmerPhaseLabel({
  label,
  done,
  reduced,
}: {
  label: string;
  done: boolean;
  reduced: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const shimmerOn = !done && !reduced;
  useEffect(() => {
    const el = ref.current;
    if (!shimmerOn || !el || typeof el.animate !== "function") return;
    const anim = el.animate(TL_SHIMMER_KEYFRAMES, {
      duration: 2250,
      iterations: Infinity,
      easing: "cubic-bezier(0.25, 0.1, 0.25, 1)",
    });
    return () => anim.cancel();
  }, [shimmerOn]);

  const solid = done ? "text-card-foreground" : "text-muted-foreground";
  return (
    <span
      ref={ref}
      title={label}
      data-shimmer={shimmerOn ? "true" : "false"}
      className={cn("inline-block truncate", shimmerOn ? "bg-clip-text text-transparent" : solid)}
      style={
        shimmerOn
          ? {
              backgroundColor: "var(--ui-muted-foreground)",
              backgroundImage: TL_SHIMMER_GRADIENT,
              backgroundSize: "300% 100%",
              backgroundRepeat: "no-repeat",
              backgroundPosition: "100% 0",
            }
          : undefined
      }
    >
      {label}
    </span>
  );
}

function AnimatedPhaseText({
  label,
  done,
  reduced,
}: {
  label: string;
  done: boolean;
  reduced: boolean;
}) {
  return (
    <span
      data-slot="thinking-loader-text"
      className="relative inline-flex min-w-0 items-center overflow-hidden"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={label}
          initial={reduced ? false : { y: 8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduced ? undefined : { y: -8, opacity: 0 }}
          transition={reduced ? { duration: 0 } : { duration: 0.24, ease: "easeOut" }}
          className="inline-flex min-w-0 items-center"
        >
          <ShimmerPhaseLabel label={label} done={done} reduced={reduced} />
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function stripLoaderProps(raw: ThinkingLoaderProps) {
  const {
    phases: _p,
    interval: _i,
    phase: _ph,
    defaultPhase: _dph,
    onPhaseChange: _oph,
    loop: _l,
    done: _d,
    elapsedSeconds: _es,
    labels: _lb,
    size: _sz,
    variant: _v,
    showIcon: _si,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function resolveLoaderOpts(raw: ThinkingLoaderProps) {
  const surface = raw.surface ?? "clean";
  const variant = raw.variant ?? "pill";
  const size = raw.size ?? "md";
  return {
    done: raw.done ?? false,
    interval: raw.interval ?? 2200,
    loop: raw.loop ?? false,
    surface,
    variant,
    showIcon: raw.showIcon ?? variant !== "minimal",
    classic: surface === "classic",
    iconSize: size === "sm" ? 14 : 16,
    surfaceKey: `${surface}-${variant}-${size}` as keyof typeof tlSurfaceMap,
  };
}

type LoaderOpts = ReturnType<typeof resolveLoaderOpts>;

export function ThinkingLoader(raw: ThinkingLoaderProps) {
  const reduced = useReducedMotionPref();
  const opts = resolveLoaderOpts(raw);
  const labels = useMemo(
    () => ({ ...DEFAULT_THINKING_LOADER_LABELS, ...raw.labels }),
    [raw.labels],
  );
  const phases = raw.phases?.length ? raw.phases : labels.phases;
  const activePhase = usePhaseClock(raw, phases, opts);
  const measured = useElapsedSeconds(opts.done);
  const label = opts.done ? labels.done(raw.elapsedSeconds ?? measured) : activePhase;

  return (
    <output
      {...stripLoaderProps(raw)}
      aria-live="polite"
      data-slot="thinking-loader"
      data-surface={opts.surface}
      data-variant={opts.variant}
      data-done={opts.done ? "true" : "false"}
      className={cn(tlRoot, tlSurfaceMap[opts.surfaceKey], raw.className)}
    >
      {opts.showIcon &&
        (opts.done ? (
          <DoneCheck size={opts.iconSize} classic={opts.classic} reduced={reduced} />
        ) : (
          <EightRaySpinner size={opts.iconSize} classic={opts.classic} reduced={reduced} />
        ))}
      <AnimatedPhaseText label={label} done={opts.done} reduced={reduced} />
    </output>
  );
}
