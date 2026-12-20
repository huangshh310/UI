/**
 * CostWaterfall 的数据聚合、默认格式化与默认文案。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  CostMode,
  CostStep,
  CostStepKind,
  CostWaterfallLabels,
  CostWaterfallRunStatus,
} from "./cost-waterfall.types.js";

export const DEFAULT_COST_WATERFALL_LABELS: CostWaterfallLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无执行步骤",
  title: "运行开销",
  measureAria: "计量维度",
  modeCost: "费用",
  modeTokens: "Tokens",
  runRunning: "运行中",
  runDone: "已完成",
  runFailed: "失败",
  totalCost: "总费用",
  totalTokens: "总 Tokens",
  tokensBreakdown: (input, output) => `输入 ${input} · 输出 ${output}`,
  mostExpensive: "最高开销",
  colStep: "步骤",
  colIn: "输入",
  colOut: "输出",
  colCost: "费用",
  colTokens: "Tokens",
  colTime: "耗时",
  topBadge: "最高",
  kindLlm: "模型",
  kindTool: "工具",
  kindAgent: "智能体",
  detailLlmInput: "提示词",
  detailLlmOutput: "回复",
  detailToolInput: "输入",
  detailToolOutput: "输出",
  detailAgentInput: "任务",
  detailAgentOutput: "结果",
  rowSummary: (kind, status, cost, tokens) => `${kind}，${status}，${cost}，${tokens} tokens`,
  emptyValue: "–",
};

/** 默认费用格式：不写死地区，小额保留 3 位小数，常规保留 2 位小数 */
export const formatWaterfallAmount = (amount: number): string => {
  const digits = amount !== 0 && Math.abs(amount) < 0.01 ? 3 : 2;
  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount);
};

export function tokenCount(value: number): string {
  if (value < 1000) return String(Math.round(value));
  const divisor = value >= 1_000_000 ? 1_000_000 : 1000;
  return `${(value / divisor).toFixed(value >= 100 * divisor ? 0 : 1)}${divisor === 1000 ? "k" : "M"}`;
}

export const elapsedTime = (ms: number): string => {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  return `${Math.floor(ms / 60000)}m ${Math.floor(ms / 1000) % 60}s`;
};

export const resolveRunStatusLabel = (
  status: CostWaterfallRunStatus,
  labels: CostWaterfallLabels,
): string => {
  if (status === "running") return labels.runRunning;
  if (status === "failed") return labels.runFailed;
  return labels.runDone;
};

export const resolveKindLabel = (kind: CostStepKind, labels: CostWaterfallLabels): string => {
  if (kind === "llm") return labels.kindLlm;
  if (kind === "tool") return labels.kindTool;
  return labels.kindAgent;
};

export const resolveDetailLabels = (
  kind: CostStepKind,
  labels: CostWaterfallLabels,
): readonly [string, string] => {
  if (kind === "llm") return [labels.detailLlmInput, labels.detailLlmOutput];
  if (kind === "tool") return [labels.detailToolInput, labels.detailToolOutput];
  return [labels.detailAgentInput, labels.detailAgentOutput];
};

export interface WaterfallRow {
  step: CostStep;
  parent?: WaterfallRow;
  depth: number;
  cost: number;
  input: number;
  output: number;
  start: number;
  end: number;
  folded: boolean;
  descendants: number;
}

function costScale(min: number, max: number) {
  const span = max - min || 1;
  const power = 10 ** Math.floor(Math.log10(span / 3));
  const interval = ([1, 2, 5, 10].find((n) => n * power >= span / 3) ?? 10) * power;
  const ticks: number[] = [];
  for (
    let i = Math.ceil(min / interval);
    i * interval <= max && i * interval < min + span * 0.92;
    i++
  ) {
    ticks.push(i * interval);
  }
  return { min, span, ticks };
}

function startRow(
  step: CostStep,
  parent: WaterfallRow | undefined,
  start: number,
  folded: boolean,
): WaterfallRow {
  return {
    step,
    parent,
    depth: parent ? parent.depth + 1 : 1,
    cost: 0,
    input: 0,
    output: 0,
    start,
    end: start,
    folded,
    descendants: 0,
  };
}

export function costModel(steps: CostStep[], mode: CostMode, collapsed: string[]) {
  const hidden = new Set(collapsed);
  const rows: WaterfallRow[] = [];
  let cost = 0;
  let input = 0;
  let output = 0;
  let min = 0;
  let max = 0;
  let count = 0;
  let top: WaterfallRow | undefined;
  let running = false;
  let failed = false;
  const position = () => (mode === "cost" ? cost : input + output);

  function add(row: WaterfallRow) {
    const { step } = row;
    if ((step.cost ?? 0) > (top?.step.cost ?? 0)) top = row;
    running ||= step.status === "running";
    failed ||= step.status === "failed";

    cost += step.cost ?? 0;
    input += step.tokensIn ?? 0;
    output += step.tokensOut ?? 0;
    min = Math.min(min, position());
    max = Math.max(max, position());
  }

  // 以深度优先遍历的起止差累计子树，折叠只影响可见行，不改变横轴。
  function walk(list: CostStep[], parent?: WaterfallRow, visible = true) {
    for (const step of list) {
      const row = startRow(step, parent, position(), hidden.has(step.id));
      if (visible) rows.push(row);
      const before = ++count;
      const initialCost = cost;
      const initialInput = input;
      const initialOutput = output;

      add(row);
      if (step.children?.length) walk(step.children, row, visible && !row.folded);
      row.end = position();
      row.cost = cost - initialCost;
      row.input = input - initialInput;
      row.output = output - initialOutput;
      row.descendants = count - before;
    }
  }

  walk(steps);
  const runStatus: CostWaterfallRunStatus = running ? "running" : failed ? "failed" : "done";
  return { rows, top, cost, input, output, runStatus, ...costScale(min, max) };
}
