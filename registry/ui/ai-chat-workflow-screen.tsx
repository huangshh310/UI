// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AiChatWorkflowScreen：对话驱动的自动化工作流画布构建台。
 * 左侧窄对话栏呈现需求流与建议修复卡片，右侧上方为点阵水平工作流画布，下方停靠执行日志与样例数据面板。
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
  AlertTriangle,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  Circle,
  CircleDashed,
  Clock,
  GitBranch,
  LayoutGrid,
  Maximize2,
  Mic,
  Minus,
  Play,
  Plus,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  SquarePen,
  Table2,
  Workflow,
  Wrench,
  XCircle,
  Zap,
} from "lucide-react";
import {
  type ComponentProps,
  type FormEvent,
  type ReactNode,
  useCallback,
  useId,
  useMemo,
  useState,
} from "react";

export const aiChatWorkflowRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      embedded: {
        false: "h-[740px] min-h-[580px] rounded-2xl border border-border shadow-xs",
        true: "h-full min-h-0",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const aiChatWorkflowStatusVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      tone: {
        idle: "bg-secondary text-muted-foreground",
        pending: "bg-secondary text-muted-foreground",
        passed: "bg-success/12 text-success",
        warning: "bg-warning/16 text-warning",
        failed: "bg-destructive/12 text-destructive",
        draft: "bg-secondary text-foreground",
        sandbox: "bg-warning/16 text-warning",
        production: "bg-success/12 text-success",
      },
    },
    defaultVariants: { tone: "idle" },
  },
);

export const workflowNodeGroupTagVariants = cva(
  "inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      kind: {
        trigger: "bg-palette-blue/14 text-palette-blue",
        transform: "bg-palette-purple/14 text-palette-purple",
        condition: "bg-palette-amber/16 text-palette-amber",
        action: "bg-palette-green/14 text-palette-green",
      },
    },
    defaultVariants: { kind: "action" },
  },
);

export const workflowNodeIconTileVariants = cva(
  "inline-flex size-6 shrink-0 items-center justify-center rounded-lg",
  {
    variants: {
      kind: {
        trigger: "bg-palette-blue/14 text-palette-blue",
        transform: "bg-palette-purple/14 text-palette-purple",
        condition: "bg-palette-amber/16 text-palette-amber",
        action: "bg-palette-green/14 text-palette-green",
      },
    },
    defaultVariants: { kind: "action" },
  },
);

export const workflowCanvasDotBgClass =
  "bg-[radial-gradient(color-mix(in_oklab,var(--ui-border)_85%,transparent)_1px,transparent_1px)] [background-size:16px_16px]";

export const workflowPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground";

export const workflowCanvasRunPillClass =
  "pointer-events-auto box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-xl border-0 bg-card px-3 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_2px_8px_rgba(0,0,0,0.06)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const workflowFixButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground";

export const workflowChipButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center rounded-lg border-0 bg-card px-2 py-1 text-[11px] font-medium text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const workflowScrollAreaClass =
  "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const workflowComposerCardClass =
  "rounded-2xl bg-card px-3 pt-2.5 pb-2 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring),0_2px_8px_rgba(0,0,0,0.04)]";

export const workflowCanvasControlButtonClass =
  "box-border inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const workflowNodeCardClass =
  "box-border flex w-[204px] shrink-0 cursor-pointer appearance-none flex-col gap-1.5 rounded-xl border-0 bg-card p-2.5 text-left transition-shadow duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const workflowSampleRowClass =
  "box-border grid w-full cursor-pointer appearance-none grid-cols-[minmax(112px,1.15fr)_minmax(120px,1.4fr)_auto] items-center gap-2 border-0 border-b border-border/50 bg-transparent px-3 py-2 text-left transition-colors duration-(--ui-duration-fast) outline-none last:border-b-0 hover:bg-secondary/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring aria-pressed:bg-secondary/75";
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
const DEFAULT_AI_CHAT_WORKFLOW_LABELS: AiChatWorkflowLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  chatRegionLabel: "工作流对话与修复指令",
  canvasRegionLabel: "分步工作流画布与样例测试",
  composerLabel: "描述自动化流程需求或调整规则",
  composerPlaceholder: "输入流程修改需求，例如补充字段兜底或条件分支…",
  sendAction: "发送",
  userAuthor: "操作员",
  assistantAuthor: "流程助手",
  runSampleTest: "使用样例数据测试",
  approveProduction: "批准启用生产数据",
  productionEnabled: "已启用生产数据",
  applyFix: "应用建议修复",
  fixApplied: "已应用修复",
  retestNeeded: "修复已应用，待重测",
  sampleSectionTitle: "样例数据行测试结果",
  workflowSectionTitle: "分步工作流画布",
  stepsCount: (count) => `共 ${count} 个步骤`,
  sampleSummary: (passed, total) => `样例通过 ${passed}/${total}`,
  gateLockedHint: (remaining) =>
    `生产门禁：尚有 ${remaining} 条样例未通过，重测通过后可启用生产数据`,
  gateReadyHint: (total) => `全部 ${total} 条样例测试已通过，可批准启用生产数据`,
  gateApprovedHint: "已批准启用生产数据，当前流程运行于生产模式",
  gateNoSamplesHint: "生产门禁：请先配置并运行样例数据测试",
  nodeKindTrigger: "触发器",
  nodeKindCondition: "条件路由",
  nodeKindTransform: "字段映射",
  nodeKindAction: "动作节点",
  statusIdle: "待运行",
  statusPending: "待测试",
  statusPassed: "已通过",
  statusWarning: "需关注",
  statusFailed: "测试失败",
  envDraft: "草稿",
  envSandbox: "沙箱测试",
  envProduction: "生产已启用",
  latencyUnit: (ms) => `${ms} ms`,
  selectedNodeLabel: "当前节点配置",
  nodeHasFixHint: "存在建议修复",
};

