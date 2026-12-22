// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { AlertCircle, Check, ChevronDown, Pause, RefreshCw } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  createContext,
  type ComponentProps,
  type ReactNode,
  useContext,
  useMemo,
  useState,
} from "react";

export const ACTIVITY_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const ACTIVITY_COLLAPSE_TRANSITION = {
  duration: 0.2,
  ease: [0.22, 1, 0.36, 1] as const,
};

export const ACTIVITY_SHELL_VARIANT: Record<AiAgentActivityVariant, string> = {
  card: "rounded-2xl border border-solid border-border/85 bg-card shadow-sm",
  ghost: "border-0 bg-transparent",
  glass:
    "rounded-2xl border border-solid border-border/85 bg-popover/90 shadow-sm backdrop-blur-xl",
};

export const ACTIVITY_STATUS_CIRCLE: Record<AiAgentActivityStatus, string> = {
  running:
    "border border-solid border-foreground/25 bg-foreground/[0.06] text-foreground shadow-2xs",
  success: "border border-solid border-success/30 bg-success/12 text-success",
  error: "border border-solid border-destructive/35 bg-destructive/10 text-destructive",
  cancelled: "border border-solid border-border bg-muted/60 text-muted-foreground",
  pending: "border border-solid border-border/90 bg-background text-muted-foreground",
};

export const ACTIVITY_TYPE_LABELS: Record<AiAgentActivityType, string> = {
  thinking: "思考",
  searching: "检索",
  reading: "读取",
  writing: "写入",
  tool_execution: "工具",
  api_request: "请求",
  database_query: "查询",
  code_execution: "代码",
  completed: "完成",
  failed: "失败",
  cancelled: "取消",
};
export type AiAgentActivityType =
  | "thinking"
  | "searching"
  | "reading"
  | "writing"
  | "tool_execution"
  | "api_request"
  | "database_query"
  | "code_execution"
  | "completed"
  | "failed"
  | "cancelled";

export type AiAgentActivityStatus = "pending" | "running" | "success" | "error" | "cancelled";

export type AiAgentActivityVariant = "card" | "ghost" | "glass";

export interface AiAgentActivityDetails {
  input?: string | Record<string, unknown>;
  output?: string | Record<string, unknown>;
  codeSnippet?: string;
  language?: string;
}

export interface AiAgentActivityItemData {
  id: string;
  type: AiAgentActivityType;
  title: string;
  description?: string;
  status: AiAgentActivityStatus;
  duration?: string | number;
  timestamp?: string | number | Date;
  metadata?: Record<string, string | number | boolean>;
  details?: AiAgentActivityDetails;
}

export type AiAgentActivityData = readonly AiAgentActivityItemData[];

export interface AiAgentActivityLabels extends DataStateLabels {
  defaultTitle: string;
  running: string;
  completedSummary: (completed: number, total: number) => string;
  expandAll: string;
  collapseAll: string;
  inputLabel: string;
  codeLabel: string;
  outputLabel: string;
  refresh: string;
  typeLabels: Partial<Record<AiAgentActivityType, string>>;
}

export interface AiAgentActivityBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children">, DataStatusProps {
  isRunning?: boolean;
  variant?: AiAgentActivityVariant;
  compact?: boolean;
  showTypeBadge?: boolean;
  collapsible?: boolean;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  title?: ReactNode;
  agentName?: string;
  expandedIds?: readonly string[];
  defaultExpandedIds?: readonly string[];
  onExpandedIdsChange?: (ids: string[]) => void;
  onItemSelect?: (item: AiAgentActivityItemData) => void;
  onRefresh?: () => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AiAgentActivityLabels>;
  children?: ReactNode;
}

export type AiAgentActivityProps<TSource = AiAgentActivityData> = AiAgentActivityBaseProps &
  DataSourceProps<AiAgentActivityData, TSource>;

