/**
 * AgentStepInspectorScreen 纯函数指标计算、过滤与受控状态 Hook。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AgentStepInspectorData,
  AgentStepInspectorLabels,
  AgentStepInspectorScreenBaseProps,
  AgentStepItem,
  AgentStepItemFilter,
  AgentStepStatus,
} from "./agent-step-inspector-screen.types.js";

export const DEFAULT_AGENT_STEP_INSPECTOR_LABELS: AgentStepInspectorLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  inputRegionLabel: "步骤输入数据面板",
  itemsRegionLabel: "逐条处理详情面板",
  outputRegionLabel: "步骤最终输出面板",
  inputHeading: "输入数据",
  itemsHeading: "逐条处理详情",
  outputHeading: "最终输出",
  modelMetricLabel: "模型",
  durationMetricLabel: "耗时",
  successRateMetricLabel: "成功率",
  recordsSummary: (passed, total) => `${passed}/${total} 通过`,
  durationLabel: (ms) => `${ms} ms`,
  tokensLabel: (tokens) => `${tokens} tokens`,
  recordCountLabel: (count) => `${count} 条记录`,
  statusRunning: "执行中",
  statusCompleted: "已完成",
  statusPartialFailed: "部分异常",
  statusFailed: "执行失败",
  itemPassed: "通过",
  itemFailed: "异常",
  itemRetried: "已重跑修复",
  filterLegend: "按处理结果筛选条目",
  filterAll: "全部",
  filterPassed: "通过",
  filterFailed: "异常",
  emptyItemsHint: "当前筛选条件下暂无处理记录",
  inputSnippetLabel: "输入片段",
  transformedOutputLabel: "转换结果",
  errorReasonLabel: "失败原因",
  askWhyAction: "追问原因",
  hideWhyAction: "收起原因",
  rerunItemAction: "单条重跑修复",
  rerunDoneLabel: "已重跑",
  whyPanelTitle: "异常原因分析",
  whyRootCauseLabel: "根因定位",
  whyEvidenceLabel: "诊断证据",
  whySuggestedFixLabel: "建议修复动作",
  defaultWhySummary: "系统已针对该条目的输入结构与模型输出进行一致性诊断。",
  defaultWhyFix: "建议校对输入缺失字段后执行单条重跑验证。",
  rawPreviewHeading: "数据快照",
};

export const formatStepNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

export const isAgentStepInspectorDataEmpty = (data?: AgentStepInspectorData): boolean => {
  if (!data) return true;
  return data.stepName.trim().length === 0 && data.items.length === 0;
};

export const getStepStatusLabel = (
  status: AgentStepStatus,
  labels: AgentStepInspectorLabels,
): string => {
  const map: Record<AgentStepStatus, string> = {
    running: labels.statusRunning,
    completed: labels.statusCompleted,
    partial_failed: labels.statusPartialFailed,
    failed: labels.statusFailed,
  };
  return map[status];
};

export const computeStepMetrics = (
  items: readonly AgentStepItem[],
  explicitRate?: number,
  retriedIds?: ReadonlySet<string>,
) => {
  let passedCount = 0;
  let failedCount = 0;
  for (const item of items) {
    if (item.status === "passed" || retriedIds?.has(item.id)) {
      passedCount += 1;
    } else {
      failedCount += 1;
    }
  }
  const totalCount = items.length;
  const computedRate = totalCount > 0 ? Math.round((passedCount / totalCount) * 100) : 0;
  const successRate =
    retriedIds && retriedIds.size > 0
      ? computedRate
      : explicitRate !== undefined
        ? Math.min(100, Math.max(0, Math.round(explicitRate)))
        : computedRate;
  return { passedCount, failedCount, totalCount, successRate };
};

export const resolveSuccessRateTone = (rate: number): "high" | "medium" | "low" => {
  if (rate >= 90) return "high";
  if (rate >= 65) return "medium";
  return "low";
};

export const filterStepItems = (
  items: readonly AgentStepItem[],
  filter: AgentStepItemFilter,
  retriedIds: ReadonlySet<string>,
): readonly AgentStepItem[] => {
  if (filter === "all") return items;
  return items.filter((item) => {
    const isPassed = item.status === "passed" || retriedIds.has(item.id);
    return filter === "passed" ? isPassed : !isPassed;
  });
};

export const useStepControlledState = <T>(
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

export const stripAgentStepInspectorProps = (
  props: AgentStepInspectorScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    itemFilter: _if,
    defaultItemFilter: _dif,
    onItemFilterChange: _oifc,
    activeWhyItemId: _awi,
    defaultActiveWhyItemId: _dawi,
    onActiveWhyItemChange: _oawic,
    onAskWhy: _oaw,
    onRerunItem: _ori,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
