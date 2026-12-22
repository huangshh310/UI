import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AssistantOverviewComparisonItem,
  AssistantOverviewDayActivity,
  AssistantOverviewScreenBaseProps,
  AssistantOverviewScreenData,
  AssistantOverviewScreenLabels,
} from "./assistant-overview-screen.types.js";

export type OverviewQuotaLevel = "normal" | "warning" | "critical";
export type OverviewDeltaTone = "positive" | "negative" | "neutral";

export const DEFAULT_ASSISTANT_OVERVIEW_LABELS: AssistantOverviewScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  quickPromptLabel: "快速发起提示词",
  quickPromptPlaceholder: "直接发起新对话或查询工作区近况…",
  quickSendAction: "发送",
  quickModesLabel: "快速对话模式",
  activityTitle: "按日活跃趋势",
  activityTotalLabel: (total) => `累计 ${total} 次交互`,
  activityDayDetail: (label, count) => `${label} · ${count} 次对话`,
  activityTokensSuffix: (tokens) => `${tokens} Tokens`,
  quotaTitle: "额度与 Token 使用率",
  quotaUsedOf: (used, limit) => `已用 ${used} / ${limit}`,
  quotaManageAction: "管理配额",
  quotaNormalBadge: "充裕",
  quotaWarningBadge: "接近上限",
  quotaCriticalBadge: "即将耗尽",
  recentChatsTitle: "最近对话",
  recentChatsEmpty: "暂无最近对话记录",
  chatMessagesCount: (count) => `${count} 轮`,
  generatedFilesTitle: "AI 已生成文件",
  generatedFilesEmpty: "暂无已生成文件",
  comparisonTitle: "本月与上月指标对比",
  currentMonthLabel: "本月",
  previousMonthLabel: "上月",
  fileKindLabels: {
    doc: "文档",
    code: "代码",
    sheet: "表格",
    slide: "演示",
    data: "数据",
  },
};

const overviewArrayLength = (items?: readonly unknown[]): number => items?.length ?? 0;

export const isAssistantOverviewDataEmpty = (data?: AssistantOverviewScreenData): boolean => {
  if (!data) return true;
  if (data.quota) return false;
  const listTotal =
    overviewArrayLength(data.dailyActivity) +
    overviewArrayLength(data.recentChats) +
    overviewArrayLength(data.generatedFiles) +
    overviewArrayLength(data.monthlyComparisons);
  return listTotal === 0;
};

export const formatOverviewNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

export const calcOverviewPercent = (used: number, limit: number): number => {
  if (limit <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((used / limit) * 100)));
};

export const resolveQuotaLevel = (percent: number): OverviewQuotaLevel => {
  if (percent >= 90) return "critical";
  if (percent >= 75) return "warning";
  return "normal";
};

export const resolveDayIntensity = (
  day: AssistantOverviewDayActivity,
  maxCount: number,
): 0 | 1 | 2 | 3 => {
  if (day.intensity !== undefined) return day.intensity;
  if (day.count <= 0 || maxCount <= 0) return 0;
  const ratio = day.count / maxCount;
  if (ratio >= 0.75) return 3;
  if (ratio >= 0.4) return 2;
  return 1;
};

export const computeComparisonDelta = (
  item: AssistantOverviewComparisonItem,
): { text: string; tone: OverviewDeltaTone } => {
  if (item.previous === 0) {
    return item.current === 0
      ? { text: "0%", tone: "neutral" }
      : { text: "+100%", tone: "positive" };
  }
  const raw = Math.round(((item.current - item.previous) / item.previous) * 100);
  if (raw === 0) return { text: "0%", tone: "neutral" };
  const sign = raw > 0 ? "+" : "";
  const good = item.higherIsBetter === false ? raw < 0 : raw > 0;
  return { text: `${sign}${raw}%`, tone: good ? "positive" : "negative" };
};

export const useOverviewControlledState = <T>(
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

export const stripAssistantOverviewProps = (
  props: AssistantOverviewScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    prompt: _pr,
    defaultPrompt: _dpr,
    onPromptChange: _opc,
    activeModeId: _am,
    defaultActiveModeId: _dam,
    onModeChange: _omc,
    selectedDayDate: _sd,
    defaultSelectedDayDate: _dsd,
    onSelectDay: _osd,
    onQuickPrompt: _oqp,
    onOpenChat: _ooc,
    onOpenFile: _oof,
    onManageQuota: _omq,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
