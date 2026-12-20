// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Check, ChevronDown, ChevronRight, Globe } from "lucide-react";
import { motion } from "motion/react";
import {
  type ComponentProps,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export const tsRoot = "group/ts w-full font-sans text-card-foreground";

export const tsHeaderBtn = [
  "m-0 inline-flex cursor-pointer appearance-none items-center gap-2 rounded-md border-0 bg-transparent px-1 py-1",
  "text-[13.5px] leading-5 font-medium text-card-foreground transition-colors hover:text-foreground",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const tsSourceChip = [
  "inline-flex max-w-full items-center gap-1.5 rounded-lg bg-card px-2 py-1 text-xs leading-4 text-card-foreground",
  "no-underline ring-1 ring-border shadow-2xs transition-colors hover:bg-muted/60",
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/ts:rounded-full group-data-[surface=classic]/ts:bg-muted group-data-[surface=classic]/ts:px-2.5 group-data-[surface=classic]/ts:shadow-none group-data-[surface=classic]/ts:ring-0",
].join(" ");

export const tsMoreBtn = [
  "m-0 inline-flex cursor-pointer appearance-none items-center rounded-lg border-0 bg-card px-2 py-1 text-xs leading-4 font-medium text-muted-foreground",
  "ring-1 ring-border shadow-2xs transition-colors hover:bg-muted hover:text-card-foreground",
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/ts:bg-transparent group-data-[surface=classic]/ts:px-1.5 group-data-[surface=classic]/ts:ring-0 group-data-[surface=classic]/ts:shadow-none",
].join(" ");
export type ThinkingStateSurface = "clean" | "classic";

export interface ThinkingSource {
  label: string;
  href?: string;
  domain?: string;
  badge?: string;
}

export interface ThinkingStep {
  id: string;
  label: string;
  sources?: readonly ThinkingSource[];
  moreSources?: readonly ThinkingSource[];
}

export interface ThinkingStateProps extends Omit<ComponentProps<"div">, "children"> {
  steps: readonly ThinkingStep[];
  doneLabel?: string;
  stepMs?: number;
  loop?: boolean;
  collapseOnDone?: boolean;
  onDone?: (seconds: number) => void;
  surface?: ThinkingStateSurface;
}
const PIXELS = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;

function safeExternalHref(raw?: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : null;
  } catch {
    return null;
  }
}

function PixelGridMark({ active, reduced }: { active: boolean; reduced: boolean }) {
  return (
    <span aria-hidden="true" className="grid h-3.5 w-3.5 shrink-0 grid-cols-3 gap-[1.5px] p-[1px]">
      {PIXELS.map((idx) => (
        <motion.span
          key={idx}
          animate={
            active && !reduced ? { opacity: [0.25, 1, 0.25] } : { opacity: active ? 0.85 : 0.45 }
          }
          transition={
            active && !reduced
              ? { duration: 1.1, repeat: Infinity, delay: (idx % 4) * 0.14 }
              : { duration: 0 }
          }
          className="rounded-[1px] bg-trail-strong"
        />
      ))}
    </span>
  );
}

function SourceBadge({ source }: { source: ThinkingSource }) {
  const safeHref = safeExternalHref(source.href);
  const titleText = source.domain ? `${source.label} (${source.domain})` : source.label;
  const content = (
    <>
      <span
        aria-hidden="true"
        className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-muted text-[10px] font-semibold text-muted-foreground"
      >
        {source.badge ? source.badge.slice(0, 1) : <Globe size={10} />}
      </span>
      <span className="truncate">{source.label}</span>
    </>
  );

  if (safeHref) {
    return (
      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        title={titleText}
        className={tsSourceChip}
      >
        {content}
      </a>
    );
  }
  return (
    <span title={titleText} className={tsSourceChip}>
      {content}
    </span>
  );
}

function StepSources({ step }: { step: ThinkingStep }) {
  const [expanded, setExpanded] = useState(false);
  const base = step.sources ?? [];
  const extra = step.moreSources ?? [];
  if (base.length === 0 && extra.length === 0) return null;
  const shown = expanded ? [...base, ...extra] : base;

  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      {shown.map((src) => (
        <SourceBadge key={`${src.label}-${src.href ?? ""}`} source={src} />
      ))}
      {extra.length > 0 && (
        <button type="button" onClick={() => setExpanded((v) => !v)} className={tsMoreBtn}>
          {expanded ? "收起" : `+${extra.length} 更多`}
        </button>
      )}
    </div>
  );
}