export interface AiAgentActivityHeaderProps extends Omit<ComponentProps<"div">, "title"> {
  title?: ReactNode;
  agentName?: string;
  showControls?: boolean;
}

export interface AiAgentActivityTimelineProps extends ComponentProps<"div"> {}

export interface AiAgentActivityItemProps extends ComponentProps<"div"> {
  activity: AiAgentActivityItemData;
  isLast?: boolean;
}
const ActivityHeaderTitle = ({
  title,
  collapsible,
  collapsed,
  onToggle,
}: {
  title: ReactNode;
  collapsible: boolean;
  collapsed: boolean;
  onToggle: () => void;
}) => {
  if (!collapsible) {
    return (
      <span className="truncate text-[13px] font-semibold tracking-tight text-foreground">
        {title}
      </span>
    );
  }
  return (
    <button
      type="button"
      aria-expanded={!collapsed}
      onClick={onToggle}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-solid border-transparent bg-transparent px-1 py-0.5 font-sans text-[13px] font-semibold tracking-tight text-foreground transition-colors hover:bg-secondary/75",
        ACTIVITY_FOCUS_RING,
      )}
    >
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3.5 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
          collapsed && "-rotate-90",
        )}
      />
      <span className="truncate">{title}</span>
    </button>
  );
};

const ActivityHeaderProgressLine = ({ visible, pct }: { visible: boolean; pct: number }) => {
  if (!visible || pct <= 0) return null;
  return (
    <span
      aria-hidden="true"
      style={{ width: `${pct}%` }}
      className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] bg-foreground/45 transition-[width] duration-(--ui-duration-normal)"
    />
  );
};

const ActivityHeaderStatus = ({
  isRunning,
  completedCount,
  total,
  labels,
}: {
  isRunning: boolean;
  completedCount: number;
  total: number;
  labels: AiAgentActivityLabels;
}) => (
  <span className="inline-flex items-center gap-1.5 rounded-full bg-muted/75 px-2 py-0.5 text-[11px] text-muted-foreground">
    {isRunning ? (
      <>
        <span className="relative inline-flex size-1.5">
          <span
            aria-hidden="true"
            className="absolute inline-flex size-full animate-ping rounded-full bg-success/60 motion-reduce:hidden"
          />
          <span
            aria-hidden="true"
            className="relative inline-flex size-1.5 rounded-full bg-success"
          />
        </span>
        <span className="font-medium text-foreground">{labels.running}</span>
      </>
    ) : (
      <span className="font-mono tabular-nums">
        {labels.completedSummary(completedCount, total)}
      </span>
    )}
  </span>
);

const ActivityStatusGlyph = ({ status }: { status: AiAgentActivityStatus }) => {
  if (status === "running") {
    return (
      <span aria-hidden="true" className="relative inline-flex size-2 items-center justify-center">
        <span className="absolute size-3 animate-ping rounded-full bg-foreground/25 motion-reduce:hidden" />
        <span className="relative size-1.5 rounded-full bg-foreground" />
      </span>
    );
  }
  if (status === "error")
    return <AlertCircle aria-hidden="true" className="size-3 text-destructive" />;
  if (status === "cancelled")
    return <Pause aria-hidden="true" className="size-2.5 text-muted-foreground" />;
  if (status === "success") return <Check aria-hidden="true" className="size-3 stroke-[2.5]" />;
  return <span aria-hidden="true" className="size-1.5 rounded-full bg-muted-foreground/45" />;
};

