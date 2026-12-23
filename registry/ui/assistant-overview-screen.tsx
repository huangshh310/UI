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
  ArrowUp,
  Calendar,
  Clock,
  Database,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Files,
  Folder,
  Gauge,
  MessageSquare,
  Plug,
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
        false: "min-h-[640px] overflow-hidden rounded-2xl border border-solid border-border/80",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const assistantOverviewScrollClass =
  "flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-5 py-8 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:px-8 @[640px]:py-10";

export const assistantOverviewCardClass =
  "box-border flex h-full min-w-0 flex-col gap-2 rounded-xl border border-solid border-border/80 bg-card px-3.5 py-2.5";

export const assistantOverviewComposerTrayClass =
  "box-border flex w-full max-w-[672px] flex-col rounded-[16px] bg-secondary/75 shadow-[0_0_0_0.5px_var(--ui-border)]";

export const assistantOverviewQuickBarClass =
  "box-border flex flex-col rounded-[16px] bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.08),0_1px_2px_0_rgba(0,0,0,0.04)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_0.5px_var(--ui-input),0_2px_6px_rgba(0,0,0,0.06)]";

export const assistantOverviewModeButtonVariants = cva(
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center rounded-lg border-0 px-2 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "bg-foreground/[0.055] text-foreground dark:bg-white/10",
        false:
          "bg-transparent text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground dark:hover:bg-white/[0.07]",
      },
    },
    defaultVariants: { active: false },
  },
);

export const assistantOverviewBarToneVariants = cva(
  "block aspect-square w-full rounded-[2px] transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      intensity: {
        0: "bg-foreground/[0.05] dark:bg-white/[0.07]",
        1: "bg-palette-blue/25",
        2: "bg-palette-blue/55",
        3: "bg-palette-blue",
      },
      selected: {
        true: "ring-1 ring-foreground/60 ring-offset-1 ring-offset-card",
        false: "",
      },
    },
    defaultVariants: { intensity: 1, selected: false },
  },
);

export const assistantOverviewQuotaToneVariants = cva(
  "inline-flex shrink-0 items-center rounded-full px-1.5 py-0.5 text-[10px] font-medium",
  {
    variants: {
      level: {
        normal: "bg-info/10 text-info",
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
        normal: "bg-palette-blue",
        warning: "bg-warning",
        critical: "bg-destructive",
      },
    },
    defaultVariants: { level: "normal" },
  },
);