function StepAxisDot({
  active,
  hasNext,
  reduced,
}: {
  active: boolean;
  hasNext: boolean;
  reduced: boolean;
}) {
  return (
    <div aria-hidden="true" className="relative flex w-4 shrink-0 flex-col items-center pt-1.5">
      {active ? (
        <motion.span
          animate={reduced ? undefined : { scale: [0.92, 1.15, 0.92], opacity: [0.75, 1, 0.75] }}
          transition={reduced ? { duration: 0 } : { duration: 1.3, repeat: Infinity }}
          className="z-[1] h-2 w-2 rounded-[2px] bg-trail-strong ring-4 ring-trail/20"
        />
      ) : (
        <span className="z-[1] h-1.5 w-1.5 rounded-full bg-muted-foreground/45" />
      )}
      {hasNext && <span className="mt-1.5 w-px flex-1 bg-border/80" />}
    </div>
  );
}

function TimelineStepRow(props: {
  step: ThinkingStep;
  active: boolean;
  hasNext: boolean;
  reduced: boolean;
}) {
  const { step, active, hasNext, reduced } = props;
  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : { duration: 0.24, ease: "easeOut" }}
      className="relative flex gap-2.5 pb-3.5 last:pb-0"
    >
      <StepAxisDot active={active} hasNext={hasNext} reduced={reduced} />
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "relative m-0 inline-block overflow-hidden text-[13px] leading-5",
            active ? "font-medium text-card-foreground" : "text-muted-foreground",
          )}
        >
          {step.label}
          {active && !reduced ? (
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-12"
              style={{
                background:
                  "linear-gradient(90deg, transparent, color-mix(in oklab, var(--ui-card) 72%, transparent), transparent)",
              }}
              initial={{ left: "-30%" }}
              animate={{ left: "115%" }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
            />
          ) : null}
        </p>
        <StepSources step={step} />
      </div>
    </motion.li>
  );
}

function TimelineDoneRow({ label, reduced }: { label: string; reduced: boolean }) {
  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : { duration: 0.2 }}
      className="relative flex items-center gap-2.5 pt-0.5"
    >
      <span
        aria-hidden="true"
        className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-trail-strong/15 text-trail-strong"
      >
        <Check size={11} strokeWidth={2.4} />
      </span>
      <span className="text-[13px] leading-5 font-medium text-card-foreground">{label}</span>
    </motion.li>
  );
}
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

function useStepProgression(
  total: number,
  stepMs: number,
  loop: boolean,
  onDone: ((seconds: number) => void) | undefined,
  onCompleteCollapse: () => void,
) {
  const [visibleCount, setVisibleCount] = useState(stepMs <= 0 ? total : Math.min(1, total));
  const [finished, setFinished] = useState(stepMs <= 0 || total === 0);
  const [seconds, setSeconds] = useState(1);
  const startedRef = useRef(0);

  useEffect(() => {
    if (finished || stepMs <= 0) return;
    if (startedRef.current === 0) startedRef.current = Date.now();
    const timer = window.setInterval(() => {
      setSeconds(Math.max(1, Math.round((Date.now() - startedRef.current) / 1000)));
    }, 500);
    return () => window.clearInterval(timer);
  }, [finished, stepMs]);

  useEffect(() => {
    if (stepMs <= 0 || total === 0) return;
    if (startedRef.current === 0) startedRef.current = Date.now();
    if (finished) {
      if (!loop) return;
      const restart = window.setTimeout(() => {
        startedRef.current = Date.now();
        setSeconds(1);
        setVisibleCount(1);
        setFinished(false);
      }, 2800);
      return () => window.clearTimeout(restart);
    }
    const timer = window.setTimeout(
      () => {
        if (visibleCount < total) {
          setVisibleCount((c) => c + 1);
        } else {
          const elapsed = Math.max(1, Math.round((Date.now() - startedRef.current) / 1000));
          setSeconds(elapsed);
          setFinished(true);
          onDone?.(elapsed);
          onCompleteCollapse();
        }
      },
      Math.max(120, stepMs),
    );
    return () => window.clearTimeout(timer);
  }, [visibleCount, finished, total, stepMs, loop, onDone, onCompleteCollapse]);

  return { visibleCount, finished, seconds };
}

