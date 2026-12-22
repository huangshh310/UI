/**
 * WorkflowBuilderScreen 的公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 工作流画布节点类型 */
export type WorkflowBuilderNodeKind = "trigger" | "condition" | "transform" | "ai" | "action";

/** 工作流整体试运行状态 */
export type WorkflowBuilderRunStatus = "idle" | "running" | "completed";

/** 单步执行状态 */
export type WorkflowBuilderStepStatus = "pending" | "running" | "completed";

/** 节点参数键值对 */
export interface WorkflowBuilderNodeParam {
  key: string;
  label: string;
  value: string;
}

/** 工作流画布节点 */
export interface WorkflowBuilderNode {
  id: string;
  kind: WorkflowBuilderNodeKind;
  name: string;
  description?: string;
  x: number;
  y: number;
  estimatedMs?: number;
  params: readonly WorkflowBuilderNodeParam[];
}

/** 节点之间的有向连线 */
export interface WorkflowBuilderEdge {
  id: string;
  sourceId: string;
  targetId: string;
  label?: string;
}

/** 试运行单步追踪结果 */
export interface WorkflowBuilderStepTrace {
  nodeId: string;
  nodeName: string;
  status: WorkflowBuilderStepStatus;
  durationMs: number;
}

/** WorkflowBuilderScreen 数据模型 */
export interface WorkflowBuilderData {
  title: string;
  subtitle?: string;
  nodes: readonly WorkflowBuilderNode[];
  edges: readonly WorkflowBuilderEdge[];
}

/** 组件全部内部文案与无障碍标签 */
export interface WorkflowBuilderLabels extends DataStateLabels {
  paletteRegionLabel: string;
  paletteTitle: string;
  paletteHint: string;
  canvasRegionLabel: string;
  inspectorRegionLabel: string;
  inspectorTitle: string;
  inspectorEmptyHint: string;
  traceRegionLabel: string;
  traceHeading: string;
  runWorkflow: string;
  runningWorkflow: string;
  resetRun: string;
  runStatusIdle: string;
  runStatusRunning: string;
  runStatusCompleted: string;
  kindTrigger: string;
  kindTriggerDesc: string;
  kindCondition: string;
  kindConditionDesc: string;
  kindTransform: string;
  kindTransformDesc: string;
  kindAi: string;
  kindAiDesc: string;
  kindAction: string;
  kindActionDesc: string;
  addNodeAction: (kindLabel: string) => string;
  fieldNodeName: string;
  fieldNodeDescription: string;
  fieldParamsHeading: string;
  addParamAction: string;
  paramKeyPlaceholder: string;
  paramValuePlaceholder: string;
  saveNodeAction: string;
  savedHint: string;
  nodesCount: (count: string) => string;
  edgesCount: (count: string) => string;
  totalDurationLabel: (ms: string) => string;
  stepDurationLabel: (ms: string) => string;
  stepStatusPending: string;
  stepStatusRunning: string;
  stepStatusCompleted: string;
  positionSummary: (x: string, y: string) => string;
}

export interface WorkflowBuilderScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控当前选中节点 ID */
  selectedNodeId?: string;
  /** 非受控初始选中节点 ID */
  defaultSelectedNodeId?: string;
  /** 选中画布节点回调 */
  onSelectNode?: (nodeId: string) => void;
  /** 点击或拖拽节点面板新增节点回调 */
  onAddNode?: (node: WorkflowBuilderNode, edge?: WorkflowBuilderEdge) => void;
  /** 在右侧检查器修改节点名称或参数保存时触发 */
  onUpdateNode?: (node: WorkflowBuilderNode) => void;
  /** 点击「试运行工作流」时触发，传出按执行顺序排列的步骤轨迹 */
  onRunWorkflow?: (traces: readonly WorkflowBuilderStepTrace[]) => void;
  /** 试运行时每步点亮间隔（毫秒）；传 0 时同步完成全部步骤 */
  stepDelayMs?: number;
  /** 自定义数值与耗时格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<WorkflowBuilderLabels>;
}

export type WorkflowBuilderScreenProps<TSource = WorkflowBuilderData> =
  WorkflowBuilderScreenBaseProps & DataSourceProps<WorkflowBuilderData, TSource>;