export const assistantOverviewDeltaBadgeVariants = cva(
  "font-mono text-[11px] font-medium tabular-nums",
  {
    variants: {
      tone: {
        positive: "text-success",
        negative: "text-destructive",
        neutral: "text-muted-foreground",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export const assistantOverviewRowButtonClass =
  "box-border flex h-8 w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 bg-transparent px-1.5 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.035] dark:hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";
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

const OverviewBrandHeading = ({ title, subtitle }: { title?: string; subtitle?: string }) => {
  if (!title && !subtitle) return null;
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      {title && (
        <div className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-flex size-5 shrink-0 items-center justify-center rounded-md bg-foreground text-background"
          >
            <Sparkles className="size-3" />
          </span>
          <h2 className="m-0 text-[22px] leading-7 font-semibold tracking-[-0.02em] text-foreground">
            {title}
          </h2>
        </div>
      )}
      {subtitle && <p className="m-0 text-xs text-muted-foreground">{subtitle}</p>}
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

const OverviewComposerTrayFooter = ({ periodLabel }: { periodLabel?: string }) => (
  <div className="flex min-h-[36px] items-center justify-between gap-2 px-3.5 py-1.5 text-[11.5px] text-muted-foreground">
    <span className="inline-flex items-center gap-1.5">
      <Folder className="size-3.5 text-signal" aria-hidden="true" />
      <span>在文件夹中协作</span>
    </span>
    <span className="inline-flex items-center gap-1.5">
      <Plug className="size-3 text-muted-foreground" aria-hidden="true" />
      <span>{periodLabel ?? "已连接工作区应用"}</span>
    </span>
  </div>
);

const AssistantOverviewHeader = (p: AssistantOverviewHeaderProps) => {
  const canSend = p.prompt.trim().length > 0;
  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (canSend) p.onSubmit();
  };

  return (
    <header className="flex w-full flex-col items-center gap-6">
      <OverviewBrandHeading title={p.title} subtitle={p.subtitle} />
      <div className={assistantOverviewComposerTrayClass}>
        <form
          onSubmit={handleFormSubmit}
          data-slot="assistant-overview-quick-prompt"
          className={assistantOverviewQuickBarClass}
        >
          <input
            type="text"
            value={p.prompt}
            onChange={(event) => p.onPromptChange(event.target.value)}
            placeholder={p.placeholder}
            aria-label={p.labels.quickPromptLabel}
            className="box-border h-11 w-full border-0 bg-transparent px-4 pt-2 pb-1 text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-1 pb-2.5">
            <OverviewQuickModeGroup
              modes={p.modes}
              activeModeId={p.activeModeId}
              label={p.labels.quickModesLabel}
              onSelectMode={p.onSelectMode}
            />
            <button
              type="submit"
              disabled={!canSend}
              aria-label={p.labels.quickSendAction}
              data-slot="assistant-overview-quick-send"
              className="box-border ml-auto inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-primary p-0 text-primary-foreground shadow-2xs transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground disabled:shadow-none"
            >
              <ArrowUp className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </form>
        <OverviewComposerTrayFooter periodLabel={p.periodLabel} />
      </div>
    </header>
  );
};
const HEATMAP_FILL_LEVELS: readonly (0 | 1 | 2 | 3)[] = [
  0, 1, 0, 2, 1, 0, 0, 1, 2, 1, 0, 3, 2, 1, 0, 1, 2, 3, 1, 0, 2, 1, 0, 1, 2, 2, 1, 0, 1, 3, 2, 1, 0,
  2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 1, 0, 2, 3, 2, 1, 1, 2, 3,
];

const OverviewDayCell = ({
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
  const intensity = resolveDayIntensity(day, maxCount);
  const countText = formatOverviewNumber(day.count, formatValue);
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={labels.activityDayDetail(day.label, countText)}
      data-slot="assistant-overview-day-bar"
      onClick={onSelect}
      className="box-border flex cursor-pointer appearance-none items-center justify-center rounded-[2px] border-0 bg-transparent p-0 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      <span className={assistantOverviewBarToneVariants({ intensity, selected })} />
    </button>
  );
};

interface OverviewActivityCardProps {
  days: readonly AssistantOverviewDayActivity[];
  selectedDate: string;
  periodLabel?: string;
  labels: AssistantOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onSelectDay: (day: AssistantOverviewDayActivity) => void;
}

const OverviewHeatmapGrid = ({
  days,
  maxCount,
  activeDate,
  labels,
  formatValue,
  onSelectDay,
}: {
  days: readonly AssistantOverviewDayActivity[];
  maxCount: number;
  activeDate: string;
  labels: AssistantOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onSelectDay: (day: AssistantOverviewDayActivity) => void;
}) => {
  const fillerCount = Math.max(0, 100 - days.length);
  return (
    <div className="grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[3px] py-1">
      {Array.from({ length: fillerCount }, (_, index) => (
        <span
          key={`fill-${index}`}
          aria-hidden="true"
          className={assistantOverviewBarToneVariants({
            intensity: HEATMAP_FILL_LEVELS[index % HEATMAP_FILL_LEVELS.length] ?? 0,
            selected: false,
          })}
        />
      ))}
      {days.map((day) => (
        <OverviewDayCell
          key={day.date}
          day={day}
          maxCount={maxCount}
          selected={day.date === activeDate}
          labels={labels}
          formatValue={formatValue}
          onSelect={() => onSelectDay(day)}
        />
      ))}
    </div>
  );
};

const OverviewActivityCard = ({
  days,
  selectedDate,
  periodLabel,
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
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Calendar className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <h2 className="m-0 text-xs font-medium text-foreground">{labels.activityTitle}</h2>
        </div>
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {labels.activityDayDetail(
            activeDay.label,
            formatOverviewNumber(activeDay.count, formatValue),
          )}
        </span>
      </div>
      <OverviewHeatmapGrid
        days={days}
        maxCount={maxCount}
        activeDate={activeDay.date}
        labels={labels}
        formatValue={formatValue}
        onSelectDay={onSelectDay}
      />
      <div className="mt-auto flex items-center justify-between gap-2 pt-0.5 text-[11px] text-muted-foreground tabular-nums">
        <span className="truncate">
          {labels.activityTotalLabel(formatOverviewNumber(totalCount, formatValue))}
        </span>
        {periodLabel && <span className="shrink-0">{periodLabel}</span>}
      </div>
    </section>
  );
};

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
  usedLabel,
  limitLabel,
}: {
  heading: string;
  percent: number;
  level: OverviewQuotaLevel;
  usedLabel: string;
  limitLabel: string;
}) => (
  <div className="mt-auto flex flex-col gap-2 py-1">
    <div className="flex items-baseline gap-1 truncate tabular-nums">
      <span className="text-[17px] font-semibold tracking-tight text-foreground">{usedLabel}</span>
      <span className="truncate text-[11.5px] text-muted-foreground">/ {limitLabel}</span>
    </div>
    <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-secondary">
      <progress value={percent} max={100} aria-label={heading} className="sr-only" />
      <div
        aria-hidden="true"
        className={assistantOverviewQuotaFillVariants({ level })}
        style={{ width: `${percent}%` }}
      />
    </div>
  </div>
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
  const usedLabel = formatOverviewNumber(quota.used, formatValue);
  const limitLabel = `${formatOverviewNumber(quota.limit, formatValue)}${unitSuffix}`;

  return (
    <section data-slot="assistant-overview-quota" className={assistantOverviewCardClass}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <Gauge className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <h2 className="m-0 truncate text-xs font-medium text-foreground">{heading}</h2>
        </div>
      </div>
      <OverviewQuotaMeter
        heading={heading}
        percent={percent}
        level={level}
        usedLabel={usedLabel}
        limitLabel={limitLabel}
      />
      <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px] text-muted-foreground">
        <span className="truncate">{quota.resetText ?? ""}</span>
        {onManageQuota && (
          <button
            type="button"
            onClick={onManageQuota}
            className="box-border shrink-0 cursor-pointer appearance-none rounded border-0 bg-transparent p-0 text-[11px] font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
          >
            {labels.quotaManageAction}
          </button>
        )}
      </div>
    </section>
  );
};
const OverviewFileKindIcon = ({ kind }: { kind: AssistantOverviewFileKind }) => {
  if (kind === "code")
    return <FileCode2 className="size-3.5 text-palette-blue" aria-hidden="true" />;
  if (kind === "sheet")
    return <FileSpreadsheet className="size-3.5 text-palette-green" aria-hidden="true" />;
  if (kind === "slide")
    return <Presentation className="size-3.5 text-palette-orange" aria-hidden="true" />;
  if (kind === "data")
    return <Database className="size-3.5 text-palette-purple" aria-hidden="true" />;
  return <FileText className="size-3.5 text-palette-blue" aria-hidden="true" />;
};

const OverviewChatRow = ({
  chat,
  showDivider,
  onOpen,
}: {
  chat: AssistantOverviewChatItem;
  showDivider: boolean;
  onOpen?: () => void;
}) => (
  <div className={showDivider ? "border-t border-border/50" : undefined}>
    <button
      type="button"
      data-slot="assistant-overview-chat-item"
      onClick={onOpen}
      className={assistantOverviewRowButtonClass}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2">
        <MessageSquare className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span className="truncate text-xs font-medium text-foreground">{chat.title}</span>
      </span>
      <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
        {chat.updatedAt}
      </span>
    </button>
  </div>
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
}: OverviewRecentChatsCardProps) => {
  const visible = chats.slice(0, 3);
  const extraCount = Math.max(0, chats.length - visible.length);
  return (
    <section data-slot="assistant-overview-chats" className={assistantOverviewCardClass}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Clock className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <h2 className="m-0 text-xs font-medium text-foreground">{labels.recentChatsTitle}</h2>
        </div>
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {extraCount > 0
            ? `另有 ${formatOverviewNumber(extraCount, formatValue)} 条`
            : formatOverviewNumber(chats.length, formatValue)}
        </span>
      </div>
      {visible.length === 0 ? (
        <p className="m-0 py-6 text-center text-xs text-muted-foreground">
          {labels.recentChatsEmpty}
        </p>
      ) : (
        <div className="flex flex-col">
          {visible.map((chat, index) => (
            <OverviewChatRow
              key={chat.id}
              chat={chat}
              showDivider={index > 0}
              onOpen={() => onOpenChat?.(chat)}
            />
          ))}
        </div>
      )}
    </section>
  );
};