interface ResolvedWorkflowNode extends AiWorkflowNode {
  effectiveStatus: AiWorkflowNodeStatus;
  fixApplied: boolean;
}

interface ResolvedWorkflowSampleRow extends AiWorkflowSampleRow {
  effectiveStatus: AiWorkflowSampleStatus;
  needsRetest: boolean;
  blockingFixIds: readonly string[];
}

interface WorkflowDerivedState {
  fixes: readonly AiWorkflowFixSuggestion[];
  fixById: ReadonlyMap<string, AiWorkflowFixSuggestion>;
  appliedFixSet: ReadonlySet<string>;
  nodes: readonly ResolvedWorkflowNode[];
  sampleRows: readonly ResolvedWorkflowSampleRow[];
  passedCount: number;
  remainingCount: number;
  canApproveProduction: boolean;
  isProductionApproved: boolean;
  environment: AiWorkflowEnvironment;
}

const formatWorkflowNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const isAiChatWorkflowDataEmpty = (data?: AiChatWorkflowData): boolean => {
  if (!data) return true;
  return data.nodes.length === 0 && data.messages.length === 0 && data.sampleRows.length === 0;
};

const collectWorkflowFixes = (model: AiChatWorkflowData): readonly AiWorkflowFixSuggestion[] => {
  const map = new Map<string, AiWorkflowFixSuggestion>();
  for (const fix of model.fixes ?? []) {
    map.set(fix.id, fix);
  }
  for (const msg of model.messages) {
    if (msg.fix && !map.has(msg.fix.id)) map.set(msg.fix.id, msg.fix);
  }
  return [...map.values()];
};

const getRowBlockingFixes = (
  row: AiWorkflowSampleRow,
  fixes: readonly AiWorkflowFixSuggestion[],
): readonly string[] => {
  const ids = new Set<string>();
  if (row.resolvedByFixId) ids.add(row.resolvedByFixId);
  for (const fix of fixes) {
    if (fix.targetRowIds?.includes(row.id)) ids.add(fix.id);
  }
  return [...ids];
};

const resolveSampleRow = (
  row: AiWorkflowSampleRow,
  fixes: readonly AiWorkflowFixSuggestion[],
  appliedSet: ReadonlySet<string>,
  passedRowIds: ReadonlySet<string>,
): ResolvedWorkflowSampleRow => {
  const blockingFixIds = getRowBlockingFixes(row, fixes);
  const allFixesApplied =
    blockingFixIds.length > 0 && blockingFixIds.every((id) => appliedSet.has(id));
  const effectiveStatus: AiWorkflowSampleStatus =
    row.status === "passed" || passedRowIds.has(row.id) ? "passed" : row.status;
  return {
    ...row,
    effectiveStatus,
    needsRetest: effectiveStatus !== "passed" && allFixesApplied,
    blockingFixIds,
  };
};

const resolveNode = (
  node: AiWorkflowNode,
  appliedSet: ReadonlySet<string>,
  passedNodeIds: ReadonlySet<string>,
): ResolvedWorkflowNode => {
  const fixApplied = Boolean(node.fixId && appliedSet.has(node.fixId));
  let effectiveStatus: AiWorkflowNodeStatus = node.status;
  if (node.status === "passed" || passedNodeIds.has(node.id)) {
    effectiveStatus = "passed";
  } else if (fixApplied && node.status === "failed") {
    effectiveStatus = "warning";
  }
  return { ...node, effectiveStatus, fixApplied };
};

const computePassableWorkflowIds = (
  model: AiChatWorkflowData,
  appliedFixSet: ReadonlySet<string>,
): { rowIds: readonly string[]; nodeIds: readonly string[] } => {
  const fixes = collectWorkflowFixes(model);
  const rowIds = model.sampleRows
    .filter((row) => {
      if (row.status === "passed") return true;
      const blockers = getRowBlockingFixes(row, fixes);
      if (blockers.length > 0) return blockers.every((id) => appliedFixSet.has(id));
      return row.status === "pending";
    })
    .map((row) => row.id);

  const nodeIds = model.nodes
    .filter((node) => {
      if (node.status === "passed") return true;
      if (node.fixId) return appliedFixSet.has(node.fixId);
      return node.status !== "failed";
    })
    .map((node) => node.id);

  return { rowIds, nodeIds };
};

const deriveWorkflowState = (
  model: AiChatWorkflowData,
  appliedFixIds: readonly string[],
  passedRowIds: readonly string[],
  passedNodeIds: readonly string[],
  productionApproved: boolean,
): WorkflowDerivedState => {
  const fixes = collectWorkflowFixes(model);
  const fixById = new Map(fixes.map((item) => [item.id, item]));
  const appliedFixSet = new Set<string>(appliedFixIds);
  for (const fix of fixes) {
    if (fix.applied) appliedFixSet.add(fix.id);
  }
  const passedRowSet = new Set(passedRowIds);
  const passedNodeSet = new Set(passedNodeIds);
  const sampleRows = model.sampleRows.map((row) =>
    resolveSampleRow(row, fixes, appliedFixSet, passedRowSet),
  );
  const nodes = model.nodes.map((node) => resolveNode(node, appliedFixSet, passedNodeSet));
  const passedCount = sampleRows.filter((row) => row.effectiveStatus === "passed").length;
  const remainingCount = sampleRows.length - passedCount;
  const isProductionApproved = Boolean(productionApproved || model.productionApproved);
  const environment: AiWorkflowEnvironment = isProductionApproved
    ? "production"
    : (model.environment ?? (passedRowIds.length > 0 ? "sandbox" : "draft"));

  return {
    fixes,
    fixById,
    appliedFixSet,
    nodes,
    sampleRows,
    passedCount,
    remainingCount,
    canApproveProduction: sampleRows.length > 0 && remainingCount === 0,
    isProductionApproved,
    environment,
  };
};

