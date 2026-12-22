/**
 * AiChatWorkflowScreen 纯函数推导、默认文案与受控状态 Hook。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AiChatWorkflowData,
  AiChatWorkflowLabels,
  AiChatWorkflowScreenBaseProps,
  AiWorkflowEnvironment,
  AiWorkflowFixSuggestion,
  AiWorkflowNode,
  AiWorkflowNodeKind,
  AiWorkflowNodeStatus,
  AiWorkflowSampleRow,
  AiWorkflowSampleStatus,
} from "./ai-chat-workflow-screen.types.js";

export const DEFAULT_AI_CHAT_WORKFLOW_LABELS: AiChatWorkflowLabels = {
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

export interface ResolvedWorkflowNode extends AiWorkflowNode {
  effectiveStatus: AiWorkflowNodeStatus;
  fixApplied: boolean;
}

export interface ResolvedWorkflowSampleRow extends AiWorkflowSampleRow {
  effectiveStatus: AiWorkflowSampleStatus;
  needsRetest: boolean;
  blockingFixIds: readonly string[];
}

export interface WorkflowDerivedState {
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

export const formatWorkflowNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

export const isAiChatWorkflowDataEmpty = (data?: AiChatWorkflowData): boolean => {
  if (!data) return true;
  return data.nodes.length === 0 && data.messages.length === 0 && data.sampleRows.length === 0;
};

export const collectWorkflowFixes = (
  model: AiChatWorkflowData,
): readonly AiWorkflowFixSuggestion[] => {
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

export const computePassableWorkflowIds = (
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

export const deriveWorkflowState = (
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

export const getWorkflowNodeKindLabel = (
  kind: AiWorkflowNodeKind,
  labels: AiChatWorkflowLabels,
): string => {
  if (kind === "trigger") return labels.nodeKindTrigger;
  if (kind === "condition") return labels.nodeKindCondition;
  if (kind === "transform") return labels.nodeKindTransform;
  return labels.nodeKindAction;
};

export const getWorkflowStatusLabel = (
  status: AiWorkflowNodeStatus | AiWorkflowSampleStatus,
  labels: AiChatWorkflowLabels,
): string => {
  if (status === "passed") return labels.statusPassed;
  if (status === "failed") return labels.statusFailed;
  if (status === "warning") return labels.statusWarning;
  if (status === "pending") return labels.statusPending;
  return labels.statusIdle;
};

export const getWorkflowEnvLabel = (
  env: AiWorkflowEnvironment,
  labels: AiChatWorkflowLabels,
): string => {
  if (env === "production") return labels.envProduction;
  if (env === "sandbox") return labels.envSandbox;
  return labels.envDraft;
};

export const collectUnreferencedWorkflowFixes = (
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

export const useWorkflowControlledState = <T>(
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

export const stripWorkflowScreenProps = (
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
