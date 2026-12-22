// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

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
  Activity,
  ArrowUp,
  Calendar,
  ChevronRight,
  Database,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Gauge,
  MessageSquare,
  Pin,
  Presentation,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { type ComponentProps, type FormEvent, useCallback, useMemo, useState } from "react";

export const assistantOverviewRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-background text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "min-h-full bg-card",
        false: "min-h-[640px] overflow-hidden rounded-2xl border border-border",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const assistantOverviewScrollClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const assistantOverviewCardClass =
  "box-border flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-card p-4";

export const assistantOverviewQuickBarClass =
  "box-border flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 transition-colors duration-(--ui-duration-fast) focus-within:border-ring/50 focus-within:ring-2 focus-within:ring-ring/20";

export const assistantOverviewModeButtonVariants = cva(
  "box-border cursor-pointer appearance-none rounded-lg border px-2 py-1 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "border-border bg-secondary shadow-xs text-foreground",
        false:
          "border-transparent bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const assistantOverviewBarToneVariants = cva(
  "w-full rounded-t-md transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      intensity: {
        0: "bg-muted",
        1: "bg-primary/35",
        2: "bg-primary/70",
        3: "bg-primary",
      },
      selected: {
        true: "ring-2 ring-ring ring-offset-1 ring-offset-card",
        false: "",
      },
    },
    defaultVariants: { intensity: 1, selected: false },
  },
);

export const assistantOverviewQuotaToneVariants = cva(
  "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      level: {
        normal: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        critical: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { level: "normal" },
  },
);

export const assistantOverviewQuotaFillVariants = cva(
  "h-full rounded-full transition-[width] duration-(--ui-duration-normal)",
  {
    variants: {
      level: {
        normal: "bg-primary",
        warning: "bg-warning",
        critical: "bg-destructive",
      },
    },
    defaultVariants: { level: "normal" },
  },
);

