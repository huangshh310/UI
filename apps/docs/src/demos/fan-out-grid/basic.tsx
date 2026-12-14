"use client";

/**
 * 示例：一次面向 240 条线索的 enrichment 运行。
 * 16 个 worker 并发处理，格子随时间填充；点击状态计数可筛选，
 * 失败任务可通过 Retry failed 重试并经历 retrying / running / done。
 */
import { FanoutGrid, type FanoutTask } from "@matt-ui/ui";
import { useEffect, useState } from "react";

const TOTAL = 240;
const WORKERS = 16;
const WAVE_MS = 760;
const TICK_MS = 350;
const INITIAL_ELAPSED = 900;
const RESTART_AT = 14500;
const PREFIXES = [
  "northwind",
  "maplewind",
  "cedarstack",
  "atlasworks",
  "quartzworks",
  "lumenwind",
  "pixelwind",
  "nimbuswind",
  "summitware",
  "bluewind",
  "cobaltworks",
  "harborlight",
  "ironwood",
  "juniperly",
  "kestrelpath",
  "lakeshore",
  "mistralio",
  "oakline",
  "pinecrest",
  "quarryhill",
  "redwood",
  "silverpeak",
  "timberline",
  "westward",
];
const SUFFIXES = ["io", "com", "co", "ai", "app", "dev", "hq", "net", "org", "cloud"];
const RESULTS = [
  "Series B · 214 people · CTO found",
  "Public · 3,400 people · VP Eng found",
  "Seed · 18 people · Founder found",
  "Series A · 96 people · Head of Ops found",
];
const INITIAL_STATE = { elapsed: INITIAL_ELAPSED, retried: {} as Record<string, number> };

interface LeadTimeline {
  start: number;
  normalEnd: number;
  kind: "normal" | "flaky" | "failed";
}

interface LeadCommon {
  id: string;
  label: string;
  worker: string;
}

const labelOf = (i: number) =>
  `${PREFIXES[i % PREFIXES.length]}.${SUFFIXES[Math.floor(i / PREFIXES.length)]}`;
const workerOf = (i: number) => `Researcher ${(i % WORKERS) + 1}`;
const baseCostOf = (i: number) => 0.002 + (i % 6) * 0.0012;
const resultOf = (i: number) => RESULTS[i % RESULTS.length]!;
const runningCost = (base: number, fraction: number) =>
  base * Math.max(0.08, Math.min(1, fraction));

const timelineOf = (i: number): LeadTimeline => {
  const wave = Math.floor(i / WORKERS);
  const start = wave * WAVE_MS + (i % 3) * 35;
  const normalEnd = start + 420 + (i % 5) * 95;
  const kind = i % 43 === 5 ? "failed" : i % 23 === 14 ? "flaky" : "normal";
  return { start, normalEnd, kind };
};

const normalTask = (i: number, line: LeadTimeline, elapsed: number): FanoutTask => {
  const base = baseCostOf(i);
  const common = { id: `lead-${i + 1}`, label: labelOf(i), worker: workerOf(i), attempts: 1 };
  if (elapsed < line.start) return { ...common, status: "queued" };
  if (elapsed < line.normalEnd) {
    const fraction = (elapsed - line.start) / (line.normalEnd - line.start);
    return { ...common, status: "running", start: line.start, cost: runningCost(base, fraction) };
  }
  return {
    ...common,
    status: "done",
    start: line.start,
    end: line.normalEnd,
    cost: base,
    result: resultOf(i),
  };
};

const flakyTask = (i: number, line: LeadTimeline, elapsed: number): FanoutTask => {
  const base = baseCostOf(i);
  const common = { id: `lead-${i + 1}`, label: labelOf(i), worker: workerOf(i) };
  if (elapsed < line.start) return { ...common, status: "queued", attempts: 1 };
  if (elapsed < line.normalEnd) {
    const fraction = (elapsed - line.start) / (line.normalEnd - line.start);
    return {
      ...common,
      status: "running",
      attempts: 1,
      start: line.start,
      cost: runningCost(base, fraction),
    };
  }
  if (elapsed < line.normalEnd + 620) {
    return {
      ...common,
      status: "retrying",
      attempts: 2,
      start: line.start,
      cost: base,
      error: "Rate limited by the enrichment API (429)",
    };
  }
  return {
    ...common,
    status: "done",
    attempts: 2,
    start: line.start,
    end: line.normalEnd + 620,
    cost: base + 0.0012,
    result: resultOf(i),
  };
};

const retriedFailedTask = (
  i: number,
  line: LeadTimeline,
  elapsed: number,
  retryAt: number,
  base: number,
  common: LeadCommon,
): FanoutTask => {
  if (elapsed < retryAt + 520) {
    return { ...common, status: "retrying", attempts: 3, start: line.start, cost: base };
  }
  if (elapsed < retryAt + 980) {
    const fraction = (elapsed - retryAt) / 460;
    return {
      ...common,
      status: "running",
      attempts: 3,
      start: retryAt,
      cost: runningCost(base, fraction),
    };
  }
  return {
    ...common,
    status: "done",
    attempts: 3,
    start: retryAt,
    end: retryAt + 980,
    cost: base + 0.0024,
    result: resultOf(i),
  };
};

const failedTask = (
  i: number,
  line: LeadTimeline,
  elapsed: number,
  retryAt: number | undefined,
): FanoutTask => {
  const base = baseCostOf(i);
  const common = { id: `lead-${i + 1}`, label: labelOf(i), worker: workerOf(i) };
  if (elapsed < line.start) return { ...common, status: "queued", attempts: 2 };
  if (retryAt !== undefined) {
    return retriedFailedTask(i, line, elapsed, retryAt, base, common);
  }
  if (elapsed < line.normalEnd) {
    const fraction = (elapsed - line.start) / (line.normalEnd - line.start);
    return {
      ...common,
      status: "running",
      attempts: 2,
      start: line.start,
      cost: runningCost(base, fraction),
    };
  }
  return {
    ...common,
    status: "failed",
    attempts: 2,
    start: line.start,
    end: line.normalEnd,
    cost: base,
    error: "Timed out after 30s",
  };
};

const buildTasks = (elapsed: number, retried: Record<string, number>): FanoutTask[] =>
  Array.from({ length: TOTAL }, (_, i) => {
    const line = timelineOf(i);
    if (line.kind === "failed") return failedTask(i, line, elapsed, retried[`lead-${i + 1}`]);
    if (line.kind === "flaky") return flakyTask(i, line, elapsed);
    return normalTask(i, line, elapsed);
  });

export function FanoutGridBasic() {
  const [state, setState] = useState(INITIAL_STATE);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setState((current) => {
        const next = current.elapsed + TICK_MS;
        return next > RESTART_AT ? INITIAL_STATE : { ...current, elapsed: next };
      });
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, []);
  const tasks = buildTasks(state.elapsed, state.retried);
  const retry = (ids: string[]) =>
    setState((current) => {
      const retried = { ...current.retried };
      const instant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      for (const id of ids) retried[id] = current.elapsed - (instant ? 980 : 0);
      return { ...current, retried };
    });
  return (
    <div className="mx-auto w-full max-w-[792px]">
      <FanoutGrid
        tasks={tasks}
        job="Enrich 240 leads"
        workers={WORKERS}
        now={state.elapsed}
        onRetry={retry}
      />
    </div>
  );
}
