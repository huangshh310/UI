/**
 * VoiceSession 的默认文案、格式化与延迟推导。
 */
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  VoiceLatencyBreakdown,
  VoiceLatencyStage,
  VoiceLevelSample,
  VoiceSessionLabels,
  VoiceTurn,
} from "./voice-session.types.js";

export const DEFAULT_VOICE_SESSION_LABELS: VoiceSessionLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无会话",
  connecting: "连接中",
  listening: "聆听中",
  thinking: "思考中",
  speaking: "回复中",
  ended: "已结束",
  paused: "已暂停",
  person: "你",
  turnIndex: (index) => `第 ${index} 轮`,
  turnCount: (count) => `${count} 轮对话`,
  transcript: "语音字幕记录",
  interrupted: "已打断",
  settings: "语音会话设置",
  pause: "暂停",
  resume: "继续",
  bargeIn: "插话",
  endpoint: "端点检测",
  transcribe: "语音转写",
  model: "模型推理",
  voice: "语音合成",
  network: "网络传输",
  endToEnd: (value) => `${value} 端到端`,
  overBudget: (value) => `超出预算 ${value}`,
  underBudget: (value) => `低于预算 ${value}`,
  p50: (value) => `P50 ${value}`,
};

export const formatVoiceLatency = (ms: number): string => `${Math.round(ms)} ms`;

const padTwo = (n: number) => String(n).padStart(2, "0");

/** 默认会话时长格式：mm:ss，超过一小时为 h:mm:ss */
export function formatVoiceDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const body = `${padTwo(m)}:${padTwo(total % 60)}`;
  return h > 0 ? `${h}:${body}` : body;
}

/** 未提供电平采样时的平坦占位轨道（不伪造音频波形） */
export const FLAT_LEVELS: readonly VoiceLevelSample[] = Array.from({ length: 42 }, () => ({
  person: 0,
  agent: 0,
}));

export interface LatencySegmentItem {
  key: VoiceLatencyStage;
  label: string;
  ms: number;
  barClass: string;
  dotClass: string;
}

const LATENCY_META: readonly Omit<LatencySegmentItem, "ms" | "label">[] = [
  { key: "endpoint", barClass: "bg-muted-foreground/50", dotClass: "bg-muted-foreground/65" },
  { key: "transcribe", barClass: "bg-context-file", dotClass: "bg-context-file" },
  { key: "model", barClass: "bg-trail", dotClass: "bg-trail-strong" },
  { key: "voice", barClass: "bg-commit-release", dotClass: "bg-commit-release" },
  { key: "network", barClass: "bg-warning", dotClass: "bg-warning" },
];

export function buildLatencySegments(
  labels: VoiceSessionLabels,
  latency?: VoiceLatencyBreakdown,
): LatencySegmentItem[] {
  if (!latency) return [];
  return LATENCY_META.flatMap((meta) => {
    const ms = latency[meta.key] ?? 0;
    return ms > 0 ? [{ ...meta, label: labels[meta.key], ms }] : [];
  });
}

export function computeMedianMs(turns: readonly VoiceTurn[]): number | null {
  const vals = turns
    .map((t) => t.responseMs)
    .filter((v): v is number => typeof v === "number" && v > 0);
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig 编译目标为 ES2022，不含 toSorted 类型声明
  vals.sort((a, b) => a - b);
  if (vals.length === 0) return null;
  const mid = Math.floor(vals.length / 2);
  return vals.length % 2 === 1 ? vals[mid]! : Math.round((vals[mid - 1]! + vals[mid]!) / 2);
}

/** 最近一轮智能体回复的分段延迟与端到端耗时 */
export function resolveLatestLatency(turns: readonly VoiceTurn[], labels: VoiceSessionLabels) {
  let latest: VoiceTurn | undefined;
  for (let i = turns.length - 1; i >= 0; i -= 1) {
    if (turns[i]?.speaker === "agent") {
      latest = turns[i];
      break;
    }
  }
  const segments = buildLatencySegments(labels, latest?.latency);
  const totalMs = latest?.responseMs ?? segments.reduce((sum, item) => sum + item.ms, 0);
  return { segments, totalMs };
}

/** 渲染所需的文案与格式化 */
export interface VoiceView {
  labels: VoiceSessionLabels;
  formatLatency: (ms: number) => string;
  formatDuration: (ms: number) => string;
}
