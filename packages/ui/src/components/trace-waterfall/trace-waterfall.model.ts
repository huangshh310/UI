/**
 * TraceWaterfall 的默认文案与各部件共享的展示配置。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { TraceWaterfallLabels } from "./trace-waterfall.types.js";

export const DEFAULT_TRACE_WATERFALL_LABELS: TraceWaterfallLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无追踪数据",
  title: "运行追踪",
  spanCount: (count) => `${count} 跨度`,
  live: "实时",
  agent: "代理",
  llm: "LLM",
  tool: "工具",
  running: "运行中",
  done: "已完成",
  failed: "失败",
  statDuration: "耗时",
  statCost: "成本",
  statTokens: "Token",
  statLlmCalls: "LLM 调用",
  statToolCalls: "工具调用",
  statErrors: "错误",
  axisSpan: "跨度",
  axisCost: "费用",
  slowest: "最慢",
  noCost: "—",
  expandChildren: (name) => `展开子调用 ${name}`,
  collapseChildren: (name) => `收起子调用 ${name}`,
  detailModel: "模型",
  detailCost: "成本",
  detailTokens: "Token",
  detailNote: "说明",
  tokensInOut: (tokensIn, tokensOut) => `${tokensIn} 入 / ${tokensOut} 出`,
  input: "input",
  output: "output",
};

/** 各部件共享的展示配置：文案与格式化 */
export interface TraceView {
  labels: TraceWaterfallLabels;
  formatCost: (cost: number) => string;
  formatDuration: (ms: number) => string;
}