function StateHeaderButton(props: {
  surface: ThinkingStateSurface;
  collapsed: boolean;
  finished: boolean;
  seconds: number;
  reduced: boolean;
  listId: string;
  onToggle: () => void;
}) {
  const { surface, collapsed, finished, seconds, reduced, listId, onToggle } = props;
  const Chevron = collapsed ? ChevronRight : ChevronDown;
  return (
    <button
      type="button"
      aria-expanded={!collapsed}
      aria-controls={listId}
      onClick={onToggle}
      className={tsHeaderBtn}
    >
      {surface === "clean" ? (
        <PixelGridMark active={!finished} reduced={reduced} />
      ) : (
        <Chevron size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />
      )}
      <span className="tabular-nums">
        {finished ? `已思考 ${seconds} 秒` : `思考中 ${seconds} 秒`}
      </span>
      {surface === "clean" && (
        <Chevron
          size={13}
          aria-hidden="true"
          className={cn(
            "shrink-0 text-muted-foreground transition-opacity",
            collapsed ? "opacity-80" : "opacity-0 group-hover/ts:opacity-80",
          )}
        />
      )}
    </button>
  );
}

function stripStateProps(raw: ThinkingStateProps) {
  const {
    steps: _s,
    doneLabel: _d,
    stepMs: _ms,
    loop: _l,
    collapseOnDone: _c,
    onDone: _od,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

export function ThinkingState(raw: ThinkingStateProps) {
  const reduced = useReducedMotionPref();
  const [collapsed, setCollapsed] = useState(false);
  const listId = useId();
  const surface = raw.surface ?? "clean";
  const collapseOnDone = raw.collapseOnDone ?? false;

  const { visibleCount, finished, seconds } = useStepProgression(
    raw.steps.length,
    raw.stepMs ?? 1300,
    raw.loop ?? false,
    raw.onDone,
    () => {
      if (collapseOnDone) setCollapsed(true);
    },
  );
  const visibleSteps = raw.steps.slice(0, visibleCount);

  return (
    <div
      {...stripStateProps(raw)}
      data-slot="thinking-state"
      data-surface={surface}
      data-finished={finished ? "true" : "false"}
      className={cn(tsRoot, raw.className)}
    >
      <StateHeaderButton
        surface={surface}
        collapsed={collapsed}
        finished={finished}
        seconds={seconds}
        reduced={reduced}
        listId={listId}
        onToggle={() => setCollapsed((v) => !v)}
      />
      {!collapsed && (
        <ol id={listId} aria-live="polite" className="m-0 mt-2 list-none pl-1">
          {visibleSteps.map((step, idx) => (
            <TimelineStepRow
              key={step.id}
              step={step}
              active={!finished && idx === visibleSteps.length - 1}
              hasNext={idx < visibleSteps.length - 1 || finished}
              reduced={reduced}
            />
          ))}
          {finished && <TimelineDoneRow label={raw.doneLabel ?? "思考完成"} reduced={reduced} />}
        </ol>
      )}
    </div>
  );
}
