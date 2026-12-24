import { useEffect, useRef, useState } from "react";
import type {
  MonitorAgentConfig,
  MonitorControlMode,
  MonitorPageRun,
  MonitorStageFrame,
} from "./workflow-monitor.types.js";

const TICK_MS = 100;
const HOLD_DONE_MS = 1_800;

export interface WmLiveClockOptions {
  enabled: boolean;
  paused: boolean;
  from: number;
  to: number;
  initialNow: number;
  loop: boolean;
  speed: number;
}

export function useWorkflowLiveClock(opt: WmLiveClockOptions): number {
  const [clock, setClock] = useState<number>(opt.initialNow);
  const holdRef = useRef(0);

  useEffect(() => {
    if (!opt.enabled || opt.paused) return;
    const step = Math.max(20, Math.round(TICK_MS * opt.speed));
    const timer = window.setInterval(() => {
      setClock((prev) => {
        const cur = prev < opt.from || prev > opt.to ? opt.initialNow : prev;
        if (cur < opt.to) return Math.min(opt.to, cur + step);
        if (!opt.loop) return opt.to;
        holdRef.current += TICK_MS;
        if (holdRef.current < HOLD_DONE_MS) return opt.to;
        holdRef.current = 0;
        return opt.from;
      });
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [opt.enabled, opt.paused, opt.from, opt.to, opt.initialNow, opt.loop, opt.speed]);

  return opt.enabled ? clock : opt.initialNow;
}

export function resolveWmFrameAtClock(
  frames: readonly MonitorStageFrame[] | undefined,
  clock: number,
): MonitorStageFrame | undefined {
  if (!frames || frames.length === 0) return undefined;
  let picked = frames[0];
  for (const frame of frames) {
    if (frame.at <= clock) picked = frame;
  }
  return picked;
}

export function projectWmRunsAtClock(
  runs: readonly MonitorPageRun[],
  clock: number,
): MonitorPageRun[] {
  const out: MonitorPageRun[] = [];
  for (const run of runs) {
    if (run.start > clock) continue;
    const inFlight = clock < run.end;
    const nextStatus = inFlight ? "working" : run.status === "working" ? "done" : run.status;
    out.push({
      ...run,
      end: Math.min(run.end, Math.max(run.start + 120, clock)),
      status: nextStatus,
      phases: run.phases.filter((ph) => ph.start <= clock),
    });
  }
  return out;
}

export function computeWmMaxRunEnd(runs: readonly MonitorPageRun[], fallback: number): number {
  let maxEnd = fallback;
  for (const run of runs) {
    if (run.end > maxEnd) maxEnd = run.end;
  }
  return maxEnd;
}

export function projectWmAgentAtClock(
  agent: MonitorAgentConfig | undefined,
  frames: readonly MonitorStageFrame[] | undefined,
  clock: number,
): MonitorAgentConfig | undefined {
  if (!agent) return undefined;
  const frame = resolveWmFrameAtClock(frames, clock);
  if (!frame) return agent;
  return {
    ...agent,
    url: frame.url ?? agent.url,
    cursor: frame.cursor ?? agent.cursor,
    page: frame.page ?? agent.page,
  };
}

export function resolveWmLiveControl(
  control: MonitorControlMode,
  runs: readonly MonitorPageRun[],
  clock: number,
  isLive: boolean,
): MonitorControlMode {
  if (!isLive || control === "you") return control;
  const maxEnd = computeWmMaxRunEnd(runs, clock);
  return clock >= maxEnd && runs.length > 0 ? "done" : "working";
}