const getWorkflowNodeKindLabel = (
  kind: AiWorkflowNodeKind,
  labels: AiChatWorkflowLabels,
): string => {
  if (kind === "trigger") return labels.nodeKindTrigger;
  if (kind === "condition") return labels.nodeKindCondition;
  if (kind === "transform") return labels.nodeKindTransform;
  return labels.nodeKindAction;
};

const getWorkflowStatusLabel = (
  status: AiWorkflowNodeStatus | AiWorkflowSampleStatus,
  labels: AiChatWorkflowLabels,
): string => {
  if (status === "passed") return labels.statusPassed;
  if (status === "failed") return labels.statusFailed;
  if (status === "warning") return labels.statusWarning;
  if (status === "pending") return labels.statusPending;
  return labels.statusIdle;
};

const getWorkflowEnvLabel = (env: AiWorkflowEnvironment, labels: AiChatWorkflowLabels): string => {
  if (env === "production") return labels.envProduction;
  if (env === "sandbox") return labels.envSandbox;
  return labels.envDraft;
};

const collectUnreferencedWorkflowFixes = (
  messages: AiChatWorkflowData["messages"],
  fixes: readonly AiWorkflowFixSuggestion[],
): readonly AiWorkflowFixSuggestion[] => {
  const referenced = new Set<string>();
  for (const msg of messages) {
    const id = msg.fixId ?? msg.fix?.id;
    if (id) referenced.add(id);
  }
  return fixes.filter((fix) => !referenced.has(fix.id));
};

const useWorkflowControlledState = <T,>(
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

const stripWorkflowScreenProps = (
  props: AiChatWorkflowScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    selectedSampleRowId: _ssri,
    defaultSelectedSampleRowId: _dssri,
    onSelectSampleRow: _ossr,
    appliedFixIds: _afi,
    defaultAppliedFixIds: _dafi,
    productionApproved: _pa,
    defaultProductionApproved: _dpa,
    onSendMessage: _osm,
    onApplyFix: _oaf,
    onRunSampleTest: _orst,
    onApproveProduction: _oap,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface WorkflowChatPaneProps {
  regionLabel: string;
  messages: readonly AiWorkflowChatMessage[];
  derived: WorkflowDerivedState;
  quickPrompts: readonly string[];
  composerPlaceholder?: string;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onApplyFix: (fixId: string) => void;
  onSendMessage: (content: string) => void;
}

const WorkflowGateNotice = (p: {
  derived: WorkflowDerivedState;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
}) => {
  const ready = p.derived.isProductionApproved || p.derived.canApproveProduction;
  const totalText = formatWorkflowNumber(p.derived.sampleRows.length, p.formatValue);
  const remainingText = formatWorkflowNumber(p.derived.remainingCount, p.formatValue);
  const text = p.derived.isProductionApproved
    ? p.labels.gateApprovedHint
    : ready
      ? p.labels.gateReadyHint(totalText)
      : p.derived.sampleRows.length === 0
        ? p.labels.gateNoSamplesHint
        : p.labels.gateLockedHint(remainingText);

  return (
    <div
      data-slot="workflow-gate-banner"
      data-gate-state={p.derived.isProductionApproved ? "approved" : ready ? "ready" : "locked"}
      className={cn(
        "mx-3 mb-2 flex items-start gap-1.5 rounded-xl px-2.5 py-2 text-[11px] leading-snug",
        ready ? "bg-success/10 text-success" : "bg-warning/14 text-warning",
      )}
    >
      {ready ? (
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <ShieldAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
      )}
      <p className="m-0 font-medium">{text}</p>
    </div>
  );
};

const WorkflowFixCard = (p: {
  fix: AiWorkflowFixSuggestion;
  applied: boolean;
  labels: AiChatWorkflowLabels;
  onApply: (fixId: string) => void;
}) => (
  <div
    data-slot="workflow-fix-card"
    data-fix-id={p.fix.id}
    data-applied={p.applied ? "true" : "false"}
    className="mt-2.5 flex flex-col gap-2 rounded-xl bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)]"
  >
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <p className="m-0 text-[12px] font-semibold text-foreground">{p.fix.title}</p>
        <p className="m-0 mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">
          {p.fix.description}
        </p>
      </div>
      {p.applied && (
        <span className={aiChatWorkflowStatusVariants({ tone: "passed" })}>
          <CheckCircle2 className="size-3" aria-hidden="true" />
          {p.labels.fixApplied}
        </span>
      )}
    </div>
    {p.fix.patchPreview && (
      <pre className="m-0 overflow-x-auto rounded-lg bg-secondary/70 px-2.5 py-1.5 font-mono text-[10.5px] text-foreground">
        {p.fix.patchPreview}
      </pre>
    )}
    <div className="flex items-center gap-1.5 pt-0.5">
      <button
        type="button"
        disabled={p.applied}
        onClick={() => p.onApply(p.fix.id)}
        className={workflowFixButtonClass}
      >
        {p.applied ? (
          <CheckCircle2 className="size-3.5 text-success" aria-hidden="true" />
        ) : (
          <Wrench className="size-3.5" aria-hidden="true" />
        )}
        {p.applied ? p.labels.fixApplied : p.labels.applyFix}
      </button>
    </div>
  </div>
);

const WorkflowChatBubble = (p: {
  message: AiWorkflowChatMessage;
  fix?: AiWorkflowFixSuggestion;
  fixApplied: boolean;
  labels: AiChatWorkflowLabels;
  onApplyFix: (fixId: string) => void;
}) => {
  if (p.message.role === "user") {
    return (
      <article data-slot="workflow-chat-message" data-role="user" className="flex justify-end">
        <div className="max-w-[88%] rounded-2xl bg-secondary px-3 py-2 text-[12.5px] leading-relaxed text-foreground">
          <p className="m-0">{p.message.content}</p>
        </div>
      </article>
    );
  }
  return (
    <article data-slot="workflow-chat-message" data-role="assistant" className="space-y-1">
      <p className="m-0 text-[12.5px] leading-[1.6] text-foreground">{p.message.content}</p>
      {p.fix && (
        <WorkflowFixCard
          fix={p.fix}
          applied={p.fixApplied}
          labels={p.labels}
          onApply={p.onApplyFix}
        />
      )}
    </article>
  );
};

const ComposerActionRow = (p: { disabled: boolean; submitLabel: string }) => (
  <div className="mt-1.5 flex items-center justify-between gap-1.5">
    <div className="flex items-center gap-1 text-muted-foreground" aria-hidden="true">
      <Plus className="mx-1 size-3.5" />
      <ShieldCheck className="mx-1 size-3.5" />
    </div>
    <div className="flex items-center gap-1.5">
      <span className="inline-flex items-center gap-0.5 text-[11px] text-muted-foreground">
        <span>Auto</span>
        <ChevronDown className="size-3" aria-hidden="true" />
      </span>
      <Mic className="mx-0.5 size-3.5 text-muted-foreground" aria-hidden="true" />
      <button
        type="submit"
        disabled={p.disabled}
        aria-label={p.submitLabel}
        className={workflowPrimaryButtonClass}
      >
        <ArrowUp className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  </div>
);

const WorkflowComposer = (p: {
  quickPrompts: readonly string[];
  placeholder: string;
  labels: AiChatWorkflowLabels;
  onSendMessage: (content: string) => void;
}) => {
  const [draft, setDraft] = useState("");
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    p.onSendMessage(text);
    setDraft("");
  };

  return (
    <div className="shrink-0 bg-card px-3 pb-3">
      {p.quickPrompts.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {p.quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => p.onSendMessage(prompt)}
              className={workflowChipButtonClass}
            >
              {prompt}
            </button>
          ))}
        </div>
      )}
      <form onSubmit={handleSubmit} className={workflowComposerCardClass}>
        <input
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={p.placeholder}
          aria-label={p.labels.composerLabel}
          className="box-border w-full min-w-0 border-0 bg-transparent py-1 text-[12.5px] text-foreground outline-none placeholder:text-muted-foreground"
        />
        <ComposerActionRow disabled={!draft.trim()} submitLabel={p.labels.sendAction} />
      </form>
    </div>
  );
};