const ExpandCollapseGroup = ({
  expandAllLabel,
  collapseAllLabel,
  onExpandAll,
  onCollapseAll,
}: {
  expandAllLabel: string;
  collapseAllLabel: string;
  onExpandAll: () => void;
  onCollapseAll: () => void;
}) => (
  <div className="inline-flex shrink-0 items-center rounded-lg border border-solid border-border/80 bg-background/80 p-0.5 text-[11px]">
    <button
      type="button"
      onClick={onExpandAll}
      className={cn(
        "cursor-pointer rounded-md border-0 bg-transparent px-2 py-0.5 font-sans text-[11px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
        ACTIVITY_FOCUS_RING,
      )}
    >
      {expandAllLabel}
    </button>
    <button
      type="button"
      onClick={onCollapseAll}
      className={cn(
        "cursor-pointer rounded-md border-0 bg-transparent px-2 py-0.5 font-sans text-[11px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
        ACTIVITY_FOCUS_RING,
      )}
    >
      {collapseAllLabel}
    </button>
  </div>
);

interface ActivityHeaderControlsProps {
  showExpandCollapse: boolean;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  onRefresh?: () => void;
  refreshing: boolean;
  labels: AiAgentActivityLabels;
}

const ActivityHeaderControls = (p: ActivityHeaderControlsProps) => (
  <div className="inline-flex shrink-0 items-center gap-1.5">
    {p.showExpandCollapse && (
      <ExpandCollapseGroup
        expandAllLabel={p.labels.expandAll}
        collapseAllLabel={p.labels.collapseAll}
        onExpandAll={p.onExpandAll}
        onCollapseAll={p.onCollapseAll}
      />
    )}
    {p.onRefresh && (
      <button
        type="button"
        aria-label={p.labels.refresh}
        disabled={p.refreshing}
        onClick={p.onRefresh}
        className={cn(
          "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border border-solid border-border/80 bg-background/80 p-0 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50",
          ACTIVITY_FOCUS_RING,
        )}
      >
        <RefreshCw aria-hidden="true" className={cn("size-3", p.refreshing && "animate-spin")} />
      </button>
    )}
  </div>
);

interface ActivityItemTitleRowProps {
  activity: AiAgentActivityItemData;
  hasDetails: boolean;
  expanded: boolean;
  showTypeBadge: boolean;
  labels: AiAgentActivityLabels;
  formatValue: (value: number) => string;
}

const ActivityItemTrail = ({
  duration,
  hasDetails,
  expanded,
}: {
  duration?: string;
  hasDetails: boolean;
  expanded: boolean;
}) => (
  <span className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-muted-foreground tabular-nums">
    {duration && <span>{duration}</span>}
    {hasDetails ? (
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3.5 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
          expanded && "rotate-180",
        )}
      />
    ) : (
      <span aria-hidden="true" className="inline-block size-3.5 shrink-0" />
    )}
  </span>
);

const ActivityItemTitleRow = ({
  activity,
  hasDetails,
  expanded,
  showTypeBadge,
  labels,
  formatValue,
}: ActivityItemTitleRowProps) => {
  const durationText =
    typeof activity.duration === "number" ? formatValue(activity.duration) : activity.duration;
  return (
    <>
      <div className="flex w-full items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={cn(
              "truncate text-[13px] tracking-tight",
              activity.status === "running"
                ? "font-semibold text-foreground"
                : "font-medium text-foreground/90",
            )}
          >
            {activity.title}
          </span>
          {showTypeBadge && (
            <span className="shrink-0 rounded bg-secondary/90 px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground">
              {resolveActivityTypeLabel(labels, activity.type)}
            </span>
          )}
        </div>
        <ActivityItemTrail duration={durationText} hasDetails={hasDetails} expanded={expanded} />
      </div>
      {activity.description && (
        <p className="m-0 mt-0.5 text-xs leading-relaxed text-muted-foreground">
          {activity.description}
        </p>
      )}
    </>
  );
};
interface ActivityContextValue {
  activities: readonly AiAgentActivityItemData[];
  dataStatus: DataStatus;
  statusProps: Omit<DataStatusProps, "status">;
  isRunning: boolean;
  variant: AiAgentActivityVariant;
  compact: boolean;
  showTypeBadge: boolean;
  collapsible: boolean;
  collapsed: boolean;
  toggleCollapsed: () => void;
  expandedIds: Set<string>;
  toggleExpand: (item: AiAgentActivityItemData) => void;
  expandAll: () => void;
  collapseAll: () => void;
  onRefresh?: () => void;
  formatValue: (value: number) => string;
  labels: AiAgentActivityLabels;
}

