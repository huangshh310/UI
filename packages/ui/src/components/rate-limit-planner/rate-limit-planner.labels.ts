import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import { formatRateCompact } from "./rate-limit-planner.metrics.js";
import type { RateLimitPlannerLabels } from "./rate-limit-planner.types.js";

const DEFAULT_COST_FORMATTER = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const defaultFormatPlannerValue = (value: number): string => formatRateCompact(value);

export const formatPlannerCost = (amount: number): string => DEFAULT_COST_FORMATTER.format(amount);

export const DEFAULT_RATE_LIMIT_PLANNER_LABELS: RateLimitPlannerLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "限流排期",
  newRunName: "新任务",
  summaryLine: (runCount, totalTokens, baseLimit, unit) =>
    `${runCount} 个任务 · ${totalTokens} tokens · ${baseLimit} ${unit}`,
  costEstimate: (amount, avgUtilizationPct) => ` · 预估 $${amount} · 均值 ${avgUtilizationPct}%`,
  badgeOver: (from, to) => `超出上限 · ${from}–${to}`,
  badgeClose: (peakPct) => `接近上限 · 峰值 ${peakPct}%`,
  badgeOk: (peakPct) => `正常裕度 · 峰值 ${peakPct}%`,
  undo: "撤销",
  spreadOut: "错峰排期",
  poolGroup: "配额池",
  metricGroup: "限流维度",
  dayGroup: "日历视角",
  scaleGroup: "限额倍率模拟",
  weekdays: "工作日",
  weekend: "周末",
  overSrOnly: "超限",
  metricLabels: { tpm: "TPM", rpm: "RPM", concurrency: "并发" },
  metricUnits: { tpm: "tokens/min", rpm: "req/min", concurrency: "路并发" },
  metricShortUnits: { tpm: "/ min", rpm: "rpm", concurrency: "并发" },
  lanesGroup: "已排期任务",
  running: "运行中",
  pinned: "已锁定",
  priorityHighShort: "高",
  priorityLowShort: "低",
  lockRun: (name) => `锁定 ${name}`,
  unlockRun: (name) => `解锁 ${name}`,
  lockTitle: "锁定时间",
  unlockTitle: "取消锁定",
  removeRun: (name) => `移除 ${name}`,
  removeTitle: "移除",
  editRun: (name) => `编辑 ${name}`,
  editTitle: "编辑",
  addRun: "添加任务",
  sliderValueText: (name, start, peak, unit) => `${name}，开始于 ${start}，峰值 ${peak} ${unit}`,
  editorDialogLabel: (name) => `编辑 ${name}`,
  fieldName: "名称",
  fieldStartTime: "开始时间",
  fieldPeakRate: "峰值速率",
  fieldRiseDuration: "爬坡时长",
  fieldHalfLife: "半衰期",
  fieldRpm: "请求速率",
  fieldConcurrency: "并发槽位",
  fieldPool: "配额池",
  fieldPriority: "优先级",
  priorityHigh: "高优先级",
  priorityNormal: "标准",
  priorityLow: "低优先级",
  editorDone: "完成",
  nowFlag: (time) => `现在 ${time}`,
  peakFlag: (value, time) => `峰值 ${value} · ${time}`,
  blackoutShort: "禁排",
  moveTo: (time) => `移至 ${time}`,
  switchPoolTo: (poolLabel) => `转至 ${poolLabel}`,
  verdictEmpty: "点击“添加任务”以规划当日速率负载。",
  verdictActualAligned: "与计划基本一致",
  verdictActualHigher: "高于计划",
  verdictActualLower: "低于计划",
  verdictActualNote: (measured, trend) => `当前实测 ${measured} tokens/min，${trend}。`,
  verdictSuggestion: (name, overTime, actions) =>
    `${name} 在 ${overTime} 超出限流上限，${actions} 可平稳运行。`,
  verdictSuggestionJoin: " 或 ",
  verdictOverFallback: (actualNote, overTime, limit, unit) =>
    `${actualNote}在 ${overTime} 超出 ${limit} ${unit} 上限，可点击“错峰排期”重新分配。`,
  verdictCheckpoint: (actualNote, peakPct, at, label, load, unit) =>
    `${actualNote}全天峰值 ${peakPct}%，${at} ${label}时负载约 ${load} ${unit}。`,
  verdictSafe: (actualNote, peak, unit, peakPct) =>
    `${actualNote}全天峰值 ${peak} ${unit}（占上限 ${peakPct}%），所有任务处于安全裕度内。`,
};

export function mergeRateLimitPlannerLabels(
  labels?: Partial<RateLimitPlannerLabels>,
): RateLimitPlannerLabels {
  if (!labels) return DEFAULT_RATE_LIMIT_PLANNER_LABELS;
  return {
    ...DEFAULT_RATE_LIMIT_PLANNER_LABELS,
    ...labels,
    metricLabels: { ...DEFAULT_RATE_LIMIT_PLANNER_LABELS.metricLabels, ...labels.metricLabels },
    metricUnits: { ...DEFAULT_RATE_LIMIT_PLANNER_LABELS.metricUnits, ...labels.metricUnits },
    metricShortUnits: {
      ...DEFAULT_RATE_LIMIT_PLANNER_LABELS.metricShortUnits,
      ...labels.metricShortUnits,
    },
  };
}
