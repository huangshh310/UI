// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AiChatWorkflowScreen：对话驱动的自动化工作流画布构建台。
 * 左侧呈现对话流、建议修复卡片与生产确认门禁，右侧呈现分步工作流画布与样例数据行测试结果。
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
  ArrowDown,
  CheckCircle2,
  CircleDashed,
  GitBranch,
  Play,
  SendHorizontal,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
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
        false: "h-[680px] min-h-[540px] rounded-2xl border border-border shadow-xs",
        true: "h-full min-h-[540px]",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const aiChatWorkflowStatusVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      tone: {
        idle: "bg-muted text-muted-foreground",
        pending: "bg-muted text-muted-foreground",
        passed: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        failed: "bg-destructive/12 text-destructive",
        draft: "bg-secondary text-foreground",
        sandbox: "bg-warning/14 text-warning",
        production: "bg-success/12 text-success",
      },
    },
    defaultVariants: { tone: "idle" },
  },
);

export const workflowPrimaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground";

export const workflowSecondaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground";

export const workflowFixButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-secondary px-2.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground";

export const workflowChipButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const workflowScrollAreaClass =
  "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const workflowNodeCardClass =
  "box-border flex w-full cursor-pointer appearance-none flex-col gap-2 rounded-xl border border-border bg-card p-3 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent/35 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:border-ring/50 aria-pressed:bg-secondary/60";

export const workflowSampleRowClass =
  "box-border flex w-full cursor-pointer appearance-none flex-col gap-1.5 rounded-xl border border-border bg-card px-3 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent/35 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:border-ring/50 aria-pressed:bg-secondary/60";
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

interface WorkflowGateBannerProps {
  derived: WorkflowDerivedState;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
}

const WorkflowGateBanner = ({ derived, labels, formatValue }: WorkflowGateBannerProps) => {
  const totalText = formatWorkflowNumber(derived.sampleRows.length, formatValue);
  const remainingText = formatWorkflowNumber(derived.remainingCount, formatValue);

  if (derived.isProductionApproved || derived.canApproveProduction) {
    const text = derived.isProductionApproved
      ? labels.gateApprovedHint
      : labels.gateReadyHint(totalText);
    return (
      <div
        data-slot="workflow-gate-banner"
        data-gate-state={derived.isProductionApproved ? "approved" : "ready"}
        className="flex items-start gap-2 border-b border-border bg-success/12 px-4 py-2.5 text-xs text-success"
      >
        <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <p className="m-0 font-medium">{text}</p>
      </div>
    );
  }

  const hint =
    derived.sampleRows.length === 0
      ? labels.gateNoSamplesHint
      : labels.gateLockedHint(remainingText);

  return (
    <div
      data-slot="workflow-gate-banner"
      data-gate-state="locked"
      className="flex items-start gap-2 border-b border-border bg-warning/14 px-4 py-2.5 text-xs text-warning"
    >
      <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <p className="m-0 font-medium">{hint}</p>
    </div>
  );
};

interface WorkflowFixCardProps {
  fix: AiWorkflowFixSuggestion;
  applied: boolean;
  labels: AiChatWorkflowLabels;
  onApply: (fixId: string) => void;
}

