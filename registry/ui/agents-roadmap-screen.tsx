// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentsRoadmapScreen：多智能体未来数周逐日路线图工作台。
 * 顶部提供状态筛选与智能体筛选器，主体按日排列甘特轨道呈现任务排期、逾期标识与依赖阻塞，
 * 点击任意任务条展开右侧/底部详情摘要并支持解除阻塞/批准放行操作。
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
  Calendar,
  CheckCircle2,
  Clock,
  Flag,
  Link2,
  ShieldAlert,
  Unlock,
  Users,
  X,
} from "lucide-react";
import { type ComponentProps, type ReactNode, useCallback, useId, useMemo, useState } from "react";

export const agentsRoadmapRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      embedded: {
        false: "h-[740px] min-h-[600px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-0 bg-card",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const agentsRoadmapFilterPillVariants = cva(
  "box-border inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 px-2 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        false: "bg-transparent text-muted-foreground hover:text-foreground",
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentsRoadmapStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      status: {
        on_track: "bg-success/12 text-success",
        delayed: "bg-destructive/12 text-destructive",
        awaiting_approval: "bg-warning/14 text-warning",
        blocked: "bg-secondary/80 text-foreground",
      },
    },
    defaultVariants: { status: "on_track" },
  },
);

export const agentsRoadmapTaskBarVariants = cva(
  "box-border absolute top-2 bottom-2 flex cursor-pointer appearance-none items-center justify-between gap-2 overflow-hidden rounded-lg border-0 border-l-2 bg-card px-2.5 text-left transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false:
          "shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/35 hover:shadow-[0_0_0_0.5px_var(--ui-border-strong)]",
        true: "bg-signal/[0.04] shadow-[0_0_0_1.5px_var(--ui-signal)]",
      },
      status: {
        on_track: "border-l-success text-foreground",
        delayed: "border-l-destructive text-foreground",
        awaiting_approval: "border-l-warning text-foreground",
        blocked: "border-l-muted-foreground text-foreground",
      },
    },
    defaultVariants: { selected: false, status: "on_track" },
  },
);

export const agentsRoadmapProgressBarVariants = cva(
  "h-full rounded-full transition-all duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      status: {
        on_track: "bg-success",
        delayed: "bg-destructive",
        awaiting_approval: "bg-warning",
        blocked: "bg-muted-foreground",
      },
    },
    defaultVariants: { status: "on_track" },
  },
);

export const roadmapHeaderClass =
  "box-border flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5";

export const roadmapPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const roadmapSecondaryButtonClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const roadmapSelectClass =
  "box-border h-7 cursor-pointer rounded-lg border-0 bg-card px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none focus-visible:shadow-[0_0_0_1px_var(--ui-ring)]";

export const roadmapScrollAreaClass =
  "min-h-0 flex-1 overflow-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
/** 路线图任务推进状态 */
export type AgentsRoadmapStatus = "on_track" | "delayed" | "awaiting_approval" | "blocked";

/** 顶部状态筛选枚举 */
export type AgentsRoadmapStatusFilter = "all" | AgentsRoadmapStatus;

/** 负责执行路线图工作的智能体 */
export interface AgentsRoadmapAgent {
  id: string;
  name: string;
  role: string;
  initials?: string;
}

/** 逐日时间轴上的日期刻度 */
export interface AgentsRoadmapDay {
  date: string;
  label: string;
  weekday: string;
  weekLabel?: string;
  isToday?: boolean;
  isWeekend?: boolean;
}

/** 甘特轨道上的单条智能体工作项 */
export interface AgentsRoadmapTask {
  id: string;
  title: string;
  agentId: string;
  status: AgentsRoadmapStatus;
  startDayIndex: number;
  durationDays: number;
  milestoneLabel?: string;
  progressPercent?: number;
  overdueDays?: number;
  dependencyLabel?: string;
  summary?: string;
  deliverables?: readonly string[];
  canUnblock?: boolean;
  unblockActionLabel?: string;
}

/** AgentsRoadmapScreen 数据模型 */
export interface AgentsRoadmapScreenData {
  title: string;
  subtitle?: string;
  horizonLabel?: string;
  days: readonly AgentsRoadmapDay[];
  agents: readonly AgentsRoadmapAgent[];
  tasks: readonly AgentsRoadmapTask[];
}

/** 组件全部内部文案与无障碍标签 */
export interface AgentsRoadmapScreenLabels extends DataStateLabels {
  filterRegionLabel: string;
  timelineRegionLabel: string;
  detailRegionLabel: string;
  statusAll: string;
  statusOnTrack: string;
  statusDelayed: string;
  statusAwaitingApproval: string;
  statusBlocked: string;
  agentFilterLabel: string;
  allAgentsOption: string;
  tasksSummary: (visible: string, total: string) => string;
  todayTag: string;
  overdueBadge: (days: string) => string;
  blockedPrefix: string;
  trackColumnHeading: string;
  ownerHeading: string;
  windowHeading: string;
  milestoneHeading: string;
  dependencyHeading: string;
  deliverablesHeading: string;
  progressHeading: string;
  summaryHeading: string;
  unblockAction: string;
  approveUnblockAction: string;
  unblockedDoneTag: string;
  closeDetailLabel: string;
  noMatchingTasksHint: string;
  daySpanSummary: (start: string, end: string, days: string) => string;
}

