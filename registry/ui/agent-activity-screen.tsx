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
import { Bot, Clock, History, RotateCcw, Search, ShieldCheck } from "lucide-react";
import { type ComponentProps, useCallback, useId, useMemo, useState } from "react";

export const agentActivityRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false:
          "min-h-[680px] overflow-hidden rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentActivityFilterChipVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 px-2.5 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-primary text-primary-foreground",
        false:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentActivityApprovalBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      mode: {
        auto: "bg-info/12 text-info",
        approved: "bg-success/12 text-success",
        policy: "bg-warning/14 text-warning",
      },
    },
    defaultVariants: { mode: "auto" },
  },
);

export const agentActivityNodeDotVariants = cva(
  "mt-1.5 size-2 shrink-0 rounded-full ring-2 ring-card",
  {
    variants: {
      state: {
        active: "bg-signal",
        undoable: "bg-warning",
        undone: "bg-border-strong",
      },
    },
    defaultVariants: { state: "active" },
  },
);

export const agentActivityHeaderClass = "box-border flex shrink-0 flex-col bg-card";

export const agentActivityScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const agentActivityGroupCardClass = "box-border flex min-w-0 flex-col bg-card";

export const agentActivityInputClass =
  "box-border h-7 w-full rounded-lg border-0 bg-card px-2.5 text-[11.5px] text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const agentActivityUndoBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-card px-2.5 text-[11px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const agentActivityUndoneBadgeClass =
  "inline-flex h-6 shrink-0 items-center gap-1 rounded-[5px] bg-secondary/80 px-2 text-[10.5px] font-medium text-muted-foreground";
export type AgentActivityApprovalMode = "auto" | "approved" | "policy";
export type AgentActivityApprovalFilter = AgentActivityApprovalMode | "all";

export interface AgentActivityScreenEntry {
  id: string;
  dateGroup: string;
  dateOrder?: number;
  timeLabel: string;
  summary: string;
  detail?: string;
  appId: string;
  appName: string;
  appMonogram?: string;
  targetLabel?: string;
  approvalMode: AgentActivityApprovalMode;
  approverName: string;
  agentName?: string;
  canUndo?: boolean;
  undoWindowLabel?: string;
  undone?: boolean;
  undoneAt?: string;
}

export interface AgentActivityScreenData {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  entries: readonly AgentActivityScreenEntry[];
}

export interface AgentActivityScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  totalCountBadge: (count: string) => string;
  undoableCountBadge: (count: string) => string;
  undoneCountBadge: (count: string) => string;
  searchLabel: string;
  searchPlaceholder: string;
  approvalFilterLegend: string;
  approvalAll: string;
  approvalAuto: string;
  approvalApproved: string;
  approvalPolicy: string;
  appFilterLegend: string;
  appAll: string;
  approverPrefix: string;
  agentPrefix: string;
  undoAction: string;
  undoActivityAriaLabel: (summary: string) => string;
  undoneStatusLabel: string;
  undoneJustNowLabel: string;
  nonUndoableLabel: string;
  groupCountLabel: (count: string) => string;
  noMatchingEntries: string;
}

export interface AgentActivityScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  searchQuery?: string;
  defaultSearchQuery?: string;
  selectedAppId?: string;
  defaultSelectedAppId?: string;
  selectedApprovalMode?: AgentActivityApprovalFilter;
  defaultSelectedApprovalMode?: AgentActivityApprovalFilter;
  undoneIds?: readonly string[];
  onSearchChange?: (query: string) => void;
  onAppFilterChange?: (appId: string) => void;
  onApprovalModeChange?: (mode: AgentActivityApprovalFilter) => void;
  onUndoActivity?: (entry: AgentActivityScreenEntry) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentActivityScreenLabels>;
}

export type AgentActivityScreenProps<TSource = AgentActivityScreenData> =
  AgentActivityScreenBaseProps & DataSourceProps<AgentActivityScreenData, TSource>;
const AGENT_ACTIVITY_APPROVAL_MODES: readonly AgentActivityApprovalMode[] = [
  "auto",
  "approved",
  "policy",
];

