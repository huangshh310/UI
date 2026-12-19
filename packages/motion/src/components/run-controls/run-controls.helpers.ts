import type { RunStatus, RunSteer } from "./run-controls.types.js";

export interface AnswerSegment {
  kind: "text" | "steer";
  value: string;
  key: string;
}

export function markSeed(id: string): number {
  let seed = 0;
  for (let i = 0; i < id.length; i++) seed = Math.imul(31, seed) + id.charCodeAt(i);
  return seed;
}

export function formatElapsed(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function countUnits(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const seg = new Intl.Segmenter(undefined, { granularity: "word" });
    let count = 0;
    for (const part of seg.segment(trimmed)) {
      if (part.isWordLike) count += 1;
    }
    return count;
  }
  return trimmed.split(/\s+/).length;
}

export function splitAnswerWithSteers(
  answer: string,
  steers: readonly RunSteer[] | undefined,
): AnswerSegment[] {
  if (!steers?.length) return answer ? [{ kind: "text", value: answer, key: "t-0" }] : [];
  // oxlint-disable-next-line unicorn/no-array-sort
  const sorted = [...steers].sort((a, b) => a.at - b.at);
  const segments: AnswerSegment[] = [];
  let cursor = 0;
  sorted.forEach((steer, idx) => {
    const pos = Math.max(cursor, Math.min(answer.length, steer.at));
    if (pos > cursor) {
      segments.push({ kind: "text", value: answer.slice(cursor, pos), key: `t-${idx}` });
    }
    segments.push({ kind: "steer", value: steer.text, key: `s-${idx}` });
    cursor = pos;
  });
  if (cursor < answer.length) {
    segments.push({ kind: "text", value: answer.slice(cursor), key: "t-end" });
  }
  return segments;
}

export function statusLabelText(status: RunStatus, hasAnswer: boolean): string {
  if (status === "running") return hasAnswer ? "输出中" : "思考中";
  if (status === "stopped") return "已停止";
  if (status === "error") return "运行出错";
  if (status === "done") return "已完成";
  return "";
}

export function liveStatusMessage(status: RunStatus, hasAnswer: boolean, queueLen: number): string {
  const base = statusLabelText(status, hasAnswer);
  if (!base && queueLen === 0) return "";
  return queueLen > 0 ? `${base}，队列中有 ${queueLen} 条待发消息` : base;
}
