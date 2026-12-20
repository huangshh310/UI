import type { RunTransitLabels } from "./run-transit.types.js";

export const DEFAULT_RUN_TRANSIT_LABELS: RunTransitLabels = {
  title: "迁移任务",
  action: "查看",
  eta: "ETA",
  done: "DONE",
  failed: "FAILED",
  paused: "PAUSED",
  route: (agent, from, to) => `${agent}：${from} 至 ${to}`,
  runningAria: (route, pct, eta) => `${route}，进度 ${pct}%，预计剩余 ${eta}`,
  doneAria: (route, took) => `${route}，已完成，耗时 ${took}`,
  failedAria: (route, pct) => `${route}，迁移失败，进度 ${pct}%`,
  pausedAria: (route, pct) => `${route}，已暂停，进度 ${pct}%`,
};

export function clampProgress(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

/** 默认时长格式：不足 1 小时为 "10M 06S"，否则为 "1H 05M" */
export function formatTransitDuration(ms?: number) {
  if (ms === undefined || !Number.isFinite(ms)) return "0M 00S";
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hours > 0) return `${hours}H ${String(mins).padStart(2, "0")}M`;
  return `${mins}M ${String(secs).padStart(2, "0")}S`;
}