const DEFAULT_AGENT_ACTIVITY_LABELS: AgentActivityScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "智能体行为审计流",
  defaultSubtitle:
    "按日期回溯智能体在各接入系统中的自然语言执行记录，核查授权来源并撤销可回滚操作。",
  totalCountBadge: (count) => `记录 ${count} 条`,
  undoableCountBadge: (count) => `可撤销 ${count} 条`,
  undoneCountBadge: (count) => `已撤销 ${count} 条`,
  searchLabel: "搜索行为记录",
  searchPlaceholder: "按行为描述、应用名、批准人或目标对象搜索…",
  approvalFilterLegend: "按授权方式筛选",
  approvalAll: "全部授权",
  approvalAuto: "自动执行",
  approvalApproved: "人工批准",
  approvalPolicy: "策略放行",
  appFilterLegend: "按接入应用筛选",
  appAll: "全部应用",
  approverPrefix: "授权方：",
  agentPrefix: "执行体：",
  undoAction: "撤销",
  undoActivityAriaLabel: (summary) => `撤销操作：${summary}`,
  undoneStatusLabel: "已撤销",
  undoneJustNowLabel: "刚刚撤销",
  nonUndoableLabel: "已过回滚窗口",
  groupCountLabel: (count) => `${count} 步`,
  noMatchingEntries: "当前筛选条件下暂无智能体行为审计记录。",
};

interface AgentActivityAppFacet {
  appId: string;
  appName: string;
  monogram: string;
  count: number;
}

interface AgentActivityDateGroup {
  dateGroup: string;
  dateOrder: number;
  entries: readonly AgentActivityScreenEntry[];
}

const isAgentActivityDataEmpty = (data?: AgentActivityScreenData): boolean => {
  if (!data) return true;
  return data.entries.length === 0;
};

