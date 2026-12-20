import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { MapAgent, MapAgentStatus, ToolAccessMapLabels } from "./tool-access-map.types.js";

export const DEFAULT_TOOL_ACCESS_MAP_LABELS: ToolAccessMapLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "工具权限地图",
  summary: (allowed, total, calls) => `${allowed}/${total} 个可用工具 · ${calls} 次调用`,
  selectAgent: "选择智能体",
  statusQueued: "排队中",
  statusRunning: "运行中",
  statusWaiting: "待人工确认",
  statusDone: "已完成",
  statusFailed: "失败",
  toolUnauthorized: "无权限",
  toolUncalled: "尚未调用",
  toolFailed: "最近调用失败",
  toolRunning: "正在调用…",
  toolDuration: (duration) => `最近耗时 ${duration}`,
  callCountBadge: (count) => `${count}×`,
  backToMap: "返回权限地图",
  drawerTitle: (toolName, count) => `${toolName} · ${count} 次调用`,
  noCalls: "该代理尚未调用此工具",
  callIndex: (index) => `调用 #${index}`,
  inputHeading: "输入参数",
  outputHeading: "返回结果",
  editInput: "编辑输入",
  editInputAria: "编辑重放参数",
  replay: "重放调用",
  cancel: "取消",
  callError: (message) => `错误：${message}`,
  waitingOutput: "等待返回结果…",
};

export function defaultFormatDuration(ms: number): string {
  return `${ms}ms`;
}

export function resolveAgentStatusLabel(
  status: MapAgentStatus,
  labels: ToolAccessMapLabels,
): string {
  if (status === "queued") return labels.statusQueued;
  if (status === "running") return labels.statusRunning;
  if (status === "waiting") return labels.statusWaiting;
  if (status === "done") return labels.statusDone;
  return labels.statusFailed;
}

export function countAgentCalls(agent: MapAgent): number {
  return agent.tools.reduce((sum, t) => sum + (t.calls?.length ?? 0), 0);
}