const WorkflowChatThread = (
  p: Pick<WorkflowChatPaneProps, "messages" | "derived" | "labels" | "onApplyFix">,
) => {
  const unreferencedFixes = collectUnreferencedWorkflowFixes(p.messages, p.derived.fixes);
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(workflowScrollAreaClass, "space-y-3 p-3.5")}
    >
      {p.messages.map((message) => {
        const fixId = message.fixId ?? message.fix?.id;
        const fix = fixId ? (p.derived.fixById.get(fixId) ?? message.fix) : undefined;
        return (
          <WorkflowChatBubble
            key={message.id}
            message={message}
            fix={fix}
            fixApplied={fix ? p.derived.appliedFixSet.has(fix.id) : false}
            labels={p.labels}
            onApplyFix={p.onApplyFix}
          />
        );
      })}
      {unreferencedFixes.map((fix) => (
        <WorkflowFixCard
          key={fix.id}
          fix={fix}
          applied={p.derived.appliedFixSet.has(fix.id)}
          labels={p.labels}
          onApply={p.onApplyFix}
        />
      ))}
    </div>
  );
};

const WorkflowChatPane = (p: WorkflowChatPaneProps) => (
  <section
    aria-label={p.regionLabel}
    data-slot="workflow-chat-pane"
    className="flex min-h-0 flex-col border-b border-border/70 bg-card @[820px]:border-r @[820px]:border-b-0"
  >
    <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border/60 px-3.5">
      <div className="flex items-center gap-1.5 text-[12.5px] font-medium text-foreground">
        <LayoutGrid className="size-3.5 text-signal" aria-hidden="true" />
        <span>{p.labels.assistantAuthor}</span>
      </div>
      <div className="flex items-center gap-2 text-muted-foreground" aria-hidden="true">
        <Clock className="size-3.5" />
        <SquarePen className="size-3.5" />
      </div>
    </div>
    <WorkflowChatThread
      messages={p.messages}
      derived={p.derived}
      labels={p.labels}
      onApplyFix={p.onApplyFix}
    />
    <WorkflowGateNotice derived={p.derived} labels={p.labels} formatValue={p.formatValue} />
    <WorkflowComposer
      quickPrompts={p.quickPrompts}
      placeholder={p.composerPlaceholder ?? p.labels.composerPlaceholder}
      labels={p.labels}
      onSendMessage={p.onSendMessage}
    />
  </section>
);
const SampleStatusIcon = ({ status }: { status: AiWorkflowSampleStatus }) => {
  if (status === "passed") {
    return <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />;
  }
  if (status === "failed") {
    return <XCircle className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />;
  }
  return <CircleDashed className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />;
};

const LogStepItem = (p: {
  node: ResolvedWorkflowNode;
  active: boolean;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onSelect: () => void;
}) => (
  <button
    type="button"
    role="tab"
    aria-selected={p.active}
    onClick={p.onSelect}
    className={cn(
      "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 px-2 py-1.5 text-left text-[11.5px] transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
      p.active
        ? "bg-secondary font-medium text-foreground"
        : "bg-transparent text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
    )}
  >
    <span className="flex min-w-0 items-center gap-1.5">
      <span className={workflowNodeGroupTagVariants({ kind: p.node.kind })}>
        {getWorkflowNodeKindLabel(p.node.kind, p.labels).slice(0, 2)}
      </span>
      <span className="truncate">{p.node.title}</span>
    </span>
    {p.node.latencyMs !== undefined && (
      <span className="shrink-0 font-mono text-[10px] text-muted-foreground tabular-nums">
        {p.labels.latencyUnit(formatWorkflowNumber(p.node.latencyMs, p.formatValue))}
      </span>
    )}
  </button>
);