const WorkflowFixCard = ({ fix, applied, labels, onApply }: WorkflowFixCardProps) => (
  <div
    data-slot="workflow-fix-card"
    data-fix-id={fix.id}
    data-applied={applied ? "true" : "false"}
    className="mt-2.5 flex flex-col gap-2 rounded-xl border border-border bg-background p-3"
  >
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <p className="m-0 text-xs font-semibold text-foreground">{fix.title}</p>
        <p className="m-0 mt-0.5 text-xs text-muted-foreground">{fix.description}</p>
      </div>
      {applied && (
        <span className={aiChatWorkflowStatusVariants({ tone: "passed" })}>
          <CheckCircle2 className="size-3" aria-hidden="true" />
          {labels.fixApplied}
        </span>
      )}
    </div>
    {fix.patchPreview && (
      <pre className="m-0 overflow-x-auto rounded-lg border border-border bg-muted px-2.5 py-1.5 font-mono text-[11px] text-foreground">
        {fix.patchPreview}
      </pre>
    )}
    <div className="flex items-center justify-end">
      <button
        type="button"
        disabled={applied}
        onClick={() => onApply(fix.id)}
        className={workflowFixButtonClass}
      >
        {applied ? (
          <CheckCircle2 className="size-3.5 text-success" aria-hidden="true" />
        ) : (
          <Wrench className="size-3.5" aria-hidden="true" />
        )}
        {applied ? labels.fixApplied : labels.applyFix}
      </button>
    </div>
  </div>
);

interface WorkflowChatBubbleProps {
  message: AiWorkflowChatMessage;
  fix?: AiWorkflowFixSuggestion;
  fixApplied: boolean;
  labels: AiChatWorkflowLabels;
  onApplyFix: (fixId: string) => void;
}

const WorkflowChatBubble = ({
  message,
  fix,
  fixApplied,
  labels,
  onApplyFix,
}: WorkflowChatBubbleProps) => {
  const isUser = message.role === "user";
  const author = message.author ?? (isUser ? labels.userAuthor : labels.assistantAuthor);

  return (
    <article
      data-slot="workflow-chat-message"
      data-role={message.role}
      className={cn("rounded-xl border border-border p-3", isUser ? "bg-secondary" : "bg-card")}
    >
      <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
          {!isUser && <Sparkles className="size-3.5 text-info" aria-hidden="true" />}
          {author}
        </span>
        {message.timestamp && <span>{message.timestamp}</span>}
      </div>
      <p className="m-0 text-[13px] leading-relaxed text-foreground">{message.content}</p>
      {fix && (
        <WorkflowFixCard fix={fix} applied={fixApplied} labels={labels} onApply={onApplyFix} />
      )}
    </article>
  );
};

const WorkflowQuickPromptRow = ({
  prompts,
  onPick,
}: {
  prompts: readonly string[];
  onPick: (prompt: string) => void;
}) => {
  if (prompts.length === 0) return null;
  return (
    <div className="mb-2 flex flex-wrap gap-1.5">
      {prompts.map((prompt) => (
        <button
          key={prompt}
          type="button"
          onClick={() => onPick(prompt)}
          className={workflowChipButtonClass}
        >
          {prompt}
        </button>
      ))}
    </div>
  );
};

interface WorkflowComposerProps {
  quickPrompts: readonly string[];
  placeholder: string;
  labels: AiChatWorkflowLabels;
  onSendMessage: (content: string) => void;
}

const WorkflowComposer = ({
  quickPrompts,
  placeholder,
  labels,
  onSendMessage,
}: WorkflowComposerProps) => {
  const [draft, setDraft] = useState("");
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onSendMessage(text);
    setDraft("");
  };

  return (
    <div className="shrink-0 border-t border-border bg-background p-3">
      <WorkflowQuickPromptRow prompts={quickPrompts} onPick={onSendMessage} />
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={placeholder}
          aria-label={labels.composerLabel}
          className="box-border h-9 min-w-0 flex-1 rounded-lg border border-border shadow-xs bg-card px-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          aria-label={labels.sendAction}
          className="box-border inline-flex size-9 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-primary p-0 text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
        >
          <SendHorizontal className="size-4" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
};