const ActivityCtx = createContext<ActivityContextValue | null>(null);

export const useAiAgentActivity = () => {
  const ctx = useContext(ActivityCtx);
  if (!ctx) throw new Error("AiAgentActivity 子部件必须置于 <AiAgentActivity> 内部使用");
  return ctx;
};

function useCollapsedState(props: AiAgentActivityBaseProps) {
  const collapsible = props.collapsible ?? false;
  const [innerCollapsed, setInnerCollapsed] = useState(
    collapsible ? (props.defaultCollapsed ?? false) : false,
  );
  const collapsed = collapsible ? (props.collapsed ?? innerCollapsed) : false;
  const toggleCollapsed = () => {
    const next = !collapsed;
    if (props.collapsed === undefined) setInnerCollapsed(next);
    props.onCollapsedChange?.(next);
  };
  return { collapsible, collapsed, toggleCollapsed };
}

function useExpandedState(
  props: AiAgentActivityBaseProps,
  activities: readonly AiAgentActivityItemData[],
) {
  const [innerIds, setInnerIds] = useState<string[]>(() => [...(props.defaultExpandedIds ?? [])]);
  const ids = props.expandedIds ?? innerIds;
  const expandedSet = useMemo(() => new Set(ids), [ids]);

  const updateIds = (next: string[]) => {
    if (props.expandedIds === undefined) setInnerIds(next);
    props.onExpandedIdsChange?.(next);
  };

  const toggleExpand = (item: AiAgentActivityItemData) => {
    const next = new Set(expandedSet);
    if (next.has(item.id)) next.delete(item.id);
    else next.add(item.id);
    updateIds([...next]);
    props.onItemSelect?.(item);
  };

  return {
    expandedIds: expandedSet,
    toggleExpand,
    expandAll: () => updateIds(activities.map((a) => a.id)),
    collapseAll: () => updateIds([]),
  };
}

function nativeActivityDivProps<TSource>(props: AiAgentActivityProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    isRunning: _isRunning,
    variant: _variant,
    compact: _compact,
    showTypeBadge: _showTypeBadge,
    collapsible: _collapsible,
    collapsed: _collapsed,
    defaultCollapsed: _defaultCollapsed,
    onCollapsedChange: _onCollapsedChange,
    title: _title,
    agentName: _agentName,
    expandedIds: _expandedIds,
    defaultExpandedIds: _defaultExpandedIds,
    onExpandedIdsChange: _onExpandedIdsChange,
    onItemSelect: _onItemSelect,
    onRefresh: _onRefresh,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    children: _children,
    ...rest
  } = props;
  return rest;
}

function useActivityController<TSource>(
  props: AiAgentActivityProps<TSource>,
): ActivityContextValue {
  const activities = useAdaptedData(props) ?? [];
  const dataStatus = resolveDataStatus(props.status, activities.length === 0);
  const labels = useMemo(() => resolveActivityLabels(props.labels), [props.labels]);
  const collapse = useCollapsedState(props);
  const expand = useExpandedState(props, activities);

  return {
    activities,
    dataStatus,
    statusProps: {
      error: props.error,
      onRetry: props.onRetry,
      loadingState: props.loadingState,
      emptyState: props.emptyState,
      errorState: props.errorState,
    },
    isRunning: props.isRunning ?? false,
    variant: props.variant ?? "card",
    compact: props.compact ?? false,
    showTypeBadge: props.showTypeBadge ?? false,
    ...collapse,
    ...expand,
    onRefresh: props.onRefresh,
    formatValue: props.formatValue ?? formatActivityDuration,
    labels,
  };
}
const formatPayload = (value: string | Record<string, unknown>) =>
  typeof value === "string" ? value : JSON.stringify(value, null, 2);