const OverviewFileRow = ({
  file,
  showDivider,
  onOpen,
}: {
  file: AssistantOverviewFileItem;
  showDivider: boolean;
  onOpen?: () => void;
}) => (
  <div className={showDivider ? "border-t border-border/50" : undefined}>
    <button
      type="button"
      data-slot="assistant-overview-file-item"
      onClick={onOpen}
      className={assistantOverviewRowButtonClass}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2">
        <OverviewFileKindIcon kind={file.kind} />
        <span className="truncate text-xs font-medium text-foreground">{file.name}</span>
      </span>
      <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
        {file.createdAt}
      </span>
    </button>
  </div>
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
}: OverviewGeneratedFilesCardProps) => {
  const visible = files.slice(0, 3);
  const extraCount = Math.max(0, files.length - visible.length);
  return (
    <section data-slot="assistant-overview-files" className={assistantOverviewCardClass}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Files className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <h2 className="m-0 text-xs font-medium text-foreground">{labels.generatedFilesTitle}</h2>
        </div>
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {extraCount > 0
            ? `另有 ${formatOverviewNumber(extraCount, formatValue)} 份`
            : formatOverviewNumber(files.length, formatValue)}
        </span>
      </div>
      {visible.length === 0 ? (
        <p className="m-0 py-6 text-center text-xs text-muted-foreground">
          {labels.generatedFilesEmpty}
        </p>
      ) : (
        <div className="flex flex-col">
          {visible.map((file, index) => (
            <OverviewFileRow
              key={file.id}
              file={file}
              showDivider={index > 0}
              onOpen={() => onOpenFile?.(file)}
            />
          ))}
        </div>
      )}
    </section>
  );
};
const OverviewComparisonStat = ({
  item,
  formatValue,
}: {
  item: AssistantOverviewComparisonItem;
  formatValue?: (value: number) => string;
}) => {
  const delta = computeComparisonDelta(item);
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <span className="truncate text-[11px] text-muted-foreground">{item.label}</span>
      <div className="flex items-baseline gap-1.5 tabular-nums">
        <span className="text-lg leading-tight font-semibold tracking-tight text-foreground">
          {formatOverviewNumber(item.current, formatValue)}
        </span>
        <span className={assistantOverviewDeltaBadgeVariants({ tone: delta.tone })}>
          {delta.text}
        </span>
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
  const visible = items.slice(0, 2);

  return (
    <section data-slot="assistant-overview-comparison" className={assistantOverviewCardClass}>
      <div className="flex items-center gap-1.5">
        <TrendingUp className="size-3.5 text-muted-foreground" aria-hidden="true" />
        <h2 className="m-0 text-xs font-medium text-foreground">{labels.comparisonTitle}</h2>
      </div>
      <div className="mt-auto grid grid-cols-2 gap-3 pt-2">
        {visible.map((item) => (
          <OverviewComparisonStat key={item.id} item={item} formatValue={formatValue} />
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
  <div className="grid w-full grid-cols-1 gap-2.5 @[680px]:grid-cols-4">
    <div className="@[680px]:col-span-2">
      <OverviewActivityCard
        days={p.model.dailyActivity ?? []}
        selectedDate={p.selectedDay}
        periodLabel={p.model.periodLabel}
        labels={p.labels}
        formatValue={p.formatValue}
        onSelectDay={p.onSelectDay}
      />
    </div>
    <div className="@[680px]:col-span-2">
      <OverviewRecentChatsCard
        chats={p.model.recentChats ?? []}
        labels={p.labels}
        formatValue={p.formatValue}
        onOpenChat={p.onOpenChat}
      />
    </div>
    <div className="@[680px]:col-span-1">
      <OverviewQuotaCard
        quota={p.model.quota}
        labels={p.labels}
        formatValue={p.formatValue}
        onManageQuota={p.onManageQuota}
      />
    </div>
    <div className="@[680px]:col-span-2">
      <OverviewGeneratedFilesCard
        files={p.model.generatedFiles ?? []}
        labels={p.labels}
        formatValue={p.formatValue}
        onOpenFile={p.onOpenFile}
      />
    </div>
    <div className="@[680px]:col-span-1">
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
    <div className="my-auto flex w-full max-w-[880px] flex-col items-center gap-7 pb-4">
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
    <AppShell frame={props.shell} data={props.shellData} defaultWorkspaceOpen={false}>
      {content}
    </AppShell>
  ) : (
    content
  );
};
