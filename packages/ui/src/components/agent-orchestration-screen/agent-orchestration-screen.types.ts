/**
 * AgentOrchestrationScreen 的公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 智能体节点、子任务与调用轨迹的执行状态 */
export type AgentOrchestrationStatus = "running" | "completed" | "waiting" | "failed";

/** 整体编排运行态 */
export type AgentOrchestrationRunState = "running" | "paused" | "completed" | "failed";

/** 单个智能体内部的子任务项 */
export interface AgentOrchestrationSubtask {
  id: string;
  title: string;
  status: AgentOrchestrationStatus;
  durationMs?: number;
}

/** 树状编排画布中的智能体节点 */
export interface AgentOrchestrationAgent {
  id: string;
  parentId?: string;
  name: string;
  role: string;
  model: string;
  status: AgentOrchestrationStatus;
  currentTask?: string;
  subtasks: readonly AgentOrchestrationSubtask[];
  contextUsedTokens: number;
  contextLimitTokens: number;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  latencyMs?: number;
  x?: number;
  y?: number;
}

/** 任务流动有向连线 */
export interface AgentOrchestrationEdge {
  id: string;
  sourceId: string;
  targetId: string;
  label?: string;
}

/** 底部按时间顺序排列的调用轨迹 */
export interface AgentOrchestrationTrace {
  id: string;
  agentId: string;
  agentName: string;
  action: string;
  timestamp: string;
  durationMs: number;
  status: AgentOrchestrationStatus;
  tokensUsed?: number;
  costUsd?: number;
  summary?: string;
}

/** AgentOrchestrationScreen 数据模型 */
export interface AgentOrchestrationData {
  runId?: string;
  title: string;
  subtitle?: string;
  runState: AgentOrchestrationRunState;
  elapsedMs?: number;
  agents: readonly AgentOrchestrationAgent[];
  edges?: readonly AgentOrchestrationEdge[];
  traces: readonly AgentOrchestrationTrace[];
}

/** 组件全部内部文案与无障碍标签 */
export interface AgentOrchestrationLabels extends DataStateLabels {
  canvasRegionLabel: string;
  inspectorRegionLabel: string;
  tracesRegionLabel: string;
  pauseRun: string;
  resumeRun: string;
  runStateRunning: string;
  runStatePaused: string;
  runStateCompleted: string;
  runStateFailed: string;
  statusRunning: string;
  statusCompleted: string;
  statusWaiting: string;
  statusFailed: string;
  agentsSummary: (active: string, total: string) => string;
  tracesSummary: (count: string) => string;
  costSummary: (cost: string) => string;
  durationLabel: (ms: string) => string;
  subtasksRatio: (completed: string, total: string) => string;
  inspectorTitle: string;
  inspectorEmptyHint: string;
  subtasksHeading: string;
  contextHeading: string;
  contextUsageSummary: (used: string, limit: string, percent: string) => string;
  costHeading: string;
  costTotalLabel: string;
  inputTokensLabel: string;
  outputTokensLabel: string;
  latencyLabel: string;
  tracesHeading: string;
  tracesEmptyHint: string;
  selectedTraceHeading: string;
}

export interface AgentOrchestrationScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控运行暂停状态 */
  paused?: boolean;
  /** 非受控初始暂停状态 */
  defaultPaused?: boolean;
  /** 点击暂停/恢复控制按钮时触发，传出切换后的暂停状态 */
  onToggleRun?: (paused: boolean) => void;
  /** 受控当前选中的智能体节点 ID */
  selectedAgentId?: string;
  /** 非受控初始选中的智能体节点 ID */
  defaultSelectedAgentId?: string;
  /** 点击选中智能体节点时触发 */
  onSelectAgent?: (agentId: string) => void;
  /** 受控当前选中的调用轨迹 ID */
  selectedTraceId?: string;
  /** 非受控初始选中的调用轨迹 ID */
  defaultSelectedTraceId?: string;
  /** 点击选中调用轨迹条目时触发 */
  onSelectTrace?: (trace: AgentOrchestrationTrace) => void;
  /** 自定义数值与耗时格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentOrchestrationLabels>;
}

export type AgentOrchestrationScreenProps<TSource = AgentOrchestrationData> =
  AgentOrchestrationScreenBaseProps & DataSourceProps<AgentOrchestrationData, TSource>;
