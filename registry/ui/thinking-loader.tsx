// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "motion/react";
import { type ComponentProps, useEffect, useState, useSyncExternalStore } from "react";

export const tlRoot = [
  "group/tl inline-flex max-w-full items-center overflow-hidden font-sans select-none",
  "transition-[width,background-color,box-shadow] duration-300 motion-reduce:transition-none",
].join(" ");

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
} as const;
export type ThinkingLoaderSize = "sm" | "md";
export type ThinkingLoaderVariant = "pill" | "plain";
export type ThinkingLoaderSurface = "clean" | "classic";

export interface ThinkingLoaderProps extends Omit<ComponentProps<"output">, "children"> {
  phases?: readonly string[];
  interval?: number;
  phase?: number;
  loop?: boolean;
  done?: boolean;
  doneLabel?: string | ((seconds: number) => string);
  size?: ThinkingLoaderSize;
  variant?: ThinkingLoaderVariant;
  surface?: ThinkingLoaderSurface;
}
const DEFAULT_PHASES = ["思考中", "检索资料", "阅读来源", "生成回复"] as const;
const RAY_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315] as const;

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

function usePhaseClock(
  phases: readonly string[],
  interval: number,
  controlledPhase: number | undefined,
  loop: boolean,
  done: boolean,
) {
  const [idx, setIdx] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(1);

  useEffect(() => {
    if (done) return;
    const started = Date.now();
    const tick = window.setInterval(() => {
      setElapsedSec(Math.max(1, Math.round((Date.now() - started) / 1000)));
    }, 500);
    return () => window.clearInterval(tick);
  }, [done]);

  useEffect(() => {
    if (done || controlledPhase !== undefined || phases.length <= 1) return;
    const ms = Math.max(200, interval);
    const timer = window.setInterval(() => {
      setIdx((prev) => (prev + 1 >= phases.length ? (loop ? 0 : prev) : prev + 1));
    }, ms);
    return () => window.clearInterval(timer);
  }, [done, controlledPhase, interval, loop, phases.length]);

  const rawIdx = controlledPhase ?? idx;
  const safeIndex = Math.max(0, Math.min(phases.length - 1, rawIdx));
  return { activePhase: phases[safeIndex] ?? "", elapsedSec };
}

function resolveDisplayLabel(
  done: boolean,
  activePhase: string,
  elapsedSec: number,
  doneLabel?: string | ((seconds: number) => string),
): string {
  if (!done) return activePhase;
  if (typeof doneLabel === "function") return doneLabel(elapsedSec);
  return doneLabel ?? `已思考 ${elapsedSec} 秒`;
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
    <span className="relative inline-flex min-w-0 items-center overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={label}
          title={label}
          initial={reduced ? false : { y: 8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduced ? undefined : { y: -8, opacity: 0 }}
          transition={reduced ? { duration: 0 } : { duration: 0.24, ease: "easeOut" }}
          className={cn(
            "relative truncate",
            done ? "text-card-foreground" : "text-muted-foreground",
          )}
        >
          {label}
          {!done && !reduced ? (
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-10"
              style={{
                background:
                  "linear-gradient(90deg, transparent, color-mix(in oklab, var(--ui-card) 75%, transparent), transparent)",
              }}
              initial={{ left: "-35%" }}
              animate={{ left: "115%" }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            />
          ) : null}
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
    loop: _l,
    done: _d,
    doneLabel: _dl,
    size: _sz,
    variant: _v,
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
    phases: raw.phases?.length ? raw.phases : DEFAULT_PHASES,
    done: raw.done ?? false,
    interval: raw.interval ?? 2200,
    loop: raw.loop ?? false,
    surface,
    classic: surface === "classic",
    iconSize: size === "sm" ? 14 : 16,
    surfaceKey: `${surface}-${variant}-${size}` as keyof typeof tlSurfaceMap,
  };
}

export function ThinkingLoader(raw: ThinkingLoaderProps) {
  const reduced = useReducedMotionPref();
  const opts = resolveLoaderOpts(raw);
  const { activePhase, elapsedSec } = usePhaseClock(
    opts.phases,
    opts.interval,
    raw.phase,
    opts.loop,
    opts.done,
  );
  const label = resolveDisplayLabel(opts.done, activePhase, elapsedSec, raw.doneLabel);

  return (
    <output
      {...stripLoaderProps(raw)}
      aria-live="polite"
      data-slot="thinking-loader"
      data-surface={opts.surface}
      data-done={opts.done ? "true" : "false"}
      className={cn(tlRoot, tlSurfaceMap[opts.surfaceKey], raw.className)}
    >
      {opts.done ? (
        <DoneCheck size={opts.iconSize} classic={opts.classic} reduced={reduced} />
      ) : (
        <EightRaySpinner size={opts.iconSize} classic={opts.classic} reduced={reduced} />
      )}
      <AnimatedPhaseText label={label} done={opts.done} reduced={reduced} />
    </output>
  );
}