export const assistantOverviewDeltaBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-[11px] font-medium",
  {
    variants: {
      tone: {
        positive: "bg-success/12 text-success",
        negative: "bg-destructive/12 text-destructive",
        neutral: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export const assistantOverviewRowButtonClass =
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-3 rounded-xl border border-transparent bg-transparent px-2.5 py-2 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:border-border hover:bg-accent/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";
export type AssistantOverviewFileKind = "doc" | "code" | "sheet" | "slide" | "data";

export interface AssistantOverviewQuickMode {
  id: string;
  label: string;
}

export interface AssistantOverviewDayActivity {
  date: string;
  label: string;
  count: number;
  tokens?: number;
  intensity?: 0 | 1 | 2 | 3;
}

export interface AssistantOverviewChatItem {
  id: string;
  title: string;
  summary?: string;
  project?: string;
  messageCount?: number;
  updatedAt: string;
  pinned?: boolean;
}

export interface AssistantOverviewQuotaBreakdown {
  id: string;
  label: string;
  used: number;
  limit: number;
  unit?: string;
}

export interface AssistantOverviewQuota {
  label?: string;
  used: number;
  limit: number;
  unit?: string;
  resetText?: string;
  breakdown?: readonly AssistantOverviewQuotaBreakdown[];
}

export interface AssistantOverviewFileItem {
  id: string;
  name: string;
  kind: AssistantOverviewFileKind;
  size?: string;
  createdAt: string;
  sourceChat?: string;
}

export interface AssistantOverviewComparisonItem {
  id: string;
  label: string;
  current: number;
  previous: number;
  unit?: string;
  higherIsBetter?: boolean;
}

export interface AssistantOverviewScreenData {
  title?: string;
  subtitle?: string;
  periodLabel?: string;
  quickPromptPlaceholder?: string;
  quickModes?: readonly AssistantOverviewQuickMode[];
  dailyActivity?: readonly AssistantOverviewDayActivity[];
  recentChats?: readonly AssistantOverviewChatItem[];
  quota?: AssistantOverviewQuota;
  generatedFiles?: readonly AssistantOverviewFileItem[];
  monthlyComparisons?: readonly AssistantOverviewComparisonItem[];
}

export interface AssistantOverviewScreenLabels extends DataStateLabels {
  quickPromptLabel: string;
  quickPromptPlaceholder: string;
  quickSendAction: string;
  quickModesLabel: string;
  activityTitle: string;
  activityTotalLabel: (total: string) => string;
  activityDayDetail: (label: string, count: string) => string;
  activityTokensSuffix: (tokens: string) => string;
  quotaTitle: string;
  quotaUsedOf: (used: string, limit: string) => string;
  quotaManageAction: string;
  quotaNormalBadge: string;
  quotaWarningBadge: string;
  quotaCriticalBadge: string;
  recentChatsTitle: string;
  recentChatsEmpty: string;
  chatMessagesCount: (count: string) => string;
  generatedFilesTitle: string;
  generatedFilesEmpty: string;
  comparisonTitle: string;
  currentMonthLabel: string;
  previousMonthLabel: string;
  fileKindLabels: Record<AssistantOverviewFileKind, string>;
}

export interface AssistantOverviewScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  prompt?: string;
  defaultPrompt?: string;
  onPromptChange?: (value: string) => void;
  activeModeId?: string;
  defaultActiveModeId?: string;
  onModeChange?: (modeId: string) => void;
  selectedDayDate?: string;
  defaultSelectedDayDate?: string;
  onSelectDay?: (day: AssistantOverviewDayActivity) => void;
  onQuickPrompt?: (prompt: string, modeId?: string) => void;
  onOpenChat?: (chat: AssistantOverviewChatItem) => void;
  onOpenFile?: (file: AssistantOverviewFileItem) => void;
  onManageQuota?: () => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AssistantOverviewScreenLabels>;
}

export type AssistantOverviewScreenProps<TSource = AssistantOverviewScreenData> =
  AssistantOverviewScreenBaseProps & DataSourceProps<AssistantOverviewScreenData, TSource>;
type OverviewQuotaLevel = "normal" | "warning" | "critical";
type OverviewDeltaTone = "positive" | "negative" | "neutral";

const DEFAULT_ASSISTANT_OVERVIEW_LABELS: AssistantOverviewScreenLabels = {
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

const isAssistantOverviewDataEmpty = (data?: AssistantOverviewScreenData): boolean => {
  if (!data) return true;
  if (data.quota) return false;
  const listTotal =
    overviewArrayLength(data.dailyActivity) +
    overviewArrayLength(data.recentChats) +
    overviewArrayLength(data.generatedFiles) +
    overviewArrayLength(data.monthlyComparisons);
  return listTotal === 0;
};

const formatOverviewNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const calcOverviewPercent = (used: number, limit: number): number => {
  if (limit <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((used / limit) * 100)));
};

const resolveQuotaLevel = (percent: number): OverviewQuotaLevel => {
  if (percent >= 90) return "critical";
  if (percent >= 75) return "warning";
  return "normal";
};

const resolveDayIntensity = (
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

const computeComparisonDelta = (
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

const useOverviewControlledState = <T,>(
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

const stripAssistantOverviewProps = (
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
interface AssistantOverviewHeaderProps {
  title?: string;
  subtitle?: string;
  periodLabel?: string;
  prompt: string;
  placeholder: string;
  modes: readonly AssistantOverviewQuickMode[];
  activeModeId: string;
  labels: AssistantOverviewScreenLabels;
  onPromptChange: (value: string) => void;
  onSelectMode: (modeId: string) => void;
  onSubmit: () => void;
}

const OverviewTitleRow = ({
  title,
  subtitle,
  periodLabel,
}: {
  title?: string;
  subtitle?: string;
  periodLabel?: string;
}) => {
  if (!title && !subtitle && !periodLabel) return null;
  return (
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div className="min-w-0">
        {title && <h2 className="m-0 text-lg font-semibold text-foreground">{title}</h2>}
        {subtitle && <p className="m-0 mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      {periodLabel && (
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground">
          <Calendar className="size-3.5" aria-hidden="true" />
          <span>{periodLabel}</span>
        </span>
      )}
    </div>
  );
};

const OverviewQuickModeGroup = ({
  modes,
  activeModeId,
  label,
  onSelectMode,
}: {
  modes: readonly AssistantOverviewQuickMode[];
  activeModeId: string;
  label: string;
  onSelectMode: (id: string) => void;
}) => {
  if (modes.length === 0) return null;
  return (
    <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
      <legend className="sr-only">{label}</legend>
      {modes.map((mode) => (
        <button
          key={mode.id}
          type="button"
          aria-pressed={activeModeId === mode.id}
          onClick={() => onSelectMode(mode.id)}
          className={assistantOverviewModeButtonVariants({ active: activeModeId === mode.id })}
        >
          {mode.label}
        </button>
      ))}
    </fieldset>
  );
};

const AssistantOverviewHeader = (p: AssistantOverviewHeaderProps) => {
  const canSend = p.prompt.trim().length > 0;
  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (canSend) p.onSubmit();
  };

  return (
    <header className="flex flex-col gap-3">
      <OverviewTitleRow title={p.title} subtitle={p.subtitle} periodLabel={p.periodLabel} />
      <form
        onSubmit={handleFormSubmit}
        data-slot="assistant-overview-quick-prompt"
        className={assistantOverviewQuickBarClass}
      >
        <Sparkles className="size-4 shrink-0 text-info" aria-hidden="true" />
        <input
          type="text"
          value={p.prompt}
          onChange={(event) => p.onPromptChange(event.target.value)}
          placeholder={p.placeholder}
          aria-label={p.labels.quickPromptLabel}
          className="box-border min-w-44 flex-1 border-0 bg-transparent py-1 text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
        <OverviewQuickModeGroup
          modes={p.modes}
          activeModeId={p.activeModeId}
          label={p.labels.quickModesLabel}
          onSelectMode={p.onSelectMode}
        />
        <button
          type="submit"
          disabled={!canSend}
          data-slot="assistant-overview-quick-send"
          className="box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
        >
          <span>{p.labels.quickSendAction}</span>
          <ArrowUp className="size-3.5" aria-hidden="true" />
        </button>
      </form>
    </header>
  );
};
const OverviewDayBarButton = ({
  day,
  maxCount,
  selected,
  labels,
  formatValue,
  onSelect,
}: {
  day: AssistantOverviewDayActivity;
  maxCount: number;
  selected: boolean;
  labels: AssistantOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onSelect: () => void;
}) => {
  const heightPct = day.count > 0 ? Math.max(14, Math.round((day.count / maxCount) * 100)) : 8;
  const intensity = resolveDayIntensity(day, maxCount);
  const countText = formatOverviewNumber(day.count, formatValue);

  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={labels.activityDayDetail(day.label, countText)}
      data-slot="assistant-overview-day-bar"
      onClick={onSelect}
      className="group box-border flex h-full min-w-0 flex-1 cursor-pointer appearance-none flex-col items-center justify-end gap-1.5 border-0 bg-transparent p-0 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className="flex w-full flex-1 items-end">
        <span
          className={assistantOverviewBarToneVariants({ intensity, selected })}
          style={{ height: `${heightPct}%` }}
        />
      </span>
      <span className="truncate text-[10px] font-medium text-muted-foreground">{day.label}</span>
    </button>
  );
};

const OverviewActivityFooter = ({
  day,
  labels,
  formatValue,
}: {
  day: AssistantOverviewDayActivity;
  labels: AssistantOverviewScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5 text-xs">
    <span className="font-medium text-foreground">
      {labels.activityDayDetail(day.label, formatOverviewNumber(day.count, formatValue))}
    </span>
    {day.tokens !== undefined && (
      <span className="font-mono text-muted-foreground">
        {labels.activityTokensSuffix(formatOverviewNumber(day.tokens, formatValue))}
      </span>
    )}
  </div>
);

interface OverviewActivityCardProps {
  days: readonly AssistantOverviewDayActivity[];
  selectedDate: string;
  labels: AssistantOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onSelectDay: (day: AssistantOverviewDayActivity) => void;
}

const OverviewActivityCard = ({
  days,
  selectedDate,
  labels,
  formatValue,
  onSelectDay,
}: OverviewActivityCardProps) => {
  if (days.length === 0) return null;
  const maxCount = Math.max(...days.map((day) => day.count), 1);
  const totalCount = days.reduce((sum, day) => sum + day.count, 0);
  const activeDay = days.find((day) => day.date === selectedDate) ?? days[days.length - 1]!;

  return (
    <section data-slot="assistant-overview-activity" className={assistantOverviewCardClass}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="size-4 text-info" aria-hidden="true" />
          <h2 className="m-0 text-sm font-semibold text-foreground">{labels.activityTitle}</h2>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          {labels.activityTotalLabel(formatOverviewNumber(totalCount, formatValue))}
        </span>
      </div>
      <div className="flex h-36 items-end gap-1.5 pt-2">
        {days.map((day) => (
          <OverviewDayBarButton
            key={day.date}
            day={day}
            maxCount={maxCount}
            selected={day.date === activeDay.date}
            labels={labels}
            formatValue={formatValue}
            onSelect={() => onSelectDay(day)}
          />
        ))}
      </div>
      <OverviewActivityFooter day={activeDay} labels={labels} formatValue={formatValue} />
    </section>
  );
};

const getQuotaBadgeText = (
  level: OverviewQuotaLevel,
  labels: AssistantOverviewScreenLabels,
): string => {
  if (level === "critical") return labels.quotaCriticalBadge;
  if (level === "warning") return labels.quotaWarningBadge;
  return labels.quotaNormalBadge;
};

const OverviewQuotaBreakdownList = ({
  items,
  formatValue,
}: {
  items?: readonly AssistantOverviewQuotaBreakdown[];
  formatValue?: (value: number) => string;
}) => {
  if (!items || items.length === 0) return null;
  return (
    <div className="flex flex-col gap-2 pt-1">
      {items.map((part) => {
        const partPct = calcOverviewPercent(part.used, part.limit);
        const suffix = part.unit ? ` ${part.unit}` : "";
        return (
          <div key={part.id} className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-muted-foreground">{part.label}</span>
              <span className="font-mono text-foreground">
                {formatOverviewNumber(part.used, formatValue)} /{" "}
                {formatOverviewNumber(part.limit, formatValue)}
                {suffix}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary/75" style={{ width: `${partPct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const OverviewQuotaFooter = ({
  resetText,
  manageLabel,
  onManageQuota,
}: {
  resetText?: string;
  manageLabel: string;
  onManageQuota?: () => void;
}) => (
  <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-2.5 text-xs">
    <span className="text-muted-foreground">{resetText ?? ""}</span>
    {onManageQuota && (
      <button
        type="button"
        onClick={onManageQuota}
        className="box-border cursor-pointer appearance-none rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {manageLabel}
      </button>
    )}
  </div>
);

interface OverviewQuotaCardProps {
  quota?: AssistantOverviewQuota;
  labels: AssistantOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onManageQuota?: () => void;
}

const OverviewQuotaMeter = ({
  heading,
  percent,
  level,
  usedText,
  formatValue,
}: {
  heading: string;
  percent: number;
  level: OverviewQuotaLevel;
  usedText: string;
  formatValue?: (value: number) => string;
}) => (
  <>
    <div className="flex items-baseline justify-between gap-2">
      <span className="font-mono text-2xl font-semibold text-foreground">
        {formatOverviewNumber(percent, formatValue)}%
      </span>
      <span className="font-mono text-xs text-muted-foreground">{usedText}</span>
    </div>
    <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
      <progress value={percent} max={100} aria-label={heading} className="sr-only" />
      <div
        aria-hidden="true"
        className={assistantOverviewQuotaFillVariants({ level })}
        style={{ width: `${percent}%` }}
      />
    </div>
  </>
);

const OverviewQuotaCard = ({
  quota,
  labels,
  formatValue,
  onManageQuota,
}: OverviewQuotaCardProps) => {
  if (!quota) return null;
  const percent = calcOverviewPercent(quota.used, quota.limit);
  const level = resolveQuotaLevel(percent);
  const heading = quota.label ?? labels.quotaTitle;
  const unitSuffix = quota.unit ? ` ${quota.unit}` : "";
  const usedText = labels.quotaUsedOf(
    `${formatOverviewNumber(quota.used, formatValue)}${unitSuffix}`,
    `${formatOverviewNumber(quota.limit, formatValue)}${unitSuffix}`,
  );

  return (
    <section data-slot="assistant-overview-quota" className={assistantOverviewCardClass}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Gauge className="size-4 text-info" aria-hidden="true" />
          <h2 className="m-0 text-sm font-semibold text-foreground">{heading}</h2>
        </div>
        <span className={assistantOverviewQuotaToneVariants({ level })}>
          {getQuotaBadgeText(level, labels)}
        </span>
      </div>
      <OverviewQuotaMeter
        heading={heading}
        percent={percent}
        level={level}
        usedText={usedText}
        formatValue={formatValue}
      />
      <OverviewQuotaBreakdownList items={quota.breakdown} formatValue={formatValue} />
      <OverviewQuotaFooter
        resetText={quota.resetText}
        manageLabel={labels.quotaManageAction}
        onManageQuota={onManageQuota}
      />
    </section>
  );
};
const OverviewFileKindIcon = ({ kind }: { kind: AssistantOverviewFileKind }) => {
  if (kind === "code") return <FileCode2 className="size-4 text-info" aria-hidden="true" />;
  if (kind === "sheet")
    return <FileSpreadsheet className="size-4 text-success" aria-hidden="true" />;
  if (kind === "slide") return <Presentation className="size-4 text-warning" aria-hidden="true" />;
  if (kind === "data") return <Database className="size-4 text-info" aria-hidden="true" />;
  return <FileText className="size-4 text-muted-foreground" aria-hidden="true" />;
};

const OverviewChatRow = ({
  chat,
  labels,
  formatValue,
  onOpen,
}: {
  chat: AssistantOverviewChatItem;
  labels: AssistantOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onOpen?: () => void;
}) => (
  <button
    type="button"
    data-slot="assistant-overview-chat-item"
    onClick={onOpen}
    className={assistantOverviewRowButtonClass}
  >
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-1.5">
        {chat.pinned && <Pin className="size-3 shrink-0 text-info" aria-hidden="true" />}
        <span className="truncate text-[13px] font-medium text-foreground">{chat.title}</span>
      </div>
      {chat.summary && (
        <p className="m-0 mt-0.5 truncate text-xs text-muted-foreground">{chat.summary}</p>
      )}
      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
        {chat.project && (
          <span className="rounded bg-secondary px-1.5 py-0.5 font-medium text-foreground">
            {chat.project}
          </span>
        )}
        {chat.messageCount !== undefined && (
          <span>
            {labels.chatMessagesCount(formatOverviewNumber(chat.messageCount, formatValue))}
          </span>
        )}
        <span>{chat.updatedAt}</span>
      </div>
    </div>
    <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
  </button>
);

interface OverviewRecentChatsCardProps {
  chats: readonly AssistantOverviewChatItem[];
  labels: AssistantOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onOpenChat?: (chat: AssistantOverviewChatItem) => void;
}

const OverviewRecentChatsCard = ({
  chats,
  labels,
  formatValue,
  onOpenChat,
}: OverviewRecentChatsCardProps) => (
  <section data-slot="assistant-overview-chats" className={assistantOverviewCardClass}>
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <MessageSquare className="size-4 text-info" aria-hidden="true" />
        <h2 className="m-0 text-sm font-semibold text-foreground">{labels.recentChatsTitle}</h2>
      </div>
      <span className="font-mono text-xs text-muted-foreground">
        {formatOverviewNumber(chats.length, formatValue)}
      </span>
    </div>
    {chats.length === 0 ? (
      <p className="m-0 py-6 text-center text-xs text-muted-foreground">
        {labels.recentChatsEmpty}
      </p>
    ) : (
      <div className="flex flex-col gap-1">
        {chats.map((chat) => (
          <OverviewChatRow
            key={chat.id}
            chat={chat}
            labels={labels}
            formatValue={formatValue}
            onOpen={() => onOpenChat?.(chat)}
          />
        ))}
      </div>
    )}
  </section>
);

const OverviewFileRow = ({
  file,
  kindLabel,
  onOpen,
}: {
  file: AssistantOverviewFileItem;
  kindLabel: string;
  onOpen?: () => void;
}) => (
  <button
    type="button"
    data-slot="assistant-overview-file-item"
    onClick={onOpen}
    className={assistantOverviewRowButtonClass}
  >
    <div className="flex min-w-0 flex-1 items-center gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary">
        <OverviewFileKindIcon kind={file.kind} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-[13px] font-medium text-foreground">{file.name}</span>
          <span className="shrink-0 rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-foreground">
            {kindLabel}
          </span>
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
          {file.sourceChat && <span className="truncate">{file.sourceChat}</span>}
          {file.size && <span className="font-mono">{file.size}</span>}
          <span>{file.createdAt}</span>
        </div>
      </div>
    </div>
    <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
  </button>
);

interface OverviewGeneratedFilesCardProps {
  files: readonly AssistantOverviewFileItem[];
  labels: AssistantOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onOpenFile?: (file: AssistantOverviewFileItem) => void;
}

const OverviewGeneratedFilesCard = ({
  files,
  labels,
  formatValue,
  onOpenFile,
}: OverviewGeneratedFilesCardProps) => (
  <section data-slot="assistant-overview-files" className={assistantOverviewCardClass}>
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <FileText className="size-4 text-info" aria-hidden="true" />
        <h2 className="m-0 text-sm font-semibold text-foreground">{labels.generatedFilesTitle}</h2>
      </div>
      <span className="font-mono text-xs text-muted-foreground">
        {formatOverviewNumber(files.length, formatValue)}
      </span>
    </div>
    {files.length === 0 ? (
      <p className="m-0 py-6 text-center text-xs text-muted-foreground">
        {labels.generatedFilesEmpty}
      </p>
    ) : (
      <div className="flex flex-col gap-1">
        {files.map((file) => (
          <OverviewFileRow
            key={file.id}
            file={file}
            kindLabel={labels.fileKindLabels[file.kind]}
            onOpen={() => onOpenFile?.(file)}
          />
        ))}
      </div>
    )}
  </section>
);
const OverviewComparisonBarRow = ({
  label,
  percent,
  valueText,
  barClass,
  valueClass,
}: {
  label: string;
  percent: number;
  valueText: string;
  barClass: string;
  valueClass: string;
}) => (
  <div className="flex items-center gap-2">
    <span className="w-8 shrink-0 text-[11px] text-muted-foreground">{label}</span>
    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
      <div className={`h-full rounded-full ${barClass}`} style={{ width: `${percent}%` }} />
    </div>
    <span className={`w-20 shrink-0 text-right font-mono text-xs ${valueClass}`}>{valueText}</span>
  </div>
);

const OverviewComparisonTile = ({
  item,
  labels,
  formatValue,
}: {
  item: AssistantOverviewComparisonItem;
  labels: AssistantOverviewScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  const maxVal = Math.max(item.current, item.previous, 1);
  const delta = computeComparisonDelta(item);
  const unit = item.unit ? ` ${item.unit}` : "";

  return (
    <div className="flex flex-col gap-1.5 rounded-xl bg-background/70 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-xs font-semibold text-foreground">{item.label}</span>
        <span className={assistantOverviewDeltaBadgeVariants({ tone: delta.tone })}>
          {delta.text}
        </span>
      </div>
      <div className="flex flex-col gap-1.5 pt-0.5">
        <OverviewComparisonBarRow
          label={labels.currentMonthLabel}
          percent={Math.round((item.current / maxVal) * 100)}
          valueText={`${formatOverviewNumber(item.current, formatValue)}${unit}`}
          barClass="bg-primary"
          valueClass="font-medium text-foreground"
        />
        <OverviewComparisonBarRow
          label={labels.previousMonthLabel}
          percent={Math.round((item.previous / maxVal) * 100)}
          valueText={`${formatOverviewNumber(item.previous, formatValue)}${unit}`}
          barClass="bg-muted-foreground"
          valueClass="text-muted-foreground"
        />
      </div>
    </div>
  );
};

interface OverviewComparisonCardProps {
  items: readonly AssistantOverviewComparisonItem[];
  labels: AssistantOverviewScreenLabels;
  formatValue?: (value: number) => string;
}

const OverviewComparisonCard = ({ items, labels, formatValue }: OverviewComparisonCardProps) => {
  if (items.length === 0) return null;

  return (
    <section data-slot="assistant-overview-comparison" className={assistantOverviewCardClass}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="size-4 text-info" aria-hidden="true" />
          <h2 className="m-0 text-sm font-semibold text-foreground">{labels.comparisonTitle}</h2>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
            <span>{labels.currentMonthLabel}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-muted-foreground" aria-hidden="true" />
            <span>{labels.previousMonthLabel}</span>
          </span>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 @[640px]:grid-cols-2">
        {items.map((item) => (
          <OverviewComparisonTile
            key={item.id}
            item={item}
            labels={labels}
            formatValue={formatValue}
          />
        ))}
      </div>
    </section>
  );
};
const mergeOverviewLabels = (
  custom?: Partial<AssistantOverviewScreenLabels>,
): AssistantOverviewScreenLabels => ({
  ...DEFAULT_ASSISTANT_OVERVIEW_LABELS,
  ...custom,
  fileKindLabels: {
    ...DEFAULT_ASSISTANT_OVERVIEW_LABELS.fileKindLabels,
    ...custom?.fileKindLabels,
  },
});

const resolveOverviewDefaultDay = (
  preferred: string | undefined,
  days?: readonly AssistantOverviewDayActivity[],
): string => preferred ?? days?.[days.length - 1]?.date ?? "";

const useAssistantOverviewState = <TSource,>(props: AssistantOverviewScreenProps<TSource>) => {
  const adapted = useAdaptedData<AssistantOverviewScreenData, TSource>(props);
  const model = useMemo<AssistantOverviewScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo(() => mergeOverviewLabels(props.labels), [props.labels]);
  const [prompt, setPrompt] = useOverviewControlledState(
    props.prompt,
    props.defaultPrompt ?? "",
    props.onPromptChange,
  );
  const fallbackMode = props.defaultActiveModeId ?? model.quickModes?.[0]?.id ?? "";
  const [modeId, setModeId] = useOverviewControlledState(
    props.activeModeId,
    fallbackMode,
    props.onModeChange,
  );
  const [selectedDay, setSelectedDay] = useOverviewControlledState(
    props.selectedDayDate,
    resolveOverviewDefaultDay(props.defaultSelectedDayDate, model.dailyActivity),
  );
  const resolvedMode = modeId || fallbackMode;
  const onQuickSubmit = () => {
    const trimmed = prompt.trim();
    if (!trimmed) return;
    props.onQuickPrompt?.(trimmed, resolvedMode || undefined);
    setPrompt("");
  };
  const onSelectDay = (day: AssistantOverviewDayActivity) => {
    setSelectedDay(day.date);
    props.onSelectDay?.(day);
  };
  return {
    model,
    labels,
    prompt,
    setPrompt,
    modeId: resolvedMode,
    setModeId,
    selectedDay,
    onQuickSubmit,
    onSelectDay,
    resolvedStatus: resolveDataStatus(props.status, isAssistantOverviewDataEmpty(adapted)),
  };
};

interface AssistantOverviewBodyProps {
  model: AssistantOverviewScreenData;
  labels: AssistantOverviewScreenLabels;
  prompt: string;
  modeId: string;
  selectedDay: string;
  formatValue?: (value: number) => string;
  onPromptChange: (value: string) => void;
  onSelectMode: (id: string) => void;
  onQuickSubmit: () => void;
  onSelectDay: (day: AssistantOverviewDayActivity) => void;
  onOpenChat?: (chat: AssistantOverviewChatItem) => void;
  onOpenFile?: (file: AssistantOverviewFileItem) => void;
  onManageQuota?: () => void;
}

const OverviewWidgetsGrid = (p: AssistantOverviewBodyProps) => (
  <div className="grid grid-cols-1 gap-4 @[780px]:grid-cols-12">
    <div className="@[780px]:col-span-7">
      <OverviewActivityCard
        days={p.model.dailyActivity ?? []}
        selectedDate={p.selectedDay}
        labels={p.labels}
        formatValue={p.formatValue}
        onSelectDay={p.onSelectDay}
      />
    </div>
    <div className="@[780px]:col-span-5">
      <OverviewQuotaCard
        quota={p.model.quota}
        labels={p.labels}
        formatValue={p.formatValue}
        onManageQuota={p.onManageQuota}
      />
    </div>
    <div className="@[780px]:col-span-6">
      <OverviewRecentChatsCard
        chats={p.model.recentChats ?? []}
        labels={p.labels}
        formatValue={p.formatValue}
        onOpenChat={p.onOpenChat}
      />
    </div>
    <div className="@[780px]:col-span-6">
      <OverviewGeneratedFilesCard
        files={p.model.generatedFiles ?? []}
        labels={p.labels}
        formatValue={p.formatValue}
        onOpenFile={p.onOpenFile}
      />
    </div>
    <div className="@[780px]:col-span-12">
      <OverviewComparisonCard
        items={p.model.monthlyComparisons ?? []}
        labels={p.labels}
        formatValue={p.formatValue}
      />
    </div>
  </div>
);

const AssistantOverviewBody = (p: AssistantOverviewBodyProps) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={assistantOverviewScrollClass}
  >
    <AssistantOverviewHeader
      title={p.model.title}
      subtitle={p.model.subtitle}
      periodLabel={p.model.periodLabel}
      prompt={p.prompt}
      placeholder={p.model.quickPromptPlaceholder ?? p.labels.quickPromptPlaceholder}
      modes={p.model.quickModes ?? []}
      activeModeId={p.modeId}
      labels={p.labels}
      onPromptChange={p.onPromptChange}
      onSelectMode={p.onSelectMode}
      onSubmit={p.onQuickSubmit}
    />
    <OverviewWidgetsGrid {...p} />
  </div>
);

export const AssistantOverviewScreen = <TSource = AssistantOverviewScreenData,>(
  props: AssistantOverviewScreenProps<TSource>,
) => {
  const s = useAssistantOverviewState(props);
  const content = (
    <div
      {...stripAssistantOverviewProps(props)}
      data-slot="assistant-overview-screen"
      className={cn(
        assistantOverviewRootVariants({ inShell: Boolean(props.shell) }),
        props.className,
      )}
      style={props.style}
    >
      <DataState
        status={s.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={s.labels}
        className="flex min-h-full flex-1 flex-col"
      >
        <AssistantOverviewBody
          model={s.model}
          labels={s.labels}
          prompt={s.prompt}
          modeId={s.modeId}
          selectedDay={s.selectedDay}
          formatValue={props.formatValue}
          onPromptChange={s.setPrompt}
          onSelectMode={s.setModeId}
          onQuickSubmit={s.onQuickSubmit}
          onSelectDay={s.onSelectDay}
          onOpenChat={props.onOpenChat}
          onOpenFile={props.onOpenFile}
          onManageQuota={props.onManageQuota}
        />
      </DataState>
    </div>
  );
  return props.shell ? (
    <AppShell frame={props.shell} data={props.shellData}>
      {content}
    </AppShell>
  ) : (
    content
  );
};