const PayloadBlock = ({
  label,
  body,
  mono = false,
}: {
  label: string;
  body: string;
  mono?: boolean;
}) => (
  <div className="overflow-hidden rounded-xl border border-solid border-border/80 bg-muted/30">
    <div className="border-b border-solid border-border/70 bg-muted/45 px-3 py-1 font-mono text-[10.5px] font-medium text-muted-foreground">
      {label}
    </div>
    <pre
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(
        "m-0 overflow-x-auto px-3 py-2 text-xs leading-relaxed text-foreground select-text",
        ACTIVITY_FOCUS_RING,
        mono ? "font-mono text-[11.5px]" : "font-sans whitespace-pre-wrap",
      )}
    >
      <code>{body}</code>
    </pre>
  </div>
);

const MetadataChips = ({ metadata }: { metadata?: Record<string, string | number | boolean> }) => {
  const entries = metadata ? Object.entries(metadata) : [];
  if (entries.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5 pt-0.5">
      {entries.map(([k, v]) => (
        <span
          key={k}
          className="inline-flex items-center gap-1 rounded-full border border-solid border-border/75 bg-background px-2.5 py-0.5 font-mono text-[10.5px] text-muted-foreground"
        >
          <span>{k}</span>
          <span className="font-medium text-foreground">{String(v)}</span>
        </span>
      ))}
    </div>
  );
};

const DrawerBody = ({
  details,
  metadata,
  labels,
}: {
  details?: AiAgentActivityDetails;
  metadata?: Record<string, string | number | boolean>;
  labels: AiAgentActivityLabels;
}) => (
  <div data-slot="ai-agent-activity-details" className="flex flex-col gap-2 pt-1.5">
    {details?.input && (
      <PayloadBlock label={labels.inputLabel} body={formatPayload(details.input)} mono />
    )}
    {details?.codeSnippet && (
      <PayloadBlock label={details.language || labels.codeLabel} body={details.codeSnippet} mono />
    )}
    {details?.output && (
      <PayloadBlock label={labels.outputLabel} body={formatPayload(details.output)} />
    )}
    <MetadataChips metadata={metadata} />
  </div>
);

const ActivityDetailsDrawer = ({
  open,
  details,
  metadata,
  reduced,
  labels,
}: {
  open: boolean;
  details?: AiAgentActivityDetails;
  metadata?: Record<string, string | number | boolean>;
  reduced: boolean | null;
  labels: AiAgentActivityLabels;
}) => (
  <AnimatePresence initial={false}>
    {open && (details || metadata) && (
      <motion.div
        initial={reduced ? false : { opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "auto" }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
        transition={reduced ? { duration: 0 } : ACTIVITY_COLLAPSE_TRANSITION}
        className="mt-1.5 overflow-hidden"
      >
        <DrawerBody details={details} metadata={metadata} labels={labels} />
      </motion.div>
    )}
  </AnimatePresence>
);
const DEFAULT_AI_AGENT_ACTIVITY_LABELS: AiAgentActivityLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无执行轨迹",
  defaultTitle: "执行轨迹",
  running: "运行中",
  completedSummary: (completed, total) => `已完成 ${completed} / ${total}`,
  expandAll: "全部展开",
  collapseAll: "全部收起",
  inputLabel: "调用参数",
  codeLabel: "代码片段",
  outputLabel: "返回结果",
  refresh: "刷新轨迹",
  typeLabels: ACTIVITY_TYPE_LABELS,
};

function resolveActivityLabels(overrides?: Partial<AiAgentActivityLabels>): AiAgentActivityLabels {
  return {
    ...DEFAULT_AI_AGENT_ACTIVITY_LABELS,
    ...overrides,
    typeLabels: {
      ...ACTIVITY_TYPE_LABELS,
      ...overrides?.typeLabels,
    },
  };
}