const WorkflowMessageList = ({
  messages,
  derived,
  labels,
  onApplyFix,
}: Pick<WorkflowChatPaneProps, "messages" | "derived" | "labels" | "onApplyFix">) => {
  const unreferencedFixes = collectUnreferencedWorkflowFixes(messages, derived.fixes);

  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(workflowScrollAreaClass, "space-y-2.5 p-3")}
    >
      {messages.map((message) => {
        const fixId = message.fixId ?? message.fix?.id;
        const fix = fixId ? (derived.fixById.get(fixId) ?? message.fix) : undefined;
        return (
          <WorkflowChatBubble
            key={message.id}
            message={message}
            fix={fix}
            fixApplied={fix ? derived.appliedFixSet.has(fix.id) : false}
            labels={labels}
            onApplyFix={onApplyFix}
          />
        );
      })}
      {unreferencedFixes.map((fix) => (
        <WorkflowFixCard
          key={fix.id}
          fix={fix}
          applied={derived.appliedFixSet.has(fix.id)}
          labels={labels}
          onApply={onApplyFix}
        />
      ))}
    </div>
  );
};

const WorkflowChatPane = ({
  regionLabel,
  messages,
  derived,
  quickPrompts,
  composerPlaceholder,
  labels,
  formatValue,
  onApplyFix,
  onSendMessage,
}: WorkflowChatPaneProps) => (
  <section
    aria-label={regionLabel}
    data-slot="workflow-chat-pane"
    className="flex min-h-0 flex-col border-b border-border bg-background @[820px]:border-r @[820px]:border-b-0"
  >
    <WorkflowGateBanner derived={derived} labels={labels} formatValue={formatValue} />
    <WorkflowMessageList
      messages={messages}
      derived={derived}
      labels={labels}
      onApplyFix={onApplyFix}
    />
    <WorkflowComposer
      quickPrompts={quickPrompts}
      placeholder={composerPlaceholder ?? labels.composerPlaceholder}
      labels={labels}
      onSendMessage={onSendMessage}
    />
  </section>
);
const SampleStatusIcon = ({ status }: { status: AiWorkflowSampleStatus }) => {
  if (status === "passed") {
    return <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden="true" />;
  }
  if (status === "failed") {
    return <XCircle className="size-4 shrink-0 text-destructive" aria-hidden="true" />;
  }
  return <CircleDashed className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />;
};

interface SampleRowItemProps {
  row: ResolvedWorkflowSampleRow;
  selected: boolean;
  labels: AiChatWorkflowLabels;
  onSelect: (id: string) => void;
}

const SampleRowItem = ({ row, selected, labels, onSelect }: SampleRowItemProps) => (
  <button
    type="button"
    aria-pressed={selected}
    data-slot="workflow-sample-row"
    data-row-id={row.id}
    data-status={row.effectiveStatus}
    onClick={() => onSelect(row.id)}
    className={workflowSampleRowClass}
  >
    <div className="flex w-full items-center justify-between gap-2">
      <span className="flex min-w-0 items-center gap-2">
        <SampleStatusIcon status={row.effectiveStatus} />
        <span className="truncate text-xs font-semibold text-foreground">{row.label}</span>
      </span>
      <span
        className={aiChatWorkflowStatusVariants({
          tone: row.needsRetest ? "warning" : row.effectiveStatus,
        })}
      >
        {row.needsRetest
          ? labels.retestNeeded
          : getWorkflowStatusLabel(row.effectiveStatus, labels)}
      </span>
    </div>
    <p className="m-0 font-mono text-[11px] text-muted-foreground">{row.inputSummary}</p>
    {row.effectiveStatus === "failed" && row.errorMessage ? (
      <p className="m-0 text-xs text-destructive">{row.errorMessage}</p>
    ) : (
      row.outputSummary && <p className="m-0 text-xs text-muted-foreground">{row.outputSummary}</p>
    )}
  </button>
);

interface WorkflowSamplesSectionProps {
  derived: WorkflowDerivedState;
  selectedSampleRowId: string;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onSelectSampleRow: (rowId: string) => void;
}