const LogsSidebarList = (p: {
  derived: WorkflowDerivedState;
  selectedNodeId?: string;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onSelectNode: (nodeId: string) => void;
}) => {
  const passedText = formatWorkflowNumber(p.derived.passedCount, p.formatValue);
  const totalText = formatWorkflowNumber(p.derived.sampleRows.length, p.formatValue);
  return (
    <div className="flex w-[220px] shrink-0 flex-col border-r border-border/70 bg-card">
      <div className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-border/60 px-3">
        <span className="text-[11.5px] font-semibold text-foreground">执行日志</span>
        <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground tabular-nums">
          {p.labels.sampleSummary(passedText, totalText)}
        </span>
      </div>
      <div
        role="tablist"
        aria-orientation="vertical"
        aria-label={p.labels.workflowSectionTitle}
        className="min-h-0 flex-1 space-y-1 overflow-y-auto p-2"
      >
        {p.derived.nodes.map((node) => (
          <LogStepItem
            key={node.id}
            node={node}
            active={node.id === p.selectedNodeId}
            labels={p.labels}
            formatValue={p.formatValue}
            onSelect={() => p.onSelectNode(node.id)}
          />
        ))}
      </div>
    </div>
  );
};

const SampleDataRow = (p: {
  row: ResolvedWorkflowSampleRow;
  selected: boolean;
  labels: AiChatWorkflowLabels;
  onSelect: (id: string) => void;
}) => (
  <button
    type="button"
    aria-pressed={p.selected}
    data-slot="workflow-sample-row"
    data-row-id={p.row.id}
    data-status={p.row.effectiveStatus}
    onClick={() => p.onSelect(p.row.id)}
    className={workflowSampleRowClass}
  >
    <div className="min-w-0">
      <div className="flex items-center gap-1.5">
        <SampleStatusIcon status={p.row.effectiveStatus} />
        <span className="truncate text-[11.5px] font-medium text-foreground">{p.row.label}</span>
      </div>
      <p className="m-0 mt-0.5 truncate font-mono text-[10.5px] text-muted-foreground">
        {p.row.inputSummary}
      </p>
    </div>
    <p
      className={cn(
        "m-0 truncate text-[11px]",
        p.row.effectiveStatus === "failed" ? "text-destructive" : "text-muted-foreground",
      )}
    >
      {p.row.effectiveStatus === "failed" && p.row.errorMessage
        ? p.row.errorMessage
        : (p.row.outputSummary ?? "—")}
    </p>
    <span
      className={aiChatWorkflowStatusVariants({
        tone: p.row.needsRetest ? "warning" : p.row.effectiveStatus,
      })}
    >
      {p.row.needsRetest
        ? p.labels.retestNeeded
        : getWorkflowStatusLabel(p.row.effectiveStatus, p.labels)}
    </span>
  </button>
);

const NodeConfigInspector = (p: { node?: ResolvedWorkflowNode }) => {
  if (!p.node?.configPairs?.length) {
    return <p className="m-0 p-3 text-[11.5px] text-muted-foreground">当前节点暂无额外参数配置</p>;
  }
  return (
    <dl data-slot="workflow-node-inspector" className="m-0 grid grid-cols-2 gap-2 p-3">
      {p.node.configPairs.map((pair) => (
        <div
          key={pair.key}
          className="rounded-lg bg-secondary/50 px-2.5 py-1.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
        >
          <dt className="text-[10.5px] text-muted-foreground">{pair.key}</dt>
          <dd className="m-0 mt-0.5 truncate font-mono text-[11.5px] text-foreground">
            {pair.value}
          </dd>
        </div>
      ))}
    </dl>
  );
};

const DrawerDetailHeader = (p: {
  selectedNode?: ResolvedWorkflowNode;
  fallbackTitle: string;
  tab: "samples" | "config";
  onTabChange: (next: "samples" | "config") => void;
}) => (
  <div className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-border/60 px-3">
    <div className="flex min-w-0 items-center gap-2">
      <span className="truncate text-[11.5px] font-semibold text-foreground">
        {p.selectedNode?.title ?? p.fallbackTitle}
      </span>
      {p.selectedNode?.connector && (
        <span className="hidden items-center gap-1 rounded-md bg-secondary/80 px-1.5 py-0.5 text-[10.5px] text-muted-foreground @[540px]:inline-flex">
          <Table2 className="size-3" aria-hidden="true" />
          {p.selectedNode.connector}
        </span>
      )}
    </div>
    <div className="inline-flex shrink-0 items-center gap-0.5 rounded-lg bg-secondary/80 p-0.5">
      {(
        [
          ["samples", "样例数据"],
          ["config", "节点配置"],
        ] as const
      ).map(([key, label]) => (
        <button
          key={key}
          type="button"
          aria-pressed={p.tab === key}
          onClick={() => p.onTabChange(key)}
          className="box-border cursor-pointer appearance-none rounded-md border-0 bg-transparent px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground outline-none hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-[0_0_0_0.5px_var(--ui-border)]"
        >
          {label}
        </button>
      ))}
    </div>
  </div>
);

interface WorkflowDockedLogsDrawerProps {
  derived: WorkflowDerivedState;
  selectedNode?: ResolvedWorkflowNode;
  selectedSampleRowId: string;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onSelectNode: (nodeId: string) => void;
  onSelectSampleRow: (rowId: string) => void;
}