function resolveActivityTypeLabel(
  labels: AiAgentActivityLabels,
  type: AiAgentActivityType,
): string {
  return labels.typeLabels[type] ?? ACTIVITY_TYPE_LABELS[type];
}

function formatActivityDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

const calcCompletionPct = (activities: readonly AiAgentActivityItemData[]) => {
  if (activities.length === 0) return 0;
  const done = activities.filter((a) => a.status === "success").length;
  return Math.round((done / activities.length) * 100);
};

const headerPadding = (variant: AiAgentActivityVariant, compact: boolean) =>
  variant === "ghost" ? "px-1 py-1.5" : compact ? "px-3.5 py-2.5" : "px-4 py-3";

const ActivityHeaderLeft = ({
  title,
  agentName,
  settled,
  completedCount,
}: {
  title?: AiAgentActivityHeaderProps["title"];
  agentName?: string;
  settled: boolean;
  completedCount: number;
}) => {
  const ctx = useAiAgentActivity();
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <ActivityHeaderTitle
        title={title ?? ctx.labels.defaultTitle}
        collapsible={ctx.collapsible}
        collapsed={ctx.collapsed}
        onToggle={ctx.toggleCollapsed}
      />
      {agentName && (
        <span className="truncate font-mono text-[11px] text-muted-foreground">{agentName}</span>
      )}
      {settled && (
        <ActivityHeaderStatus
          isRunning={ctx.isRunning}
          completedCount={completedCount}
          total={ctx.activities.length}
          labels={ctx.labels}
        />
      )}
    </div>
  );
};

export const AiAgentActivityHeader = ({
  title,
  agentName,
  showControls = true,
  className,
  ...rest
}: AiAgentActivityHeaderProps) => {
  const ctx = useAiAgentActivity();
  const completedCount = ctx.activities.filter((a) => a.status === "success").length;
  const settled = ctx.dataStatus === "success";
  const showDivider = ctx.variant !== "ghost" && !ctx.collapsed;
  const showExpandCollapse = settled && showControls && !ctx.collapsed;

  return (
    <div
      {...rest}
      data-slot="ai-agent-activity-header"
      className={cn(
        "relative flex flex-wrap items-center justify-between gap-2 select-none",
        showDivider && "border-b border-solid border-border/75 bg-muted/25",
        headerPadding(ctx.variant, ctx.compact),
        className,
      )}
    >
      <ActivityHeaderLeft
        title={title}
        agentName={agentName}
        settled={settled}
        completedCount={completedCount}
      />
      {(showExpandCollapse || ctx.onRefresh) && (
        <ActivityHeaderControls
          showExpandCollapse={showExpandCollapse}
          onExpandAll={ctx.expandAll}
          onCollapseAll={ctx.collapseAll}
          onRefresh={ctx.onRefresh}
          refreshing={ctx.dataStatus === "loading"}
          labels={ctx.labels}
        />
      )}
      <ActivityHeaderProgressLine
        visible={settled && showDivider}
        pct={calcCompletionPct(ctx.activities)}
      />
    </div>
  );
};

const ItemContentShell = ({
  activity,
  hasDetails,
  expanded,
  showTypeBadge,
  labels,
  formatValue,
  onToggle,
}: {
  activity: AiAgentActivityItemData;
  hasDetails: boolean;
  expanded: boolean;
  showTypeBadge: boolean;
  labels: AiAgentActivityLabels;
  formatValue: (value: number) => string;
  onToggle: () => void;
}) => {
  const row = (
    <ActivityItemTitleRow
      activity={activity}
      hasDetails={hasDetails}
      expanded={expanded}
      showTypeBadge={showTypeBadge}
      labels={labels}
      formatValue={formatValue}
    />
  );
  if (!hasDetails) return <div>{row}</div>;
  return (
    <button
      type="button"
      aria-expanded={expanded}
      onClick={onToggle}
      className={cn(
        "-mx-2 flex w-[calc(100%+1rem)] cursor-pointer flex-col rounded-xl border border-solid border-transparent bg-transparent px-2 py-1.5 text-left font-sans transition-colors hover:bg-muted/45 hover:text-foreground",
        ACTIVITY_FOCUS_RING,
      )}
    >
      {row}
    </button>
  );
};