export interface AgentsRoadmapScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控状态筛选 */
  statusFilter?: AgentsRoadmapStatusFilter;
  /** 非受控初始状态筛选 */
  defaultStatusFilter?: AgentsRoadmapStatusFilter;
  /** 状态筛选变更回调 */
  onStatusFilterChange?: (status: AgentsRoadmapStatusFilter) => void;
  /** 受控智能体筛选（"all" 或智能体 ID） */
  agentFilter?: string;
  /** 非受控初始智能体筛选 */
  defaultAgentFilter?: string;
  /** 智能体筛选变更回调 */
  onAgentFilterChange?: (agentId: string) => void;
  /** 受控当前选中任务 ID */
  selectedTaskId?: string;
  /** 非受控初始选中任务 ID */
  defaultSelectedTaskId?: string;
  /** 点击选中时间轴任务条时触发 */
  onSelectTask?: (task: AgentsRoadmapTask) => void;
  /** 点击解除阻塞/审批放行按钮时触发 */
  onUnblockTask?: (task: AgentsRoadmapTask) => void;
  /** 自定义计数与天数格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentsRoadmapScreenLabels>;
}

export type AgentsRoadmapScreenProps<TSource = AgentsRoadmapScreenData> =
  AgentsRoadmapScreenBaseProps & DataSourceProps<AgentsRoadmapScreenData, TSource>;
const ROADMAP_DAY_WIDTH = 56;
const ROADMAP_LANE_WIDTH = 224;

const ROADMAP_STATUS_FILTERS: readonly AgentsRoadmapStatusFilter[] = [
  "all",
  "on_track",
  "delayed",
  "awaiting_approval",
  "blocked",
];

export const DEFAULT_AGENTS_ROADMAP_SCREEN_LABELS: AgentsRoadmapScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  filterRegionLabel: "路线图状态与智能体筛选",
  timelineRegionLabel: "多智能体逐日时间轴甘特轨道",
  detailRegionLabel: "路线图任务详情摘要",
  statusAll: "全部",
  statusOnTrack: "正常推进",
  statusDelayed: "延期告警",
  statusAwaitingApproval: "等待你审批",
  statusBlocked: "等待上游依赖",
  agentFilterLabel: "负责智能体",
  allAgentsOption: "全部智能体",
  tasksSummary: (visible, total) => `显示 ${visible} / ${total} 项工作`,
  todayTag: "今天",
  overdueBadge: (days) => `逾期 ${days} 天`,
  blockedPrefix: "阻塞：",
  trackColumnHeading: "负责智能体与工作项",
  ownerHeading: "负责智能体",
  windowHeading: "排期窗口",
  milestoneHeading: "落地节点",
  dependencyHeading: "上游依赖与阻塞",
  deliverablesHeading: "阶段交付物",
  progressHeading: "推进进度",
  summaryHeading: "任务说明",
  unblockAction: "解除依赖阻塞",
  approveUnblockAction: "批准放行",
  unblockedDoneTag: "已触发放行",
  closeDetailLabel: "关闭任务详情",
  noMatchingTasksHint: "当前筛选条件下暂无匹配的路线图工作项。",
  daySpanSummary: (start, end, days) => `${start} 至 ${end}（${days} 天）`,
};

const formatRoadmapNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : String(value);

const isAgentsRoadmapScreenEmpty = (data?: AgentsRoadmapScreenData): boolean => {
  if (!data) return true;
  return data.days.length === 0 || data.tasks.length === 0;
};

const getRoadmapStatusLabel = (
  status: AgentsRoadmapStatusFilter,
  labels: AgentsRoadmapScreenLabels,
): string => {
  const map: Record<AgentsRoadmapStatusFilter, string> = {
    all: labels.statusAll,
    on_track: labels.statusOnTrack,
    delayed: labels.statusDelayed,
    awaiting_approval: labels.statusAwaitingApproval,
    blocked: labels.statusBlocked,
  };
  return map[status];
};

const countRoadmapStatuses = (
  tasks: readonly AgentsRoadmapTask[],
  agentFilter: string,
): Record<AgentsRoadmapStatusFilter, number> => {
  const counts: Record<AgentsRoadmapStatusFilter, number> = {
    all: 0,
    on_track: 0,
    delayed: 0,
    awaiting_approval: 0,
    blocked: 0,
  };
  for (const task of tasks) {
    if (agentFilter !== "all" && task.agentId !== agentFilter) continue;
    counts.all += 1;
    counts[task.status] += 1;
  }
  return counts;
};

const filterRoadmapTasks = (
  tasks: readonly AgentsRoadmapTask[],
  statusFilter: AgentsRoadmapStatusFilter,
  agentFilter: string,
): readonly AgentsRoadmapTask[] =>
  tasks.filter((task) => {
    if (agentFilter !== "all" && task.agentId !== agentFilter) return false;
    if (statusFilter !== "all" && task.status !== statusFilter) return false;
    return true;
  });

interface RoadmapWeekGroup {
  label: string;
  span: number;
}

const groupRoadmapWeeks = (days: readonly AgentsRoadmapDay[]): readonly RoadmapWeekGroup[] => {
  const groups: RoadmapWeekGroup[] = [];
  for (const day of days) {
    const label = day.weekLabel ?? "";
    const last = groups[groups.length - 1];
    if (last && last.label === label) {
      last.span += 1;
    } else {
      groups.push({ label, span: 1 });
    }
  }
  return groups;
};

const computeRoadmapBarRect = (
  task: AgentsRoadmapTask,
  dayCount: number,
): { left: number; width: number } => {
  if (dayCount <= 0) return { left: 0, width: ROADMAP_DAY_WIDTH };
  const clampedStart = Math.min(dayCount - 1, Math.max(0, task.startDayIndex));
  const clampedSpan = Math.min(dayCount - clampedStart, Math.max(1, task.durationDays));
  return {
    left: clampedStart * ROADMAP_DAY_WIDTH + 4,
    width: Math.max(ROADMAP_DAY_WIDTH - 8, clampedSpan * ROADMAP_DAY_WIDTH - 8),
  };
};

const formatRoadmapWindow = (
  task: AgentsRoadmapTask,
  days: readonly AgentsRoadmapDay[],
  labels: AgentsRoadmapScreenLabels,
  formatValue?: (value: number) => string,
): string => {
  const startDay = days[Math.max(0, task.startDayIndex)];
  const endIdx = Math.min(days.length - 1, Math.max(0, task.startDayIndex + task.durationDays - 1));
  const endDay = days[endIdx];
  if (!startDay || !endDay) return "—";
  return labels.daySpanSummary(
    startDay.label,
    endDay.label,
    formatRoadmapNumber(task.durationDays, formatValue),
  );
};

const resolveRoadmapInitials = (agent?: AgentsRoadmapAgent): string => {
  if (!agent) return "AI";
  if (agent.initials) return agent.initials;
  return agent.name.trim().slice(0, 2).toUpperCase() || "AI";
};

const canUnblockRoadmapTask = (task: AgentsRoadmapTask): boolean =>
  task.canUnblock ??
  (task.status === "blocked" || task.status === "awaiting_approval" || task.status === "delayed");

const resolveUnblockButtonText = (
  task: AgentsRoadmapTask,
  labels: AgentsRoadmapScreenLabels,
): string => {
  if (task.unblockActionLabel) return task.unblockActionLabel;
  return task.status === "awaiting_approval" ? labels.approveUnblockAction : labels.unblockAction;
};

const resolveTaskStatusForBadge = (
  task: AgentsRoadmapTask,
  unblockedIds: readonly string[],
): AgentsRoadmapStatus => (unblockedIds.includes(task.id) ? "on_track" : task.status);

const useRoadmapControlledState = <T,>(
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

const stripAgentsRoadmapScreenProps = (
  props: AgentsRoadmapScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    statusFilter: _sf,
    defaultStatusFilter: _dsf,
    onStatusFilterChange: _osfc,
    agentFilter: _af,
    defaultAgentFilter: _daf,
    onAgentFilterChange: _oafc,
    selectedTaskId: _sti,
    defaultSelectedTaskId: _dsti,
    onSelectTask: _ost,
    onUnblockTask: _out,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface RoadmapToolbarProps {
  regionLabel: string;
  title: string;
  subtitle?: string;
  horizonLabel?: string;
  visibleCount: number;
  totalCount: number;
  statusFilter: AgentsRoadmapStatusFilter;
  statusCounts: Readonly<Record<AgentsRoadmapStatusFilter, number>>;
  agentFilter: string;
  agents: readonly AgentsRoadmapAgent[];
  labels: AgentsRoadmapScreenLabels;
  formatValue?: (value: number) => string;
  onStatusFilterChange: (next: AgentsRoadmapStatusFilter) => void;
  onAgentFilterChange: (next: string) => void;
}

const RoadmapStatusTabs = ({
  statusFilter,
  statusCounts,
  labels,
  formatValue,
  onStatusFilterChange,
}: Pick<
  RoadmapToolbarProps,
  "statusFilter" | "statusCounts" | "labels" | "formatValue" | "onStatusFilterChange"
>) => (
  <div className="inline-flex h-7 flex-wrap items-center gap-0.5 rounded-lg bg-secondary/60 p-0.5">
    {ROADMAP_STATUS_FILTERS.map((status) => {
      const active = statusFilter === status;
      return (
        <button
          key={status}
          type="button"
          aria-pressed={active}
          onClick={() => onStatusFilterChange(status)}
          className={agentsRoadmapFilterPillVariants({ active })}
        >
          <span>{getRoadmapStatusLabel(status, labels)}</span>
          <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
            {formatRoadmapNumber(statusCounts[status], formatValue)}
          </span>
        </button>
      );
    })}
  </div>
);

const RoadmapAgentSelect = ({
  agentFilter,
  agents,
  labels,
  onAgentFilterChange,
}: Pick<RoadmapToolbarProps, "agentFilter" | "agents" | "labels" | "onAgentFilterChange">) => {
  const selectId = useId();
  return (
    <div className="flex items-center gap-1.5">
      <label
        htmlFor={selectId}
        className="inline-flex items-center gap-1 text-[11.5px] font-medium text-muted-foreground"
      >
        <Users className="size-3.5" aria-hidden="true" />
        <span className="sr-only @[1060px]:not-sr-only">{labels.agentFilterLabel}</span>
      </label>
      <select
        id={selectId}
        value={agentFilter}
        onChange={(event) => onAgentFilterChange(event.target.value)}
        className={roadmapSelectClass}
      >
        <option value="all">{labels.allAgentsOption}</option>
        {agents.map((agent) => (
          <option key={agent.id} value={agent.id}>
            {agent.name} · {agent.role}
          </option>
        ))}
      </select>
    </div>
  );
};

const RoadmapToolbar = (props: RoadmapToolbarProps) => (
  <header data-slot="agents-roadmap-header" className={roadmapHeaderClass}>
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <div className="flex min-w-0 items-center gap-1.5">
        <Calendar className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <h2 className="m-0 truncate text-[13px] font-semibold text-foreground">{props.title}</h2>
        {props.horizonLabel && (
          <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-muted-foreground tabular-nums">
            {props.horizonLabel}
          </span>
        )}
      </div>
      <section aria-label={props.regionLabel} className="flex flex-wrap items-center gap-2">
        <RoadmapStatusTabs
          statusFilter={props.statusFilter}
          statusCounts={props.statusCounts}
          labels={props.labels}
          formatValue={props.formatValue}
          onStatusFilterChange={props.onStatusFilterChange}
        />
      </section>
    </div>
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <RoadmapAgentSelect
        agentFilter={props.agentFilter}
        agents={props.agents}
        labels={props.labels}
        onAgentFilterChange={props.onAgentFilterChange}
      />
      <span className="inline-flex h-7 items-center rounded-[5px] bg-secondary/70 px-2 font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
        {props.labels.tasksSummary(
          formatRoadmapNumber(props.visibleCount, props.formatValue),
          formatRoadmapNumber(props.totalCount, props.formatValue),
        )}
      </span>
    </div>
  </header>
);
const RoadmapWeekStrip = ({ days }: { days: readonly AgentsRoadmapDay[] }) => {
  const weeks = groupRoadmapWeeks(days);
  if (!weeks.some((week) => Boolean(week.label))) return null;
  return (
    <div className="flex border-b border-border/50 bg-card">
      {weeks.map((week, idx) => (
        <div
          key={`${week.label}-${idx}`}
          style={{ width: week.span * ROADMAP_DAY_WIDTH }}
          className="box-border shrink-0 border-r border-border/50 px-2.5 py-1 font-mono text-[10.5px] font-medium text-muted-foreground tabular-nums"
        >
          {week.label}
        </div>
      ))}
    </div>
  );
};

const RoadmapCalendarHeader = ({
  days,
  labels,
}: {
  days: readonly AgentsRoadmapDay[];
  labels: AgentsRoadmapScreenLabels;
}) => (
  <div className="sticky top-0 z-10 flex border-b border-border/60 bg-card">
    <div
      style={{ width: ROADMAP_LANE_WIDTH }}
      className="sticky left-0 z-20 flex shrink-0 items-end border-r border-border/60 bg-card px-4 py-2 text-[11px] font-medium text-muted-foreground"
    >
      {labels.trackColumnHeading}
    </div>
    <div className="flex flex-col">
      <RoadmapWeekStrip days={days} />
      <div className="flex">
        {days.map((day) => (
          <div
            key={day.date}
            style={{ width: ROADMAP_DAY_WIDTH }}
            className={cn(
              "box-border flex shrink-0 flex-col items-center justify-center border-r border-border/45 py-1.5 text-center",
              day.isToday
                ? "bg-signal/[0.06] text-signal"
                : day.isWeekend
                  ? "bg-secondary/35 text-muted-foreground"
                  : "bg-card text-foreground",
            )}
          >
            <span className="font-mono text-[11px] font-semibold leading-tight tabular-nums">
              {day.label}
            </span>
            <span
              className={cn(
                "text-[10px]",
                day.isToday ? "font-medium text-signal" : "text-muted-foreground",
              )}
            >
              {day.isToday ? labels.todayTag : day.weekday}
            </span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const RoadmapDayColumnsBg = ({ days }: { days: readonly AgentsRoadmapDay[] }) => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex">
    {days.map((day) => (
      <div
        key={day.date}
        style={{ width: ROADMAP_DAY_WIDTH }}
        className={cn(
          "box-border h-full shrink-0 border-r border-border/45",
          day.isToday ? "bg-signal/[0.04]" : day.isWeekend ? "bg-secondary/25" : "",
        )}
      />
    ))}
  </div>
);
interface RoadmapTimelineProps {
  regionLabel: string;
  days: readonly AgentsRoadmapDay[];
  agentsById: ReadonlyMap<string, AgentsRoadmapAgent>;
  tasks: readonly AgentsRoadmapTask[];
  selectedTaskId: string;
  unblockedIds: readonly string[];
  labels: AgentsRoadmapScreenLabels;
  formatValue?: (value: number) => string;
  onSelectTask: (task: AgentsRoadmapTask) => void;
}

const RoadmapStatusIcon = ({ status }: { status: AgentsRoadmapStatus }) => {
  if (status === "on_track") {
    return <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />;
  }
  if (status === "delayed") {
    return <AlertTriangle className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />;
  }
  if (status === "awaiting_approval") {
    return <ShieldAlert className="size-3.5 shrink-0 text-warning" aria-hidden="true" />;
  }
  return <Clock className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />;
};

const RoadmapLaneHeader = ({
  agent,
  fallbackId,
  effectiveStatus,
  labels,
}: {
  agent?: AgentsRoadmapAgent;
  fallbackId: string;
  effectiveStatus: AgentsRoadmapStatus;
  labels: AgentsRoadmapScreenLabels;
}) => (
  <div
    style={{ width: ROADMAP_LANE_WIDTH }}
    className="sticky left-0 z-10 flex shrink-0 items-center gap-2.5 border-r border-border/60 bg-card px-4 py-2.5"
  >
    <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-[5px] bg-secondary/75 font-mono text-[10.5px] font-semibold text-foreground">
      {resolveRoadmapInitials(agent)}
    </span>
    <div className="min-w-0 flex-1">
      <div className="truncate text-xs font-semibold text-foreground">
        {agent?.name ?? fallbackId}
      </div>
      <div className="mt-1 flex items-center gap-1.5">
        <span className={agentsRoadmapStatusBadgeVariants({ status: effectiveStatus })}>
          {getRoadmapStatusLabel(effectiveStatus, labels)}
        </span>
      </div>
    </div>
  </div>
);

const RoadmapTaskBarMeta = ({
  task,
  effectiveStatus,
  labels,
}: {
  task: AgentsRoadmapTask;
  effectiveStatus: AgentsRoadmapStatus;
  labels: AgentsRoadmapScreenLabels;
}) => {
  const progress = Math.min(100, Math.max(0, task.progressPercent ?? 0));
  return (
    <>
      <div className="flex items-center justify-between gap-2 text-[10.5px] text-muted-foreground">
        <div className="flex min-w-0 items-center gap-2">
          {task.milestoneLabel && (
            <span className="inline-flex shrink-0 items-center gap-1 font-mono tabular-nums">
              <Flag className="size-2.5 text-info" aria-hidden="true" />
              {task.milestoneLabel}
            </span>
          )}
          {task.dependencyLabel && (
            <span className="truncate">
              {labels.blockedPrefix}
              {task.dependencyLabel}
            </span>
          )}
        </div>
        {task.progressPercent !== undefined && (
          <span className="shrink-0 font-mono text-[10px] font-medium text-foreground tabular-nums">
            {progress}%
          </span>
        )}
      </div>
      {task.progressPercent !== undefined && (
        <div className="h-1 w-full overflow-hidden rounded-full bg-secondary">
          <div
            style={{ width: `${progress}%` }}
            className={agentsRoadmapProgressBarVariants({ status: effectiveStatus })}
          />
        </div>
      )}
    </>
  );
};

const RoadmapTaskBarButton = ({
  task,
  dayCount,
  selected,
  effectiveStatus,
  labels,
  formatValue,
  onSelect,
}: {
  task: AgentsRoadmapTask;
  dayCount: number;
  selected: boolean;
  effectiveStatus: AgentsRoadmapStatus;
  labels: AgentsRoadmapScreenLabels;
  formatValue?: (value: number) => string;
  onSelect: () => void;
}) => {
  const rect = computeRoadmapBarRect(task, dayCount);
  const showOverdue = Boolean(
    task.overdueDays && task.overdueDays > 0 && effectiveStatus !== "on_track",
  );
  return (
    <button
      type="button"
      aria-pressed={selected}
      data-slot="agents-roadmap-bar"
      style={{ left: rect.left, width: rect.width }}
      onClick={onSelect}
      className={agentsRoadmapTaskBarVariants({ selected, status: effectiveStatus })}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex min-w-0 items-center gap-1.5">
          <RoadmapStatusIcon status={effectiveStatus} />
          <span className="truncate text-xs font-semibold text-foreground">{task.title}</span>
          {showOverdue && task.overdueDays !== undefined && (
            <span className="shrink-0 rounded-[5px] bg-destructive/12 px-1.5 py-0.5 font-mono text-[10px] font-medium text-destructive tabular-nums">
              {labels.overdueBadge(formatRoadmapNumber(task.overdueDays, formatValue))}
            </span>
          )}
        </div>
        <RoadmapTaskBarMeta task={task} effectiveStatus={effectiveStatus} labels={labels} />
      </div>
    </button>
  );
};

const RoadmapTaskRow = (props: {
  task: AgentsRoadmapTask;
  agent?: AgentsRoadmapAgent;
  days: readonly AgentsRoadmapDay[];
  selected: boolean;
  effectiveStatus: AgentsRoadmapStatus;
  labels: AgentsRoadmapScreenLabels;
  formatValue?: (value: number) => string;
  onSelect: () => void;
}) => (
  <div
    data-slot="agents-roadmap-row"
    data-task-id={props.task.id}
    className="flex min-h-[68px] border-b border-border/50 bg-card last:border-b-0"
  >
    <RoadmapLaneHeader
      agent={props.agent}
      fallbackId={props.task.agentId}
      effectiveStatus={props.effectiveStatus}
      labels={props.labels}
    />
    <div
      style={{ width: props.days.length * ROADMAP_DAY_WIDTH }}
      className="relative shrink-0 bg-card"
    >
      <RoadmapDayColumnsBg days={props.days} />
      <RoadmapTaskBarButton
        task={props.task}
        dayCount={props.days.length}
        selected={props.selected}
        effectiveStatus={props.effectiveStatus}
        labels={props.labels}
        formatValue={props.formatValue}
        onSelect={props.onSelect}
      />
    </div>
  </div>
);

const RoadmapTimeline = (props: RoadmapTimelineProps) => {
  const totalWidth = ROADMAP_LANE_WIDTH + props.days.length * ROADMAP_DAY_WIDTH;
  return (
    <section
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      aria-label={props.regionLabel}
      data-slot="agents-roadmap-timeline"
      className={roadmapScrollAreaClass}
    >
      {props.tasks.length === 0 ? (
        <div className="flex h-full min-h-[240px] items-center justify-center p-6 text-xs text-muted-foreground">
          {props.labels.noMatchingTasksHint}
        </div>
      ) : (
        <div style={{ minWidth: totalWidth }} className="flex flex-col">
          <RoadmapCalendarHeader days={props.days} labels={props.labels} />
          {props.tasks.map((task) => (
            <RoadmapTaskRow
              key={task.id}
              task={task}
              agent={props.agentsById.get(task.agentId)}
              days={props.days}
              selected={task.id === props.selectedTaskId}
              effectiveStatus={resolveTaskStatusForBadge(task, props.unblockedIds)}
              labels={props.labels}
              formatValue={props.formatValue}
              onSelect={() => props.onSelectTask(task)}
            />
          ))}
        </div>
      )}
    </section>
  );
};
interface RoadmapDetailPanelProps {
  regionLabel: string;
  task: AgentsRoadmapTask;
  agent?: AgentsRoadmapAgent;
  days: readonly AgentsRoadmapDay[];
  isUnblocked: boolean;
  labels: AgentsRoadmapScreenLabels;
  formatValue?: (value: number) => string;
  onUnblock: (task: AgentsRoadmapTask) => void;
  onClose: () => void;
}

const RoadmapDetailHeader = ({
  headingId,
  task,
  effectiveStatus,
  isUnblocked,
  labels,
  formatValue,
  onClose,
}: {
  headingId: string;
  task: AgentsRoadmapTask;
  effectiveStatus: AgentsRoadmapStatus;
  isUnblocked: boolean;
  labels: AgentsRoadmapScreenLabels;
  formatValue?: (value: number) => string;
  onClose: () => void;
}) => (
  <div className="flex shrink-0 items-start justify-between gap-2 border-b border-border/60 px-4 py-3">
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className={agentsRoadmapStatusBadgeVariants({ status: effectiveStatus })}>
          {getRoadmapStatusLabel(effectiveStatus, labels)}
        </span>
        {task.overdueDays && task.overdueDays > 0 && !isUnblocked && (
          <span className="rounded-[5px] bg-destructive/12 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-destructive tabular-nums">
            {labels.overdueBadge(formatRoadmapNumber(task.overdueDays, formatValue))}
          </span>
        )}
        {isUnblocked && (
          <span className="rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[10.5px] font-medium text-success">
            {labels.unblockedDoneTag}
          </span>
        )}
      </div>
      <h2 id={headingId} className="m-0 mt-1.5 text-sm font-semibold text-foreground">
        {task.title}
      </h2>
    </div>
    <button
      type="button"
      aria-label={labels.closeDetailLabel}
      onClick={onClose}
      className={roadmapSecondaryButtonClass}
    >
      <X className="size-3.5" aria-hidden="true" />
    </button>
  </div>
);

const RoadmapDetailMetaGrid = ({
  task,
  agent,
  days,
  labels,
  formatValue,
}: {
  task: AgentsRoadmapTask;
  agent?: AgentsRoadmapAgent;
  days: readonly AgentsRoadmapDay[];
  labels: AgentsRoadmapScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <dl className="m-0 grid grid-cols-1 gap-2">
    <div className="rounded-lg bg-secondary/45 px-3 py-2.5">
      <dt className="text-[10.5px] text-muted-foreground">{labels.ownerHeading}</dt>
      <dd className="m-0 mt-1 flex items-center gap-2 text-xs font-medium text-foreground">
        <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-[5px] bg-card font-mono text-[10px] font-semibold text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
          {resolveRoadmapInitials(agent)}
        </span>
        <span>{agent?.name ?? task.agentId}</span>
        {agent?.role && (
          <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 text-[10.5px] text-muted-foreground">
            {agent.role}
          </span>
        )}
      </dd>
    </div>
    <div className="rounded-lg bg-secondary/45 px-3 py-2.5">
      <dt className="text-[10.5px] text-muted-foreground">{labels.windowHeading}</dt>
      <dd className="m-0 mt-1 font-mono text-xs font-medium text-foreground tabular-nums">
        {formatRoadmapWindow(task, days, labels, formatValue)}
      </dd>
    </div>
    {task.milestoneLabel && (
      <div className="rounded-lg bg-secondary/45 px-3 py-2.5">
        <dt className="text-[10.5px] text-muted-foreground">{labels.milestoneHeading}</dt>
        <dd className="m-0 mt-1 flex items-center gap-1.5 font-mono text-xs font-medium text-foreground tabular-nums">
          <Flag className="size-3.5 text-info" aria-hidden="true" />
          <span>{task.milestoneLabel}</span>
        </dd>
      </div>
    )}
  </dl>
);

const RoadmapProgressCard = ({
  progressPercent,
  effectiveStatus,
  labels,
}: {
  progressPercent?: number;
  effectiveStatus: AgentsRoadmapStatus;
  labels: AgentsRoadmapScreenLabels;
}) => {
  if (progressPercent === undefined) return null;
  const progress = Math.min(100, Math.max(0, progressPercent));
  return (
    <div className="rounded-lg bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-foreground">{labels.progressHeading}</span>
        <span className="font-mono font-semibold text-foreground tabular-nums">{progress}%</span>
      </div>
      <progress
        value={progress}
        max={100}
        aria-label={labels.progressHeading}
        className="sr-only"
      />
      <div
        aria-hidden="true"
        className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-secondary"
      >
        <div
          style={{ width: `${progress}%` }}
          className={agentsRoadmapProgressBarVariants({ status: effectiveStatus })}
        />
      </div>
    </div>
  );
};

const RoadmapDetailExtras = ({
  task,
  effectiveStatus,
  labels,
}: {
  task: AgentsRoadmapTask;
  effectiveStatus: AgentsRoadmapStatus;
  labels: AgentsRoadmapScreenLabels;
}) => (
  <>
    {task.dependencyLabel && (
      <div className="rounded-lg bg-warning/12 p-3 text-xs text-foreground">
        <div className="flex items-center gap-1.5 font-semibold text-warning">
          {effectiveStatus === "delayed" ? (
            <AlertTriangle className="size-3.5" aria-hidden="true" />
          ) : (
            <Link2 className="size-3.5" aria-hidden="true" />
          )}
          <span>{labels.dependencyHeading}</span>
        </div>
        <p className="mt-1 mb-0 leading-relaxed text-foreground">{task.dependencyLabel}</p>
      </div>
    )}
    {task.summary && (
      <div className="rounded-lg bg-secondary/45 p-3">
        <div className="mb-1 text-xs font-semibold text-foreground">{labels.summaryHeading}</div>
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">{task.summary}</p>
      </div>
    )}
    {task.deliverables && task.deliverables.length > 0 && (
      <div className="space-y-2 border-t border-border/50 pt-3">
        <div className="text-xs font-semibold text-foreground">{labels.deliverablesHeading}</div>
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {task.deliverables.map((entry) => (
            <li key={entry} className="flex items-start gap-1.5 text-xs text-foreground">
              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-success" aria-hidden="true" />
              <span>{entry}</span>
            </li>
          ))}
        </ul>
      </div>
    )}
  </>
);

const RoadmapDetailScrollBody = (
  props: Omit<RoadmapDetailPanelProps, "regionLabel" | "onClose"> & {
    effectiveStatus: AgentsRoadmapStatus;
  },
) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={roadmapScrollAreaClass}
  >
    <div className="flex flex-col gap-3 p-4">
      {canUnblockRoadmapTask(props.task) && (
        <button
          type="button"
          disabled={props.isUnblocked}
          onClick={() => props.onUnblock(props.task)}
          className={roadmapPrimaryButtonClass}
        >
          <Unlock className="size-3.5" aria-hidden="true" />
          {props.isUnblocked
            ? props.labels.unblockedDoneTag
            : resolveUnblockButtonText(props.task, props.labels)}
        </button>
      )}
      <RoadmapDetailMetaGrid
        task={props.task}
        agent={props.agent}
        days={props.days}
        labels={props.labels}
        formatValue={props.formatValue}
      />
      <RoadmapProgressCard
        progressPercent={props.task.progressPercent}
        effectiveStatus={props.effectiveStatus}
        labels={props.labels}
      />
      <RoadmapDetailExtras
        task={props.task}
        effectiveStatus={props.effectiveStatus}
        labels={props.labels}
      />
    </div>
  </div>
);

const RoadmapDetailPanel = (props: RoadmapDetailPanelProps) => {
  const headingId = useId();
  const effectiveStatus = resolveTaskStatusForBadge(
    props.task,
    props.isUnblocked ? [props.task.id] : [],
  );

  return (
    <aside
      aria-label={props.regionLabel}
      aria-labelledby={headingId}
      data-slot="agents-roadmap-detail"
      className="flex min-h-0 flex-col border-t border-border/60 bg-card @[900px]:border-t-0 @[900px]:border-l"
    >
      <RoadmapDetailHeader
        headingId={headingId}
        task={props.task}
        effectiveStatus={effectiveStatus}
        isUnblocked={props.isUnblocked}
        labels={props.labels}
        formatValue={props.formatValue}
        onClose={props.onClose}
      />
      <RoadmapDetailScrollBody
        task={props.task}
        agent={props.agent}
        days={props.days}
        effectiveStatus={effectiveStatus}
        isUnblocked={props.isUnblocked}
        labels={props.labels}
        formatValue={props.formatValue}
        onUnblock={props.onUnblock}
      />
    </aside>
  );
};
const EMPTY_ROADMAP_DATA: AgentsRoadmapScreenData = {
  title: "",
  days: [],
  agents: [],
  tasks: [],
};

const useRoadmapDerived = (
  model: AgentsRoadmapScreenData,
  statusFilter: AgentsRoadmapStatusFilter,
  agentFilter: string,
  selectedTaskId: string,
) => {
  const agentsById = useMemo(
    () => new Map(model.agents.map((agent) => [agent.id, agent])),
    [model.agents],
  );
  const statusCounts = useMemo(
    () => countRoadmapStatuses(model.tasks, agentFilter),
    [model.tasks, agentFilter],
  );
  const visibleTasks = useMemo(
    () => filterRoadmapTasks(model.tasks, statusFilter, agentFilter),
    [model.tasks, statusFilter, agentFilter],
  );
  const selectedTask = model.tasks.find((task) => task.id === selectedTaskId);
  return { agentsById, statusCounts, visibleTasks, selectedTask };
};

const useAgentsRoadmapState = <TSource,>(props: AgentsRoadmapScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentsRoadmapScreenData, TSource>(props);
  const model = adapted ?? EMPTY_ROADMAP_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENTS_ROADMAP_SCREEN_LABELS, ...props.labels }),
    [props.labels],
  );
  const [statusFilter, setStatusFilter] = useRoadmapControlledState<AgentsRoadmapStatusFilter>(
    props.statusFilter,
    props.defaultStatusFilter ?? "all",
    props.onStatusFilterChange,
  );
  const [agentFilter, setAgentFilter] = useRoadmapControlledState<string>(
    props.agentFilter,
    props.defaultAgentFilter ?? "all",
    props.onAgentFilterChange,
  );
  const [selectedTaskId, setSelectedTaskId] = useRoadmapControlledState<string>(
    props.selectedTaskId,
    props.defaultSelectedTaskId ?? "",
  );
  const [unblockedIds, setUnblockedIds] = useState<readonly string[]>([]);
  const derived = useRoadmapDerived(model, statusFilter, agentFilter, selectedTaskId);

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentsRoadmapScreenEmpty(adapted)),
    statusFilter,
    setStatusFilter,
    agentFilter,
    setAgentFilter,
    selectedTaskId,
    setSelectedTaskId,
    unblockedIds,
    setUnblockedIds,
    ...derived,
  };
};

type RoadmapState = ReturnType<typeof useAgentsRoadmapState>;

const RoadmapMainSplit = ({
  uid,
  state,
  formatValue,
  onSelectTask,
  onUnblockTask,
}: {
  uid: string;
  state: RoadmapState;
  formatValue?: (value: number) => string;
  onSelectTask: (task: AgentsRoadmapTask) => void;
  onUnblockTask: (task: AgentsRoadmapTask) => void;
}) => (
  <div
    className={cn(
      "grid min-h-0 flex-1 grid-cols-1",
      state.selectedTask ? "@[900px]:grid-cols-[minmax(0,1fr)_332px]" : "",
    )}
  >
    <RoadmapTimeline
      regionLabel={`${state.labels.timelineRegionLabel} (${uid})`}
      days={state.model.days}
      agentsById={state.agentsById}
      tasks={state.visibleTasks}
      selectedTaskId={state.selectedTaskId}
      unblockedIds={state.unblockedIds}
      labels={state.labels}
      formatValue={formatValue}
      onSelectTask={onSelectTask}
    />
    {state.selectedTask && (
      <RoadmapDetailPanel
        regionLabel={`${state.labels.detailRegionLabel} (${uid})`}
        task={state.selectedTask}
        agent={state.agentsById.get(state.selectedTask.agentId)}
        days={state.model.days}
        isUnblocked={state.unblockedIds.includes(state.selectedTask.id)}
        labels={state.labels}
        formatValue={formatValue}
        onUnblock={onUnblockTask}
        onClose={() => state.setSelectedTaskId("")}
      />
    )}
  </div>
);

const RoadmapWorkspace = ({
  uid,
  state,
  formatValue,
  onSelectTask,
  onUnblockTask,
}: {
  uid: string;
  state: RoadmapState;
  formatValue?: (value: number) => string;
  onSelectTask?: (task: AgentsRoadmapTask) => void;
  onUnblockTask?: (task: AgentsRoadmapTask) => void;
}) => (
  <>
    <RoadmapToolbar
      regionLabel={`${state.labels.filterRegionLabel} (${uid})`}
      title={state.model.title}
      subtitle={state.model.subtitle}
      horizonLabel={state.model.horizonLabel}
      visibleCount={state.visibleTasks.length}
      totalCount={state.model.tasks.length}
      statusFilter={state.statusFilter}
      statusCounts={state.statusCounts}
      agentFilter={state.agentFilter}
      agents={state.model.agents}
      labels={state.labels}
      formatValue={formatValue}
      onStatusFilterChange={state.setStatusFilter}
      onAgentFilterChange={state.setAgentFilter}
    />
    <RoadmapMainSplit
      uid={uid}
      state={state}
      formatValue={formatValue}
      onSelectTask={(task) => {
        state.setSelectedTaskId(task.id);
        onSelectTask?.(task);
      }}
      onUnblockTask={(task) => {
        state.setUnblockedIds((prev) => (prev.includes(task.id) ? prev : [...prev, task.id]));
        onUnblockTask?.(task);
      }}
    />
  </>
);

const wrapRoadmapShell = <TSource,>(
  props: AgentsRoadmapScreenProps<TSource>,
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

export const AgentsRoadmapScreen = <TSource = AgentsRoadmapScreenData,>(
  props: AgentsRoadmapScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useAgentsRoadmapState(props);
  const isEmbedded = Boolean(props.shell);
  const content = (
    <div
      {...stripAgentsRoadmapScreenProps(props)}
      data-slot="agents-roadmap-screen"
      className={cn(
        agentsRoadmapRootVariants({ embedded: isEmbedded }),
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
        className="flex min-h-0 flex-1 flex-col"
      >
        <RoadmapWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onSelectTask={props.onSelectTask}
          onUnblockTask={props.onUnblockTask}
        />
      </DataState>
    </div>
  );

  return wrapRoadmapShell(props, content);
};