const WorkflowDockedLogsDrawer = (p: WorkflowDockedLogsDrawerProps) => {
  const [tab, setTab] = useState<"samples" | "config">("samples");
  return (
    <div
      data-slot="workflow-logs-drawer"
      className="flex h-[216px] shrink-0 border-t border-border/70 bg-card"
    >
      <LogsSidebarList
        derived={p.derived}
        selectedNodeId={p.selectedNode?.id}
        labels={p.labels}
        formatValue={p.formatValue}
        onSelectNode={p.onSelectNode}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <DrawerDetailHeader
          selectedNode={p.selectedNode}
          fallbackTitle={p.labels.sampleSectionTitle}
          tab={tab}
          onTabChange={setTab}
        />
        <div
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          className="min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
        >
          {tab === "samples" ? (
            p.derived.sampleRows.map((row) => (
              <SampleDataRow
                key={row.id}
                row={row}
                selected={p.selectedSampleRowId === row.id}
                labels={p.labels}
                onSelect={p.onSelectSampleRow}
              />
            ))
          ) : (
            <NodeConfigInspector node={p.selectedNode} />
          )}
        </div>
      </div>
    </div>
  );
};
interface WorkflowCanvasPaneProps {
  regionLabel: string;
  model: AiChatWorkflowData;
  derived: WorkflowDerivedState;
  selectedNodeId: string;
  selectedSampleRowId: string;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onSelectNode: (nodeId: string) => void;
  onSelectSampleRow: (rowId: string) => void;
  onRunSampleTest: () => void;
  onApproveProduction: () => void;
}

const WorkflowCanvasHeader = (p: {
  model: AiChatWorkflowData;
  derived: WorkflowDerivedState;
  labels: AiChatWorkflowLabels;
  onApproveProduction: () => void;
}) => (
  <header
    data-slot="workflow-header"
    className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-card/85 px-4 backdrop-blur-xs"
  >
    <div className="flex min-w-0 items-center gap-1.5 rounded-lg bg-card px-2 py-1 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <Workflow className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="hidden text-[11.5px] text-muted-foreground @[600px]:inline">自动化 /</span>
      <h2 className="m-0 truncate text-[12px] font-medium text-foreground">{p.model.title}</h2>
    </div>
    <div className="flex shrink-0 items-center gap-2">
      <span className={aiChatWorkflowStatusVariants({ tone: p.derived.environment })}>
        {getWorkflowEnvLabel(p.derived.environment, p.labels)}
      </span>
      <button
        type="button"
        disabled={!p.derived.canApproveProduction || p.derived.isProductionApproved}
        onClick={p.onApproveProduction}
        className={workflowPrimaryButtonClass}
      >
        <ShieldCheck className="size-3.5" aria-hidden="true" />
        {p.derived.isProductionApproved ? p.labels.productionEnabled : p.labels.approveProduction}
      </button>
    </div>
  </header>
);

const clampZoom = (next: number) => Math.min(1.15, Math.max(0.75, Number(next.toFixed(2))));

const ZoomBtn = (p: { label: string; onClick: () => void; children: ReactNode }) => (
  <button
    type="button"
    aria-label={p.label}
    onClick={p.onClick}
    className={workflowCanvasControlButtonClass}
  >
    {p.children}
  </button>
);

const WorkflowCanvasControls = (p: {
  zoom: number;
  runLabel: string;
  onZoomChange: (next: number) => void;
  onRunSampleTest: () => void;
}) => (
  <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
    <div
      role="toolbar"
      aria-label="画布缩放控制"
      className="pointer-events-auto inline-flex items-center gap-0.5 rounded-xl bg-card p-1 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_8px_rgba(0,0,0,0.06)]"
    >
      <ZoomBtn label="缩小画布" onClick={() => p.onZoomChange(clampZoom(p.zoom - 0.1))}>
        <Minus className="size-3.5" aria-hidden="true" />
      </ZoomBtn>
      <ZoomBtn label="放大画布" onClick={() => p.onZoomChange(clampZoom(p.zoom + 0.1))}>
        <Plus className="size-3.5" aria-hidden="true" />
      </ZoomBtn>
      <ZoomBtn label="适应视图" onClick={() => p.onZoomChange(0.95)}>
        <Maximize2 className="size-3" aria-hidden="true" />
      </ZoomBtn>
      <ZoomBtn label="重置视图" onClick={() => p.onZoomChange(1)}>
        <RotateCcw className="size-3" aria-hidden="true" />
      </ZoomBtn>
    </div>
    <button type="button" onClick={p.onRunSampleTest} className={workflowCanvasRunPillClass}>
      <Play className="size-3 text-signal" aria-hidden="true" />
      {p.runLabel}
    </button>
    <div className="hidden w-[96px] @[520px]:block" aria-hidden="true" />
  </div>
);