export const AiAgentActivityItem = ({
  activity,
  isLast = false,
  className,
  ...rest
}: AiAgentActivityItemProps) => {
  const { expandedIds, toggleExpand, compact, showTypeBadge, labels, formatValue } =
    useAiAgentActivity();
  const expanded = expandedIds.has(activity.id);
  const hasDetails = Boolean(activity.details || activity.metadata);
  const reduced = useReducedMotion();

  return (
    <div {...rest} data-slot="ai-agent-activity-item" className={cn("flex gap-3", className)}>
      <div className="flex w-5 shrink-0 flex-col items-center">
        <span
          className={cn(
            "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full",
            ACTIVITY_STATUS_CIRCLE[activity.status],
          )}
        >
          <ActivityStatusGlyph status={activity.status} />
        </span>
        {!isLast && <span aria-hidden="true" className="my-1 w-px flex-1 bg-border/80" />}
      </div>
      <div className={cn("min-w-0 flex-1", !isLast && (compact ? "pb-3" : "pb-4"))}>
        <ItemContentShell
          activity={activity}
          hasDetails={hasDetails}
          expanded={expanded}
          showTypeBadge={showTypeBadge}
          labels={labels}
          formatValue={formatValue}
          onToggle={() => toggleExpand(activity)}
        />
        <ActivityDetailsDrawer
          open={expanded}
          details={activity.details}
          metadata={activity.metadata}
          reduced={reduced}
          labels={labels}
        />
      </div>
    </div>
  );
};

export const AiAgentActivityTimeline = ({ className, ...rest }: AiAgentActivityTimelineProps) => {
  const { activities, dataStatus, statusProps, variant, compact, collapsed, labels } =
    useAiAgentActivity();
  const reduced = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {!collapsed && (
        <motion.div
          key="activity-timeline"
          initial={reduced ? false : { opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
          transition={reduced ? { duration: 0 } : ACTIVITY_COLLAPSE_TRANSITION}
          className="overflow-hidden"
        >
          <DataState
            status={dataStatus}
            error={statusProps.error}
            onRetry={statusProps.onRetry}
            loadingState={statusProps.loadingState}
            emptyState={statusProps.emptyState}
            errorState={statusProps.errorState}
            labels={labels}
            skeletonRows={3}
          >
            <div
              {...rest}
              data-slot="ai-agent-activity-timeline"
              className={cn(
                "flex flex-col",
                variant === "ghost" ? "px-1 pt-2 pb-1" : compact ? "px-3.5 py-3" : "px-4 py-3.5",
                className,
              )}
            >
              {activities.map((item, idx) => (
                <AiAgentActivityItem
                  key={item.id}
                  activity={item}
                  isLast={idx === activities.length - 1}
                />
              ))}
            </div>
          </DataState>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export function AiAgentActivity<TSource = AiAgentActivityData>(
  props: AiAgentActivityProps<TSource>,
) {
  const value = useActivityController(props);

  return (
    <ActivityCtx.Provider value={value}>
      <div
        {...nativeActivityDivProps(props)}
        aria-busy={value.dataStatus === "loading" || undefined}
        data-slot="ai-agent-activity"
        data-variant={value.variant}
        data-status={value.dataStatus}
        className={cn(
          "w-full overflow-hidden font-sans text-card-foreground",
          ACTIVITY_SHELL_VARIANT[value.variant],
          props.className,
        )}
      >
        {props.children ?? (
          <>
            <AiAgentActivityHeader title={props.title} agentName={props.agentName} />
            <AiAgentActivityTimeline />
          </>
        )}
      </div>
    </ActivityCtx.Provider>
  );
}
