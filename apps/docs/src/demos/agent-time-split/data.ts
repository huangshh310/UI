import type { AgentTimeSplitData, TimeSlice } from "@matt-ui/ui";

export const WEEKLY_LABELS = ["执行任务", "工具调用", "等待确认", "空闲"] as const;

export const WEEKLY_BASE_MINUTES = [1468, 372, 641, 219] as const;

export const COMPACT_SLICES: TimeSlice[] = [
  { id: "run", label: "执行", ms: 343_000, color: "var(--ui-success)" },
  { id: "tools", label: "调用", ms: 88_000, color: "var(--ui-info)" },
  { id: "retry", label: "重试", ms: 2_000, color: "var(--ui-warning)" },
];

export const SAMPLE_SLICES: TimeSlice[] = [
  { id: "work", label: "执行任务", ms: 88_080_000 },
  { id: "tools", label: "工具调用", ms: 22_320_000 },
  { id: "wait", label: "等待确认", ms: 38_460_000 },
  { id: "idle", label: "空闲", ms: 13_140_000 },
];

/** 模拟后端遥测接口返回的原始结构 */
export interface TelemetryResponse {
  agent: string;
  buckets: { phase: string; displayName: string; durationSeconds: number }[];
}

export const TELEMETRY_RESPONSE: TelemetryResponse = {
  agent: "release-bot",
  buckets: [
    { phase: "plan", displayName: "Planning", durationSeconds: 420 },
    { phase: "exec", displayName: "Tool calls", durationSeconds: 295 },
    { phase: "review", displayName: "Human review", durationSeconds: 185 },
    { phase: "idle", displayName: "Idle", durationSeconds: 60 },
  ],
};

export const toTimeSlices = (res: TelemetryResponse): AgentTimeSplitData =>
  res.buckets.map((bucket) => ({
    id: bucket.phase,
    label: bucket.displayName,
    ms: bucket.durationSeconds * 1000,
  }));
