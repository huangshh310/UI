/**
 * AgentToolCallsScreen 的公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 挂接工具节点的当前运行状态 */
export type AgentToolNodeStatus = "connected" | "calling" | "paused" | "failed";

/** 工具调用日志执行状态 */
export type AgentToolCallStatus = "running" | "success" | "failed";

/** 工具入参或出参载荷 */
export type AgentToolPayload = string | Readonly<Record<string, unknown>>;

/** 组织图顶部的中心智能体信息 */
export interface AgentToolCentralAgent {
  id: string;
  name: string;
  role: string;
  model: string;
  description?: string;
}

/** 挂接在中心智能体下的工具节点 */
export interface AgentToolNode {
  id: string;
  name: string;
  category: string;
  endpoint?: string;
  status: AgentToolNodeStatus;
  callsCount: number;
  avgLatencyMs?: number;
  errorMessage?: string;
}

/** 按时间顺序记录的单次工具调用日志 */
export interface AgentToolCallLog {
  id: string;
  toolId: string;
  toolName: string;
  method: string;
  timestamp: string;
  durationMs: number;
  status: AgentToolCallStatus;
  input: AgentToolPayload;
  output: AgentToolPayload;
  errorDetail?: string;
}

/** AgentToolCallsScreen 数据模型 */
export interface AgentToolCallsData {
  title: string;
  subtitle?: string;
  agent: AgentToolCentralAgent;
  tools: readonly AgentToolNode[];
  calls: readonly AgentToolCallLog[];
}

/** 组件全部内部文案与无障碍标签 */
export interface AgentToolCallsLabels extends DataStateLabels {
  orgTreeRegionLabel: string;
  logsRegionLabel: string;
  connectedSummary: (connected: string, total: string) => string;
  failedSummary: (count: string) => string;
  callsSummary: (count: string) => string;
  toolStatusConnected: string;
  toolStatusCalling: string;
  toolStatusPaused: string;
  toolStatusFailed: string;
  callStatusRunning: string;
  callStatusSuccess: string;
  callStatusFailed: string;
  pauseToolAction: string;
  connectToolAction: string;
  resolveFailureAction: string;
  filterByToolLabel: (toolName: string) => string;
  clearFilterAction: string;
  logsHeading: string;
  logsEmptyHint: string;
  columnTime: string;
  columnTool: string;
  columnMethod: string;
  columnDuration: string;
  columnStatus: string;
  inputHeading: string;
  outputHeading: string;
  errorDetailHeading: string;
  durationLabel: (ms: string) => string;
  toolCallsCountLabel: (count: string) => string;
}

export interface AgentToolCallsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 切换工具暂停/连接状态时触发，第二个参数表示切换后是否启用连接 */
  onToggleTool?: (toolId: string, enabled: boolean) => void;
  /** 点击故障工具的一键排查/解决入口时触发 */
  onResolveFailure?: (toolId: string) => void;
  /** 受控当前展开的工具调用日志 ID */
  selectedCallId?: string;
  /** 非受控初始展开的工具调用日志 ID */
  defaultSelectedCallId?: string;
  /** 点击某条工具调用日志行时触发 */
  onSelectCall?: (call: AgentToolCallLog) => void;
  /** 自定义数值与耗时格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentToolCallsLabels>;
}

export type AgentToolCallsScreenProps<TSource = AgentToolCallsData> =
  AgentToolCallsScreenBaseProps & DataSourceProps<AgentToolCallsData, TSource>;
