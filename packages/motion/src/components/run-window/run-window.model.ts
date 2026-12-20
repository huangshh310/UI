import type { RunWindowLabels } from "./run-window.types.js";

export type WindowPhase = "upcoming" | "active" | "done";

export const DEFAULT_RUN_WINDOW_LABELS: RunWindowLabels = {
  title: "运行窗口",
  task: "任务窗口",
  action: "查看",
  startsIn: (span) => `距开始 ${span}`,
  remaining: (span) => `运行中 · 剩余 ${span}`,
  done: "已完成",
  adjustStart: (time) => `调整开始时间，当前 ${time}`,
  adjustEnd: (time) => `调整结束时间，当前 ${time}`,
  windowRange: (start, end) => `，运行窗口 ${start} 至 ${end}`,
};

/** 各部件共享的展示配置 */
export interface WindowView {
  labels: RunWindowLabels;
  formatTime: (minutes: number) => string;
  formatSpan: (minutes: number) => string;
}

export function formatMinutes(totalMin: number): string {
  const wrapped = ((Math.round(totalMin) % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function formatSpan(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h === 0) return `${m} 分钟`;
  if (m === 0) return `${h} 小时`;
  return `${h} 小时 ${String(m).padStart(2, "0")} 分`;
}

export function snapMinutes(value: number, step: number): number {
  const s = Math.max(1, step);
  return Math.round(value / s) * s;
}

export function clampWindow(
  range: readonly [number, number],
  rawStart: number,
  rawEnd: number,
  step: number,
): [number, number] {
  const [min, max] = range;
  const minLen = Math.min(max - min, Math.max(1, step) * 2);
  let s = Math.max(min, Math.min(max - minLen, snapMinutes(rawStart, step)));
  let e = Math.max(s + minLen, Math.min(max, snapMinutes(rawEnd, step)));
  if (e - s < minLen) s = Math.max(min, e - minLen);
  return [s, e];
}

export function shiftWindow(
  range: readonly [number, number],
  start: number,
  end: number,
  delta: number,
  step: number,
): [number, number] {
  const [min, max] = range;
  const len = end - start;
  const nextStart = Math.max(min, Math.min(max - len, snapMinutes(start + delta, step)));
  return [nextStart, nextStart + len];
}

export function buildRulerTicks(range: readonly [number, number]): number[] {
  const [min, max] = range;
  const span = Math.max(1, max - min);
  const cadence = span <= 240 ? 15 : span <= 720 ? 60 : 180;
  const first = Math.ceil(min / cadence) * cadence;
  const out: number[] = [];
  for (let t = first; t <= max; t += cadence) out.push(t);
  return out;
}

export function resolvePhase(now: number, start: number, end: number): WindowPhase {
  if (now < start) return "upcoming";
  if (now <= end) return "active";
  return "done";
}

export function markSeed(id: string): number {
  let seed = 0;
  for (let i = 0; i < id.length; i++) seed = Math.imul(31, seed) + id.charCodeAt(i);
  return seed;
}
