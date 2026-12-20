"use client";

import { cn } from "@matt-ui/utils";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { PixelGridMark, TimelineDoneRow, TimelineStepRow } from "./thinking-state.parts.js";
import type { ThinkingStateProps, ThinkingStateSurface } from "./thinking-state.types.js";
import { tsHeaderBtn, tsRoot } from "./thinking-state.variants.js";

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
