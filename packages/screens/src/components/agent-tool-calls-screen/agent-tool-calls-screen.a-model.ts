/**
 * AgentToolCallsScreen 纯函数组织图几何布局、载荷格式化、汇总统计与受控状态 Hook。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AgentToolCallStatus,
  AgentToolCallsData,
  AgentToolCallsLabels,
  AgentToolCallsScreenBaseProps,
  AgentToolNode,
  AgentToolNodeStatus,
  AgentToolPayload,
} from "./agent-tool-calls-screen.types.js";

export const TOOL_AGENT_WIDTH = 280;
export const TOOL_AGENT_HEIGHT = 76;
export const TOOL_NODE_WIDTH = 216;
export const TOOL_NODE_HEIGHT = 142;

export const DEFAULT_AGENT_TOOL_CALLS_LABELS: AgentToolCallsLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  orgTreeRegionLabel: "智能体与工具连接组织架构图",
  logsRegionLabel: "工具调用时间序日志表",
  connectedSummary: (connected, total) => `${connected}/${total} 工具就绪`,
  failedSummary: (count) => `${count} 项故障`,
  callsSummary: (count) => `${count} 次调用`,
  toolStatusConnected: "已连接",
  toolStatusCalling: "调用中",
  toolStatusPaused: "已暂停",
  toolStatusFailed: "故障",
  callStatusRunning: "调用中",
  callStatusSuccess: "成功",
  callStatusFailed: "失败",
  pauseToolAction: "暂停",
  connectToolAction: "恢复连接",
  resolveFailureAction: "一键排查修复",
  filterByToolLabel: (toolName) => `按 ${toolName} 筛选调用日志`,
  clearFilterAction: "显示全部工具",
  logsHeading: "工具调用日志",
  logsEmptyHint: "当前筛选条件下暂无工具调用记录",
  columnTime: "时间",
  columnTool: "工具",
  columnMethod: "调用方法",
  columnDuration: "耗时",
  columnStatus: "状态",
  inputHeading: "入参 (Input)",
  outputHeading: "出参 (Output)",
  errorDetailHeading: "故障诊断",
  durationLabel: (ms) => `${ms} ms`,
  toolCallsCountLabel: (count) => `${count} 次`,
};

export const formatToolNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

export const isAgentToolCallsDataEmpty = (data?: AgentToolCallsData): boolean => {
  if (!data) return true;
  return data.tools.length === 0 && data.calls.length === 0;
};

export const getToolNodeStatusLabel = (
  status: AgentToolNodeStatus,
  labels: AgentToolCallsLabels,
): string => {
  const map: Record<AgentToolNodeStatus, string> = {
    connected: labels.toolStatusConnected,
    calling: labels.toolStatusCalling,
    paused: labels.toolStatusPaused,
    failed: labels.toolStatusFailed,
  };
  return map[status];
};

export const getToolCallStatusLabel = (
  status: AgentToolCallStatus,
  labels: AgentToolCallsLabels,
): string => {
  const map: Record<AgentToolCallStatus, string> = {
    running: labels.callStatusRunning,
    success: labels.callStatusSuccess,
    failed: labels.callStatusFailed,
  };
  return map[status];
};

export const formatToolPayload = (payload: AgentToolPayload): string => {
  if (typeof payload === "string") return payload;
  try {
    return JSON.stringify(payload, null, 2);
  } catch {
    return "{}";
  }
};

export interface ToolOrgLayout {
  width: number;
  height: number;
  agentX: number;
  agentY: number;
  toolPositions: readonly { tool: AgentToolNode; x: number; y: number }[];
}

export const computeToolOrgLayout = (tools: readonly AgentToolNode[]): ToolOrgLayout => {
  const gap = 24;
  const paddingX = 32;
  const count = Math.max(1, tools.length);
  const rowWidth = count * TOOL_NODE_WIDTH + (count - 1) * gap;
  const width = Math.max(760, rowWidth + paddingX * 2);
  const agentY = 20;
  const agentX = Math.round((width - TOOL_AGENT_WIDTH) / 2);
  const toolY = agentY + TOOL_AGENT_HEIGHT + 58;
  const startX = Math.round((width - rowWidth) / 2);
  const toolPositions = tools.map((tool, index) => ({
    tool,
    x: startX + index * (TOOL_NODE_WIDTH + gap),
    y: toolY,
  }));
  return {
    width,
    height: toolY + TOOL_NODE_HEIGHT + 24,
    agentX,
    agentY,
    toolPositions,
  };
};

export const computeToolConnectorPath = (
  agentX: number,
  agentY: number,
  toolX: number,
  toolY: number,
): { path: string; startX: number; startY: number; endX: number; endY: number } => {
  const startX = agentX + TOOL_AGENT_WIDTH / 2;
  const startY = agentY + TOOL_AGENT_HEIGHT;
  const endX = toolX + TOOL_NODE_WIDTH / 2;
  const endY = toolY;
  const midY = Math.round((startY + endY) / 2);
  const path = `M ${startX} ${startY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${endY}`;
  return { path, startX, startY, endX, endY };
};

export const computeToolSummary = (tools: readonly AgentToolNode[]) => {
  let readyCount = 0;
  let failedCount = 0;
  let callingCount = 0;
  for (const tool of tools) {
    if (tool.status === "connected" || tool.status === "calling") readyCount += 1;
    if (tool.status === "calling") callingCount += 1;
    if (tool.status === "failed") failedCount += 1;
  }
  return { readyCount, failedCount, callingCount, totalCount: tools.length };
};

export const useToolCallsControlledState = <T>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

export const stripAgentToolCallsProps = (
  props: AgentToolCallsScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    onToggleTool: _ott,
    onResolveFailure: _orf,
    selectedCallId: _sci,
    defaultSelectedCallId: _dsci,
    onSelectCall: _osc,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
