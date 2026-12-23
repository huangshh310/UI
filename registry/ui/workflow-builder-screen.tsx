// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * WorkflowBuilderScreen：可视化节点曲线画布构建器。
 * 左侧为可点击/拖拽添加的节点面板，中央为 SVG 贝塞尔曲线连接节点画布，
 * 右侧为节点配置检查器，顶部控制条支持按步骤顺序点亮执行轨迹并展示单步耗时。
 */

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  Check,
  CheckCircle2,
  Clock,
  GitBranch,
  Loader2,
  Play,
  Plus,
  RotateCcw,
  Save,
  Send,
  SlidersHorizontal,
  Sparkles,
  Workflow,
  Zap,
} from "lucide-react";
import {
  type ComponentProps,
  type DragEvent,
  type FormEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const workflowBuilderRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      embedded: {
        false: "h-[720px] min-h-[580px] rounded-2xl border border-border/60 shadow-xs",
        true: "h-full min-h-0",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const workflowBuilderRunBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      status: {
        idle: "bg-secondary text-muted-foreground",
        running: "bg-signal/12 text-signal",
        completed: "bg-success/12 text-success",
      },
    },
    defaultVariants: { status: "idle" },
  },
);

export const workflowBuilderKindBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      kind: {
        trigger: "bg-palette-blue/14 text-palette-blue",
        condition: "bg-palette-amber/16 text-palette-amber",
        transform: "bg-palette-teal/14 text-palette-teal",
        ai: "bg-palette-purple/14 text-palette-purple",
        action: "bg-palette-green/14 text-palette-green",
      },
    },
    defaultVariants: { kind: "action" },
  },
);

export const workflowBuilderKindIconVariants = cva(
  "box-border inline-flex size-6 shrink-0 items-center justify-center rounded-md",
  {
    variants: {
      kind: {
        trigger: "bg-palette-blue/14 text-palette-blue",
        condition: "bg-palette-amber/16 text-palette-amber",
        transform: "bg-palette-teal/14 text-palette-teal",
        ai: "bg-palette-purple/14 text-palette-purple",
        action: "bg-palette-green/14 text-palette-green",
      },
    },
    defaultVariants: { kind: "action" },
  },
);

export const workflowBuilderCanvasNodeVariants = cva(
  "box-border flex h-[88px] w-[216px] cursor-pointer appearance-none flex-col justify-between rounded-xl border-0 bg-card p-2.5 text-left shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.03)] transition-shadow duration-(--ui-duration-fast) outline-none hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_2px_6px_rgba(0,0,0,0.05)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "",
        true: "ring-1 ring-signal",
      },
      stepStatus: {
        idle: "",
        pending: "",
        running: "ring-1 ring-signal/70",
        completed: "ring-1 ring-success/70",
      },
    },
    compoundVariants: [
      {
        selected: true,
        stepStatus: "completed",
        class: "ring-1 ring-signal",
      },
    ],
    defaultVariants: { selected: false, stepStatus: "idle" },
  },
);

