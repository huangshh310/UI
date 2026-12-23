// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentHqScreen：全局智能体指挥中心实时看板。
 * 三栏联动矩阵依次呈现运行中智能体卡片、关联项目与近期产出及待签批交付；
 * 悬停或键盘聚焦智能体卡片时联动高亮跨列关联路径，点击打开右侧详情抽屉查看日志并支持直接签批交付。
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
  Activity,
  ArrowRight,
  Bot,
  CheckCircle2,
  FileCheck2,
  FolderKanban,
  GitBranch,
  Link2,
  Search,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  X,
} from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";

export const agentHqRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[760px] min-h-[620px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-0 bg-card",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentHqAgentStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      status: {
        running: "bg-info/12 text-info",
        idle: "bg-secondary text-muted-foreground",
        needs_review: "bg-warning/15 text-warning",
        paused: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { status: "running" },
  },
);

export const agentHqDeliverableStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      status: {
        pending_sign_off: "bg-warning/15 text-warning",
        signed_off: "bg-success/12 text-success",
        published: "bg-info/12 text-info",
        draft: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { status: "draft" },
  },
);

export const agentHqAgentCardVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col gap-2 rounded-xl border-0 p-3 text-left transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      linkState: {
        neutral:
          "bg-card shadow-[0_0_0_0.5px_var(--ui-border)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_1px_3px_rgba(0,0,0,0.04)]",
        active: "bg-card shadow-[0_0_0_1px_var(--ui-signal),0_2px_6px_rgba(0,0,0,0.04)]",
        dimmed: "bg-card/80 opacity-55 shadow-[0_0_0_0.5px_var(--ui-border)] hover:opacity-100",
      },
    },
    defaultVariants: { linkState: "neutral" },
  },
);

export const agentHqMatrixNodeVariants = cva(
  "box-border flex flex-col gap-2 rounded-xl border-0 p-3 transition-all duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      linkState: {
        neutral: "bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
        linked: "bg-card shadow-[0_0_0_1px_var(--ui-signal),0_2px_6px_rgba(0,0,0,0.04)]",
        dimmed: "bg-card/80 opacity-55 shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { linkState: "neutral" },
  },
);

export const agentHqLogLevelBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase leading-none",
  {
    variants: {
      level: {
        info: "bg-info/12 text-info",
        warn: "bg-warning/15 text-warning",
        success: "bg-success/12 text-success",
      },
    },
    defaultVariants: { level: "info" },
  },
);

