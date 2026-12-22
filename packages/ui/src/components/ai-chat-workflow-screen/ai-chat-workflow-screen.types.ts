/**
 * AiChatWorkflowScreen 的公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 工作流当前发布环境 */
export type AiWorkflowEnvironment = "draft" | "sandbox" | "production";

/** 工作流画布节点类型 */
export type AiWorkflowNodeKind = "trigger" | "condition" | "transform" | "action";

/** 工作流节点运行状态 */
export type AiWorkflowNodeStatus = "idle" | "passed" | "warning" | "failed";

/** 样例数据行测试状态 */
export type AiWorkflowSampleStatus = "pending" | "passed" | "failed";

/** 工作流节点键值对配置 */
export interface AiWorkflowNodeConfigPair {
  key: string;
  value: string;
}

/** 建议自动修复条目 */
export interface AiWorkflowFixSuggestion {
  id: string;
  title: string;
  description: string;
  targetNodeId?: string;
  targetRowIds?: readonly string[];
  patchPreview?: string;
  applied?: boolean;
}

/** 工作流对话消息 */
export interface AiWorkflowChatMessage {
  id: string;
  role: "user" | "assistant";
  author?: string;
  timestamp?: string;
  content: string;
  fixId?: string;
  fix?: AiWorkflowFixSuggestion;
}

/** 分步工作流节点 */
export interface AiWorkflowNode {
  id: string;
  kind: AiWorkflowNodeKind;
  title: string;
  subtitle?: string;
  connector?: string;
  status: AiWorkflowNodeStatus;
  summary?: string;
  latencyMs?: number;
  configPairs?: readonly AiWorkflowNodeConfigPair[];
  fixId?: string;
  edgeLabel?: string;
}

/** 样例数据测试行 */
export interface AiWorkflowSampleRow {
  id: string;
  label: string;
  inputSummary: string;
  outputSummary?: string;
  status: AiWorkflowSampleStatus;
  errorMessage?: string;
  resolvedByFixId?: string;
}

/** AiChatWorkflowScreen 数据模型 */
export interface AiChatWorkflowData {
  title: string;
  subtitle?: string;
  environment?: AiWorkflowEnvironment;
  productionApproved?: boolean;
  messages: readonly AiWorkflowChatMessage[];
  fixes?: readonly AiWorkflowFixSuggestion[];
  nodes: readonly AiWorkflowNode[];
  sampleRows: readonly AiWorkflowSampleRow[];
  composerPlaceholder?: string;
  quickPrompts?: readonly string[];
}

/** 组件全部内部文案与无障碍标签 */
export interface AiChatWorkflowLabels extends DataStateLabels {
  chatRegionLabel: string;
  canvasRegionLabel: string;
  composerLabel: string;
  composerPlaceholder: string;
  sendAction: string;
  userAuthor: string;
  assistantAuthor: string;
  runSampleTest: string;
  approveProduction: string;
  productionEnabled: string;
  applyFix: string;
  fixApplied: string;
  retestNeeded: string;
  sampleSectionTitle: string;
  workflowSectionTitle: string;
  stepsCount: (count: string) => string;
  sampleSummary: (passed: string, total: string) => string;
  gateLockedHint: (remaining: string) => string;
  gateReadyHint: (total: string) => string;
  gateApprovedHint: string;
  gateNoSamplesHint: string;
  nodeKindTrigger: string;
  nodeKindCondition: string;
  nodeKindTransform: string;
  nodeKindAction: string;
  statusIdle: string;
  statusPending: string;
  statusPassed: string;
  statusWarning: string;
  statusFailed: string;
  envDraft: string;
  envSandbox: string;
  envProduction: string;
  latencyUnit: (ms: string) => string;
  selectedNodeLabel: string;
  nodeHasFixHint: string;
}

export interface AiChatWorkflowScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控当前选中的工作流节点 ID */
  selectedNodeId?: string;
  /** 非受控初始选中节点 ID */
  defaultSelectedNodeId?: string;
  /** 选中工作流节点回调 */
  onSelectNode?: (nodeId: string) => void;
  /** 受控当前选中的样例数据行 ID */
  selectedSampleRowId?: string;
  /** 非受控初始选中样例行 ID */
  defaultSelectedSampleRowId?: string;
  /** 选中样例数据行回调 */
  onSelectSampleRow?: (rowId: string) => void;
  /** 受控已应用的修复 ID 列表 */
  appliedFixIds?: readonly string[];
  /** 非受控初始已应用修复 ID 列表 */
  defaultAppliedFixIds?: readonly string[];
  /** 受控生产数据审批状态 */
  productionApproved?: boolean;
  /** 非受控初始生产数据审批状态 */
  defaultProductionApproved?: boolean;
  /** 发送对话需求消息回调 */
  onSendMessage?: (content: string) => void;
  /** 点击应用建议修复回调 */
  onApplyFix?: (fixId: string) => void;
  /** 点击使用样例数据测试回调 */
  onRunSampleTest?: () => void;
  /** 全部样例测试通过后点击批准启用生产数据回调 */
  onApproveProduction?: () => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AiChatWorkflowLabels>;
}

export type AiChatWorkflowScreenProps<TSource = AiChatWorkflowData> =
  AiChatWorkflowScreenBaseProps & DataSourceProps<AiChatWorkflowData, TSource>;
