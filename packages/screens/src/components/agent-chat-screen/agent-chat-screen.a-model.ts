import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AgentBriefField,
  AgentBriefValues,
  AgentChatScreenBaseProps,
  AgentChatScreenData,
  AgentChatScreenLabels,
} from "./agent-chat-screen.types.js";

export const DEFAULT_AGENT_CHAT_LABELS: AgentChatScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  chatPanelLabel: "编排智能体对话区",
  messagesRegionLabel: "多智能体协作消息流",
  composerInputLabel: "向编排智能体发送指令",
  composerPlaceholder: "下达任务调整、补充约束条件或追问子智能体进度…",
  sendMessageAction: "发送指令",
  quickRepliesLabel: "快捷协作指令",
  userSenderLabel: "我",
  justNowLabel: "刚刚",
  subagentsTitle: "协同子智能体",
  subagentsSummary: (running, total) => `${running} 个执行中 · 共 ${total} 个`,
  subagentsEmpty: "暂无协同子智能体运行记录",
  briefDefaultTitle: "结构化任务简报",
  briefSubmitAction: "更新并同步简报",
  briefResetAction: "重置修改",
  briefDirtyBadge: "有未提交修改",
  briefSyncedBadge: "已同步",
  briefRequiredError: (fieldLabel) => `请填写必填字段「${fieldLabel}」`,
  addTagPlaceholder: "输入标签后回车…",
  addTagAction: "添加",
  removeTagLabel: (tag) => `移除标签 ${tag}`,
  statusLabels: {
    idle: "待命",
    running: "运行中",
    waiting: "待确认",
    done: "已完成",
    error: "执行异常",
  },
};

export const isAgentChatDataEmpty = (data?: AgentChatScreenData): boolean => {
  if (!data) return true;
  const count =
    (data.messages?.length ?? 0) + (data.subagents?.length ?? 0) + (data.brief?.fields.length ?? 0);
  return count === 0;
};

export const formatAgentNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

export const clampAgentProgress = (progress: number): number =>
  Math.min(100, Math.max(0, Math.round(progress)));

export const buildInitialBriefValues = (fields?: readonly AgentBriefField[]): AgentBriefValues => {
  const result: AgentBriefValues = Object.create(null) as AgentBriefValues;
  for (const field of fields ?? []) {
    result[field.id] = Array.isArray(field.value) ? [...field.value] : field.value;
  }
  return result;
};

export const findMissingBriefField = (
  fields: readonly AgentBriefField[],
  values: AgentBriefValues,
): AgentBriefField | undefined =>
  fields.find((field) => {
    if (!field.required) return false;
    const val = Object.hasOwn(values, field.id) ? values[field.id] : field.value;
    if (Array.isArray(val)) return val.length === 0;
    return typeof val !== "string" || val.trim().length === 0;
  });

const areBriefValuesEqual = (
  a: AgentBriefValues[string] | undefined,
  b: AgentBriefValues[string] | undefined,
): boolean => {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, index) => item === b[index]);
  }
  return a === b;
};

export const isBriefDirty = (
  fields: readonly AgentBriefField[],
  current: AgentBriefValues,
  baseline: AgentBriefValues,
): boolean =>
  fields.some((field) => {
    const cur = Object.hasOwn(current, field.id) ? current[field.id] : field.value;
    const base = Object.hasOwn(baseline, field.id) ? baseline[field.id] : field.value;
    return !areBriefValuesEqual(cur, base);
  });

export const useAgentControlledState = <T>(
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

export const stripAgentChatProps = (
  props: AgentChatScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    shellData: _shd,
    draft: _dr,
    defaultDraft: _ddr,
    onDraftChange: _odc,
    selectedAgentId: _sa,
    defaultSelectedAgentId: _dsa,
    onSelectAgent: _osa,
    briefValues: _bv,
    defaultBriefValues: _dbv,
    onBriefChange: _obc,
    onSubmitBrief: _osb,
    onResetBrief: _orb,
    onSendMessage: _osm,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