export const agentHqMetricCardVariants = cva(
  "box-border flex items-center justify-between gap-3 rounded-xl border-0 bg-card px-3.5 py-2.5 shadow-[0_0_0_0.5px_var(--ui-border)]",
  {
    variants: {
      tone: {
        primary: "text-foreground",
        neutral: "text-foreground",
        warning: "text-foreground",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export const agentHqMetricChipVariants = agentHqMetricCardVariants;

export const hqPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const hqSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const hqScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
/** 运行中智能体的实时状态 */
export type AgentHqAgentStatus = "running" | "idle" | "needs_review" | "paused";

/** 交付产物签批与发布状态 */
export type AgentHqDeliverableStatus = "pending_sign_off" | "signed_off" | "published" | "draft";

/** 智能体运行日志等级 */
export type AgentHqLogLevel = "info" | "warn" | "success";

/** 单条运行日志记录 */
export interface AgentHqLogEntry {
  id: string;
  timestamp: string;
  level: AgentHqLogLevel;
  message: string;
}

/** 指挥中心中的智能体卡片数据 */
export interface AgentHqAgent {
  id: string;
  name: string;
  role: string;
  status: AgentHqAgentStatus;
  currentActivity: string;
  projectIds: readonly string[];
  deliverableIds: readonly string[];
  activeRunsCount?: number;
  updatedAtLabel?: string;
  outputsSummary?: string;
  logs: readonly AgentHqLogEntry[];
}

/** 指挥中心关联项目条目 */
export interface AgentHqProject {
  id: string;
  name: string;
  summary: string;
  stage: string;
  agentIds: readonly string[];
  deliverableIds: readonly string[];
  progressPercent?: number;
  updatedAtLabel?: string;
}

/** 近期产出与待签批交付项 */
export interface AgentHqDeliverable {
  id: string;
  title: string;
  summary: string;
  typeLabel: string;
  agentId: string;
  projectId: string;
  status: AgentHqDeliverableStatus;
  createdAtLabel: string;
  previewSnippet?: string;
}

/** AgentHqScreen 数据模型 */
export interface AgentHqScreenData {
  title: string;
  subtitle?: string;
  agents: readonly AgentHqAgent[];
  projects: readonly AgentHqProject[];
  deliverables: readonly AgentHqDeliverable[];
}

/** 组件内部全部可见文案与无障碍标签 */
export interface AgentHqScreenLabels extends DataStateLabels {
  defaultTitle: string;
  agentsColumnHeading: string;
  projectsColumnHeading: string;
  deliverablesColumnHeading: string;
  agentsRegionLabel: string;
  projectsRegionLabel: string;
  deliverablesRegionLabel: string;
  runningMetricLabel: string;
  projectsMetricLabel: string;
  pendingSignOffMetricLabel: string;
  linkageIdleHint: string;
  linkageActiveSummary: (
    agentName: string,
    projectCount: string,
    deliverableCount: string,
  ) => string;
  linkedPathBadge: string;
  activeRunsSummary: (count: string) => string;
  linkedCountsSummary: (projects: string, deliverables: string) => string;
  statusRunning: string;
  statusIdle: string;
  statusNeedsReview: string;
  statusPaused: string;
  deliverablePending: string;
  deliverableSignedOff: string;
  deliverablePublished: string;
  deliverableDraft: string;
  signOffAction: string;
  signedOffLabel: string;
  inspectAgentHint: string;
  drawerTitle: string;
  closeDrawerLabel: string;
  drawerActivityHeading: string;
  drawerOutputsHeading: string;
  drawerLogsHeading: string;
  drawerLinkedProjectsHeading: string;
  drawerEmptyLogs: string;
  drawerEmptyOutputs: string;
  emptyColumnHint: string;
  logLevelInfo: string;
  logLevelWarn: string;
  logLevelSuccess: string;
}

export interface AgentHqScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控当前打开详情抽屉的智能体 ID */
  selectedAgentId?: string | null;
  /** 非受控初始打开详情抽屉的智能体 ID */
  defaultSelectedAgentId?: string | null;
  /** 选中智能体卡片查看详情抽屉时触发 */
  onSelectAgent?: (agent: AgentHqAgent) => void;
  /** 打开或关闭智能体详情抽屉时触发 */
  onSelectedAgentIdChange?: (agentId: string | null) => void;
  /** 受控当前联动高亮的智能体 ID */
  highlightedAgentId?: string | null;
  /** 非受控初始联动高亮的智能体 ID */
  defaultHighlightedAgentId?: string | null;
  /** 悬停或聚焦切换联动高亮智能体时触发 */
  onHighlightAgentChange?: (agentId: string | null) => void;
  /** 受控已签批的交付项 ID 列表 */
  signedOffIds?: readonly string[];
  /** 非受控初始已签批的交付项 ID 列表 */
  defaultSignedOffIds?: readonly string[];
  /** 直接签批待确认交付项时触发 */
  onSignOff?: (deliverable: AgentHqDeliverable) => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentHqScreenLabels>;
}

export type AgentHqScreenProps<TSource = AgentHqScreenData> = AgentHqScreenBaseProps &
  DataSourceProps<AgentHqScreenData, TSource>;
interface HqLinkageSnapshot {
  activeAgent: AgentHqAgent | null;
  linkedProjectIds: ReadonlySet<string>;
  linkedDeliverableIds: ReadonlySet<string>;
}

export const DEFAULT_AGENT_HQ_LABELS: AgentHqScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "智能体指挥中心",
  agentsColumnHeading: "运行中智能体",
  projectsColumnHeading: "关联项目",
  deliverablesColumnHeading: "近期产出与待签批交付",
  agentsRegionLabel: "运行中智能体列表",
  projectsRegionLabel: "关联项目矩阵",
  deliverablesRegionLabel: "近期产出与待签批交付列表",
  runningMetricLabel: "运行中智能体",
  projectsMetricLabel: "活跃项目",
  pendingSignOffMetricLabel: "待你签批",
  linkageIdleHint: "悬停或聚焦任意智能体卡片，查看其跨项目与交付产出的联动路径。",
  linkageActiveSummary: (agentName, projectCount, deliverableCount) =>
    `联动路径：${agentName} → ${projectCount} 个关联项目 → ${deliverableCount} 项产出`,
  linkedPathBadge: "已联动",
  activeRunsSummary: (count) => `${count} 项并发`,
  linkedCountsSummary: (projects, deliverables) => `${projects} 项目 · ${deliverables} 产出`,
  statusRunning: "运行中",
  statusIdle: "待命",
  statusNeedsReview: "待签批",
  statusPaused: "已暂停",
  deliverablePending: "等待签批",
  deliverableSignedOff: "已签批",
  deliverablePublished: "已发布",
  deliverableDraft: "草稿",
  signOffAction: "签批确认",
  signedOffLabel: "已签批确认",
  inspectAgentHint: "查看运行日志",
  drawerTitle: "智能体运行详情",
  closeDrawerLabel: "关闭智能体详情抽屉",
  drawerActivityHeading: "当前执行动态",
  drawerOutputsHeading: "关联产出与签批",
  drawerLogsHeading: "实时运行日志",
  drawerLinkedProjectsHeading: "关联项目",
  drawerEmptyLogs: "暂无运行日志记录。",
  drawerEmptyOutputs: "该智能体当前暂无产出记录。",
  emptyColumnHint: "暂无条目",
  logLevelInfo: "信息",
  logLevelWarn: "告警",
  logLevelSuccess: "完成",
};

const formatHqNumber = (value: number, formatter?: (v: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const isAgentHqDataEmpty = (data?: AgentHqScreenData): boolean => {
  if (!data) return true;
  return data.agents.length === 0 && data.projects.length === 0 && data.deliverables.length === 0;
};

const resolveEffectiveDeliverableStatus = (
  deliverable: AgentHqDeliverable,
  signedOffIds: readonly string[],
): AgentHqDeliverableStatus =>
  deliverable.status === "pending_sign_off" && signedOffIds.includes(deliverable.id)
    ? "signed_off"
    : deliverable.status;

const getHqAgentStatusLabel = (status: AgentHqAgentStatus, labels: AgentHqScreenLabels): string => {
  const map: Record<AgentHqAgentStatus, string> = {
    running: labels.statusRunning,
    idle: labels.statusIdle,
    needs_review: labels.statusNeedsReview,
    paused: labels.statusPaused,
  };
  return map[status];
};

const getHqDeliverableStatusLabel = (
  status: AgentHqDeliverableStatus,
  labels: AgentHqScreenLabels,
): string => {
  const map: Record<AgentHqDeliverableStatus, string> = {
    pending_sign_off: labels.deliverablePending,
    signed_off: labels.deliverableSignedOff,
    published: labels.deliverablePublished,
    draft: labels.deliverableDraft,
  };
  return map[status];
};

const getHqLogLevelLabel = (level: AgentHqLogLevel, labels: AgentHqScreenLabels): string => {
  const map: Record<AgentHqLogLevel, string> = {
    info: labels.logLevelInfo,
    warn: labels.logLevelWarn,
    success: labels.logLevelSuccess,
  };
  return map[level];
};

const computeHqLinkage = (
  data: AgentHqScreenData,
  activeAgentId: string | null,
): HqLinkageSnapshot => {
  const activeAgent = activeAgentId
    ? (data.agents.find((item) => item.id === activeAgentId) ?? null)
    : null;
  if (!activeAgent) {
    return { activeAgent: null, linkedProjectIds: new Set(), linkedDeliverableIds: new Set() };
  }
  const linkedProjectIds = new Set<string>(activeAgent.projectIds);
  for (const project of data.projects) {
    if (project.agentIds.includes(activeAgent.id)) linkedProjectIds.add(project.id);
  }
  const linkedDeliverableIds = new Set<string>(activeAgent.deliverableIds);
  for (const item of data.deliverables) {
    if (item.agentId === activeAgent.id) linkedDeliverableIds.add(item.id);
  }
  return { activeAgent, linkedProjectIds, linkedDeliverableIds };
};

const computeHqOverviewMetrics = (data: AgentHqScreenData, signedOffIds: readonly string[]) => {
  let runningAgents = 0;
  for (const agent of data.agents) {
    if (agent.status === "running" || agent.status === "needs_review") runningAgents += 1;
  }
  let pendingSignOffs = 0;
  for (const item of data.deliverables) {
    if (resolveEffectiveDeliverableStatus(item, signedOffIds) === "pending_sign_off") {
      pendingSignOffs += 1;
    }
  }
  return {
    runningAgents,
    totalAgents: data.agents.length,
    projectCount: data.projects.length,
    pendingSignOffs,
  };
};

const sortHqDeliverables = (
  deliverables: readonly AgentHqDeliverable[],
  signedOffIds: readonly string[],
): readonly AgentHqDeliverable[] => {
  const rank = (item: AgentHqDeliverable): number => {
    const status = resolveEffectiveDeliverableStatus(item, signedOffIds);
    if (status === "pending_sign_off") return 0;
    if (status === "signed_off") return 1;
    if (status === "published") return 2;
    return 3;
  };
  const sorted = [...deliverables];
  sorted.sort((a, b) => rank(a) - rank(b));
  return sorted;
};

const collectAgentProjects = (
  agent: AgentHqAgent,
  projects: readonly AgentHqProject[],
): readonly AgentHqProject[] =>
  projects.filter(
    (project) => agent.projectIds.includes(project.id) || project.agentIds.includes(agent.id),
  );

const collectAgentDeliverables = (
  agent: AgentHqAgent,
  deliverables: readonly AgentHqDeliverable[],
): readonly AgentHqDeliverable[] =>
  deliverables.filter(
    (item) => item.agentId === agent.id || agent.deliverableIds.includes(item.id),
  );

const useHqControlledState = <T,>(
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

const stripAgentHqProps = (
  props: AgentHqScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    selectedAgentId: _sai,
    defaultSelectedAgentId: _dsai,
    onSelectAgent: _osa,
    onSelectedAgentIdChange: _osaic,
    highlightedAgentId: _hai,
    defaultHighlightedAgentId: _dhai,
    onHighlightAgentChange: _ohac,
    signedOffIds: _soi,
    defaultSignedOffIds: _dsoi,
    onSignOff: _oso,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface HqHeaderBarProps {
  title: string;
  subtitle?: string;
  runningAgents: number;
  projectCount: number;
  pendingSignOffs: number;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  linkage: HqLinkageSnapshot;
  labels: AgentHqScreenLabels;
  formatValue?: (value: number) => string;
}

const SPARKLINE_PATHS: Readonly<Record<"primary" | "neutral" | "warning", string>> = {
  primary: "M1 16 L10 13 L19 14 L28 8 L37 10 L46 4 L55 6 L63 2",
  neutral: "M1 14 L11 12 L21 12 L31 9 L41 11 L51 7 L63 8",
  warning: "M1 11 L11 15 L21 9 L31 12 L41 6 L51 9 L63 4",
};

const SPARKLINE_STROKE: Readonly<Record<"primary" | "neutral" | "warning", string>> = {
  primary: "stroke-signal",
  neutral: "stroke-muted-foreground",
  warning: "stroke-warning",
};

const HqMetricCard = ({
  icon,
  label,
  value,
  tone,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  tone: "primary" | "neutral" | "warning";
}) => (
  <div className={agentHqMetricCardVariants({ tone })}>
    <div className="min-w-0">
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
        {icon}
        <span className="truncate">{label}</span>
      </div>
      <div className="mt-1 font-mono text-lg font-semibold tracking-tight text-foreground tabular-nums">
        {value}
      </div>
    </div>
    <svg
      width="64"
      height="20"
      viewBox="0 0 64 20"
      fill="none"
      aria-hidden="true"
      className="shrink-0 overflow-visible"
    >
      <path
        d={SPARKLINE_PATHS[tone]}
        className={SPARKLINE_STROKE[tone]}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </div>
);

const HqFilterSearchField = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) => (
  <div className="box-border flex h-7 w-full max-w-[240px] shrink-0 items-center gap-1.5 rounded-md bg-card px-2 shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring)]">
    <Search className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
    <input
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder="筛选智能体、项目或产出..."
      aria-label="筛选智能体、项目或产出"
      className="box-border min-w-0 flex-1 border-0 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
    />
    {value.length > 0 && (
      <button
        type="button"
        aria-label="清空筛选"
        onClick={() => onChange("")}
        className="box-border inline-flex size-4 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <X className="size-3" aria-hidden="true" />
      </button>
    )}
  </div>
);

const HqLinkageFilterBar = ({
  linkage,
  labels,
  formatValue,
  searchQuery,
  onSearchQueryChange,
}: {
  linkage: HqLinkageSnapshot;
  labels: AgentHqScreenLabels;
  formatValue?: (value: number) => string;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
}) => {
  const active = linkage.activeAgent;
  return (
    <div
      data-slot="agent-hq-linkage-bar"
      data-active-agent={active ? active.id : undefined}
      className="flex min-h-9 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5 text-xs"
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <GitBranch
          className={
            active ? "size-3.5 shrink-0 text-info" : "size-3.5 shrink-0 text-muted-foreground"
          }
          aria-hidden="true"
        />
        {active ? (
          <span className="truncate font-medium text-info">
            {labels.linkageActiveSummary(
              active.name,
              formatHqNumber(linkage.linkedProjectIds.size, formatValue),
              formatHqNumber(linkage.linkedDeliverableIds.size, formatValue),
            )}
          </span>
        ) : (
          <span className="truncate text-muted-foreground">{labels.linkageIdleHint}</span>
        )}
      </div>
      <HqFilterSearchField value={searchQuery} onChange={onSearchQueryChange} />
    </div>
  );
};

const HqMetricsGrid = (props: HqHeaderBarProps) => (
  <div className="border-b border-border/60 bg-card px-4 py-2.5">
    <div className="grid grid-cols-1 gap-2.5 @[520px]:grid-cols-3">
      <HqMetricCard
        icon={<Activity className="size-3.5 shrink-0 text-info" aria-hidden="true" />}
        label={props.labels.runningMetricLabel}
        value={formatHqNumber(props.runningAgents, props.formatValue)}
        tone="primary"
      />
      <HqMetricCard
        icon={
          <FolderKanban className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        }
        label={props.labels.projectsMetricLabel}
        value={formatHqNumber(props.projectCount, props.formatValue)}
        tone="neutral"
      />
      <HqMetricCard
        icon={
          <ShieldAlert
            className={
              props.pendingSignOffs > 0
                ? "size-3.5 shrink-0 text-warning"
                : "size-3.5 shrink-0 text-muted-foreground"
            }
            aria-hidden="true"
          />
        }
        label={props.labels.pendingSignOffMetricLabel}
        value={formatHqNumber(props.pendingSignOffs, props.formatValue)}
        tone={props.pendingSignOffs > 0 ? "warning" : "neutral"}
      />
    </div>
  </div>
);

const HqHeaderBar = (props: HqHeaderBarProps) => (
  <header data-slot="agent-hq-header" className="shrink-0 bg-card">
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <div className="flex min-w-0 items-baseline gap-2.5">
        <h2 className="m-0 truncate text-[13px] font-semibold tracking-[-0.01em] text-foreground">
          {props.title || props.labels.defaultTitle}
        </h2>
        {props.subtitle && (
          <p className="m-0 truncate text-xs text-muted-foreground">{props.subtitle}</p>
        )}
      </div>
      {props.pendingSignOffs > 0 && (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-[5px] bg-warning/15 px-1.5 py-0.5 font-mono text-[11px] font-medium text-warning tabular-nums">
          {props.labels.pendingSignOffMetricLabel}{" "}
          {formatHqNumber(props.pendingSignOffs, props.formatValue)}
        </span>
      )}
    </div>
    <HqMetricsGrid {...props} />
    <HqLinkageFilterBar
      linkage={props.linkage}
      labels={props.labels}
      formatValue={props.formatValue}
      searchQuery={props.searchQuery}
      onSearchQueryChange={props.onSearchQueryChange}
    />
  </header>
);
interface HqAgentsColumnProps {
  regionLabel: string;
  agents: readonly AgentHqAgent[];
  selectedAgentId: string | null;
  linkage: HqLinkageSnapshot;
  labels: AgentHqScreenLabels;
  formatValue?: (value: number) => string;
  onHighlightAgent: (agentId: string | null) => void;
  onSelectAgent: (agent: AgentHqAgent) => void;
}

interface HqProjectsColumnProps {
  regionLabel: string;
  projects: readonly AgentHqProject[];
  agentNameById: ReadonlyMap<string, string>;
  linkage: HqLinkageSnapshot;
  labels: AgentHqScreenLabels;
  formatValue?: (value: number) => string;
}

const HqColumnHeading = ({ title, count }: { title: string; count: string }) => (
  <div className="flex shrink-0 items-center justify-between border-b border-border/50 bg-card/85 px-3.5 py-2 backdrop-blur-xs">
    <h2 className="m-0 text-xs font-semibold text-foreground">{title}</h2>
    <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
      {count}
    </span>
  </div>
);

const HqAgentCardHeader = ({
  agent,
  labels,
}: {
  agent: AgentHqAgent;
  labels: AgentHqScreenLabels;
}) => (
  <div className="flex items-start justify-between gap-2">
    <div className="flex min-w-0 items-center gap-2">
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground">
        <Bot className="size-3.5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <div className="truncate text-xs font-semibold text-foreground">{agent.name}</div>
        <div className="truncate text-[11px] text-muted-foreground">{agent.role}</div>
      </div>
    </div>
    <span className={agentHqAgentStatusBadgeVariants({ status: agent.status })}>
      {getHqAgentStatusLabel(agent.status, labels)}
    </span>
  </div>
);

interface HqAgentCardProps {
  agent: AgentHqAgent;
  selected: boolean;
  linkState: "neutral" | "active" | "dimmed";
  labels: AgentHqScreenLabels;
  formatValue?: (value: number) => string;
  onHighlight: (agentId: string | null) => void;
  onSelect: () => void;
}

const HqAgentCard = ({
  agent,
  selected,
  linkState,
  labels,
  formatValue,
  onHighlight,
  onSelect,
}: HqAgentCardProps) => (
  <button
    type="button"
    data-slot="agent-hq-agent-card"
    data-agent-id={agent.id}
    data-linked={linkState === "active" ? "true" : "false"}
    data-dimmed={linkState === "dimmed" ? "true" : "false"}
    aria-pressed={selected}
    onMouseEnter={() => onHighlight(agent.id)}
    onMouseLeave={() => onHighlight(null)}
    onFocus={() => onHighlight(agent.id)}
    onBlur={() => onHighlight(null)}
    onClick={onSelect}
    className={cn(
      agentHqAgentCardVariants({ linkState }),
      linkState === "neutral" &&
        agent.status === "needs_review" &&
        "shadow-[0_0_0_0.5px_var(--ui-border),inset_2px_0_0_var(--ui-warning)]",
    )}
  >
    <HqAgentCardHeader agent={agent} labels={labels} />
    <p className="m-0 text-xs leading-relaxed text-foreground">{agent.currentActivity}</p>
    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
      <span className="font-mono tabular-nums">
        {labels.linkedCountsSummary(
          formatHqNumber(agent.projectIds.length, formatValue),
          formatHqNumber(agent.deliverableIds.length, formatValue),
        )}
      </span>
      <span className="inline-flex items-center gap-1 font-medium text-info">
        {labels.inspectAgentHint}
        <ArrowRight className="size-3" aria-hidden="true" />
      </span>
    </div>
  </button>
);

const HqAgentsColumn = (props: HqAgentsColumnProps) => {
  const activeId = props.linkage.activeAgent?.id ?? null;
  return (
    <section
      aria-label={props.regionLabel}
      data-slot="agent-hq-agents-column"
      className="flex min-h-0 flex-col border-b border-border/60 @[680px]:border-r @[680px]:border-b-0"
    >
      <HqColumnHeading
        title={props.labels.agentsColumnHeading}
        count={formatHqNumber(props.agents.length, props.formatValue)}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={hqScrollAreaClass}
      >
        <div className="flex flex-col gap-2.5 p-3">
          {props.agents.length === 0 ? (
            <p className="m-0 py-6 text-center text-xs text-muted-foreground">
              {props.labels.emptyColumnHint}
            </p>
          ) : (
            props.agents.map((agent) => {
              const linkState =
                activeId === null ? "neutral" : activeId === agent.id ? "active" : "dimmed";
              return (
                <HqAgentCard
                  key={agent.id}
                  agent={agent}
                  selected={props.selectedAgentId === agent.id}
                  linkState={linkState}
                  labels={props.labels}
                  formatValue={props.formatValue}
                  onHighlight={props.onHighlightAgent}
                  onSelect={() => props.onSelectAgent(agent)}
                />
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};

const HQ_ACTIVITY_SEGMENTS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100] as const;

const HqProjectProgressBar = ({ progressPercent }: { progressPercent?: number }) => {
  if (progressPercent === undefined) return null;
  const clamped = Math.min(100, Math.max(0, progressPercent));
  return (
    <div className="flex items-center gap-2">
      <div className="flex flex-1 items-center gap-0.5" aria-hidden="true">
        {HQ_ACTIVITY_SEGMENTS.map((step) => (
          <span
            key={step}
            className={
              clamped >= step - 5
                ? "h-1.5 flex-1 rounded-full bg-signal"
                : "h-1.5 flex-1 rounded-full bg-secondary"
            }
          />
        ))}
      </div>
      <span className="font-mono text-[11px] font-medium text-foreground tabular-nums">
        {Math.round(clamped)}%
      </span>
    </div>
  );
};

const HqProjectFooter = ({
  agentNames,
  updatedAtLabel,
}: {
  agentNames: readonly string[];
  updatedAtLabel?: string;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-1.5">
    <div className="flex flex-wrap items-center gap-1">
      {agentNames.map((name) => (
        <span
          key={name}
          className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
        >
          {name}
        </span>
      ))}
    </div>
    {updatedAtLabel && (
      <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
        {updatedAtLabel}
      </span>
    )}
  </div>
);

const HqProjectCard = ({
  project,
  agentNames,
  linkState,
  labels,
}: {
  project: AgentHqProject;
  agentNames: readonly string[];
  linkState: "neutral" | "linked" | "dimmed";
  labels: AgentHqScreenLabels;
}) => (
  <article
    data-slot="agent-hq-project-card"
    data-project-id={project.id}
    data-linked={linkState === "linked" ? "true" : "false"}
    data-dimmed={linkState === "dimmed" ? "true" : "false"}
    className={agentHqMatrixNodeVariants({ linkState })}
  >
    <div className="flex items-start justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <FolderKanban className="size-4 shrink-0 text-info" aria-hidden="true" />
        <h3 className="m-0 truncate text-xs font-semibold text-foreground">{project.name}</h3>
      </div>
      {linkState === "linked" ? (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-[5px] bg-info/12 px-1.5 py-0.5 text-[10px] font-medium text-info">
          <Link2 className="size-2.5" aria-hidden="true" />
          {labels.linkedPathBadge}
        </span>
      ) : (
        <span className="shrink-0 rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
          {project.stage}
        </span>
      )}
    </div>
    <p className="m-0 text-xs leading-relaxed text-muted-foreground">{project.summary}</p>
    <HqProjectProgressBar progressPercent={project.progressPercent} />
    <HqProjectFooter agentNames={agentNames} updatedAtLabel={project.updatedAtLabel} />
  </article>
);

const HqProjectsColumn = (props: HqProjectsColumnProps) => {
  const hasLink = props.linkage.activeAgent !== null;
  return (
    <section
      aria-label={props.regionLabel}
      data-slot="agent-hq-projects-column"
      className="flex min-h-0 flex-col border-b border-border/60 @[680px]:border-r @[680px]:border-b-0"
    >
      <HqColumnHeading
        title={props.labels.projectsColumnHeading}
        count={formatHqNumber(props.projects.length, props.formatValue)}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={hqScrollAreaClass}
      >
        <div className="flex flex-col gap-2.5 p-3">
          {props.projects.length === 0 ? (
            <p className="m-0 py-6 text-center text-xs text-muted-foreground">
              {props.labels.emptyColumnHint}
            </p>
          ) : (
            props.projects.map((project) => {
              const isLinked = props.linkage.linkedProjectIds.has(project.id);
              const linkState = !hasLink ? "neutral" : isLinked ? "linked" : "dimmed";
              const agentNames = project.agentIds
                .map((id) => props.agentNameById.get(id))
                .filter((name): name is string => Boolean(name));
              return (
                <HqProjectCard
                  key={project.id}
                  project={project}
                  agentNames={agentNames}
                  linkState={linkState}
                  labels={props.labels}
                />
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};
interface HqDeliverablesColumnProps {
  regionLabel: string;
  deliverables: readonly AgentHqDeliverable[];
  agentNameById: ReadonlyMap<string, string>;
  projectNameById: ReadonlyMap<string, string>;
  signedOffIds: readonly string[];
  linkage: HqLinkageSnapshot;
  labels: AgentHqScreenLabels;
  formatValue?: (value: number) => string;
  onSignOff: (deliverable: AgentHqDeliverable) => void;
}

const HqDeliverableMeta = ({
  typeLabel,
  agentName,
  projectName,
  isLinked,
  linkedBadge,
}: {
  typeLabel: string;
  agentName?: string;
  projectName?: string;
  isLinked: boolean;
  linkedBadge: string;
}) => (
  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
    <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
      {typeLabel}
    </span>
    {agentName && <span>{agentName}</span>}
    {projectName && <span>· {projectName}</span>}
    {isLinked && (
      <span className="inline-flex items-center gap-0.5 rounded-[5px] bg-info/12 px-1.5 py-0.5 text-[10px] font-medium text-info">
        <Link2 className="size-2.5" aria-hidden="true" />
        {linkedBadge}
      </span>
    )}
  </div>
);

const HqDeliverableFooter = ({
  createdAtLabel,
  effectiveStatus,
  labels,
  onSignOff,
}: {
  createdAtLabel: string;
  effectiveStatus: AgentHqDeliverableStatus;
  labels: AgentHqScreenLabels;
  onSignOff: () => void;
}) => (
  <div className="flex items-center justify-between gap-2 pt-0.5">
    <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
      {createdAtLabel}
    </span>
    {effectiveStatus === "pending_sign_off" ? (
      <button
        type="button"
        data-slot="agent-hq-signoff-btn"
        onClick={onSignOff}
        className={hqPrimaryButtonClass}
      >
        <ShieldCheck className="size-3.5" aria-hidden="true" />
        {labels.signOffAction}
      </button>
    ) : (
      effectiveStatus === "signed_off" && (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-success">
          <CheckCircle2 className="size-3.5" aria-hidden="true" />
          {labels.signedOffLabel}
        </span>
      )
    )}
  </div>
);

interface HqDeliverableCardProps {
  deliverable: AgentHqDeliverable;
  agentName?: string;
  projectName?: string;
  signedOffIds: readonly string[];
  linkState: "neutral" | "linked" | "dimmed";
  labels: AgentHqScreenLabels;
  onSignOff: () => void;
}

const HqDeliverableCard = (props: HqDeliverableCardProps) => {
  const { deliverable, linkState, labels } = props;
  const effectiveStatus = resolveEffectiveDeliverableStatus(deliverable, props.signedOffIds);
  return (
    <article
      data-slot="agent-hq-deliverable-card"
      data-deliverable-id={deliverable.id}
      data-linked={linkState === "linked" ? "true" : "false"}
      data-dimmed={linkState === "dimmed" ? "true" : "false"}
      className={cn(
        agentHqMatrixNodeVariants({ linkState }),
        linkState === "neutral" &&
          effectiveStatus === "pending_sign_off" &&
          "shadow-[0_0_0_0.5px_var(--ui-border),inset_2px_0_0_var(--ui-warning)]",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <FileCheck2 className="size-4 shrink-0 text-info" aria-hidden="true" />
          <h3 className="m-0 truncate text-xs font-semibold text-foreground">
            {deliverable.title}
          </h3>
        </div>
        <span className={agentHqDeliverableStatusBadgeVariants({ status: effectiveStatus })}>
          {getHqDeliverableStatusLabel(effectiveStatus, labels)}
        </span>
      </div>
      <p className="m-0 text-xs leading-relaxed text-muted-foreground">{deliverable.summary}</p>
      <HqDeliverableMeta
        typeLabel={deliverable.typeLabel}
        agentName={props.agentName}
        projectName={props.projectName}
        isLinked={linkState === "linked"}
        linkedBadge={labels.linkedPathBadge}
      />
      <HqDeliverableFooter
        createdAtLabel={deliverable.createdAtLabel}
        effectiveStatus={effectiveStatus}
        labels={labels}
        onSignOff={props.onSignOff}
      />
    </article>
  );
};

const HqDeliverablesColumn = (props: HqDeliverablesColumnProps) => {
  const hasLink = props.linkage.activeAgent !== null;
  return (
    <section
      aria-label={props.regionLabel}
      data-slot="agent-hq-deliverables-column"
      className="flex min-h-0 flex-col"
    >
      <div className="flex shrink-0 items-center justify-between border-b border-border/50 bg-card/85 px-3.5 py-2 backdrop-blur-xs">
        <h2 className="m-0 text-xs font-semibold text-foreground">
          {props.labels.deliverablesColumnHeading}
        </h2>
        <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
          {formatHqNumber(props.deliverables.length, props.formatValue)}
        </span>
      </div>
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={hqScrollAreaClass}
      >
        <div className="flex flex-col gap-2.5 p-3">
          {props.deliverables.length === 0 ? (
            <p className="m-0 py-6 text-center text-xs text-muted-foreground">
              {props.labels.emptyColumnHint}
            </p>
          ) : (
            props.deliverables.map((item) => {
              const isLinked = props.linkage.linkedDeliverableIds.has(item.id);
              const linkState = !hasLink ? "neutral" : isLinked ? "linked" : "dimmed";
              return (
                <HqDeliverableCard
                  key={item.id}
                  deliverable={item}
                  agentName={props.agentNameById.get(item.agentId)}
                  projectName={props.projectNameById.get(item.projectId)}
                  signedOffIds={props.signedOffIds}
                  linkState={linkState}
                  labels={props.labels}
                  onSignOff={() => props.onSignOff(item)}
                />
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};
interface HqAgentDrawerProps {
  agent: AgentHqAgent;
  projects: readonly AgentHqProject[];
  deliverables: readonly AgentHqDeliverable[];
  signedOffIds: readonly string[];
  labels: AgentHqScreenLabels;
  onSignOff: (deliverable: AgentHqDeliverable) => void;
  onClose: () => void;
}

const HqDrawerHeader = ({
  headingId,
  agent,
  labels,
  onClose,
}: {
  headingId: string;
  agent: AgentHqAgent;
  labels: AgentHqScreenLabels;
  onClose: () => void;
}) => (
  <div className="flex min-h-10 shrink-0 items-start justify-between gap-2 border-b border-border/60 bg-card px-4 py-2.5">
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-medium text-muted-foreground">{labels.drawerTitle}</span>
        <span className={agentHqAgentStatusBadgeVariants({ status: agent.status })}>
          {getHqAgentStatusLabel(agent.status, labels)}
        </span>
      </div>
      <h2 id={headingId} className="m-0 mt-1 text-sm font-semibold text-foreground">
        {agent.name}
      </h2>
      <p className="mt-0.5 mb-0 text-xs text-muted-foreground">{agent.role}</p>
    </div>
    <button
      type="button"
      aria-label={labels.closeDrawerLabel}
      onClick={onClose}
      className={hqSecondaryButtonClass}
    >
      <X className="size-3.5" aria-hidden="true" />
    </button>
  </div>
);

const HqDrawerLogsSection = ({
  logs,
  labels,
}: {
  logs: readonly AgentHqLogEntry[];
  labels: AgentHqScreenLabels;
}) => (
  <section className="flex flex-col gap-2">
    <h3 className="m-0 flex items-center gap-1.5 text-xs font-semibold text-foreground">
      <Terminal className="size-3.5 text-muted-foreground" aria-hidden="true" />
      {labels.drawerLogsHeading}
    </h3>
    {logs.length === 0 ? (
      <p className="m-0 py-2 text-xs text-muted-foreground">{labels.drawerEmptyLogs}</p>
    ) : (
      <ul className="m-0 flex list-none flex-col p-0">
        {logs.map((entry) => (
          <li
            key={entry.id}
            className="flex flex-col gap-1 border-b border-border/50 py-2 last:border-b-0"
          >
            <div className="flex items-center justify-between gap-2">
              <span className={agentHqLogLevelBadgeVariants({ level: entry.level })}>
                {getHqLogLevelLabel(entry.level, labels)}
              </span>
              <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                {entry.timestamp}
              </span>
            </div>
            <p className="m-0 text-xs leading-relaxed text-foreground">{entry.message}</p>
          </li>
        ))}
      </ul>
    )}
  </section>
);

const HqDrawerOutputCard = ({
  item,
  signedOffIds,
  labels,
  onSignOff,
}: {
  item: AgentHqDeliverable;
  signedOffIds: readonly string[];
  labels: AgentHqScreenLabels;
  onSignOff: () => void;
}) => {
  const status = resolveEffectiveDeliverableStatus(item, signedOffIds);
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-semibold text-foreground">{item.title}</span>
        <span className={agentHqDeliverableStatusBadgeVariants({ status })}>
          {getHqDeliverableStatusLabel(status, labels)}
        </span>
      </div>
      <p className="m-0 text-xs text-muted-foreground">{item.previewSnippet ?? item.summary}</p>
      {status === "pending_sign_off" ? (
        <div className="flex justify-end">
          <button type="button" onClick={onSignOff} className={hqPrimaryButtonClass}>
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            {labels.signOffAction}
          </button>
        </div>
      ) : (
        status === "signed_off" && (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-success">
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
            {labels.signedOffLabel}
          </span>
        )
      )}
    </div>
  );
};

const HqDrawerOutputsSection = ({
  deliverables,
  signedOffIds,
  labels,
  onSignOff,
}: {
  deliverables: readonly AgentHqDeliverable[];
  signedOffIds: readonly string[];
  labels: AgentHqScreenLabels;
  onSignOff: (deliverable: AgentHqDeliverable) => void;
}) => (
  <section className="flex flex-col gap-2">
    <h3 className="m-0 text-xs font-semibold text-foreground">{labels.drawerOutputsHeading}</h3>
    {deliverables.length === 0 ? (
      <p className="m-0 py-2 text-xs text-muted-foreground">{labels.drawerEmptyOutputs}</p>
    ) : (
      <div className="flex flex-col gap-2">
        {deliverables.map((item) => (
          <HqDrawerOutputCard
            key={item.id}
            item={item}
            signedOffIds={signedOffIds}
            labels={labels}
            onSignOff={() => onSignOff(item)}
          />
        ))}
      </div>
    )}
  </section>
);

const HqDrawerBody = (props: Omit<HqAgentDrawerProps, "onClose">) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={hqScrollAreaClass}
  >
    <div className="flex flex-col gap-4 p-4">
      <section className="flex flex-col gap-1.5 rounded-xl bg-secondary/35 p-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <h3 className="m-0 text-xs font-semibold text-foreground">
          {props.labels.drawerActivityHeading}
        </h3>
        <p className="m-0 text-xs leading-relaxed text-foreground">{props.agent.currentActivity}</p>
        {props.agent.outputsSummary && (
          <p className="m-0 text-[11px] text-muted-foreground">{props.agent.outputsSummary}</p>
        )}
      </section>
      {props.projects.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="m-0 flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <FolderKanban className="size-3.5 text-muted-foreground" aria-hidden="true" />
            {props.labels.drawerLinkedProjectsHeading}
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {props.projects.map((project) => (
              <span
                key={project.id}
                className="rounded-[5px] bg-card px-2 py-0.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
              >
                {project.name}
              </span>
            ))}
          </div>
        </section>
      )}
      <HqDrawerOutputsSection
        deliverables={props.deliverables}
        signedOffIds={props.signedOffIds}
        labels={props.labels}
        onSignOff={props.onSignOff}
      />
      <HqDrawerLogsSection logs={props.agent.logs} labels={props.labels} />
    </div>
  </div>
);

const HqAgentDrawer = (props: HqAgentDrawerProps) => {
  const headingId = useId();
  const { onClose } = props;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="absolute inset-0 z-(--ui-z-modal) flex justify-end bg-foreground/20">
      <button
        type="button"
        aria-hidden="true"
        tabIndex={-1}
        onClick={onClose}
        className="flex-1 cursor-default appearance-none border-0 bg-transparent p-0"
      />
      <dialog
        open
        aria-labelledby={headingId}
        data-slot="agent-hq-drawer"
        className="static m-0 box-border flex h-full w-full max-w-[400px] flex-col border-0 border-l border-border/60 bg-card p-0 text-foreground shadow-lg"
      >
        <HqDrawerHeader
          headingId={headingId}
          agent={props.agent}
          labels={props.labels}
          onClose={onClose}
        />
        <HqDrawerBody
          agent={props.agent}
          projects={props.projects}
          deliverables={props.deliverables}
          signedOffIds={props.signedOffIds}
          labels={props.labels}
          onSignOff={props.onSignOff}
        />
      </dialog>
    </div>
  );
};
const EMPTY_HQ_DATA: AgentHqScreenData = {
  title: "",
  agents: [],
  projects: [],
  deliverables: [],
};

const filterHqModel = (model: AgentHqScreenData, rawQuery: string): AgentHqScreenData => {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return model;
  return {
    ...model,
    agents: model.agents.filter((a) =>
      `${a.name} ${a.role} ${a.currentActivity}`.toLowerCase().includes(q),
    ),
    projects: model.projects.filter((p) =>
      `${p.name} ${p.summary} ${p.stage}`.toLowerCase().includes(q),
    ),
    deliverables: model.deliverables.filter((d) =>
      `${d.title} ${d.summary} ${d.typeLabel}`.toLowerCase().includes(q),
    ),
  };
};

const useHqSelections = <TSource,>(props: AgentHqScreenProps<TSource>) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAgentId, setSelectedAgentId] = useHqControlledState<string | null>(
    props.selectedAgentId,
    props.defaultSelectedAgentId ?? null,
    props.onSelectedAgentIdChange,
  );
  const [highlightedAgentId, setHighlightedAgentId] = useHqControlledState<string | null>(
    props.highlightedAgentId,
    props.defaultHighlightedAgentId ?? null,
    props.onHighlightAgentChange,
  );
  const [signedOffIds, setSignedOffIds] = useHqControlledState<readonly string[]>(
    props.signedOffIds,
    props.defaultSignedOffIds ?? [],
  );
  return {
    searchQuery,
    setSearchQuery,
    selectedAgentId,
    setSelectedAgentId,
    highlightedAgentId,
    setHighlightedAgentId,
    signedOffIds,
    setSignedOffIds,
  };
};

const useAgentHqState = <TSource,>(props: AgentHqScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentHqScreenData, TSource>(props);
  const model = adapted ?? EMPTY_HQ_DATA;
  const labels = useMemo(() => ({ ...DEFAULT_AGENT_HQ_LABELS, ...props.labels }), [props.labels]);
  const sel = useHqSelections(props);
  const filtered = useMemo(() => filterHqModel(model, sel.searchQuery), [model, sel.searchQuery]);
  const activeLinkAgentId = sel.highlightedAgentId ?? sel.selectedAgentId;
  const linkage = useMemo(
    () => computeHqLinkage(model, activeLinkAgentId),
    [model, activeLinkAgentId],
  );
  const metrics = useMemo(
    () => computeHqOverviewMetrics(model, sel.signedOffIds),
    [model, sel.signedOffIds],
  );
  const sortedDeliverables = useMemo(
    () => sortHqDeliverables(filtered.deliverables, sel.signedOffIds),
    [filtered.deliverables, sel.signedOffIds],
  );
  const selectedAgent = sel.selectedAgentId
    ? (model.agents.find((item) => item.id === sel.selectedAgentId) ?? null)
    : null;

  return {
    ...sel,
    model,
    filtered,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentHqDataEmpty(adapted)),
    selectedAgent,
    linkage,
    metrics,
    sortedDeliverables,
  };
};

type AgentHqState = ReturnType<typeof useAgentHqState>;

const HqMatrixGrid = ({
  uid,
  state,
  agentNameById,
  projectNameById,
  formatValue,
  onSelectAgent,
  onSignOff,
}: {
  uid: string;
  state: AgentHqState;
  agentNameById: ReadonlyMap<string, string>;
  projectNameById: ReadonlyMap<string, string>;
  formatValue?: (value: number) => string;
  onSelectAgent: (agent: AgentHqAgent) => void;
  onSignOff: (deliverable: AgentHqDeliverable) => void;
}) => (
  <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden bg-background bg-[radial-gradient(var(--ui-border)_1px,transparent_1px)] [background-size:16px_16px] @[680px]:grid-cols-3">
    <HqAgentsColumn
      regionLabel={`${state.labels.agentsRegionLabel} (${uid})`}
      agents={state.filtered.agents}
      selectedAgentId={state.selectedAgentId}
      linkage={state.linkage}
      labels={state.labels}
      formatValue={formatValue}
      onHighlightAgent={state.setHighlightedAgentId}
      onSelectAgent={onSelectAgent}
    />
    <HqProjectsColumn
      regionLabel={`${state.labels.projectsRegionLabel} (${uid})`}
      projects={state.filtered.projects}
      agentNameById={agentNameById}
      linkage={state.linkage}
      labels={state.labels}
      formatValue={formatValue}
    />
    <HqDeliverablesColumn
      regionLabel={`${state.labels.deliverablesRegionLabel} (${uid})`}
      deliverables={state.sortedDeliverables}
      agentNameById={agentNameById}
      projectNameById={projectNameById}
      signedOffIds={state.signedOffIds}
      linkage={state.linkage}
      labels={state.labels}
      formatValue={formatValue}
      onSignOff={onSignOff}
    />
  </div>
);

interface HqWorkspaceProps {
  uid: string;
  state: AgentHqState;
  formatValue?: (value: number) => string;
  onSelectAgent?: (agent: AgentHqAgent) => void;
  onSignOff?: (deliverable: AgentHqDeliverable) => void;
}

const HqWorkspaceDrawer = ({
  state,
  onSignOff,
}: {
  state: AgentHqState;
  onSignOff: (deliverable: AgentHqDeliverable) => void;
}) => {
  if (!state.selectedAgent) return null;
  return (
    <HqAgentDrawer
      agent={state.selectedAgent}
      projects={collectAgentProjects(state.selectedAgent, state.model.projects)}
      deliverables={collectAgentDeliverables(state.selectedAgent, state.model.deliverables)}
      signedOffIds={state.signedOffIds}
      labels={state.labels}
      onSignOff={onSignOff}
      onClose={() => state.setSelectedAgentId(null)}
    />
  );
};

const HqWorkspace = ({ uid, state, formatValue, onSelectAgent, onSignOff }: HqWorkspaceProps) => {
  const agentNameById = useMemo(
    () => new Map(state.model.agents.map((item) => [item.id, item.name])),
    [state.model.agents],
  );
  const projectNameById = useMemo(
    () => new Map(state.model.projects.map((item) => [item.id, item.name])),
    [state.model.projects],
  );
  const handleSelectAgent = (agent: AgentHqAgent) => {
    state.setSelectedAgentId(agent.id);
    onSelectAgent?.(agent);
  };
  const handleSignOff = (deliverable: AgentHqDeliverable) => {
    if (!state.signedOffIds.includes(deliverable.id)) {
      state.setSignedOffIds([...state.signedOffIds, deliverable.id]);
    }
    onSignOff?.(deliverable);
  };

  return (
    <>
      <HqHeaderBar
        title={state.model.title}
        subtitle={state.model.subtitle}
        runningAgents={state.metrics.runningAgents}
        projectCount={state.metrics.projectCount}
        pendingSignOffs={state.metrics.pendingSignOffs}
        searchQuery={state.searchQuery}
        onSearchQueryChange={state.setSearchQuery}
        linkage={state.linkage}
        labels={state.labels}
        formatValue={formatValue}
      />
      <HqMatrixGrid
        uid={uid}
        state={state}
        agentNameById={agentNameById}
        projectNameById={projectNameById}
        formatValue={formatValue}
        onSelectAgent={handleSelectAgent}
        onSignOff={handleSignOff}
      />
      <HqWorkspaceDrawer state={state} onSignOff={handleSignOff} />
    </>
  );
};

const wrapAgentHqShell = <TSource,>(
  props: AgentHqScreenProps<TSource>,
  domProps: Record<string, unknown>,
  content: ReactNode,
) =>
  props.shell ? (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {content}
    </AppShell>
  ) : (
    content
  );

export const AgentHqScreen = <TSource = AgentHqScreenData,>(props: AgentHqScreenProps<TSource>) => {
  const uid = useId();
  const state = useAgentHqState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentHqProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-hq-screen"
      data-in-shell={inShell ? "true" : "false"}
      className={cn(agentHqRootVariants({ inShell }), !inShell && props.className)}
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
        <HqWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onSelectAgent={props.onSelectAgent}
          onSignOff={props.onSignOff}
        />
      </DataState>
    </div>
  );

  return wrapAgentHqShell(props, domProps, screenNode);
};
