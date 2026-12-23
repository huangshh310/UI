/**
 * AgentThreadScreen 纯函数文案、状态映射、进度计算与受控状态 Hook。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AgentThreadConnectionStatus,
  AgentThreadData,
  AgentThreadLabels,
  AgentThreadProgressEntry,
  AgentThreadScreenBaseProps,
  AgentThreadToolCall,
} from "./agent-thread-screen.types.js";

export const DEFAULT_AGENT_THREAD_LABELS: AgentThreadLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  streamRegionLabel: "智能体单线程编排对话流",
  composerRegionLabel: "发送追问输入框",
  connectionConnected: "实时连接正常",
  connectionDisconnected: "连接已中断",
  connectionReconnecting: "正在重新建立连接…",
  backgroundRunningNotice: "断线期间智能体后台持续运行",
  reconnectAction: "重新连接",
  simulateDisconnectAction: "模拟断线",
  progressStepsSummary: (completed, total) => `${completed}/${total} 步骤`,
  progressStatusRunning: "执行中",
  progressStatusCompleted: "已完成",
  progressStatusPaused: "已暂停",
  progressStatusFailed: "执行受阻",
  decisionPending: "待确认决策",
  decisionResolved: "已确认决策",
  decisionSelectedBadge: "已选择",
  toolBatchSummary: (count) => `并行调用 ${count} 个工具`,
  toolStatusCompleted: "成功",
  toolStatusRunning: "调用中",
  toolStatusFailed: "失败",
  toolInputLabel: "输入参数",
  toolOutputLabel: "返回结果",
  durationLabel: (ms) => `${ms} ms`,
  composerInputLabel: "向当前线程发送追问",
  composerPlaceholder: "输入追问指令、补充约束或人工干预说明…",
  composerOfflineHint: "当前处于断线态，发送后将在恢复连接时自动投递至后台线程",
  sendAction: "发送追问",
  currentUserAuthor: "我",
  justNowTimestamp: "刚刚",
};

export const formatThreadNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

export const isAgentThreadDataEmpty = (data?: AgentThreadData): boolean => {
  if (!data) return true;
  return data.entries.length === 0;
};

export const getThreadConnectionLabel = (
  status: AgentThreadConnectionStatus,
  labels: AgentThreadLabels,
): string => {
  if (status === "disconnected") return labels.connectionDisconnected;
  if (status === "reconnecting") return labels.connectionReconnecting;
  return labels.connectionConnected;
};

export const getThreadProgressStatusLabel = (
  status: AgentThreadProgressEntry["status"],
  labels: AgentThreadLabels,
): string => {
  const map: Record<AgentThreadProgressEntry["status"], string> = {
    running: labels.progressStatusRunning,
    completed: labels.progressStatusCompleted,
    paused: labels.progressStatusPaused,
    failed: labels.progressStatusFailed,
  };
  return map[status];
};

export const getThreadToolStatusLabel = (
  status: AgentThreadToolCall["status"],
  labels: AgentThreadLabels,
): string => {
  const map: Record<AgentThreadToolCall["status"], string> = {
    completed: labels.toolStatusCompleted,
    running: labels.toolStatusRunning,
    failed: labels.toolStatusFailed,
  };
  return map[status];
};

export const computeThreadProgressPercent = (completed: number, total: number): number => {
  if (total <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((completed / total) * 100)));
};

export const resolveBatchStatus = (
  calls: readonly AgentThreadToolCall[],
): AgentThreadToolCall["status"] => {
  if (calls.some((call) => call.status === "failed")) return "failed";
  if (calls.some((call) => call.status === "running")) return "running";
  return "completed";
};

export const useThreadControlledState = <T>(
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

export const stripAgentThreadProps = (
  props: AgentThreadScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    connectionStatus: _cs,
    defaultConnectionStatus: _dcs,
    onReconnect: _orc,
    onConnectionStatusChange: _ocsc,
    onResolveDecision: _ord,
    onSendMessage: _osm,
    draft: _dr,
    onDraftChange: _odc,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