const WorkflowSamplesSection = ({
  derived,
  selectedSampleRowId,
  labels,
  formatValue,
  onSelectSampleRow,
}: WorkflowSamplesSectionProps) => {
  const passedText = formatWorkflowNumber(derived.passedCount, formatValue);
  const totalText = formatWorkflowNumber(derived.sampleRows.length, formatValue);

  return (
    <div className="space-y-2.5 border-t border-border pt-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="m-0 text-xs font-semibold text-foreground">{labels.sampleSectionTitle}</h2>
        <span
          className={aiChatWorkflowStatusVariants({
            tone: derived.canApproveProduction ? "passed" : "warning",
          })}
        >
          {labels.sampleSummary(passedText, totalText)}
        </span>
      </div>
      <div className="space-y-2">
        {derived.sampleRows.map((row) => (
          <SampleRowItem
            key={row.id}
            row={row}
            selected={selectedSampleRowId === row.id}
            labels={labels}
            onSelect={onSelectSampleRow}
          />
        ))}
      </div>
    </div>
  );
};
interface WorkflowCanvasPaneProps {
  regionLabel: string;
  derived: WorkflowDerivedState;
  selectedNodeId: string;
  selectedSampleRowId: string;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onSelectNode: (nodeId: string) => void;
  onSelectSampleRow: (rowId: string) => void;
}

const NodeKindIcon = ({ kind }: { kind: AiWorkflowNodeKind }) => {
  if (kind === "trigger") return <Zap className="size-3.5 text-info" aria-hidden="true" />;
  if (kind === "condition") return <GitBranch className="size-3.5 text-info" aria-hidden="true" />;
  if (kind === "transform") {
    return <SlidersHorizontal className="size-3.5 text-info" aria-hidden="true" />;
  }
  return <Play className="size-3.5 text-info" aria-hidden="true" />;
};

interface WorkflowNodeCardProps {
  node: ResolvedWorkflowNode;
  index: number;
  selected: boolean;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onSelect: (id: string) => void;
}

const WorkflowNodeMeta = ({
  node,
  labels,
  formatValue,
}: Pick<WorkflowNodeCardProps, "node" | "labels" | "formatValue">) => (
  <div className="flex shrink-0 items-center gap-1.5">
    {node.latencyMs !== undefined && (
      <span className="font-mono text-[11px] text-muted-foreground">
        {labels.latencyUnit(formatWorkflowNumber(node.latencyMs, formatValue))}
      </span>
    )}
    <span className={aiChatWorkflowStatusVariants({ tone: node.effectiveStatus })}>
      {getWorkflowStatusLabel(node.effectiveStatus, labels)}
    </span>
  </div>
);

const WorkflowNodeCard = ({
  node,
  index,
  selected,
  labels,
  formatValue,
  onSelect,
}: WorkflowNodeCardProps) => (
  <button
    type="button"
    aria-pressed={selected}
    data-slot="workflow-node-card"
    data-node-id={node.id}
    data-status={node.effectiveStatus}
    onClick={() => onSelect(node.id)}
    className={workflowNodeCardClass}
  >
    <div className="flex w-full items-start justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-lg bg-secondary">
          <NodeKindIcon kind={node.kind} />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[11px] text-muted-foreground">
              {formatWorkflowNumber(index + 1, formatValue)}
            </span>
            <span className="truncate text-[13px] font-semibold text-foreground">{node.title}</span>
          </div>
          <p className="m-0 text-[11px] text-muted-foreground">
            {getWorkflowNodeKindLabel(node.kind, labels)}
            {node.connector ? ` · ${node.connector}` : ""}
          </p>
        </div>
      </div>
      <WorkflowNodeMeta node={node} labels={labels} formatValue={formatValue} />
    </div>
    {node.summary && <p className="m-0 text-xs text-muted-foreground">{node.summary}</p>}
    {node.fixId && !node.fixApplied && node.effectiveStatus !== "passed" && (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-warning">
        <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
        {labels.nodeHasFixHint}
      </span>
    )}
  </button>
);

