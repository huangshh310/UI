import { useEffect, useRef, useState } from "react";
import type { RunSpan, RunSpanStatus } from "./run-inspector.types.js";

const RI_TICK_MS = 120;
const RI_HOLD_MS = 2_400;
const RI_LOOP_START_MS = 2_000;

export function hasRunningSpan(roots: readonly RunSpan[]): boolean {
  let found = false;
  const walk = (span: RunSpan) => {
    if (found) return;
    if (span.status === "running") {
      found = true;
      return;
    }
    for (const child of span.children ?? []) walk(child);
  };
  for (const r of roots) walk(r);
  return found;
}

export function computeRunMaxEnd(roots: readonly RunSpan[]): number {
  let maxTs = 0;
  const walk = (span: RunSpan) => {
    const candidate = span.end ?? span.start + 4_000;
    if (candidate > maxTs) maxTs = candidate;
    for (const child of span.children ?? []) walk(child);
  };
  for (const r of roots) walk(r);
  return Math.max(10_000, maxTs);
}

export interface RiLiveClockOptions {
  enabled: boolean;
  paused: boolean;
  initialClock: number;
  maxClock: number;
  loop: boolean;
  speed: number;
}

export function useRunInspectorClock(opt: RiLiveClockOptions): number {
  const [clock, setClock] = useState<number>(opt.initialClock);
  const holdRef = useRef(0);

  useEffect(() => {
    if (!opt.enabled || opt.paused) return;
    const step = Math.max(40, Math.round(RI_TICK_MS * opt.speed));
    const timer = window.setInterval(() => {
      setClock((prev) => {
        if (prev < opt.maxClock) return Math.min(opt.maxClock, prev + step);
        if (!opt.loop) return opt.maxClock;
        holdRef.current += RI_TICK_MS;
        if (holdRef.current < RI_HOLD_MS) return opt.maxClock;
        holdRef.current = 0;
        return Math.min(opt.maxClock, RI_LOOP_START_MS);
      });
    }, RI_TICK_MS);
    return () => window.clearInterval(timer);
  }, [opt.enabled, opt.paused, opt.maxClock, opt.loop, opt.speed]);

  return opt.enabled ? clock : opt.initialClock;
}

const scaleOptionalNumber = (value: number | undefined, ratio: number, digits = 0) => {
  if (value === undefined) return undefined;
  const scaled = value * ratio;
  return digits === 0 ? Math.round(scaled) : Number(scaled.toFixed(digits));
};

function projectLeafSpan(span: RunSpan, clock: number): RunSpan | null {
  if (clock < span.start) return null;
  if (span.end === undefined || clock >= span.end) return span;
  const ratio = Math.min(
    1,
    Math.max(0.08, (clock - span.start) / Math.max(1, span.end - span.start)),
  );
  return {
    ...span,
    status: "running",
    end: undefined,
    tokensIn: scaleOptionalNumber(span.tokensIn, ratio, 0),
    tokensOut: scaleOptionalNumber(span.tokensOut, ratio, 0),
    cost: scaleOptionalNumber(span.cost, ratio, 4),
  };
}

const resolveAgentProjectedStatus = (
  span: RunSpan,
  stillOpen: boolean,
  anyChildRunning: boolean,
): RunSpanStatus => {
  if (stillOpen || anyChildRunning) return "running";
  return span.status === "running" ? "done" : span.status;
};

export function projectRunSpanAtClock(
  span: RunSpan,
  clock: number,
  maxClock: number,
): RunSpan | null {
  if (clock < span.start) return null;
  if (span.kind !== "agent") return projectLeafSpan(span, clock);

  const projectedKids: RunSpan[] = [];
  for (const child of span.children ?? []) {
    const next = projectRunSpanAtClock(child, clock, maxClock);
    if (next) projectedKids.push(next);
  }
  const anyChildRunning = projectedKids.some((c) => c.status === "running");
  const stillOpen = span.end !== undefined ? clock < span.end : clock < maxClock || anyChildRunning;

  return {
    ...span,
    status: resolveAgentProjectedStatus(span, stillOpen, anyChildRunning),
    end: stillOpen ? undefined : (span.end ?? maxClock),
    children: projectedKids,
  };
}
