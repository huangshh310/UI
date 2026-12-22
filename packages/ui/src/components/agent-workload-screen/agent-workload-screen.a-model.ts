import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AgentWorkloadAgent,
  AgentWorkloadAgentStatus,
  AgentWorkloadHeatLevel,
  AgentWorkloadScreenBaseProps,
  AgentWorkloadScreenData,
  AgentWorkloadScreenLabels,
  AgentWorkloadSlot,
  AgentWorkloadSlotSelection,
} from "./agent-workload-screen.types.js";

export interface AgentWorkloadOverride {
  quotaLimit: number;
  paused: boolean;
}

export const DEFAULT_AGENT_WORKLOAD_LABELS: AgentWorkloadScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "多智能体逐小时负载监测",
  defaultSubtitle: "实时追踪各智能体逐小时配额占用热力、排队等待时长与并发上限调度状态。",
  kpiSectionLabel: "负载核心摘要指标",
  busiestHourLabel: "当前最繁忙时段",
  maxWaitLabel: "最长等待时长",
  liveLoadLabel: "当前实时总负载率",
  peakRatioSuffix: (percent) => `峰值占用 ${percent}%`,
  workersRatioSummary: (active, total) => `${active} / ${total} 并发槽位`,
  heatmapHeading: "逐小时活动热力矩阵",
  heatmapSubtitle: "单元格颜色反映运行配额占用率，高亮列为当前正在填充的小时窗口",
  agentColumnHeader: "智能体",
  currentHourTag: "填充中",
  legendLowLabel: "空闲",
  legendHighLabel: "过载",
  slotDetailHeading: "时段运行明细",
  slotDetailEmptyHint: "点击任意小时热力单元格查看该时段的运行与排队详情。",
  slotUtilizationLabel: "配额占用率",
  slotRunsLabel: "时段运行数",
  slotQueuedLabel: "排队任务",
  slotWaitLabel: "平均等待",
  slotAriaLabel: (agentName, hour, percent) => `${agentName} ${hour} 配额占用 ${percent}%`,
  limitsHeading: "实时并发与配额控制",
  limitsSubtitle: "动态调整单个智能体并发上限或临时暂停任务派发",
  statusActive: "运行中",
  statusThrottled: "接近上限",
  statusPaused: "已暂停",
  concurrencyUsageLabel: (active, limit) => `${active} / ${limit} 并发`,
  decreaseLimitAriaLabel: (agentName) => `降低「${agentName}」并发配额上限`,
  increaseLimitAriaLabel: (agentName) => `提高「${agentName}」并发配额上限`,
  pauseAgentAction: "暂停",
  resumeAgentAction: "恢复",
};

export const isAgentWorkloadDataEmpty = (data?: AgentWorkloadScreenData): boolean => {
  if (!data) return true;
  return data.agents.length === 0 && data.hours.length === 0;
};

export const makeWorkloadSlotKey = (agentId: string, hour: string): string => `${agentId}::${hour}`;

export const resolveWorkloadHeatLevel = (utilizationPercent: number): AgentWorkloadHeatLevel => {
  if (utilizationPercent <= 0) return "idle";
  if (utilizationPercent < 40) return "low";
  if (utilizationPercent < 70) return "medium";
  if (utilizationPercent < 90) return "high";
  return "critical";
};

export const resolveWorkloadQuotaFillLevel = (
  percent: number,
  paused: boolean,
): "normal" | "high" | "critical" | "paused" => {
  if (paused) return "paused";
  if (percent >= 90) return "critical";
  if (percent >= 70) return "high";
  return "normal";
};

export const formatWorkloadNumber = (value: number, formatter?: (val: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(Math.round(value));

export const formatWorkloadDuration = (seconds: number): string => {
  if (seconds >= 60) {
    const mins = Math.floor(seconds / 60);
    const rem = Math.round(seconds % 60);
    return rem > 0 ? `${mins}m ${rem}s` : `${mins}m`;
  }
  return `${seconds.toFixed(seconds % 1 === 0 ? 0 : 1)}s`;
};

export const computeWorkloadPercent = (active: number, limit: number): number => {
  if (limit <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((active / limit) * 100)));
};

export const resolveEffectiveWorkloadAgent = (
  agent: AgentWorkloadAgent,
  overrides: Readonly<Record<string, AgentWorkloadOverride>>,
): AgentWorkloadAgent => {
  if (!Object.hasOwn(overrides, agent.id)) return agent;
  const override = overrides[agent.id];
  if (!override) return agent;
  const nextActive = override.paused ? 0 : Math.min(agent.currentConcurrency, override.quotaLimit);
  const ratio = computeWorkloadPercent(nextActive, override.quotaLimit);
  const nextStatus: AgentWorkloadAgentStatus = override.paused
    ? "paused"
    : ratio >= 85
      ? "throttled"
      : "active";
  return {
    ...agent,
    currentConcurrency: nextActive,
    quotaLimit: override.quotaLimit,
    status: nextStatus,
  };
};

export const computeLiveWorkloadSummary = (
  data: AgentWorkloadScreenData,
  effectiveAgents: readonly AgentWorkloadAgent[],
  hasOverrides: boolean,
) => {
  let activeWorkers = 0;
  let totalCapacity = 0;
  for (const agent of effectiveAgents) {
    if (agent.status !== "paused") {
      activeWorkers += agent.currentConcurrency;
      totalCapacity += agent.quotaLimit;
    }
  }
  const liveUtilizationPercent = hasOverrides
    ? computeWorkloadPercent(activeWorkers, totalCapacity)
    : data.summary.liveUtilizationPercent;

  return {
    busiestHour: data.summary.busiestHour,
    busiestUtilizationPercent: data.summary.busiestUtilizationPercent,
    maxWaitSeconds: data.summary.maxWaitSeconds,
    liveUtilizationPercent,
    activeWorkers: hasOverrides ? activeWorkers : (data.summary.activeWorkers ?? activeWorkers),
    totalCapacity: hasOverrides ? totalCapacity : (data.summary.totalCapacity ?? totalCapacity),
  };
};

export const findWorkloadSlot = (agent: AgentWorkloadAgent, hour: string): AgentWorkloadSlot =>
  agent.slots.find((item) => item.hour === hour) ?? {
    hour,
    utilizationPercent: 0,
    runsCount: 0,
    queuedCount: 0,
    avgWaitSeconds: 0,
  };

export const resolveWorkloadSelection = (
  agents: readonly AgentWorkloadAgent[],
  selectedSlotKey: string,
  currentHour: string,
): AgentWorkloadSlotSelection | null => {
  for (const agent of agents) {
    for (const slot of agent.slots) {
      if (makeWorkloadSlotKey(agent.id, slot.hour) === selectedSlotKey) {
        return {
          agentId: agent.id,
          agentName: agent.name,
          hour: slot.hour,
          slot,
          isCurrentHour: slot.hour === currentHour,
        };
      }
    }
  }
  return null;
};

export const getWorkloadStatusLabel = (
  status: AgentWorkloadAgentStatus,
  labels: AgentWorkloadScreenLabels,
): string => {
  const map: Record<AgentWorkloadAgentStatus, string> = {
    active: labels.statusActive,
    throttled: labels.statusThrottled,
    paused: labels.statusPaused,
  };
  return map[status];
};

export const useAgentWorkloadControlledState = <T>(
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

export const stripAgentWorkloadProps = (
  props: AgentWorkloadScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    selectedSlotKey: _ssk,
    defaultSelectedSlotKey: _dssk,
    onSelectSlot: _oss,
    onAdjustLimit: _oal,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
