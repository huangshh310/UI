/**
 * ToolCallsNetwork 的默认文案与渲染视图。
 */
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { ToolCallsNetworkLabels } from "./tool-calls-network.types.js";

export const DEFAULT_TOOL_CALLS_NETWORK_LABELS: ToolCallsNetworkLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无调用记录",
  live: "实时",
  filterLegend: "按类型筛选调用",
  filterAll: "全部",
  filterLlm: "LLM",
  filterTool: "工具",
  filterErrors: "错误",
  filterRetries: "重试",
  searchLabel: "筛选调用",
  searchPlaceholder: "筛选调用名称或智能体…",
  columnName: "名称",
  columnSize: "大小",
  columnDuration: "耗时",
  columnWaterfall: "瀑布流",
  listLabel: "工具调用列表",
  noMatch: "没有匹配的调用记录。",
  callCount: (count) => `${count} 次调用`,
  failedCount: (count) => `${count} 失败`,
  tokens: (value) => `${value} tokens`,
  totalSpan: (value) => `总跨度 ${value}`,
  kindLlm: "模型调用",
  kindTool: "工具调用",
  statusQueued: "排队中",
  statusRunning: "运行中",
  statusDone: "完成",
  statusFailed: "失败",
  closeDetail: "关闭详情",
  tabRequest: "请求",
  tabResponse: "响应",
  tabTiming: "耗时",
  tabRetries: (count) => `重试 (${count})`,
  copyPayload: "复制载荷",
  noPayload: "无数据",
  phaseQueued: "排队等待",
  phaseWaiting: "首字节等待",
  totalDuration: "总耗时",
  noRetries: "该调用未发生重试。",
  retryAttempt: (index, code, error) =>
    [`第 ${index} 次重试`, code, error].filter(Boolean).join(" · "),
  retryCall: "重新发起",
};

/** 渲染所需的文案与耗时格式化 */
export interface NetworkView {
  labels: ToolCallsNetworkLabels;
  format: (ms: number) => string;
}
