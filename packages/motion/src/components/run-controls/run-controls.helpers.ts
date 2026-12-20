import type { RunControlsLabels, RunStatus, RunSteer } from "./run-controls.types.js";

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

export const DEFAULT_RUN_CONTROLS_LABELS: RunControlsLabels = {
  modeGroup: "运行模式",
  chat: "对话",
  act: "执行",
  permissionGroup: "代理权限级别",
  permissionCurrent: (label) => `权限：${label}`,
  permissionAsk: "每次确认",
  permissionAskDesc: "执行每项改动前先询问",
  permissionEdits: "自动编辑",
  permissionEditsDesc: "自动修改文件，其余操作仍询问",
  permissionFull: "完全权限",
  permissionFullDesc: "直接运行命令与改动，无需确认",
  contextUsage: (pct) => `上下文窗口已占用 ${pct}%`,
  queueList: "待发队列",
  queueNext: "下一条",
  unqueue: (text) => `从队列移除「${text}」`,
  queue: "排队",
  steer: "纠偏",
  stop: "停止运行 (Esc)",
  send: "发送消息 (Enter)",
  inputRunning: "纠偏或排队消息",
  inputIdle: "发送消息",
  placeholderRunning: "立即纠偏，或按 Alt+Enter 加入排队…",
  placeholderIdle: "输入指令交给代理执行…",
  hintRunning:
    "按 Enter 立即纠偏，按 Alt+Enter 加入待发队列，按 Shift+Enter 换行，按 Esc 停止运行。",
  hintIdle: "按 Enter 发送消息，按 Shift+Enter 换行。",
  copy: "复制",
  copied: "已复制",
  resume: "继续",
  retry: "重试",
  dismiss: "清除",
  escStop: "停止运行",
  stoppedSummary: (count) => `已停止 · 共 ${count} 词`,
  errorSummary: (count) => `运行中断 · 已输出 ${count} 词`,
  doneTook: (elapsed) => `完成 · 耗时 ${elapsed}`,
  done: "已完成",
  thinking: "思考中",
  streaming: "输出中",
  stopped: "已停止",
  failed: "运行出错",
  queueAnnounce: (status, count) => `${status}，队列中有 ${count} 条待发消息`,
  idleHint: (agentName) => `向 ${agentName ?? "代理"} 提问 — 执行途中可随时纠偏、排队或停止。`,
};

export function statusLabelText(
  status: RunStatus,
  hasAnswer: boolean,
  labels: RunControlsLabels,
): string {
  if (status === "running") return hasAnswer ? labels.streaming : labels.thinking;
  if (status === "stopped") return labels.stopped;
  if (status === "error") return labels.failed;
  if (status === "done") return labels.done;
  return "";
}

export function liveStatusMessage(
  status: RunStatus,
  hasAnswer: boolean,
  queueLen: number,
  labels: RunControlsLabels,
): string {
  const base = statusLabelText(status, hasAnswer, labels);
  if (!base && queueLen === 0) return "";
  return queueLen > 0 ? labels.queueAnnounce(base, queueLen) : base;
}
