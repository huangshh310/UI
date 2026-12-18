"use client";

import {
  type PlannedRun,
  type RateLimitBlackoutWindow,
  type RateLimitMetricsConfig,
  RateLimitPlanner,
  type RateLimitPool,
  type RateLimitScheduleSegment,
} from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useState } from "react";

const POOLS: RateLimitPool[] = [
  { id: "anthropic", label: "Anthropic Tier 3", limit: 120_000, buffer: 0.8 },
  { id: "openai", label: "OpenAI Tier 4", limit: 160_000, buffer: 0.8 },
];

const METRICS: RateLimitMetricsConfig = {
  tpm: { limit: 120_000, buffer: 0.8 },
  rpm: { limit: 140, buffer: 0.8 },
  concurrency: { limit: 24, buffer: 0.8 },
};

const LIMIT_SCHEDULE: RateLimitScheduleSegment[] = [
  { from: 360, limit: 120_000 },
  { from: 1260, limit: 160_000 },
];

const BLACKOUT_WINDOWS: RateLimitBlackoutWindow[] = [{ start: 570, end: 660, label: "早高峰禁排" }];

const INITIAL_RUNS: PlannedRun[] = [
  {
    id: "triage",
    name: "客服分诊",
    start: 480,
    peak: 42_000,
    rpm: 65,
    concurrency: 10,
    rise: 25,
    halfLife: 50,
    pool: "anthropic",
    priority: "high",
    days: "daily",
  },
  {
    id: "research",
    name: "线索深研",
    start: 880,
    peak: 82_000,
    rpm: 110,
    concurrency: 16,
    rise: 50,
    halfLife: 80,
    pool: "anthropic",
    priority: "high",
    pinned: true,
    days: "weekdays",
  },
  {
    id: "report",
    name: "日报批生成",
    start: 920,
    peak: 74_000,
    rpm: 95,
    concurrency: 14,
    rise: 35,
    halfLife: 60,
    pool: "anthropic",
    priority: "low",
    window: [780, 1290],
    days: "weekdays",
  },
  {
    id: "weekend-sync",
    name: "周末全量重建",
    start: 780,
    peak: 92_000,
    rpm: 110,
    concurrency: 18,
    rise: 45,
    halfLife: 90,
    pool: "anthropic",
    days: "weekend",
  },
  {
    id: "oai-eval",
    name: "离线评测集",
    start: 720,
    peak: 58_000,
    rpm: 60,
    concurrency: 10,
    rise: 30,
    halfLife: 55,
    pool: "openai",
    days: "daily",
  },
];

export function RateLimitPlannerExtensionsDemo() {
  const [runs, setRuns] = useState<PlannedRun[]>(INITIAL_RUNS);
  const [pool, setPool] = useState("anthropic");
  const [scale, setScale] = useState(1);

  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col gap-3">
      <RateLimitPlanner
        title="多池与多维限流调度台"
        runs={runs}
        onRunsChange={setRuns}
        limit={120_000}
        buffer={0.8}
        startHour={6}
        now={630}
        checkpoint={{ at: 1380, label: "夜间批处理" }}
        pools={POOLS}
        activePool={pool}
        onActivePoolChange={setPool}
        metrics={METRICS}
        limitSchedule={LIMIT_SCHEDULE}
        blackoutWindows={BLACKOUT_WINDOWS}
        pinnable
        showDayToggle
        capacityScales={[1, 1.5, 2]}
        capacityScale={scale}
        onCapacityScaleChange={setScale}
        costPerMillionTokens={3.5}
      />
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          悬停“错峰排期 / 移至 /
          转至”可预演曲线与目标轮廓，支持单步撤销、维度切换、锁钉约束与倍率扩容模拟
        </span>
        <button
          type="button"
          onClick={() => {
            setRuns(INITIAL_RUNS);
            setPool("anthropic");
            setScale(1);
          }}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 text-xs text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3" />
          <span>重置演示</span>
        </button>
      </div>
    </div>
  );
}