const WorkflowNodeTrack = (p: {
  nodes: readonly ResolvedWorkflowNode[];
  selectedNodeId?: string;
  zoom: number;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onSelectNode: (nodeId: string) => void;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className="flex min-h-0 flex-1 items-center overflow-auto px-6 py-8 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
  >
    <ol
      className="m-0 mx-auto flex w-fit list-none items-center p-0 transition-transform duration-(--ui-duration-fast)"
      style={{ transform: `scale(${p.zoom})` }}
    >
      {p.nodes.map((node, index) => (
        <li key={node.id} className="flex items-center">
          <WorkflowFlowNodeCard
            node={node}
            selected={p.selectedNodeId === node.id}
            labels={p.labels}
            formatValue={p.formatValue}
            onSelect={p.onSelectNode}
          />
          {index < p.nodes.length - 1 && (
            <WorkflowHorizontalEdge
              label={node.edgeLabel}
              dashed={node.effectiveStatus === "failed" || node.effectiveStatus === "idle"}
            />
          )}
        </li>
      ))}
    </ol>
  </div>
);

const WorkflowCanvasPane = (p: WorkflowCanvasPaneProps) => {
  const [zoom, setZoom] = useState(0.92);
  const selectedNode =
    p.derived.nodes.find((item) => item.id === p.selectedNodeId) ?? p.derived.nodes[0];

  return (
    <section
      aria-label={p.regionLabel}
      data-slot="workflow-canvas-pane"
      className="flex min-h-0 flex-col bg-background/55"
    >
      <div className={cn("relative flex min-h-0 flex-1 flex-col", workflowCanvasDotBgClass)}>
        <WorkflowCanvasHeader
          model={p.model}
          derived={p.derived}
          labels={p.labels}
          onApproveProduction={p.onApproveProduction}
        />
        <WorkflowNodeTrack
          nodes={p.derived.nodes}
          selectedNodeId={selectedNode?.id}
          zoom={zoom}
          labels={p.labels}
          formatValue={p.formatValue}
          onSelectNode={p.onSelectNode}
        />
        <WorkflowCanvasControls
          zoom={zoom}
          runLabel={p.labels.runSampleTest}
          onZoomChange={setZoom}
          onRunSampleTest={p.onRunSampleTest}
        />
      </div>
      <WorkflowDockedLogsDrawer
        derived={p.derived}
        selectedNode={selectedNode}
        selectedSampleRowId={p.selectedSampleRowId}
        labels={p.labels}
        formatValue={p.formatValue}
        onSelectNode={p.onSelectNode}
        onSelectSampleRow={p.onSelectSampleRow}
      />
    </section>
  );
};
const NodeKindIcon = ({ kind }: { kind: AiWorkflowNodeKind }) => {
  if (kind === "trigger") return <Zap className="size-3.5" aria-hidden="true" />;
  if (kind === "condition") return <GitBranch className="size-3.5" aria-hidden="true" />;
  if (kind === "transform") return <SlidersHorizontal className="size-3.5" aria-hidden="true" />;
  return <Play className="size-3.5" aria-hidden="true" />;
};

const NodeStatusGlyph = ({ status }: { status: AiWorkflowNodeStatus }) => {
  if (status === "passed") {
    return <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />;
  }
  if (status === "failed") {
    return <XCircle className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />;
  }
  if (status === "warning") {
    return <AlertTriangle className="size-3.5 shrink-0 text-warning" aria-hidden="true" />;
  }
  return <Circle className="size-3.5 shrink-0 text-muted-foreground/50" aria-hidden="true" />;
};

const resolveNodeRing = (selected: boolean, status: AiWorkflowNodeStatus): string => {
  if (selected) return "shadow-[0_0_0_1.5px_var(--ui-signal),0_4px_12px_rgba(0,112,214,0.1)]";
  if (status === "failed") {
    return "shadow-[0_0_0_1px_var(--ui-destructive),0_2px_10px_rgba(179,38,5,0.08)]";
  }
  if (status === "warning") {
    return "shadow-[0_0_0_1px_var(--ui-warning),0_2px_10px_rgba(245,158,11,0.08)]";
  }
  return "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.04)]";
};

const NodeCardHeader = ({ node }: { node: ResolvedWorkflowNode }) => (
  <div className="flex w-full items-start justify-between gap-2">
    <div className="flex min-w-0 items-center gap-2">
      <span className={workflowNodeIconTileVariants({ kind: node.kind })}>
        <NodeKindIcon kind={node.kind} />
      </span>
      <div className="min-w-0">
        <div className="truncate text-[12px] font-semibold text-foreground">{node.title}</div>
        {node.connector && (
          <div className="truncate text-[10.5px] text-muted-foreground">{node.connector}</div>
        )}
      </div>
    </div>
    <NodeStatusGlyph status={node.effectiveStatus} />
  </div>
);

const WorkflowFlowNodeCard = (p: {
  node: ResolvedWorkflowNode;
  selected: boolean;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onSelect: (id: string) => void;
}) => (
  <div className="flex flex-col items-start gap-1.5">
    <span className={workflowNodeGroupTagVariants({ kind: p.node.kind })}>
      {getWorkflowNodeKindLabel(p.node.kind, p.labels)}
    </span>
    <button
      type="button"
      aria-pressed={p.selected}
      data-slot="workflow-node-card"
      data-node-id={p.node.id}
      data-status={p.node.effectiveStatus}
      onClick={() => p.onSelect(p.node.id)}
      className={cn(workflowNodeCardClass, resolveNodeRing(p.selected, p.node.effectiveStatus))}
    >
      <NodeCardHeader node={p.node} />
      {p.node.summary && (
        <p className="m-0 line-clamp-2 text-[11px] leading-snug text-muted-foreground">
          {p.node.summary}
        </p>
      )}
      <div className="flex w-full items-center justify-between gap-1.5 pt-1 text-[10.5px] text-muted-foreground tabular-nums">
        <span>{getWorkflowStatusLabel(p.node.effectiveStatus, p.labels)}</span>
        {p.node.latencyMs !== undefined && (
          <span className="font-mono">
            {p.labels.latencyUnit(formatWorkflowNumber(p.node.latencyMs, p.formatValue))}
          </span>
        )}
      </div>
    </button>
  </div>
);

const WorkflowHorizontalEdge = (p: { label?: string; dashed: boolean }) => (
  <div className="mt-6 flex w-16 shrink-0 flex-col items-center justify-center" aria-hidden="true">
    <div className="relative flex w-full items-center justify-center">
      <div
        className={cn(
          "w-full border-t",
          p.dashed ? "border-dashed border-warning" : "border-border",
        )}
      />
      {p.label && (
        <span className="absolute max-w-[74px] truncate rounded-md bg-card px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
          {p.label}
        </span>
      )}
    </div>
  </div>
);
const EMPTY_WORKFLOW_DATA: AiChatWorkflowData = {
  title: "",
  messages: [],
  nodes: [],
  sampleRows: [],
};

const useWorkflowSelectionState = <TSource,>(
  props: AiChatWorkflowScreenProps<TSource>,
  model: AiChatWorkflowData,
) => {
  const [selectedNodeId, setSelectedNodeId] = useWorkflowControlledState(
    props.selectedNodeId,
    props.defaultSelectedNodeId ?? model.nodes[0]?.id ?? "",
    props.onSelectNode,
  );
  const [selectedSampleRowId, setSelectedSampleRowId] = useWorkflowControlledState(
    props.selectedSampleRowId,
    props.defaultSelectedSampleRowId ?? model.sampleRows[0]?.id ?? "",
    props.onSelectSampleRow,
  );
  return { selectedNodeId, setSelectedNodeId, selectedSampleRowId, setSelectedSampleRowId };
};

const useWorkflowScreenState = <TSource,>(props: AiChatWorkflowScreenProps<TSource>) => {
  const adapted = useAdaptedData<AiChatWorkflowData, TSource>(props);
  const model = adapted ?? EMPTY_WORKFLOW_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_CHAT_WORKFLOW_LABELS, ...props.labels }),
    [props.labels],
  );
  const selection = useWorkflowSelectionState(props, model);
  const [appliedFixIds, setAppliedFixIds] = useWorkflowControlledState<readonly string[]>(
    props.appliedFixIds,
    props.defaultAppliedFixIds ?? [],
  );
  const [productionApproved, setProductionApproved] = useWorkflowControlledState(
    props.productionApproved,
    props.defaultProductionApproved ?? Boolean(model.productionApproved),
  );
  const [passed, setPassed] = useState<{ rows: readonly string[]; nodes: readonly string[] }>({
    rows: [],
    nodes: [],
  });
  const [extraMessages, setExtraMessages] = useState<readonly AiWorkflowChatMessage[]>([]);
  const derived = useMemo(
    () => deriveWorkflowState(model, appliedFixIds, passed.rows, passed.nodes, productionApproved),
    [model, appliedFixIds, passed, productionApproved],
  );

  return {
    model,
    labels,
    derived,
    resolvedStatus: resolveDataStatus(props.status, isAiChatWorkflowDataEmpty(adapted)),
    messages: [...model.messages, ...extraMessages],
    ...selection,
    appliedFixIds,
    setAppliedFixIds,
    setPassed,
    setProductionApproved,
    setExtraMessages,
  };
};

