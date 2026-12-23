/**
 * AgentOrchestrationScreen 纯函数树形布局计算、曲线几何、汇总统计与受控状态 Hook。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AgentOrchestrationAgent,
  AgentOrchestrationData,
  AgentOrchestrationEdge,
  AgentOrchestrationLabels,
  AgentOrchestrationRunState,
  AgentOrchestrationScreenBaseProps,
  AgentOrchestrationStatus,
} from "./agent-orchestration-screen.types.js";

export const ORCHESTRATION_NODE_WIDTH = 224;
export const ORCHESTRATION_NODE_HEIGHT = 104;

export const DEFAULT_AGENT_ORCHESTRATION_LABELS: AgentOrchestrationLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  canvasRegionLabel: "多智能体树状编排画布",
  inspectorRegionLabel: "智能体详情检查器",
  tracesRegionLabel: "调用轨迹清单",
  pauseRun: "暂停编排",
  resumeRun: "恢复运行",
  runStateRunning: "运行中",
  runStatePaused: "已暂停",
  runStateCompleted: "已完成",
  runStateFailed: "运行异常",
  statusRunning: "运行中",
  statusCompleted: "已完成",
  statusWaiting: "等待中",
  statusFailed: "失败",
  agentsSummary: (active, total) => `${active}/${total} 智能体活跃`,
  tracesSummary: (count) => `${count} 次调用`,
  costSummary: (cost) => `成本 ${cost}`,
  durationLabel: (ms) => `${ms} ms`,
  subtasksRatio: (completed, total) => `${completed}/${total} 子任务`,
  inspectorTitle: "智能体检查器",
  inspectorEmptyHint: "请在画布中选择一个智能体节点查看明细",
  subtasksHeading: "子任务清单",
  contextHeading: "上下文窗口占用",
  contextUsageSummary: (used, limit, percent) => `${used} / ${limit} tokens (${percent}%)`,
  costHeading: "成本与 Token 统计",
  costTotalLabel: "预估费用",
  inputTokensLabel: "输入 Tokens",
  outputTokensLabel: "输出 Tokens",
  latencyLabel: "平均耗时",
  tracesHeading: "调用轨迹",
  tracesEmptyHint: "暂无调用轨迹记录",
  selectedTraceHeading: "当前选中调用",
};

export const formatOrchestrationNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

export const formatOrchestrationUsd = (costUsd: number): string => `$${costUsd.toFixed(4)}`;

export const isAgentOrchestrationDataEmpty = (data?: AgentOrchestrationData): boolean => {
  if (!data) return true;
  return data.agents.length === 0;
};

export const getOrchestrationStatusLabel = (
  status: AgentOrchestrationStatus,
  labels: AgentOrchestrationLabels,
): string => {
  const map: Record<AgentOrchestrationStatus, string> = {
    running: labels.statusRunning,
    completed: labels.statusCompleted,
    waiting: labels.statusWaiting,
    failed: labels.statusFailed,
  };
  return map[status];
};

export const getOrchestrationRunStateLabel = (
  runState: AgentOrchestrationRunState,
  labels: AgentOrchestrationLabels,
): string => {
  const map: Record<AgentOrchestrationRunState, string> = {
    running: labels.runStateRunning,
    paused: labels.runStatePaused,
    completed: labels.runStateCompleted,
    failed: labels.runStateFailed,
  };
  return map[runState];
};

export interface PositionedOrchestrationAgent {
  agent: AgentOrchestrationAgent;
  x: number;
  y: number;
}

const computeAgentDepth = (
  agent: AgentOrchestrationAgent,
  byId: ReadonlyMap<string, AgentOrchestrationAgent>,
): number => {
  let depth = 0;
  let current = agent.parentId;
  const seen = new Set<string>([agent.id]);
  while (current && !seen.has(current)) {
    seen.add(current);
    depth += 1;
    current = byId.get(current)?.parentId;
  }
  return depth;
};

export const layoutOrchestrationAgents = (
  agents: readonly AgentOrchestrationAgent[],
): readonly PositionedOrchestrationAgent[] => {
  const byId = new Map(agents.map((item) => [item.id, item]));
  const levels = new Map<number, AgentOrchestrationAgent[]>();
  for (const agent of agents) {
    const depth = computeAgentDepth(agent, byId);
    const row = levels.get(depth) ?? [];
    row.push(agent);
    levels.set(depth, row);
  }

  let maxCols = 1;
  for (const row of levels.values()) maxCols = Math.max(maxCols, row.length);
  const canvasSpan = Math.max(760, maxCols * (ORCHESTRATION_NODE_WIDTH + 48) + 48);

  const positioned: PositionedOrchestrationAgent[] = [];
  for (const [depth, row] of levels.entries()) {
    const rowWidth = row.length * ORCHESTRATION_NODE_WIDTH + (row.length - 1) * 44;
    const startX = Math.max(32, Math.round((canvasSpan - rowWidth) / 2));
    const autoY = 32 + depth * (ORCHESTRATION_NODE_HEIGHT + 76);
    row.forEach((agent, index) => {
      const autoX = startX + index * (ORCHESTRATION_NODE_WIDTH + 44);
      positioned.push({
        agent,
        x: agent.x ?? autoX,
        y: agent.y ?? autoY,
      });
    });
  }
  return positioned;
};

export const resolveOrchestrationEdges = (
  agents: readonly AgentOrchestrationAgent[],
  explicitEdges?: readonly AgentOrchestrationEdge[],
): readonly AgentOrchestrationEdge[] => {
  const existingKeys = new Set<string>();
  const result: AgentOrchestrationEdge[] = [];
  for (const edge of explicitEdges ?? []) {
    existingKeys.add(`${edge.sourceId}->${edge.targetId}`);
    result.push(edge);
  }
  for (const agent of agents) {
    if (!agent.parentId) continue;
    const key = `${agent.parentId}->${agent.id}`;
    if (existingKeys.has(key)) continue;
    existingKeys.add(key);
    result.push({
      id: `auto-edge-${agent.parentId}-${agent.id}`,
      sourceId: agent.parentId,
      targetId: agent.id,
    });
  }
  return result;
};

export interface OrchestrationCurveGeometry {
  path: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  midX: number;
  midY: number;
  arrowPoints: string;
}

export const computeOrchestrationTreeCurve = (
  source: PositionedOrchestrationAgent,
  target: PositionedOrchestrationAgent,
): OrchestrationCurveGeometry => {
  const startX = source.x + ORCHESTRATION_NODE_WIDTH / 2;
  const startY = source.y + ORCHESTRATION_NODE_HEIGHT;
  const endX = target.x + ORCHESTRATION_NODE_WIDTH / 2;
  const endY = target.y;
  const controlOffset = Math.max(36, Math.abs(endY - startY) * 0.52);
  const path = `M ${startX} ${startY} C ${startX} ${startY + controlOffset}, ${endX} ${endY - controlOffset}, ${endX} ${endY - 5}`;
  const arrowPoints = `${endX},${endY} ${endX - 5},${endY - 9} ${endX + 5},${endY - 9}`;
  return {
    path,
    startX,
    startY,
    endX,
    endY,
    midX: Math.round((startX + endX) / 2),
    midY: Math.round((startY + endY) / 2),
    arrowPoints,
  };
};

export const computeOrchestrationBounds = (
  positioned: readonly PositionedOrchestrationAgent[],
): { width: number; height: number } => {
  let maxX = 760;
  let maxY = 380;
  for (const item of positioned) {
    maxX = Math.max(maxX, item.x + ORCHESTRATION_NODE_WIDTH + 56);
    maxY = Math.max(maxY, item.y + ORCHESTRATION_NODE_HEIGHT + 48);
  }
  return { width: maxX, height: maxY };
};

export const computeOrchestrationSummary = (agents: readonly AgentOrchestrationAgent[]) => {
  let activeCount = 0;
  let totalCostUsd = 0;
  for (const agent of agents) {
    if (agent.status === "running") activeCount += 1;
    totalCostUsd += agent.costUsd;
  }
  return { activeCount, totalCount: agents.length, totalCostUsd };
};

export const computeContextPercent = (used: number, limit: number): number => {
  if (limit <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((used / limit) * 100)));
};

export const resolveContextLevel = (percent: number): "normal" | "warning" | "critical" => {
  if (percent >= 85) return "critical";
  if (percent >= 65) return "warning";
  return "normal";
};

export const useOrchestrationControlledState = <T>(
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

export const stripAgentOrchestrationProps = (
  props: AgentOrchestrationScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    paused: _pa,
    defaultPaused: _dpa,
    onToggleRun: _otr,
    selectedAgentId: _sai,
    defaultSelectedAgentId: _dsai,
    onSelectAgent: _osa,
    selectedTraceId: _sti,
    defaultSelectedTraceId: _dsti,
    onSelectTrace: _ost,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
