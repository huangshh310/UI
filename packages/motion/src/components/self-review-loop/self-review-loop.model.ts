/**
 * SelfReviewLoop 的默认文案、状态汇总与配置解析。
 */
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  SelfReviewLoopBaseProps,
  SelfReviewLoopItem,
  SelfReviewLoopLabels,
} from "./self-review-loop.types.js";

export const DEFAULT_SELF_REVIEW_LOOP_LABELS: SelfReviewLoopLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无迭代轮次",
  title: "自检闭环",
  writer: "起草代理",
  critic: "评审代理",
  roundList: "迭代轮次",
  statusPassed: (round) => `第 ${round} 轮通过`,
  statusExhausted: (maxRounds) => `已达上限 ${maxRounds} 轮`,
  statusWriting: (round) => `第 ${round} 轮 · 起草中`,
  statusReviewing: (round) => `第 ${round} 轮 · 评审中`,
  statusDone: (rounds) => `已完成 ${rounds} 轮`,
  roundWriting: (round) => `正在起草第 ${round} 稿…`,
  roundReviewing: (round) => `正在评审第 ${round} 稿…`,
  passed: "已通过",
  threshold: (value) => `阈值 ${value}`,
};

/** 默认数值格式：最多保留 1 位小数 */
export const formatReviewScore = (value: number) => String(Number(value.toFixed(1)));

function findLastScored(rounds: readonly SelfReviewLoopItem[]): SelfReviewLoopItem | undefined {
  for (let i = rounds.length - 1; i >= 0; i -= 1) {
    const item = rounds[i];
    if (item && typeof item.score === "number") return item;
  }
  return undefined;
}

function formatStatusText(
  rounds: readonly SelfReviewLoopItem[],
  maxRounds: number,
  flags: { passed: boolean; exhausted: boolean },
  labels: SelfReviewLoopLabels,
): string {
  const count = rounds.length;
  const phase = rounds.at(-1)?.phase ?? "done";
  if (flags.passed) return labels.statusPassed(count);
  if (flags.exhausted) return labels.statusExhausted(maxRounds);
  if (phase === "writing") return labels.statusWriting(count);
  if (phase === "reviewing") return labels.statusReviewing(count);
  return labels.statusDone(count);
}

export function resolveStatusSummary(
  rounds: readonly SelfReviewLoopItem[],
  threshold: number,
  maxRounds: number,
  labels: SelfReviewLoopLabels,
) {
  const latestScore = findLastScored(rounds)?.score ?? null;
  const passed = latestScore !== null && latestScore >= threshold;
  const activePhase = rounds.at(-1)?.phase ?? "done";
  const exhausted = !passed && rounds.length >= maxRounds && activePhase === "done";
  return {
    latestScore,
    passed,
    exhausted,
    text: formatStatusText(rounds, maxRounds, { passed, exhausted }, labels),
  };
}

export function formatRoundBody(
  round: SelfReviewLoopItem,
  index: number,
  labels: SelfReviewLoopLabels,
): string {
  const phase = round.phase ?? "done";
  if (phase === "writing") return labels.roundWriting(index + 1);
  if (phase === "reviewing") return labels.roundReviewing(index + 1);
  return round.critique ?? round.draft;
}

export interface ReviewView {
  threshold: number;
  maxRounds: number;
  writerName: string;
  criticName: string;
  writerColor: string;
  criticColor: string;
  labels: SelfReviewLoopLabels;
  format: (value: number) => string;
}

function resolveActor(
  actor: SelfReviewLoopBaseProps["writer"],
  fallbackName: string,
  fallbackColor: string,
) {
  return {
    name: actor?.name ?? fallbackName,
    color: actor?.color ?? fallbackColor,
  };
}

export function resolveReviewConfig(
  props: SelfReviewLoopBaseProps,
  labels: SelfReviewLoopLabels,
): ReviewView {
  const writer = resolveActor(props.writer, labels.writer, "var(--ui-trail-strong)");
  const critic = resolveActor(props.critic, labels.critic, "var(--ui-context-file)");
  return {
    threshold: props.threshold ?? 85,
    maxRounds: Math.max(1, Math.min(12, props.maxRounds ?? 5)),
    writerName: writer.name,
    criticName: critic.name,
    writerColor: writer.color,
    criticColor: critic.color,
    labels,
    format: props.formatValue ?? formatReviewScore,
  };
}