const formatAgentActivityCount = (value: number, formatter?: (val: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(Math.round(value));

const getAgentActivityApprovalLabel = (
  mode: AgentActivityApprovalMode,
  labels: AgentActivityScreenLabels,
): string => {
  const map: Record<AgentActivityApprovalMode, string> = {
    auto: labels.approvalAuto,
    approved: labels.approvalApproved,
    policy: labels.approvalPolicy,
  };
  return map[mode];
};

const isAgentActivityScreenEntryUndone = (
  entry: AgentActivityScreenEntry,
  controlledUndoneIds?: readonly string[],
  localUndoneIds?: readonly string[],
): boolean => {
  if (entry.undone) return true;
  if (controlledUndoneIds) return controlledUndoneIds.includes(entry.id);
  return localUndoneIds ? localUndoneIds.includes(entry.id) : false;
};

const buildAgentActivityAppFacets = (
  entries: readonly AgentActivityScreenEntry[],
): readonly AgentActivityAppFacet[] => {
  const facetMap: Record<string, AgentActivityAppFacet> = Object.create(null);
  const order: string[] = [];
  for (const entry of entries) {
    if (!Object.hasOwn(facetMap, entry.appId)) {
      order.push(entry.appId);
      facetMap[entry.appId] = {
        appId: entry.appId,
        appName: entry.appName,
        monogram: entry.appMonogram ?? entry.appName.slice(0, 1).toUpperCase(),
        count: 0,
      };
    }
    const current = facetMap[entry.appId];
    if (current) current.count += 1;
  }
  return order
    .map((id) => facetMap[id])
    .filter((item): item is AgentActivityAppFacet => Boolean(item));
};

const matchesActivityFilters = (
  entry: AgentActivityScreenEntry,
  selectedAppId: string,
  selectedApprovalMode: AgentActivityApprovalFilter,
  normalizedQuery: string,
): boolean => {
  if (selectedAppId !== "all" && entry.appId !== selectedAppId) return false;
  if (selectedApprovalMode !== "all" && entry.approvalMode !== selectedApprovalMode) return false;
  if (!normalizedQuery) return true;
  const haystack = [
    entry.summary,
    entry.detail ?? "",
    entry.appName,
    entry.approverName,
    entry.targetLabel ?? "",
    entry.agentName ?? "",
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(normalizedQuery);
};

const filterAndGroupAgentActivities = (
  entries: readonly AgentActivityScreenEntry[],
  selectedAppId: string,
  selectedApprovalMode: AgentActivityApprovalFilter,
  query: string,
): readonly AgentActivityDateGroup[] => {
  const normalized = query.trim().toLowerCase();
  const matched = entries.filter((entry) =>
    matchesActivityFilters(entry, selectedAppId, selectedApprovalMode, normalized),
  );
  const groupMap: Record<string, AgentActivityDateGroup & { items: AgentActivityScreenEntry[] }> =
    Object.create(null);
  const order: string[] = [];
  for (const [index, entry] of matched.entries()) {
    if (!Object.hasOwn(groupMap, entry.dateGroup)) {
      order.push(entry.dateGroup);
      groupMap[entry.dateGroup] = {
        dateGroup: entry.dateGroup,
        dateOrder: entry.dateOrder ?? index,
        entries: [],
        items: [],
      };
    }
    groupMap[entry.dateGroup]?.items.push(entry);
  }
  const groups = order
    .map((key) => groupMap[key])
    .filter((item): item is AgentActivityDateGroup & { items: AgentActivityScreenEntry[] } =>
      Boolean(item),
    )
    .map((group) => ({
      dateGroup: group.dateGroup,
      dateOrder: group.dateOrder,
      entries: group.items,
    }));
  const sorted = [...groups];
  sorted.sort((left, right) => left.dateOrder - right.dateOrder);
  return sorted;
};

const useAgentActivityControlledState = <T,>(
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

const stripAgentActivityProps = (
  props: AgentActivityScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    searchQuery: _sq,
    defaultSearchQuery: _dsq,
    selectedAppId: _sa,
    defaultSelectedAppId: _dsa,
    selectedApprovalMode: _sm,
    defaultSelectedApprovalMode: _dsm,
    undoneIds: _ui,
    onSearchChange: _osc,
    onAppFilterChange: _oac,
    onApprovalModeChange: _omc,
    onUndoActivity: _oua,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
const AgentActivitySummaryBadges = ({
  totalCount,
  undoableCount,
  undoneCount,
  labels,
  formatValue,
}: {
  totalCount: number;
  undoableCount: number;
  undoneCount: number;
  labels: AgentActivityScreenLabels;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
    <span className="inline-flex h-6 items-center rounded-[5px] bg-secondary/75 px-2 font-mono text-[10.5px] font-medium text-foreground tabular-nums">
      {labels.totalCountBadge(formatAgentActivityCount(totalCount, formatValue))}
    </span>
    {undoableCount > 0 && (
      <span className="inline-flex h-6 items-center rounded-[5px] bg-warning/14 px-2 font-mono text-[10.5px] font-medium text-warning tabular-nums">
        {labels.undoableCountBadge(formatAgentActivityCount(undoableCount, formatValue))}
      </span>
    )}
    {undoneCount > 0 && (
      <span className="inline-flex h-6 items-center rounded-[5px] bg-secondary/75 px-2 font-mono text-[10.5px] font-medium text-muted-foreground tabular-nums">
        {labels.undoneCountBadge(formatAgentActivityCount(undoneCount, formatValue))}
      </span>
    )}
  </div>
);

const AgentActivityTitleBlock = ({
  title,
  subtitle,
  workspaceName,
  labels,
}: {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  labels: AgentActivityScreenLabels;
}) => (
  <div className="flex min-w-0 flex-wrap items-center gap-2">
    <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <History className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <h2 className="m-0 truncate text-[12px] font-semibold text-foreground">
        {title ?? labels.defaultTitle}
      </h2>
    </div>
    {workspaceName && (
      <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
        {workspaceName}
      </span>
    )}
    <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[920px]:inline">
      {subtitle ?? labels.defaultSubtitle}
    </p>
  </div>
);

const AgentActivitySearchField = ({
  searchQuery,
  labels,
  onSearchChange,
}: {
  searchQuery: string;
  labels: AgentActivityScreenLabels;
  onSearchChange: (query: string) => void;
}) => {
  const searchId = useId();
  return (
    <div className="relative w-full @[640px]:w-56 @[640px]:shrink-0">
      <label htmlFor={searchId} className="sr-only">
        {labels.searchLabel}
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-2.5 size-3 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        id={searchId}
        type="search"
        value={searchQuery}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder={labels.searchPlaceholder}
        className={`${agentActivityInputClass} pl-7`}
      />
    </div>
  );
};

const AgentActivityApprovalFilterRow = ({
  selectedApprovalMode,
  labels,
  onApprovalModeChange,
}: {
  selectedApprovalMode: AgentActivityApprovalFilter;
  labels: AgentActivityScreenLabels;
  onApprovalModeChange: (mode: AgentActivityApprovalFilter) => void;
}) => (
  <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
    <legend className="sr-only">{labels.approvalFilterLegend}</legend>
    <button
      type="button"
      aria-pressed={selectedApprovalMode === "all"}
      onClick={() => onApprovalModeChange("all")}
      className={agentActivityFilterChipVariants({ active: selectedApprovalMode === "all" })}
    >
      {labels.approvalAll}
    </button>
    {AGENT_ACTIVITY_APPROVAL_MODES.map((mode) => (
      <button
        key={mode}
        type="button"
        aria-pressed={selectedApprovalMode === mode}
        onClick={() => onApprovalModeChange(mode)}
        className={agentActivityFilterChipVariants({ active: selectedApprovalMode === mode })}
      >
        {getAgentActivityApprovalLabel(mode, labels)}
      </button>
    ))}
  </fieldset>
);

const AgentActivityAppFilterRow = ({
  appFacets,
  selectedAppId,
  totalCount,
  labels,
  formatValue,
  onAppFilterChange,
}: {
  appFacets: readonly AgentActivityAppFacet[];
  selectedAppId: string;
  totalCount: number;
  labels: AgentActivityScreenLabels;
  formatValue?: (val: number) => string;
  onAppFilterChange: (appId: string) => void;
}) => (
  <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
    <legend className="sr-only">{labels.appFilterLegend}</legend>
    <button
      type="button"
      aria-pressed={selectedAppId === "all"}
      onClick={() => onAppFilterChange("all")}
      className={agentActivityFilterChipVariants({ active: selectedAppId === "all" })}
    >
      <span>{labels.appAll}</span>
      <span className="font-mono text-[10.5px] tabular-nums">
        {formatAgentActivityCount(totalCount, formatValue)}
      </span>
    </button>
    {appFacets.map((facet) => {
      const active = selectedAppId === facet.appId;
      return (
        <button
          key={facet.appId}
          type="button"
          aria-pressed={active}
          onClick={() => onAppFilterChange(facet.appId)}
          className={agentActivityFilterChipVariants({ active })}
        >
          <span className="inline-flex size-3.5 items-center justify-center rounded-[4px] bg-secondary/80 font-mono text-[9.5px] font-semibold text-foreground">
            {facet.monogram}
          </span>
          <span>{facet.appName}</span>
          <span className="font-mono text-[10.5px] tabular-nums">
            {formatAgentActivityCount(facet.count, formatValue)}
          </span>
        </button>
      );
    })}
  </fieldset>
);

interface AgentActivityHeaderProps {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  totalCount: number;
  undoableCount: number;
  undoneCount: number;
  appFacets: readonly AgentActivityAppFacet[];
  searchQuery: string;
  selectedAppId: string;
  selectedApprovalMode: AgentActivityApprovalFilter;
  labels: AgentActivityScreenLabels;
  formatValue?: (val: number) => string;
  onSearchChange: (query: string) => void;
  onAppFilterChange: (appId: string) => void;
  onApprovalModeChange: (mode: AgentActivityApprovalFilter) => void;
}

const AgentActivityHeader = (props: AgentActivityHeaderProps) => (
  <header data-slot="agent-activity-header" className={agentActivityHeaderClass}>
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <AgentActivityTitleBlock
        title={props.title}
        subtitle={props.subtitle}
        workspaceName={props.workspaceName}
        labels={props.labels}
      />
      <AgentActivitySummaryBadges
        totalCount={props.totalCount}
        undoableCount={props.undoableCount}
        undoneCount={props.undoneCount}
        labels={props.labels}
        formatValue={props.formatValue}
      />
    </div>
    <div className="flex flex-wrap items-center gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <AgentActivitySearchField
        searchQuery={props.searchQuery}
        labels={props.labels}
        onSearchChange={props.onSearchChange}
      />
      <span aria-hidden="true" className="hidden h-4 w-px bg-border/60 @[640px]:block" />
      <AgentActivityApprovalFilterRow
        selectedApprovalMode={props.selectedApprovalMode}
        labels={props.labels}
        onApprovalModeChange={props.onApprovalModeChange}
      />
      {props.appFacets.length > 0 && (
        <>
          <span aria-hidden="true" className="hidden h-4 w-px bg-border/60 @[960px]:block" />
          <AgentActivityAppFilterRow
            appFacets={props.appFacets}
            selectedAppId={props.selectedAppId}
            totalCount={props.totalCount}
            labels={props.labels}
            formatValue={props.formatValue}
            onAppFilterChange={props.onAppFilterChange}
          />
        </>
      )}
    </div>
  </header>
);
const AgentActivityScreenEntryAction = ({
  entry,
  undone,
  labels,
  onUndo,
}: {
  entry: AgentActivityScreenEntry;
  undone: boolean;
  labels: AgentActivityScreenLabels;
  onUndo: (entry: AgentActivityScreenEntry) => void;
}) => {
  if (undone) {
    return (
      <div className="flex shrink-0 flex-col items-end gap-1">
        <span data-slot="agent-activity-undone-badge" className={agentActivityUndoneBadgeClass}>
          <RotateCcw className="size-3" aria-hidden="true" />
          <span>{labels.undoneStatusLabel}</span>
        </span>
        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
          {entry.undoneAt ?? labels.undoneJustNowLabel}
        </span>
      </div>
    );
  }
  if (entry.canUndo) {
    return (
      <div className="flex shrink-0 flex-col items-end gap-1">
        <button
          type="button"
          aria-label={labels.undoActivityAriaLabel(entry.summary)}
          onClick={() => onUndo(entry)}
          className={agentActivityUndoBtnClass}
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          <span>{labels.undoAction}</span>
        </button>
        {entry.undoWindowLabel && (
          <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
            {entry.undoWindowLabel}
          </span>
        )}
      </div>
    );
  }
  return (
    <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
      {labels.nonUndoableLabel}
    </span>
  );
};

const resolveNodeDotState = (
  entry: AgentActivityScreenEntry,
  undone: boolean,
): "active" | "undoable" | "undone" => {
  if (undone) return "undone";
  return entry.canUndo ? "undoable" : "active";
};

const AgentActivityRowBadges = ({
  entry,
  labels,
}: {
  entry: AgentActivityScreenEntry;
  labels: AgentActivityScreenLabels;
}) => {
  const monogram = entry.appMonogram ?? entry.appName.slice(0, 1).toUpperCase();
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="inline-flex items-center gap-1 rounded-[5px] bg-card px-1.5 py-0.5 text-[10.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        <span className="inline-flex size-3.5 items-center justify-center rounded-[3px] bg-secondary font-mono text-[9.5px] font-semibold text-info">
          {monogram}
        </span>
        <span>{entry.appName}</span>
      </span>
      {entry.targetLabel && (
        <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10px] text-foreground tabular-nums">
          {entry.targetLabel}
        </span>
      )}
      <span className={agentActivityApprovalBadgeVariants({ mode: entry.approvalMode })}>
        {getAgentActivityApprovalLabel(entry.approvalMode, labels)}
      </span>
    </div>
  );
};

const AgentActivityRowMeta = ({
  entry,
  labels,
}: {
  entry: AgentActivityScreenEntry;
  labels: AgentActivityScreenLabels;
}) => (
  <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11px] text-muted-foreground">
    <span className="inline-flex items-center gap-1 font-mono text-[10.5px] tabular-nums">
      <Clock className="size-3 shrink-0" aria-hidden="true" />
      <span>{entry.timeLabel}</span>
    </span>
    <span className="inline-flex items-center gap-1">
      <ShieldCheck className="size-3 shrink-0" aria-hidden="true" />
      <span>
        {labels.approverPrefix}
        {entry.approverName}
      </span>
    </span>
    {entry.agentName && (
      <span className="inline-flex items-center gap-1">
        <Bot className="size-3 shrink-0" aria-hidden="true" />
        <span>
          {labels.agentPrefix}
          {entry.agentName}
        </span>
      </span>
    )}
  </div>
);

const AgentActivityRow = ({
  entry,
  undone,
  labels,
  onUndo,
}: {
  entry: AgentActivityScreenEntry;
  undone: boolean;
  labels: AgentActivityScreenLabels;
  onUndo: (entry: AgentActivityScreenEntry) => void;
}) => (
  <li
    data-slot="agent-activity-item"
    data-activity-id={entry.id}
    data-undone={undone ? "true" : "false"}
    className="relative flex items-start gap-3 border-b border-border/50 px-4 py-3 transition-colors duration-(--ui-duration-fast) hover:bg-secondary/30 motion-reduce:transition-none"
  >
    <span
      aria-hidden="true"
      className={`relative z-[1] ${agentActivityNodeDotVariants({ state: resolveNodeDotState(entry, undone) })}`}
    />
    <div className="box-border flex min-w-0 flex-1 flex-col justify-between gap-2 @[680px]:flex-row @[680px]:items-start">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <AgentActivityRowBadges entry={entry} labels={labels} />
        <p
          className={
            undone
              ? "m-0 text-[13px] leading-snug text-muted-foreground line-through"
              : "m-0 text-[13px] font-medium leading-snug text-foreground"
          }
        >
          {entry.summary}
        </p>
        {entry.detail && (
          <p className="m-0 text-[11.5px] leading-relaxed text-muted-foreground">{entry.detail}</p>
        )}
        <AgentActivityRowMeta entry={entry} labels={labels} />
      </div>
      <AgentActivityScreenEntryAction
        entry={entry}
        undone={undone}
        labels={labels}
        onUndo={onUndo}
      />
    </div>
  </li>
);

interface AgentActivityTimelineProps {
  groups: readonly AgentActivityDateGroup[];
  controlledUndoneIds?: readonly string[];
  localUndoneIds: readonly string[];
  labels: AgentActivityScreenLabels;
  formatValue?: (val: number) => string;
  onUndoActivity: (entry: AgentActivityScreenEntry) => void;
}

const AgentActivityTimeline = ({
  groups,
  controlledUndoneIds,
  localUndoneIds,
  labels,
  formatValue,
  onUndoActivity,
}: AgentActivityTimelineProps) => {
  if (groups.length === 0) {
    return (
      <p className="m-0 px-4 py-12 text-center text-xs text-muted-foreground">
        {labels.noMatchingEntries}
      </p>
    );
  }

  return (
    <div data-slot="agent-activity-timeline" className="flex flex-col bg-card">
      {groups.map((group) => (
        <section
          key={group.dateGroup}
          data-slot="agent-activity-date-group"
          className={agentActivityGroupCardClass}
        >
          <div className="flex items-center justify-between gap-2 border-b border-border/50 bg-secondary/25 px-4 py-1.5">
            <h2 className="m-0 text-[11.5px] font-semibold text-foreground">{group.dateGroup}</h2>
            <span className="rounded-[5px] bg-card px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] tabular-nums">
              {labels.groupCountLabel(formatAgentActivityCount(group.entries.length, formatValue))}
            </span>
          </div>
          <ol className="relative m-0 flex list-none flex-col p-0 before:absolute before:top-0 before:bottom-0 before:left-[19.5px] before:w-px before:bg-border/50">
            {group.entries.map((entry) => (
              <AgentActivityRow
                key={entry.id}
                entry={entry}
                undone={isAgentActivityScreenEntryUndone(
                  entry,
                  controlledUndoneIds,
                  localUndoneIds,
                )}
                labels={labels}
                onUndo={onUndoActivity}
              />
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
};
const EMPTY_AGENT_ACTIVITY_DATA: AgentActivityScreenData = {
  entries: [],
};

const summarizeActivityCounts = (
  entries: readonly AgentActivityScreenEntry[],
  controlledUndoneIds?: readonly string[],
  localUndoneIds?: readonly string[],
) => {
  let undoableCount = 0;
  let undoneCount = 0;
  for (const entry of entries) {
    if (isAgentActivityScreenEntryUndone(entry, controlledUndoneIds, localUndoneIds)) {
      undoneCount += 1;
    } else if (entry.canUndo) {
      undoableCount += 1;
    }
  }
  return { undoableCount, undoneCount };
};

const useAgentActivityFilters = <TSource,>(props: AgentActivityScreenProps<TSource>) => {
  const [searchQuery, setSearchQuery] = useAgentActivityControlledState<string>(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchChange,
  );
  const [selectedAppId, setSelectedAppId] = useAgentActivityControlledState<string>(
    props.selectedAppId,
    props.defaultSelectedAppId ?? "all",
    props.onAppFilterChange,
  );
  const [selectedApprovalMode, setSelectedApprovalMode] =
    useAgentActivityControlledState<AgentActivityApprovalFilter>(
      props.selectedApprovalMode,
      props.defaultSelectedApprovalMode ?? "all",
      props.onApprovalModeChange,
    );
  return {
    searchQuery,
    setSearchQuery,
    selectedAppId,
    setSelectedAppId,
    selectedApprovalMode,
    setSelectedApprovalMode,
  };
};

const useAgentActivityState = <TSource,>(props: AgentActivityScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentActivityScreenData, TSource>(props);
  const model = useMemo<AgentActivityScreenData>(
    () => adapted ?? EMPTY_AGENT_ACTIVITY_DATA,
    [adapted],
  );
  const labels = useMemo<AgentActivityScreenLabels>(
    () => ({ ...DEFAULT_AGENT_ACTIVITY_LABELS, ...props.labels }),
    [props.labels],
  );
  const filters = useAgentActivityFilters(props);
  const [localUndoneIds, setLocalUndoneIds] = useState<readonly string[]>([]);

  const handleUndoActivity = useCallback(
    (entry: AgentActivityScreenEntry) => {
      if (props.undoneIds === undefined) {
        setLocalUndoneIds((prev) => (prev.includes(entry.id) ? prev : [...prev, entry.id]));
      }
      props.onUndoActivity?.(entry);
    },
    [props],
  );

  const appFacets = useMemo(() => buildAgentActivityAppFacets(model.entries), [model.entries]);
  const counts = useMemo(
    () => summarizeActivityCounts(model.entries, props.undoneIds, localUndoneIds),
    [localUndoneIds, model.entries, props.undoneIds],
  );
  const groups = useMemo(
    () =>
      filterAndGroupAgentActivities(
        model.entries,
        filters.selectedAppId,
        filters.selectedApprovalMode,
        filters.searchQuery,
      ),
    [filters.searchQuery, filters.selectedAppId, filters.selectedApprovalMode, model.entries],
  );

  return {
    model,
    labels,
    ...filters,
    localUndoneIds,
    handleUndoActivity,
    appFacets,
    counts,
    groups,
    resolvedStatus: resolveDataStatus(props.status, isAgentActivityDataEmpty(adapted)),
  };
};

const AgentActivityBody = <TSource,>({
  state,
  controlledUndoneIds,
  formatValue,
}: {
  state: ReturnType<typeof useAgentActivityState<TSource>>;
  controlledUndoneIds?: readonly string[];
  formatValue?: (val: number) => string;
}) => (
  <div className="relative flex min-h-0 flex-1 flex-col">
    <AgentActivityHeader
      title={state.model.title}
      subtitle={state.model.subtitle}
      workspaceName={state.model.workspaceName}
      totalCount={state.model.entries.length}
      undoableCount={state.counts.undoableCount}
      undoneCount={state.counts.undoneCount}
      appFacets={state.appFacets}
      searchQuery={state.searchQuery}
      selectedAppId={state.selectedAppId}
      selectedApprovalMode={state.selectedApprovalMode}
      labels={state.labels}
      formatValue={formatValue}
      onSearchChange={state.setSearchQuery}
      onAppFilterChange={state.setSelectedAppId}
      onApprovalModeChange={state.setSelectedApprovalMode}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={agentActivityScrollClass}
    >
      <AgentActivityTimeline
        groups={state.groups}
        controlledUndoneIds={controlledUndoneIds}
        localUndoneIds={state.localUndoneIds}
        labels={state.labels}
        formatValue={formatValue}
        onUndoActivity={state.handleUndoActivity}
      />
    </div>
  </div>
);

export const AgentActivityScreen = <TSource = AgentActivityScreenData,>(
  props: AgentActivityScreenProps<TSource>,
) => {
  const state = useAgentActivityState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentActivityProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-activity-screen"
      className={cn(agentActivityRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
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
        <AgentActivityBody
          state={state}
          controlledUndoneIds={props.undoneIds}
          formatValue={props.formatValue}
        />
      </DataState>
    </div>
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};