export const workflowBuilderTraceChipVariants = cva(
  "box-border inline-flex shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-full border-0 px-2 py-0.5 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      status: {
        pending:
          "bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60",
        running:
          "bg-signal/12 text-signal shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--ui-signal)_35%,transparent)]",
        completed:
          "bg-success/12 text-success shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--ui-success)_35%,transparent)]",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const builderPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const builderSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const builderPaletteButtonClass =
  "box-border flex w-full cursor-pointer appearance-none items-center gap-2.5 rounded-lg border-0 bg-card px-2.5 py-2 text-left shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const builderInputClass =
  "box-border h-7 w-full rounded-md border-0 bg-secondary/45 px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground transition-colors duration-(--ui-duration-fast) focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const builderTextareaClass =
  "box-border min-h-[60px] w-full resize-y rounded-md border-0 bg-secondary/45 px-2.5 py-1.5 text-xs leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground transition-colors duration-(--ui-duration-fast) focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const builderScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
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
const BUILDER_NODE_WIDTH = 216;
const BUILDER_NODE_HEIGHT = 88;
const BUILDER_NODE_KINDS: readonly WorkflowBuilderNodeKind[] = [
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

const formatBuilderNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const isWorkflowBuilderDataEmpty = (data?: WorkflowBuilderData): boolean => {
  if (!data) return true;
  return data.nodes.length === 0;
};

const getBuilderKindLabel = (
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

const getBuilderKindDescription = (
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

const getBuilderRunStatusLabel = (
  status: WorkflowBuilderRunStatus,
  labels: WorkflowBuilderLabels,
): string => {
  if (status === "running") return labels.runStatusRunning;
  if (status === "completed") return labels.runStatusCompleted;
  return labels.runStatusIdle;
};

interface BuilderBezierGeometry {
  path: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  midX: number;
  midY: number;
}

const computeBuilderBezier = (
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

const computeBuilderCanvasBounds = (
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

const computeExecutionOrder = (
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

const buildInitialRunTraces = (
  orderedNodes: readonly WorkflowBuilderNode[],
  completedImmediately: boolean,
): readonly WorkflowBuilderStepTrace[] =>
  orderedNodes.map((node, index) => ({
    nodeId: node.id,
    nodeName: node.name,
    status: completedImmediately ? "completed" : index === 0 ? "running" : "pending",
    durationMs: node.estimatedMs ?? 36 + index * 18,
  }));

const createBuilderNodeFromKind = (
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

const useBuilderControlledState = <T,>(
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

const stripWorkflowBuilderProps = (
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
interface BuilderTopBarProps {
  title: string;
  subtitle?: string;
  nodeCount: number;
  edgeCount: number;
  runStatus: WorkflowBuilderRunStatus;
  totalDurationMs: number;
  hasTraces: boolean;
  labels: WorkflowBuilderLabels;
  formatValue?: (value: number) => string;
  onRunWorkflow: () => void;
  onResetRun: () => void;
}

const BuilderTopBarTitle = (
  props: Pick<
    BuilderTopBarProps,
    "title" | "subtitle" | "nodeCount" | "edgeCount" | "runStatus" | "labels" | "formatValue"
  >,
) => (
  <div className="flex min-w-0 flex-wrap items-center gap-2">
    <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <Workflow className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="hidden text-[11px] text-muted-foreground @[640px]:inline">工作流 /</span>
      <h2 className="m-0 truncate text-[12px] font-semibold text-foreground">{props.title}</h2>
    </div>
    <span className={workflowBuilderRunBadgeVariants({ status: props.runStatus })}>
      {getBuilderRunStatusLabel(props.runStatus, props.labels)}
    </span>
    <span className="hidden truncate text-[11px] text-muted-foreground tabular-nums @[760px]:inline">
      {props.subtitle ? `${props.subtitle} · ` : ""}
      {props.labels.nodesCount(formatBuilderNumber(props.nodeCount, props.formatValue))} ·{" "}
      {props.labels.edgesCount(formatBuilderNumber(props.edgeCount, props.formatValue))}
    </span>
  </div>
);

const BuilderTopBarActions = (
  props: Pick<
    BuilderTopBarProps,
    | "nodeCount"
    | "runStatus"
    | "totalDurationMs"
    | "hasTraces"
    | "labels"
    | "formatValue"
    | "onRunWorkflow"
    | "onResetRun"
  >,
) => (
  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
    {props.hasTraces && (
      <span className="inline-flex h-7 items-center gap-1 rounded-lg bg-secondary/70 px-2 font-mono text-[11px] font-medium text-foreground tabular-nums">
        <Clock className="size-3 text-muted-foreground" aria-hidden="true" />
        {props.labels.totalDurationLabel(
          formatBuilderNumber(props.totalDurationMs, props.formatValue),
        )}
      </span>
    )}
    {props.hasTraces && (
      <button
        type="button"
        disabled={props.runStatus === "running"}
        onClick={props.onResetRun}
        className={builderSecondaryButtonClass}
      >
        <RotateCcw className="size-3" aria-hidden="true" />
        {props.labels.resetRun}
      </button>
    )}
    <button
      type="button"
      disabled={props.runStatus === "running" || props.nodeCount === 0}
      onClick={props.onRunWorkflow}
      className={builderPrimaryButtonClass}
    >
      <Play className="size-3" aria-hidden="true" />
      {props.runStatus === "running" ? props.labels.runningWorkflow : props.labels.runWorkflow}
    </button>
  </div>
);

const BuilderTopBar = (props: BuilderTopBarProps) => (
  <header
    data-slot="workflow-builder-header"
    className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
  >
    <BuilderTopBarTitle
      title={props.title}
      subtitle={props.subtitle}
      nodeCount={props.nodeCount}
      edgeCount={props.edgeCount}
      runStatus={props.runStatus}
      labels={props.labels}
      formatValue={props.formatValue}
    />
    <BuilderTopBarActions
      nodeCount={props.nodeCount}
      runStatus={props.runStatus}
      totalDurationMs={props.totalDurationMs}
      hasTraces={props.hasTraces}
      labels={props.labels}
      formatValue={props.formatValue}
      onRunWorkflow={props.onRunWorkflow}
      onResetRun={props.onResetRun}
    />
  </header>
);

const BuilderTraceStepItem = ({
  trace,
  index,
  labels,
  formatValue,
  onSelectNode,
}: {
  trace: WorkflowBuilderStepTrace;
  index: number;
  labels: WorkflowBuilderLabels;
  formatValue?: (value: number) => string;
  onSelectNode: (nodeId: string) => void;
}) => (
  <li className="shrink-0">
    <button
      type="button"
      data-slot="workflow-trace-step"
      data-status={trace.status}
      onClick={() => onSelectNode(trace.nodeId)}
      className={workflowBuilderTraceChipVariants({ status: trace.status })}
    >
      {trace.status === "completed" && (
        <CheckCircle2 className="size-3 shrink-0" aria-hidden="true" />
      )}
      {trace.status === "running" && (
        <Loader2
          className="size-3 shrink-0 animate-spin motion-reduce:animate-none"
          aria-hidden="true"
        />
      )}
      <span>
        {index + 1}. {trace.nodeName}
      </span>
      {trace.status === "completed" && (
        <span className="font-mono tabular-nums">
          {labels.stepDurationLabel(formatBuilderNumber(trace.durationMs, formatValue))}
        </span>
      )}
    </button>
  </li>
);

const BuilderTraceBar = ({
  traces,
  labels,
  formatValue,
  onSelectNode,
}: {
  traces: readonly WorkflowBuilderStepTrace[];
  labels: WorkflowBuilderLabels;
  formatValue?: (value: number) => string;
  onSelectNode: (nodeId: string) => void;
}) => {
  if (traces.length === 0) return null;

  return (
    <section
      data-slot="workflow-builder-trace-bar"
      className="flex shrink-0 items-center gap-2 overflow-x-auto border-b border-border/60 bg-card px-4 py-1.5"
    >
      <span className="shrink-0 text-[11px] font-medium text-muted-foreground">
        {labels.traceHeading}
      </span>
      <ol className="m-0 flex list-none items-center gap-1.5 p-0">
        {traces.map((trace, index) => (
          <BuilderTraceStepItem
            key={trace.nodeId}
            trace={trace}
            index={index}
            labels={labels}
            formatValue={formatValue}
            onSelectNode={onSelectNode}
          />
        ))}
      </ol>
    </section>
  );
};
const BuilderNodeKindIcon = ({ kind }: { kind: WorkflowBuilderNodeKind }) => {
  if (kind === "trigger") return <Zap className="size-3 shrink-0" aria-hidden="true" />;
  if (kind === "condition") return <GitBranch className="size-3 shrink-0" aria-hidden="true" />;
  if (kind === "transform") {
    return <SlidersHorizontal className="size-3 shrink-0" aria-hidden="true" />;
  }
  if (kind === "ai") return <Sparkles className="size-3 shrink-0" aria-hidden="true" />;
  return <Send className="size-3 shrink-0" aria-hidden="true" />;
};

const BuilderPaletteCard = ({
  kind,
  labels,
  onAddKind,
}: {
  kind: WorkflowBuilderNodeKind;
  labels: WorkflowBuilderLabels;
  onAddKind: (kind: WorkflowBuilderNodeKind) => void;
}) => {
  const kindLabel = getBuilderKindLabel(kind, labels);
  return (
    <button
      type="button"
      draggable
      aria-label={labels.addNodeAction(kindLabel)}
      data-slot="workflow-palette-item"
      data-kind={kind}
      onClick={() => onAddKind(kind)}
      onDragStart={(event) => {
        event.dataTransfer.setData("application/x-matt-workflow-kind", kind);
        event.dataTransfer.effectAllowed = "copy";
      }}
      className={`${builderPaletteButtonClass} min-w-[172px] @[900px]:min-w-0`}
    >
      <span className={workflowBuilderKindIconVariants({ kind })}>
        <BuilderNodeKindIcon kind={kind} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-1 text-[12px] font-medium text-foreground">
          <span className="truncate">{kindLabel}</span>
          <Plus className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
        </span>
        <span className="mt-0.5 block truncate text-[10.5px] leading-snug text-muted-foreground">
          {getBuilderKindDescription(kind, labels)}
        </span>
      </span>
    </button>
  );
};

interface BuilderPalettePaneProps {
  regionLabel: string;
  labels: WorkflowBuilderLabels;
  onAddKind: (kind: WorkflowBuilderNodeKind) => void;
}

const BuilderPalettePane = ({ regionLabel, labels, onAddKind }: BuilderPalettePaneProps) => (
  <aside
    aria-label={regionLabel}
    data-slot="workflow-builder-palette"
    className="flex min-h-0 flex-col border-b border-border/60 bg-card @[900px]:border-r @[900px]:border-b-0"
  >
    <div className="border-b border-border/60 px-3 py-2">
      <h2 className="m-0 text-[11.5px] font-semibold text-foreground">{labels.paletteTitle}</h2>
      <p className="m-0 mt-0.5 text-[10.5px] text-muted-foreground">{labels.paletteHint}</p>
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={`${builderScrollAreaClass} flex flex-row gap-1.5 p-2.5 @[900px]:flex-col`}
    >
      {BUILDER_NODE_KINDS.map((kind) => (
        <BuilderPaletteCard key={kind} kind={kind} labels={labels} onAddKind={onAddKind} />
      ))}
    </div>
  </aside>
);
interface BuilderCanvasPaneProps {
  regionLabel: string;
  nodes: readonly WorkflowBuilderNode[];
  edges: readonly WorkflowBuilderEdge[];
  selectedNodeId: string;
  tracesById: ReadonlyMap<string, WorkflowBuilderStepTrace>;
  labels: WorkflowBuilderLabels;
  formatValue?: (value: number) => string;
  onSelectNode: (nodeId: string) => void;
  onDropKind: (kind: WorkflowBuilderNodeKind, position: { x: number; y: number }) => void;
}

const resolveEdgeStroke = (
  sourceStatus?: WorkflowBuilderStepTrace["status"],
  targetStatus?: WorkflowBuilderStepTrace["status"],
): { stroke: string; strokeWidth: number; active: boolean } => {
  if (targetStatus === "running") {
    return { stroke: "var(--ui-signal)", strokeWidth: 2, active: true };
  }
  if (sourceStatus === "completed" && targetStatus === "completed") {
    return { stroke: "var(--ui-success)", strokeWidth: 2, active: true };
  }
  if (sourceStatus === "completed" || sourceStatus === "running") {
    return { stroke: "var(--ui-signal)", strokeWidth: 2, active: true };
  }
  return { stroke: "var(--ui-border)", strokeWidth: 1.5, active: false };
};

const BuilderEdgeItem = (p: {
  source: WorkflowBuilderNode;
  target: WorkflowBuilderNode;
  tracesById: ReadonlyMap<string, WorkflowBuilderStepTrace>;
}) => {
  const geo = computeBuilderBezier(p.source, p.target);
  const style = resolveEdgeStroke(
    p.tracesById.get(p.source.id)?.status,
    p.tracesById.get(p.target.id)?.status,
  );
  const anchorProps = { r: 3, fill: "var(--ui-card)", stroke: style.stroke, strokeWidth: 1.5 };
  return (
    <g data-edge-active={style.active ? "true" : undefined}>
      <path
        d={geo.path}
        fill="none"
        stroke={style.stroke}
        strokeWidth={style.strokeWidth}
        strokeLinecap="round"
      />
      <circle cx={geo.startX} cy={geo.startY} {...anchorProps} />
      <circle cx={geo.endX} cy={geo.endY} {...anchorProps} />
    </g>
  );
};

const BuilderEdgesSvg = (p: {
  nodes: readonly WorkflowBuilderNode[];
  edges: readonly WorkflowBuilderEdge[];
  width: number;
  height: number;
  tracesById: ReadonlyMap<string, WorkflowBuilderStepTrace>;
}) => {
  const nodeMap = new Map(p.nodes.map((node) => [node.id, node]));
  return (
    <svg
      width={p.width}
      height={p.height}
      aria-hidden="true"
      data-slot="workflow-builder-edges"
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {p.edges.map((edge) => {
        const source = nodeMap.get(edge.sourceId);
        const target = nodeMap.get(edge.targetId);
        if (!source || !target) return null;
        return (
          <BuilderEdgeItem
            key={edge.id}
            source={source}
            target={target}
            tracesById={p.tracesById}
          />
        );
      })}
    </svg>
  );
};

const BuilderEdgeLabels = (p: {
  nodes: readonly WorkflowBuilderNode[];
  edges: readonly WorkflowBuilderEdge[];
}) => {
  const nodeMap = new Map(p.nodes.map((node) => [node.id, node]));
  return (
    <>
      {p.edges.map((edge) => {
        if (!edge.label) return null;
        const source = nodeMap.get(edge.sourceId);
        const target = nodeMap.get(edge.targetId);
        if (!source || !target) return null;
        const geo = computeBuilderBezier(source, target);
        return (
          <span
            key={`${edge.id}-label`}
            style={{ left: geo.midX, top: geo.midY }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-card px-2 py-0.5 text-[10px] font-medium text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
          >
            {edge.label}
          </span>
        );
      })}
    </>
  );
};

const BuilderNodeStatusBadge = (p: {
  trace?: WorkflowBuilderStepTrace;
  labels: WorkflowBuilderLabels;
  formatValue?: (value: number) => string;
}) => {
  if (p.trace?.status === "running") {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-signal">
        <Loader2 className="size-3 animate-spin motion-reduce:animate-none" aria-hidden="true" />
        {p.labels.stepStatusRunning}
      </span>
    );
  }
  if (p.trace?.status === "completed") {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-[10px] font-medium text-success tabular-nums">
        <CheckCircle2 className="size-3" aria-hidden="true" />
        {p.labels.stepDurationLabel(formatBuilderNumber(p.trace.durationMs, p.formatValue))}
      </span>
    );
  }
  return null;
};

const BuilderCanvasNodeCard = (p: {
  node: WorkflowBuilderNode;
  selected: boolean;
  trace?: WorkflowBuilderStepTrace;
  labels: WorkflowBuilderLabels;
  formatValue?: (value: number) => string;
  onSelect: (nodeId: string) => void;
}) => {
  const stepStatus = p.trace?.status ?? "idle";
  return (
    <button
      type="button"
      aria-pressed={p.selected}
      data-slot="workflow-canvas-node"
      data-node-id={p.node.id}
      data-step-status={stepStatus}
      onClick={() => p.onSelect(p.node.id)}
      style={{ left: p.node.x, top: p.node.y }}
      className={`absolute ${workflowBuilderCanvasNodeVariants({ selected: p.selected, stepStatus })}`}
    >
      <div className="flex w-full items-center justify-between gap-1.5">
        <span className={workflowBuilderKindBadgeVariants({ kind: p.node.kind })}>
          <BuilderNodeKindIcon kind={p.node.kind} />
          {getBuilderKindLabel(p.node.kind, p.labels)}
        </span>
        <BuilderNodeStatusBadge trace={p.trace} labels={p.labels} formatValue={p.formatValue} />
      </div>
      <div className="min-w-0">
        <span className="block truncate text-[12px] font-semibold text-foreground">
          {p.node.name}
        </span>
        {p.node.description && (
          <span className="mt-0.5 block truncate text-[10.5px] text-muted-foreground">
            {p.node.description}
          </span>
        )}
      </div>
    </button>
  );
};

const isBuilderNodeKind = (value: string): value is WorkflowBuilderNodeKind =>
  BUILDER_NODE_KINDS.some((kind) => kind === value);

const BuilderCanvasStage = (p: Omit<BuilderCanvasPaneProps, "regionLabel" | "onDropKind">) => {
  const bounds = computeBuilderCanvasBounds(p.nodes);
  return (
    <div
      className="relative"
      style={{
        width: bounds.width,
        height: bounds.height,
        backgroundImage:
          "radial-gradient(circle, color-mix(in srgb, var(--ui-border) 85%, transparent) 1px, transparent 1px)",
        backgroundSize: "16px 16px",
      }}
    >
      <BuilderEdgesSvg
        nodes={p.nodes}
        edges={p.edges}
        width={bounds.width}
        height={bounds.height}
        tracesById={p.tracesById}
      />
      <BuilderEdgeLabels nodes={p.nodes} edges={p.edges} />
      {p.nodes.map((node) => (
        <BuilderCanvasNodeCard
          key={node.id}
          node={node}
          selected={node.id === p.selectedNodeId}
          trace={p.tracesById.get(node.id)}
          labels={p.labels}
          formatValue={p.formatValue}
          onSelect={p.onSelectNode}
        />
      ))}
    </div>
  );
};

const BuilderCanvasPane = (props: BuilderCanvasPaneProps) => {
  const [dropActive, setDropActive] = useState(false);

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    if (!dropActive) setDropActive(true);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDropActive(false);
    const kind = event.dataTransfer.getData("application/x-matt-workflow-kind");
    if (!isBuilderNodeKind(kind)) return;
    const rect = event.currentTarget.getBoundingClientRect();
    props.onDropKind(kind, {
      x: event.clientX - rect.left + event.currentTarget.scrollLeft - 108,
      y: event.clientY - rect.top + event.currentTarget.scrollTop - 44,
    });
  };

  return (
    <section
      aria-label={props.regionLabel}
      data-slot="workflow-builder-canvas"
      data-drop-active={dropActive ? "true" : undefined}
      className="relative flex min-h-0 flex-1 flex-col bg-background/60"
    >
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        onDragOver={handleDragOver}
        onDragLeave={() => setDropActive(false)}
        onDrop={handleDrop}
        className={builderScrollAreaClass}
      >
        <BuilderCanvasStage
          nodes={props.nodes}
          edges={props.edges}
          selectedNodeId={props.selectedNodeId}
          tracesById={props.tracesById}
          labels={props.labels}
          formatValue={props.formatValue}
          onSelectNode={props.onSelectNode}
        />
      </div>
    </section>
  );
};
interface BuilderInspectorPaneProps {
  regionLabel: string;
  node?: WorkflowBuilderNode;
  trace?: WorkflowBuilderStepTrace;
  labels: WorkflowBuilderLabels;
  formatValue?: (value: number) => string;
  onUpdateNode: (updated: WorkflowBuilderNode) => void;
}

const BuilderParamRow = ({
  param,
  index,
  uid,
  labels,
  onChange,
}: {
  param: WorkflowBuilderNodeParam;
  index: number;
  uid: string;
  labels: WorkflowBuilderLabels;
  onChange: (index: number, next: WorkflowBuilderNodeParam) => void;
}) => (
  <div className="flex flex-col gap-1.5 rounded-lg bg-card p-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
    <div className="flex items-center justify-between gap-2">
      <label htmlFor={`${uid}-param-${index}`} className="text-[11px] font-medium text-foreground">
        {param.label || param.key}
      </label>
      <span className="font-mono text-[10px] text-muted-foreground">{param.key}</span>
    </div>
    <input
      id={`${uid}-param-${index}`}
      type="text"
      aria-label={param.label || param.key}
      placeholder={labels.paramValuePlaceholder}
      value={param.value}
      onChange={(event) => onChange(index, { ...param, value: event.target.value })}
      className={builderInputClass}
    />
  </div>
);

const BuilderInspectorMeta = ({
  node,
  trace,
  labels,
  formatValue,
}: {
  node: WorkflowBuilderNode;
  trace?: WorkflowBuilderStepTrace;
  labels: WorkflowBuilderLabels;
  formatValue?: (value: number) => string;
}) => (
  <>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className={workflowBuilderKindBadgeVariants({ kind: node.kind })}>
        <BuilderNodeKindIcon kind={node.kind} />
        {getBuilderKindLabel(node.kind, labels)}
      </span>
      <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {labels.positionSummary(
          formatBuilderNumber(node.x, formatValue),
          formatBuilderNumber(node.y, formatValue),
        )}
      </span>
    </div>
    {trace?.status === "completed" && (
      <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-success/12 px-2.5 py-1 text-[11px] font-medium text-success tabular-nums">
        <Check className="size-3 shrink-0" aria-hidden="true" />
        {labels.stepStatusCompleted} ·{" "}
        {labels.stepDurationLabel(formatBuilderNumber(trace.durationMs, formatValue))}
      </div>
    )}
  </>
);

const BuilderInspectorBasicFields = ({
  uid,
  name,
  description,
  labels,
  onNameChange,
  onDescriptionChange,
}: {
  uid: string;
  name: string;
  description: string;
  labels: WorkflowBuilderLabels;
  onNameChange: (next: string) => void;
  onDescriptionChange: (next: string) => void;
}) => (
  <>
    <label htmlFor={`${uid}-name`} className="flex flex-col gap-1 text-[11.5px] text-foreground">
      <span className="font-medium text-muted-foreground">{labels.fieldNodeName}</span>
      <input
        id={`${uid}-name`}
        type="text"
        required
        value={name}
        onChange={(event) => onNameChange(event.target.value)}
        className={builderInputClass}
      />
    </label>
    <label htmlFor={`${uid}-desc`} className="flex flex-col gap-1 text-[11.5px] text-foreground">
      <span className="font-medium text-muted-foreground">{labels.fieldNodeDescription}</span>
      <textarea
        id={`${uid}-desc`}
        value={description}
        onChange={(event) => onDescriptionChange(event.target.value)}
        className={builderTextareaClass}
      />
    </label>
  </>
);

const BuilderInspectorParamsSection = ({
  uid,
  params,
  labels,
  onAddParam,
  onParamChange,
}: {
  uid: string;
  params: readonly WorkflowBuilderNodeParam[];
  labels: WorkflowBuilderLabels;
  onAddParam: () => void;
  onParamChange: (index: number, next: WorkflowBuilderNodeParam) => void;
}) => (
  <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
    <div className="flex items-center justify-between gap-2">
      <legend className="p-0 text-[11.5px] font-semibold text-foreground">
        {labels.fieldParamsHeading}
      </legend>
      <button type="button" onClick={onAddParam} className={builderSecondaryButtonClass}>
        <Plus className="size-3" aria-hidden="true" />
        {labels.addParamAction}
      </button>
    </div>
    {params.map((param, index) => (
      <BuilderParamRow
        key={`${param.key}-${index}`}
        param={param}
        index={index}
        uid={uid}
        labels={labels}
        onChange={onParamChange}
      />
    ))}
  </fieldset>
);

const useBuilderInspectorDraft = (node: WorkflowBuilderNode, labels: WorkflowBuilderLabels) => {
  const [name, setName] = useState(node.name);
  const [description, setDescription] = useState(node.description ?? "");
  const [params, setParams] = useState<readonly WorkflowBuilderNodeParam[]>(node.params);
  const [justSaved, setJustSaved] = useState(false);

  return {
    name,
    description,
    params,
    justSaved,
    setJustSaved,
    onNameChange: (next: string) => {
      setName(next);
      setJustSaved(false);
    },
    onDescriptionChange: (next: string) => {
      setDescription(next);
      setJustSaved(false);
    },
    onAddParam: () => {
      const num = params.length + 1;
      setParams((prev) => [
        ...prev,
        { key: `param_${num}`, label: `${labels.paramKeyPlaceholder} ${num}`, value: "" },
      ]);
      setJustSaved(false);
    },
    onParamChange: (index: number, next: WorkflowBuilderNodeParam) => {
      setParams((prev) => prev.map((item, idx) => (idx === index ? next : item)));
      setJustSaved(false);
    },
  };
};

const BuilderInspectorFooter = ({
  justSaved,
  labels,
}: {
  justSaved: boolean;
  labels: WorkflowBuilderLabels;
}) => (
  <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-3">
    <span className="inline-flex items-center gap-1 text-[11px] text-success">
      {justSaved && <Check className="size-3" aria-hidden="true" />}
      {justSaved ? labels.savedHint : ""}
    </span>
    <button type="submit" className={builderPrimaryButtonClass}>
      <Save className="size-3" aria-hidden="true" />
      {labels.saveNodeAction}
    </button>
  </div>
);

const BuilderInspectorForm = (props: {
  node: WorkflowBuilderNode;
  trace?: WorkflowBuilderStepTrace;
  labels: WorkflowBuilderLabels;
  formatValue?: (value: number) => string;
  onUpdateNode: (updated: WorkflowBuilderNode) => void;
}) => {
  const uid = useId();
  const draft = useBuilderInspectorDraft(props.node, props.labels);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = draft.name.trim();
    if (!trimmed) return;
    props.onUpdateNode({
      ...props.node,
      name: trimmed,
      description: draft.description.trim() || undefined,
      params: draft.params,
    });
    draft.setJustSaved(true);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 p-3">
      <BuilderInspectorMeta
        node={props.node}
        trace={props.trace}
        labels={props.labels}
        formatValue={props.formatValue}
      />
      <BuilderInspectorBasicFields
        uid={uid}
        name={draft.name}
        description={draft.description}
        labels={props.labels}
        onNameChange={draft.onNameChange}
        onDescriptionChange={draft.onDescriptionChange}
      />
      <BuilderInspectorParamsSection
        uid={uid}
        params={draft.params}
        labels={props.labels}
        onAddParam={draft.onAddParam}
        onParamChange={draft.onParamChange}
      />
      <BuilderInspectorFooter justSaved={draft.justSaved} labels={props.labels} />
    </form>
  );
};

const BuilderInspectorPane = ({
  regionLabel,
  node,
  trace,
  labels,
  formatValue,
  onUpdateNode,
}: BuilderInspectorPaneProps) => (
  <aside
    aria-label={regionLabel}
    data-slot="workflow-builder-inspector"
    className="flex min-h-0 flex-col border-t border-border/60 bg-card @[900px]:border-t-0 @[900px]:border-l"
  >
    <div className="border-b border-border/60 px-3 py-2">
      <h2 className="m-0 text-[11.5px] font-semibold text-foreground">{labels.inspectorTitle}</h2>
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={builderScrollAreaClass}
    >
      {node ? (
        <BuilderInspectorForm
          key={`${node.id}-${node.name}-${node.params.length}`}
          node={node}
          trace={trace}
          labels={labels}
          formatValue={formatValue}
          onUpdateNode={onUpdateNode}
        />
      ) : (
        <p className="m-0 p-4 text-xs text-muted-foreground">{labels.inspectorEmptyHint}</p>
      )}
    </div>
  </aside>
);
const EMPTY_BUILDER_DATA: WorkflowBuilderData = { title: "", nodes: [], edges: [] };

const mergeBuilderNodes = (
  base: readonly WorkflowBuilderNode[],
  added: readonly WorkflowBuilderNode[],
  patches: Readonly<Record<string, WorkflowBuilderNode>>,
): readonly WorkflowBuilderNode[] =>
  [...base, ...added].map((node) => (Object.hasOwn(patches, node.id) ? patches[node.id]! : node));

const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const advanceStepTraces = (
  prev: readonly WorkflowBuilderStepTrace[],
  stepIndex: number,
): readonly WorkflowBuilderStepTrace[] =>
  prev.map((item, idx) => {
    if (idx <= stepIndex) return { ...item, status: "completed" };
    if (idx === stepIndex + 1) return { ...item, status: "running" };
    return item;
  });

const useBuilderRunController = (stepDelayMs: number) => {
  const [runStatus, setRunStatus] = useState<WorkflowBuilderRunStatus>("idle");
  const [traces, setTraces] = useState<readonly WorkflowBuilderStepTrace[]>([]);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    for (const timer of timersRef.current) clearTimeout(timer);
    timersRef.current = [];
  };

  useEffect(
    () => () => {
      for (const timer of timersRef.current) clearTimeout(timer);
      timersRef.current = [];
    },
    [],
  );

  const resetRun = () => {
    clearTimers();
    setRunStatus("idle");
    setTraces([]);
  };

  const startRun = (
    orderedNodes: readonly WorkflowBuilderNode[],
    onRunWorkflow?: (items: readonly WorkflowBuilderStepTrace[]) => void,
  ) => {
    clearTimers();
    if (orderedNodes.length === 0) return;
    const effectiveDelay = prefersReducedMotion() ? 0 : Math.max(0, stepDelayMs);
    const completedNow = effectiveDelay === 0;
    const initialTraces = buildInitialRunTraces(orderedNodes, completedNow);
    setTraces(initialTraces);
    setRunStatus(completedNow ? "completed" : "running");
    onRunWorkflow?.(initialTraces);
    if (completedNow) return;

    orderedNodes.forEach((_, stepIndex) => {
      const timer = setTimeout(
        () => {
          setTraces((prev) => advanceStepTraces(prev, stepIndex));
          if (stepIndex === orderedNodes.length - 1) setRunStatus("completed");
        },
        (stepIndex + 1) * effectiveDelay,
      );
      timersRef.current.push(timer);
    });
  };

  return { runStatus, traces, startRun, resetRun };
};

const useWorkflowBuilderState = <TSource,>(props: WorkflowBuilderScreenProps<TSource>) => {
  const adapted = useAdaptedData<WorkflowBuilderData, TSource>(props);
  const model = adapted ?? EMPTY_BUILDER_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_WORKFLOW_BUILDER_LABELS, ...props.labels }),
    [props.labels],
  );
  const [addedNodes, setAddedNodes] = useState<readonly WorkflowBuilderNode[]>([]);
  const [addedEdges, setAddedEdges] = useState<readonly WorkflowBuilderEdge[]>([]);
  const [nodePatches, setNodePatches] = useState<Readonly<Record<string, WorkflowBuilderNode>>>({});
  const nodes = useMemo(
    () => mergeBuilderNodes(model.nodes, addedNodes, nodePatches),
    [model.nodes, addedNodes, nodePatches],
  );
  const edges = useMemo(() => [...model.edges, ...addedEdges], [model.edges, addedEdges]);
  const [selectedNodeId, setSelectedNodeId] = useBuilderControlledState(
    props.selectedNodeId,
    props.defaultSelectedNodeId ?? model.nodes[0]?.id ?? "",
    props.onSelectNode,
  );
  const run = useBuilderRunController(props.stepDelayMs ?? 240);
  const tracesById = useMemo(
    () => new Map(run.traces.map((trace) => [trace.nodeId, trace])),
    [run.traces],
  );
  const totalDurationMs = useMemo(
    () =>
      run.traces.reduce(
        (sum, item) => (item.status === "completed" ? sum + item.durationMs : sum),
        0,
      ),
    [run.traces],
  );

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isWorkflowBuilderDataEmpty(adapted)),
    nodes,
    edges,
    selectedNodeId,
    setSelectedNodeId,
    run,
    tracesById,
    totalDurationMs,
    setAddedNodes,
    setAddedEdges,
    setNodePatches,
  };
};

const createWorkflowBuilderActions = <TSource,>(
  props: WorkflowBuilderScreenProps<TSource>,
  state: ReturnType<typeof useWorkflowBuilderState>,
) => ({
  onAddNode: (kind: WorkflowBuilderNodeKind, position?: { x: number; y: number }) => {
    const anchor =
      state.nodes.find((item) => item.id === state.selectedNodeId) ??
      state.nodes[state.nodes.length - 1];
    const created = createBuilderNodeFromKind(kind, state.nodes, state.labels, anchor, position);
    const createdEdge: WorkflowBuilderEdge | undefined = anchor
      ? { id: `wf-edge-${state.edges.length + 1}`, sourceId: anchor.id, targetId: created.id }
      : undefined;
    state.setAddedNodes((prev) => [...prev, created]);
    if (createdEdge) state.setAddedEdges((prev) => [...prev, createdEdge]);
    state.setSelectedNodeId(created.id);
    props.onAddNode?.(created, createdEdge);
  },
  onUpdateNode: (updated: WorkflowBuilderNode) => {
    state.setNodePatches((prev) => ({ ...prev, [updated.id]: updated }));
    props.onUpdateNode?.(updated);
  },
  onRunWorkflow: () => {
    const ordered = computeExecutionOrder(state.nodes, state.edges);
    state.run.startRun(ordered, props.onRunWorkflow);
  },
});
const WorkflowBuilderGrid = ({
  uid,
  state,
  actions,
  selectedNode,
  formatValue,
}: {
  uid: string;
  state: ReturnType<typeof useWorkflowBuilderState>;
  actions: ReturnType<typeof createWorkflowBuilderActions>;
  selectedNode?: WorkflowBuilderNode;
  formatValue?: (value: number) => string;
}) => (
  <div className="grid min-h-0 flex-1 grid-cols-1 @[900px]:grid-cols-[224px_minmax(0,1fr)_272px]">
    <BuilderPalettePane
      regionLabel={`${state.labels.paletteRegionLabel} (${uid})`}
      labels={state.labels}
      onAddKind={(kind) => actions.onAddNode(kind)}
    />
    <BuilderCanvasPane
      regionLabel={`${state.labels.canvasRegionLabel} (${uid})`}
      nodes={state.nodes}
      edges={state.edges}
      selectedNodeId={selectedNode?.id ?? ""}
      tracesById={state.tracesById}
      labels={state.labels}
      formatValue={formatValue}
      onSelectNode={state.setSelectedNodeId}
      onDropKind={(kind, pos) => actions.onAddNode(kind, pos)}
    />
    <BuilderInspectorPane
      regionLabel={`${state.labels.inspectorRegionLabel} (${uid})`}
      node={selectedNode}
      trace={selectedNode ? state.tracesById.get(selectedNode.id) : undefined}
      labels={state.labels}
      formatValue={formatValue}
      onUpdateNode={actions.onUpdateNode}
    />
  </div>
);

const WorkflowBuilderWorkspace = ({
  uid,
  state,
  actions,
  formatValue,
}: {
  uid: string;
  state: ReturnType<typeof useWorkflowBuilderState>;
  actions: ReturnType<typeof createWorkflowBuilderActions>;
  formatValue?: (value: number) => string;
}) => {
  const selectedNode =
    state.nodes.find((item) => item.id === state.selectedNodeId) ?? state.nodes[0];

  return (
    <>
      <BuilderTopBar
        title={state.model.title}
        subtitle={state.model.subtitle}
        nodeCount={state.nodes.length}
        edgeCount={state.edges.length}
        runStatus={state.run.runStatus}
        totalDurationMs={state.totalDurationMs}
        hasTraces={state.run.traces.length > 0}
        labels={state.labels}
        formatValue={formatValue}
        onRunWorkflow={actions.onRunWorkflow}
        onResetRun={state.run.resetRun}
      />
      <BuilderTraceBar
        traces={state.run.traces}
        labels={state.labels}
        formatValue={formatValue}
        onSelectNode={state.setSelectedNodeId}
      />
      <WorkflowBuilderGrid
        uid={uid}
        state={state}
        actions={actions}
        selectedNode={selectedNode}
        formatValue={formatValue}
      />
    </>
  );
};

const wrapBuilderShell = <TSource,>(
  props: WorkflowBuilderScreenProps<TSource>,
  content: ReactNode,
) =>
  props.shell ? (
    <AppShell
      frame={props.shell}
      data={props.shellData}
      showWorkspace={false}
      header={false}
      className={props.className}
      style={props.style}
    >
      {content}
    </AppShell>
  ) : (
    content
  );

export const WorkflowBuilderScreen = <TSource = WorkflowBuilderData,>(
  props: WorkflowBuilderScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useWorkflowBuilderState(props);
  const actions = createWorkflowBuilderActions(props, state);
  const isEmbedded = Boolean(props.shell);
  const content = (
    <div
      {...stripWorkflowBuilderProps(props)}
      data-slot="workflow-builder-screen"
      data-run-status={state.run.runStatus}
      className={cn(
        workflowBuilderRootVariants({ embedded: isEmbedded }),
        isEmbedded ? undefined : props.className,
      )}
      style={isEmbedded ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="min-h-full flex-1"
      >
        <WorkflowBuilderWorkspace
          uid={uid}
          state={state}
          actions={actions}
          formatValue={props.formatValue}
        />
      </DataState>
    </div>
  );

  return wrapBuilderShell(props, content);
};