const SelectedNodeInspector = ({
  node,
  labels,
}: {
  node?: ResolvedWorkflowNode;
  labels: AiChatWorkflowLabels;
}) => {
  if (!node?.configPairs?.length) return null;
  return (
    <div
      data-slot="workflow-node-inspector"
      className="rounded-xl border border-border bg-background p-3"
    >
      <p className="m-0 mb-2 text-[11px] font-semibold text-muted-foreground">
        {labels.selectedNodeLabel} · {node.title}
      </p>
      <dl className="m-0 grid grid-cols-2 gap-2">
        {node.configPairs.map((pair) => (
          <div key={pair.key} className="rounded-lg border border-border bg-card px-2.5 py-1.5">
            <dt className="text-[11px] text-muted-foreground">{pair.key}</dt>
            <dd className="m-0 mt-0.5 truncate font-mono text-xs text-foreground">{pair.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

interface WorkflowStepsSectionProps {
  nodes: readonly ResolvedWorkflowNode[];
  selectedNode?: ResolvedWorkflowNode;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onSelectNode: (nodeId: string) => void;
}

const WorkflowStepsSection = ({
  nodes,
  selectedNode,
  labels,
  formatValue,
  onSelectNode,
}: WorkflowStepsSectionProps) => (
  <div className="space-y-3">
    <div className="flex items-center justify-between gap-2">
      <h2 className="m-0 text-xs font-semibold text-foreground">{labels.workflowSectionTitle}</h2>
      <span className="text-[11px] text-muted-foreground">
        {labels.stepsCount(formatWorkflowNumber(nodes.length, formatValue))}
      </span>
    </div>
    <ol className="m-0 flex list-none flex-col p-0">
      {nodes.map((node, index) => (
        <li key={node.id} className="flex flex-col items-center">
          <WorkflowNodeCard
            node={node}
            index={index}
            selected={selectedNode?.id === node.id}
            labels={labels}
            formatValue={formatValue}
            onSelect={onSelectNode}
          />
          {index < nodes.length - 1 && (
            <div className="flex items-center gap-1.5 py-1.5 text-[11px] text-muted-foreground">
              <ArrowDown className="size-3.5" aria-hidden="true" />
              {node.edgeLabel && <span>{node.edgeLabel}</span>}
            </div>
          )}
        </li>
      ))}
    </ol>
    <SelectedNodeInspector node={selectedNode} labels={labels} />
  </div>
);

const WorkflowCanvasPane = ({
  regionLabel,
  derived,
  selectedNodeId,
  selectedSampleRowId,
  labels,
  formatValue,
  onSelectNode,
  onSelectSampleRow,
}: WorkflowCanvasPaneProps) => {
  const selectedNode = derived.nodes.find((item) => item.id === selectedNodeId) ?? derived.nodes[0];

  return (
    <section
      aria-label={regionLabel}
      data-slot="workflow-canvas-pane"
      className="flex min-h-0 flex-col bg-card"
    >
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={cn(workflowScrollAreaClass, "space-y-5 p-4")}
      >
        <WorkflowStepsSection
          nodes={derived.nodes}
          selectedNode={selectedNode}
          labels={labels}
          formatValue={formatValue}
          onSelectNode={onSelectNode}
        />
        <WorkflowSamplesSection
          derived={derived}
          selectedSampleRowId={selectedSampleRowId}
          labels={labels}
          formatValue={formatValue}
          onSelectSampleRow={onSelectSampleRow}
        />
      </div>
    </section>
  );
};
const EMPTY_WORKFLOW_DATA: AiChatWorkflowData = {
  title: "",
  messages: [],
  nodes: [],
  sampleRows: [],
};

interface WorkflowTopBarProps {
  model: AiChatWorkflowData;
  derived: WorkflowDerivedState;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onRunSampleTest: () => void;
  onApproveProduction: () => void;
}

const WorkflowTitleGroup = ({
  model,
  derived,
  labels,
}: Pick<WorkflowTopBarProps, "model" | "derived" | "labels">) => (
  <div className="flex min-w-0 items-center gap-2.5">
    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-info">
      <Workflow className="size-4" aria-hidden="true" />
    </span>
    <div className="min-w-0">
      <div className="flex items-center gap-2">
        <h2 className="m-0 truncate text-sm font-semibold text-foreground">{model.title}</h2>
        <span className={aiChatWorkflowStatusVariants({ tone: derived.environment })}>
          {getWorkflowEnvLabel(derived.environment, labels)}
        </span>
      </div>
      {model.subtitle && (
        <p className="m-0 truncate text-xs text-muted-foreground">{model.subtitle}</p>
      )}
    </div>
  </div>
);

const WorkflowTopBar = ({
  model,
  derived,
  labels,
  formatValue,
  onRunSampleTest,
  onApproveProduction,
}: WorkflowTopBarProps) => {
  const passedText = formatWorkflowNumber(derived.passedCount, formatValue);
  const totalText = formatWorkflowNumber(derived.sampleRows.length, formatValue);

  return (
    <header
      data-slot="workflow-header"
      className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-4 py-3"
    >
      <WorkflowTitleGroup model={model} derived={derived} labels={labels} />
      <div className="flex flex-wrap items-center gap-2">
        <span className="hidden text-xs text-muted-foreground @[640px]:inline">
          {labels.sampleSummary(passedText, totalText)}
        </span>
        <button type="button" onClick={onRunSampleTest} className={workflowSecondaryButtonClass}>
          <Play className="size-3.5" aria-hidden="true" />
          {labels.runSampleTest}
        </button>
        <button
          type="button"
          disabled={!derived.canApproveProduction || derived.isProductionApproved}
          onClick={onApproveProduction}
          className={workflowPrimaryButtonClass}
        >
          <ShieldCheck className="size-3.5" aria-hidden="true" />
          {derived.isProductionApproved ? labels.productionEnabled : labels.approveProduction}
        </button>
      </div>
    </header>
  );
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

interface WorkflowScreenLayoutProps {
  uid: string;
  state: ReturnType<typeof useWorkflowScreenState>;
  actions: ReturnType<typeof useWorkflowScreenActions>;
  formatValue?: (value: number) => string;
}

const WorkflowScreenLayout = ({ uid, state, actions, formatValue }: WorkflowScreenLayoutProps) => (
  <>
    <WorkflowTopBar
      model={state.model}
      derived={state.derived}
      labels={state.labels}
      formatValue={formatValue}
      onRunSampleTest={actions.onRunSampleTest}
      onApproveProduction={actions.onApproveProduction}
    />
    <div className="grid min-h-0 flex-1 grid-cols-1 @[820px]:grid-cols-[minmax(300px,380px)_minmax(0,1fr)]">
      <WorkflowChatPane
        regionLabel={`${state.labels.chatRegionLabel} (${uid})`}
        messages={state.messages}
        derived={state.derived}
        quickPrompts={state.model.quickPrompts ?? []}
        composerPlaceholder={state.model.composerPlaceholder}
        labels={state.labels}
        formatValue={formatValue}
        onApplyFix={actions.onApplyFix}
        onSendMessage={actions.onSendMessage}
      />
      <WorkflowCanvasPane
        regionLabel={`${state.labels.canvasRegionLabel} (${uid})`}
        derived={state.derived}
        selectedNodeId={state.selectedNodeId}
        selectedSampleRowId={state.selectedSampleRowId}
        labels={state.labels}
        formatValue={formatValue}
        onSelectNode={state.setSelectedNodeId}
        onSelectSampleRow={state.setSelectedSampleRowId}
      />
    </div>
  </>
);

const wrapWorkflowShell = <TSource,>(
  props: AiChatWorkflowScreenProps<TSource>,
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
        <WorkflowScreenLayout
          uid={uid}
          state={state}
          actions={actions}
          formatValue={props.formatValue}
        />
      </DataState>
    </div>
  );

  return wrapWorkflowShell(props, content);
};
