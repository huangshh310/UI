/**
 * AiChatConnectionScreen 纯函数推导、默认文案与受控状态 Hook。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AiChatConnectionData,
  AiChatConnectionLabels,
  AiChatConnectionScreenBaseProps,
  AiConnectionCheckItem,
  AiConnectionCheckStatus,
  AiConnectionRepairAction,
} from "./ai-chat-connection-screen.types.js";

export const DEFAULT_AI_CHAT_CONNECTION_LABELS: AiChatConnectionLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  chatRegionLabel: "连接故障诊断对话与修复说明",
  checksRegionLabel: "逐步连接诊断检查清单",
  composerLabel: "补充故障现象或提问诊断建议",
  composerPlaceholder: "输入错误日志、网关配置或继续追问修复步骤…",
  sendAction: "发送",
  userAuthor: "操作员",
  assistantAuthor: "诊断助手",
  retestCheck: "重新测试",
  retestAll: "全部重测",
  applyRepair: "应用自动修复",
  repairApplied: "已应用修复",
  retestRequiredHint: "修复已应用，请点击重新测试以确认通过",
  saveConnection: "保存连接配置",
  connectionSaved: "已保存连接配置",
  checklistTitle: "逐步诊断检查清单",
  checklistSummary: (passed, total) => `已通过 ${passed}/${total}`,
  pendingCountBadge: (remaining) => `待修复 ${remaining} 项`,
  readyBadge: "全部检查通过",
  gateBlockedNotice: (remaining) => `待修复 ${remaining} 项检查，全部通过后才可保存连接配置`,
  gateReadyNotice: (total) => `全部 ${total} 项诊断检查已通过，可以保存连接配置`,
  gateSavedNotice: "连接配置已保存并生效",
  gateEmptyNotice: "暂无诊断检查项，无法保存连接配置",
  lastCheckedPrefix: (time) => `最近检测：${time}`,
  statusPassed: "已通过",
  statusFailed: "检查失败",
  statusWarning: "需关注",
  statusPending: "待测试",
  statusRunning: "检测中",
  latencyUnit: (ms) => `${ms} ms`,
};

export interface ResolvedConnectionCheck extends AiConnectionCheckItem {
  stepNumber: number;
  effectiveStatus: AiConnectionCheckStatus;
  linkedRepairs: readonly AiConnectionRepairAction[];
  hasUnappliedRepair: boolean;
  needsRetest: boolean;
}

export interface ConnectionDerivedState {
  repairs: readonly AiConnectionRepairAction[];
  repairById: ReadonlyMap<string, AiConnectionRepairAction>;
  appliedRepairSet: ReadonlySet<string>;
  checks: readonly ResolvedConnectionCheck[];
  passedCount: number;
  remainingCount: number;
  canSave: boolean;
  isSaved: boolean;
}

export const formatConnectionNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

export const isAiChatConnectionDataEmpty = (data?: AiChatConnectionData): boolean => {
  if (!data) return true;
  return data.checks.length === 0 && data.messages.length === 0;
};

export const collectConnectionRepairs = (
  model: AiChatConnectionData,
): readonly AiConnectionRepairAction[] => {
  const map = new Map<string, AiConnectionRepairAction>();
  for (const repair of model.repairs ?? []) {
    map.set(repair.id, repair);
  }
  for (const msg of model.messages) {
    if (msg.repair && !map.has(msg.repair.id)) map.set(msg.repair.id, msg.repair);
  }
  return [...map.values()];
};

const getLinkedRepairs = (
  check: AiConnectionCheckItem,
  repairs: readonly AiConnectionRepairAction[],
): readonly AiConnectionRepairAction[] =>
  repairs.filter((repair) => repair.id === check.repairId || repair.targetCheckId === check.id);

const resolveCheckItem = (
  check: AiConnectionCheckItem,
  index: number,
  repairs: readonly AiConnectionRepairAction[],
  appliedSet: ReadonlySet<string>,
  passedCheckSet: ReadonlySet<string>,
): ResolvedConnectionCheck => {
  const linkedRepairs = getLinkedRepairs(check, repairs);
  const hasUnappliedRepair = linkedRepairs.some((repair) => !appliedSet.has(repair.id));
  const allRepairsApplied = linkedRepairs.length > 0 && !hasUnappliedRepair;
  let effectiveStatus: AiConnectionCheckStatus = check.status;
  if (check.status === "passed" || passedCheckSet.has(check.id)) {
    effectiveStatus = "passed";
  } else if (allRepairsApplied) {
    effectiveStatus = "pending";
  }

  return {
    ...check,
    stepNumber: check.step ?? index + 1,
    effectiveStatus,
    linkedRepairs,
    hasUnappliedRepair,
    needsRetest: effectiveStatus !== "passed" && allRepairsApplied,
  };
};

export const deriveConnectionState = (
  model: AiChatConnectionData,
  appliedRepairIds: readonly string[],
  passedCheckIds: readonly string[],
  saved: boolean,
): ConnectionDerivedState => {
  const repairs = collectConnectionRepairs(model);
  const repairById = new Map(repairs.map((item) => [item.id, item]));
  const appliedRepairSet = new Set<string>(appliedRepairIds);
  for (const repair of repairs) {
    if (repair.applied) appliedRepairSet.add(repair.id);
  }
  const passedCheckSet = new Set<string>(passedCheckIds);
  const checks = model.checks.map((item, index) =>
    resolveCheckItem(item, index, repairs, appliedRepairSet, passedCheckSet),
  );
  const passedCount = checks.filter((item) => item.effectiveStatus === "passed").length;
  const remainingCount = checks.length - passedCount;

  return {
    repairs,
    repairById,
    appliedRepairSet,
    checks,
    passedCount,
    remainingCount,
    canSave: checks.length > 0 && remainingCount === 0,
    isSaved: Boolean(saved || model.saved),
  };
};

export const getConnectionStatusLabel = (
  status: AiConnectionCheckStatus,
  labels: AiChatConnectionLabels,
): string => {
  if (status === "passed") return labels.statusPassed;
  if (status === "failed") return labels.statusFailed;
  if (status === "warning") return labels.statusWarning;
  if (status === "running") return labels.statusRunning;
  return labels.statusPending;
};

export const collectChatReferencedRepairIds = (
  messages: AiChatConnectionData["messages"],
): ReadonlySet<string> => {
  const ids = new Set<string>();
  for (const msg of messages) {
    const id = msg.repairId ?? msg.repair?.id;
    if (id) ids.add(id);
  }
  return ids;
};

export const useConnectionControlledState = <T>(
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

export const stripConnectionScreenProps = (
  props: AiChatConnectionScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    selectedCheckId: _sci,
    defaultSelectedCheckId: _dsci,
    onSelectCheck: _osc,
    appliedRepairIds: _ari,
    defaultAppliedRepairIds: _dari,
    saved: _sv,
    defaultSaved: _dsv,
    onSendMessage: _osm,
    onRetestCheck: _orc,
    onRetestAll: _ora,
    onApplyRepair: _oar,
    onSaveConnection: _osvc,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
