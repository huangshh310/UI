/**
 * WorkflowBuilderScreen 纯函数几何计算、拓扑排序、默认文案与受控状态 Hook。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  WorkflowBuilderData,
  WorkflowBuilderEdge,
  WorkflowBuilderLabels,
  WorkflowBuilderNode,
  WorkflowBuilderNodeKind,
  WorkflowBuilderRunStatus,
  WorkflowBuilderScreenBaseProps,
  WorkflowBuilderStepTrace,
} from "./workflow-builder-screen.types.js";

export const BUILDER_NODE_WIDTH = 216;
export const BUILDER_NODE_HEIGHT = 88;
export const BUILDER_NODE_KINDS: readonly WorkflowBuilderNodeKind[] = [
  "trigger",
  "condition",
  "transform",
  "ai",
  "action",
];

export const DEFAULT_WORKFLOW_BUILDER_LABELS: WorkflowBuilderLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  paletteRegionLabel: "可添加节点面板",
  paletteTitle: "节点组件库",
  paletteHint: "点击或拖入画布即可追加节点",
  canvasRegionLabel: "可视化节点曲线画布",
  inspectorRegionLabel: "节点配置检查器",
  inspectorTitle: "节点配置检查器",
  inspectorEmptyHint: "请在画布中选择一个节点进行配置",
  traceRegionLabel: "试运行执行轨迹",
  traceHeading: "执行轨迹",
  runWorkflow: "试运行工作流",
  runningWorkflow: "正在试运行…",
  resetRun: "清除轨迹",
  runStatusIdle: "待运行",
  runStatusRunning: "运行中",
  runStatusCompleted: "已完成",
  kindTrigger: "触发器",
  kindTriggerDesc: "事件监听、定时计划或回调入口",
  kindCondition: "条件分支",
  kindConditionDesc: "按表达式或阈值分流执行路径",
  kindTransform: "数据处理",
  kindTransformDesc: "字段映射、格式清洗与结构聚合",
  kindAi: "AI 推理",
  kindAiDesc: "意图分类、摘要提取与结构化生成",
  kindAction: "外部动作",
  kindActionDesc: "发送通知、写入记录或调用接口",
  addNodeAction: (kindLabel) => `添加${kindLabel}节点`,
  fieldNodeName: "节点名称",
  fieldNodeDescription: "节点说明",
  fieldParamsHeading: "运行参数",
  addParamAction: "新增参数",
  paramKeyPlaceholder: "参数名",
  paramValuePlaceholder: "参数值",
  saveNodeAction: "保存配置",
  savedHint: "已同步至画布",
  nodesCount: (count) => `${count} 个节点`,
  edgesCount: (count) => `${count} 条连线`,
  totalDurationLabel: (ms) => `总耗时 ${ms} ms`,
  stepDurationLabel: (ms) => `${ms} ms`,
  stepStatusPending: "待执行",
  stepStatusRunning: "执行中",
  stepStatusCompleted: "已完成",
  positionSummary: (x, y) => `坐标 (${x}, ${y})`,
};

export const formatBuilderNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

export const isWorkflowBuilderDataEmpty = (data?: WorkflowBuilderData): boolean => {
  if (!data) return true;
  return data.nodes.length === 0;
};

export const getBuilderKindLabel = (
  kind: WorkflowBuilderNodeKind,
  labels: WorkflowBuilderLabels,
): string => {
  const map: Record<WorkflowBuilderNodeKind, string> = {
    trigger: labels.kindTrigger,
    condition: labels.kindCondition,
    transform: labels.kindTransform,
    ai: labels.kindAi,
    action: labels.kindAction,
  };
  return map[kind];
};

export const getBuilderKindDescription = (
  kind: WorkflowBuilderNodeKind,
  labels: WorkflowBuilderLabels,
): string => {
  const map: Record<WorkflowBuilderNodeKind, string> = {
    trigger: labels.kindTriggerDesc,
    condition: labels.kindConditionDesc,
    transform: labels.kindTransformDesc,
    ai: labels.kindAiDesc,
    action: labels.kindActionDesc,
  };
  return map[kind];
};

export const getBuilderRunStatusLabel = (
  status: WorkflowBuilderRunStatus,
  labels: WorkflowBuilderLabels,
): string => {
  if (status === "running") return labels.runStatusRunning;
  if (status === "completed") return labels.runStatusCompleted;
  return labels.runStatusIdle;
};

export interface BuilderBezierGeometry {
  path: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  midX: number;
  midY: number;
}

export const computeBuilderBezier = (
  source: WorkflowBuilderNode,
  target: WorkflowBuilderNode,
): BuilderBezierGeometry => {
  const startX = source.x + BUILDER_NODE_WIDTH;
  const startY = source.y + BUILDER_NODE_HEIGHT / 2;
  const endX = target.x;
  const endY = target.y + BUILDER_NODE_HEIGHT / 2;
  const deltaX = Math.max(56, Math.abs(endX - startX) * 0.48);
  const path = `M ${startX} ${startY} C ${startX + deltaX} ${startY}, ${endX - deltaX} ${endY}, ${endX} ${endY}`;
  return {
    path,
    startX,
    startY,
    endX,
    endY,
    midX: Math.round((startX + endX) / 2),
    midY: Math.round((startY + endY) / 2),
  };
};

export const computeBuilderCanvasBounds = (
  nodes: readonly WorkflowBuilderNode[],
): { width: number; height: number } => {
  let maxX = 760;
  let maxY = 420;
  for (const node of nodes) {
    maxX = Math.max(maxX, node.x + BUILDER_NODE_WIDTH + 96);
    maxY = Math.max(maxY, node.y + BUILDER_NODE_HEIGHT + 96);
  }
  return { width: maxX, height: maxY };
};

const buildExecutionGraph = (
  nodes: readonly WorkflowBuilderNode[],
  edges: readonly WorkflowBuilderEdge[],
) => {
  const inDegree = new Map<string, number>(nodes.map((node) => [node.id, 0]));
  const outgoing = new Map<string, string[]>();
  for (const edge of edges) {
    if (!inDegree.has(edge.sourceId) || !inDegree.has(edge.targetId)) continue;
    inDegree.set(edge.targetId, (inDegree.get(edge.targetId) ?? 0) + 1);
    const list = outgoing.get(edge.sourceId) ?? [];
    list.push(edge.targetId);
    outgoing.set(edge.sourceId, list);
  }
  return { inDegree, outgoing };
};

export const computeExecutionOrder = (
  nodes: readonly WorkflowBuilderNode[],
  edges: readonly WorkflowBuilderEdge[],
): readonly WorkflowBuilderNode[] => {
  const { inDegree, outgoing } = buildExecutionGraph(nodes, edges);
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const roots = nodes.filter((node) => inDegree.get(node.id) === 0);
  roots.sort((a, b) => a.x - b.x || a.y - b.y);
  const queue = roots.map((node) => node.id);
  const ordered: WorkflowBuilderNode[] = [];
  const visited = new Set<string>();

  for (const id of queue) {
    const node = byId.get(id);
    if (node) {
      ordered.push(node);
      visited.add(id);
    }
    for (const nextId of outgoing.get(id) ?? []) {
      const remaining = (inDegree.get(nextId) ?? 1) - 1;
      inDegree.set(nextId, remaining);
      if (remaining === 0) queue.push(nextId);
    }
  }
  for (const node of nodes) {
    if (!visited.has(node.id)) ordered.push(node);
  }
  return ordered;
};

export const buildInitialRunTraces = (
  orderedNodes: readonly WorkflowBuilderNode[],
  completedImmediately: boolean,
): readonly WorkflowBuilderStepTrace[] =>
  orderedNodes.map((node, index) => ({
    nodeId: node.id,
    nodeName: node.name,
    status: completedImmediately ? "completed" : index === 0 ? "running" : "pending",
    durationMs: node.estimatedMs ?? 36 + index * 18,
  }));

export const createBuilderNodeFromKind = (
  kind: WorkflowBuilderNodeKind,
  existingNodes: readonly WorkflowBuilderNode[],
  labels: WorkflowBuilderLabels,
  anchorNode?: WorkflowBuilderNode,
  position?: { x: number; y: number },
): WorkflowBuilderNode => {
  const index = existingNodes.length + 1;
  const fallbackX = anchorNode ? anchorNode.x + 272 : 48 + existingNodes.length * 260;
  const fallbackY = anchorNode ? anchorNode.y + (index % 2 === 0 ? 48 : -24) : 120;
  const defaultEstimated: Record<WorkflowBuilderNodeKind, number> = {
    trigger: 18,
    condition: 24,
    transform: 42,
    ai: 128,
    action: 56,
  };
  return {
    id: `wf-node-${index}`,
    kind,
    name: `${getBuilderKindLabel(kind, labels)} ${index}`,
    description: getBuilderKindDescription(kind, labels),
    x: Math.max(24, Math.round(position?.x ?? fallbackX)),
    y: Math.max(24, Math.round(position?.y ?? fallbackY)),
    estimatedMs: defaultEstimated[kind],
    params: [{ key: "mode", label: "执行模式", value: "default" }],
  };
};

export const useBuilderControlledState = <T>(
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

export const stripWorkflowBuilderProps = (
  props: WorkflowBuilderScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    selectedNodeId: _sni,
    defaultSelectedNodeId: _dsni,
    onSelectNode: _osn,
    onAddNode: _oan,
    onUpdateNode: _oun,
    onRunWorkflow: _orw,
    stepDelayMs: _sdm,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