const useWorkflowScreenActions = <TSource,>(
  props: AiChatWorkflowScreenProps<TSource>,
  state: ReturnType<typeof useWorkflowScreenState>,
) => ({
  onApplyFix: (fixId: string) => {
    if (!state.appliedFixIds.includes(fixId)) {
      state.setAppliedFixIds([...state.appliedFixIds, fixId]);
    }
    props.onApplyFix?.(fixId);
  },
  onRunSampleTest: () => {
    const passable = computePassableWorkflowIds(state.model, state.derived.appliedFixSet);
    state.setPassed((prev) => ({
      rows: [...new Set([...prev.rows, ...passable.rowIds])],
      nodes: [...new Set([...prev.nodes, ...passable.nodeIds])],
    }));
    props.onRunSampleTest?.();
  },
  onApproveProduction: () => {
    if (!state.derived.canApproveProduction || state.derived.isProductionApproved) return;
    state.setProductionApproved(true);
    props.onApproveProduction?.();
  },
  onSendMessage: (content: string) => {
    state.setExtraMessages((prev) => [
      ...prev,
      { id: `local-msg-${prev.length + 1}`, role: "user", content },
    ]);
    props.onSendMessage?.(content);
  },
});

const wrapWorkflowShell = <TSource,>(
  props: AiChatWorkflowScreenProps<TSource>,
  content: ReactNode,
) =>
  props.shell ? (
    <AppShell
      frame={props.shell}
      data={props.shellData}
      defaultSidebarCollapsed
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

const WorkflowWorkbenchBody = <TSource,>(p: {
  uid: string;
  props: AiChatWorkflowScreenProps<TSource>;
  state: ReturnType<typeof useWorkflowScreenState>;
  actions: ReturnType<typeof useWorkflowScreenActions>;
}) => (
  <div className="grid min-h-0 flex-1 grid-cols-1 @[820px]:grid-cols-[316px_minmax(0,1fr)]">
    <WorkflowChatPane
      regionLabel={`${p.state.labels.chatRegionLabel} (${p.uid})`}
      messages={p.state.messages}
      derived={p.state.derived}
      quickPrompts={p.state.model.quickPrompts ?? []}
      composerPlaceholder={p.state.model.composerPlaceholder}
      labels={p.state.labels}
      formatValue={p.props.formatValue}
      onApplyFix={p.actions.onApplyFix}
      onSendMessage={p.actions.onSendMessage}
    />
    <WorkflowCanvasPane
      regionLabel={`${p.state.labels.canvasRegionLabel} (${p.uid})`}
      model={p.state.model}
      derived={p.state.derived}
      selectedNodeId={p.state.selectedNodeId}
      selectedSampleRowId={p.state.selectedSampleRowId}
      labels={p.state.labels}
      formatValue={p.props.formatValue}
      onSelectNode={p.state.setSelectedNodeId}
      onSelectSampleRow={p.state.setSelectedSampleRowId}
      onRunSampleTest={p.actions.onRunSampleTest}
      onApproveProduction={p.actions.onApproveProduction}
    />
  </div>
);

export const AiChatWorkflowScreen = <TSource = AiChatWorkflowData,>(
  props: AiChatWorkflowScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useWorkflowScreenState(props);
  const actions = useWorkflowScreenActions(props, state);
  const isEmbedded = Boolean(props.shell);
  const content = (
    <div
      {...stripWorkflowScreenProps(props)}
      data-slot="ai-chat-workflow-screen"
      data-environment={state.derived.environment}
      className={cn(
        aiChatWorkflowRootVariants({ embedded: isEmbedded }),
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
        <WorkflowWorkbenchBody uid={uid} props={props} state={state} actions={actions} />
      </DataState>
    </div>
  );

  return wrapWorkflowShell(props, content);
};
