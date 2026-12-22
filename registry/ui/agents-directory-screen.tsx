// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentsDirectoryScreen：智能体团队目录与新建工作台。
 * 主区以沉静留白卡片网格呈现团队全部智能体与确定性 SVG 像素徽标，点击卡片在右侧抽屉查看
 * 近期运行记录与配置，点击「新建智能体」打开实时像素徽标预览的创建面板。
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
import { Activity, Clock, Plus, Search, SlidersHorizontal, Users, X } from "lucide-react";
import {
  type ComponentProps,
  type FormEvent,
  type ReactNode,
  useCallback,
  useId,
  useMemo,
  useState,
} from "react";

export const agentsDirectoryRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[800px] min-h-[660px] rounded-2xl border border-border shadow-xs",
        true: "h-full min-h-[660px]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentsDirectoryStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        active: "bg-success/12 text-success",
        idle: "bg-secondary text-muted-foreground",
        paused: "bg-warning/14 text-warning",
        degraded: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "active" },
  },
);

export const agentsDirectoryRunStatusVariants = cva(
  "inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        completed: "bg-success/12 text-success",
        running: "bg-info/12 text-info",
        failed: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "completed" },
  },
);

export const agentsDirectoryCardVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col justify-between gap-4 rounded-2xl border p-5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "border-border bg-card hover:bg-accent/40",
        true: "border-border bg-secondary/75 ring-1 ring-ring/45 ring-1 ring-ring",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentsDirectoryFilterChipVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        false: "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
        true: "border-info/30 bg-info/12 text-info",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentsDirectoryPrimaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentsDirectorySecondaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentsDirectoryIconButtonClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const agentsDirectoryInputClass =
  "box-border h-8 w-full rounded-lg border border-border bg-background px-2.5 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-ring/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const agentsDirectoryScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
/** 智能体运行状态 */
export type AgentDirectoryStatus = "active" | "idle" | "paused" | "degraded";

/** 智能体目录状态筛选值 */
export type AgentDirectoryStatusFilter = "all" | AgentDirectoryStatus;

/** 近期运行记录状态 */
export type AgentDirectoryRunStatus = "completed" | "running" | "failed";

/** 智能体单条近期运行记录 */
export interface AgentDirectoryRunRecord {
  id: string;
  taskTitle: string;
  status: AgentDirectoryRunStatus;
  durationLabel: string;
  timestamp: string;
}

/** 智能体运行配置快照 */
export interface AgentDirectoryConfig {
  temperature: number;
  maxTokens: number;
  timeoutSec: number;
  tools: readonly string[];
  systemPromptExcerpt?: string;
}

/** 团队目录中的单个智能体条目 */
export interface AgentDirectoryItem {
  id: string;
  name: string;
  role: string;
  description: string;
  status: AgentDirectoryStatus;
  model: string;
  owner?: string;
  successRate?: number;
  totalRuns: number;
  lastActiveAt: string;
  config: AgentDirectoryConfig;
  recentRuns: readonly AgentDirectoryRunRecord[];
}

/** 新建智能体提交载荷 */
export interface AgentDirectoryCreatePayload {
  name: string;
  role: string;
  description: string;
  model: string;
  tools: readonly string[];
  temperature: number;
}

/** AgentsDirectoryScreen 数据模型 */
export interface AgentsDirectoryData {
  title: string;
  subtitle?: string;
  teamName?: string;
  agents: readonly AgentDirectoryItem[];
  availableModels?: readonly string[];
  availableTools?: readonly string[];
}

/** 组件全部内部文案与无障碍标签 */
export interface AgentsDirectoryLabels extends DataStateLabels {
  gridRegionLabel: string;
  drawerRegionLabel: string;
  totalAgentsSummary: (count: string) => string;
  activeAgentsSummary: (count: string) => string;
  createButtonLabel: string;
  searchAriaLabel: string;
  searchPlaceholder: string;
  filterLegend: string;
  filterAll: string;
  statusActive: string;
  statusIdle: string;
  statusPaused: string;
  statusDegraded: string;
  runStatusCompleted: string;
  runStatusRunning: string;
  runStatusFailed: string;
  runsCountLabel: (count: string) => string;
  emptyFilterHint: string;
  drawerHeading: string;
  closeDrawerAriaLabel: string;
  successRateLabel: string;
  totalRunsLabel: string;
  lastActiveLabel: string;
  recentRunsHeading: string;
  emptyRunsHint: string;
  configHeading: string;
  modelLabel: string;
  temperatureLabel: string;
  maxTokensLabel: string;
  timeoutLabel: string;
  toolsLabel: string;
  promptExcerptLabel: string;
  createDialogTitle: string;
  createDialogDescription: string;
  createPreviewHeading: string;
  createPreviewEmptyName: string;
  createPreviewDefaultRole: string;
  createNameLabel: string;
  createNamePlaceholder: string;
  createNameError: string;
  createRoleLabel: string;
  createRolePlaceholder: string;
  createDescriptionLabel: string;
  createDescriptionPlaceholder: string;
  createModelLabel: string;
  createTemperatureLabel: string;
  createToolsLegend: string;
  cancelAction: string;
  submitCreateAction: string;
  justCreatedTime: string;
}

export interface AgentsDirectoryScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控当前选中的智能体 ID（控制右侧详情抽屉） */
  selectedAgentId?: string;
  /** 非受控初始选中的智能体 ID */
  defaultSelectedAgentId?: string;
  /** 点击任意智能体卡片选中时触发 */
  onSelectAgent?: (agentId: string) => void;
  /** 受控状态筛选值 */
  statusFilter?: AgentDirectoryStatusFilter;
  /** 非受控初始状态筛选值 */
  defaultStatusFilter?: AgentDirectoryStatusFilter;
  /** 切换状态筛选值时触发 */
  onStatusFilterChange?: (filter: AgentDirectoryStatusFilter) => void;
  /** 受控搜索词 */
  searchQuery?: string;
  /** 非受控初始搜索词 */
  defaultSearchQuery?: string;
  /** 搜索词变更时触发 */
  onSearchQueryChange?: (query: string) => void;
  /** 受控新建智能体面板开关状态 */
  createOpen?: boolean;
  /** 非受控新建面板默认打开状态 */
  defaultCreateOpen?: boolean;
  /** 新建面板开关状态变化时触发 */
  onCreateOpenChange?: (open: boolean) => void;
  /** 提交新建智能体表单时触发 */
  onCreateAgent?: (payload: AgentDirectoryCreatePayload) => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentsDirectoryLabels>;
}

export type AgentsDirectoryScreenProps<TSource = AgentsDirectoryData> =
  AgentsDirectoryScreenBaseProps & DataSourceProps<AgentsDirectoryData, TSource>;
const DIRECTORY_STATUS_ORDER: readonly AgentDirectoryStatus[] = [
  "active",
  "idle",
  "paused",
  "degraded",
];

const PIXEL_MARK_PALETTE: readonly string[] = [
  "var(--ui-primary)",
  "var(--ui-signal)",
  "var(--ui-success)",
  "var(--ui-warning)",
  "var(--ui-info)",
  "var(--ui-trail)",
];

export const DEFAULT_AGENTS_DIRECTORY_LABELS: AgentsDirectoryLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  gridRegionLabel: "团队智能体目录网格",
  drawerRegionLabel: "智能体详情与运行配置抽屉",
  totalAgentsSummary: (count) => `共 ${count} 个智能体`,
  activeAgentsSummary: (count) => `${count} 个运行中`,
  createButtonLabel: "新建智能体",
  searchAriaLabel: "搜索智能体名称或职责",
  searchPlaceholder: "按名称、职责或模型搜索…",
  filterLegend: "按运行状态筛选智能体",
  filterAll: "全部",
  statusActive: "运行中",
  statusIdle: "待命",
  statusPaused: "已暂停",
  statusDegraded: "异常降级",
  runStatusCompleted: "已完成",
  runStatusRunning: "运行中",
  runStatusFailed: "失败",
  runsCountLabel: (count) => `${count} 次运行`,
  emptyFilterHint: "当前筛选条件下未找到匹配的智能体",
  drawerHeading: "智能体详情与配置",
  closeDrawerAriaLabel: "关闭智能体详情抽屉",
  successRateLabel: "成功率",
  totalRunsLabel: "累计运行",
  lastActiveLabel: "最近活跃",
  recentRunsHeading: "近期运行记录",
  emptyRunsHint: "暂无近期运行记录",
  configHeading: "运行配置",
  modelLabel: "推理模型",
  temperatureLabel: "采样温度",
  maxTokensLabel: "上下文上限",
  timeoutLabel: "单步超时",
  toolsLabel: "挂载工具",
  promptExcerptLabel: "系统提示摘要",
  createDialogTitle: "新建团队智能体",
  createDialogDescription: "输入智能体名称将实时生成确定性 SVG 像素徽标并配置默认运行参数。",
  createPreviewHeading: "实时像素徽标预览",
  createPreviewEmptyName: "未命名智能体",
  createPreviewDefaultRole: "通用协作与编排",
  createNameLabel: "智能体名称",
  createNamePlaceholder: "例如：发布守护智能体",
  createNameError: "请输入智能体名称后再提交",
  createRoleLabel: "核心职责",
  createRolePlaceholder: "例如：灰度指标巡检与发布门禁复核",
  createDescriptionLabel: "职责描述",
  createDescriptionPlaceholder: "简述该智能体的工作范围、输入边界与协作方式…",
  createModelLabel: "默认推理模型",
  createTemperatureLabel: "采样温度",
  createToolsLegend: "选择默认挂载工具",
  cancelAction: "取消",
  submitCreateAction: "创建智能体",
  justCreatedTime: "刚刚",
};

interface AgentPixelCell {
  row: number;
  col: number;
  tone: "primary" | "accent" | "off";
}

interface AgentPixelMarkSpec {
  cells: readonly AgentPixelCell[];
  fillToken: string;
  accentToken: string;
  emptyToken: string;
  patternKey: string;
  seedHex: string;
}

const hashAgentName = (seed: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 2246822507);
  hash ^= hash >>> 13;
  return hash >>> 0;
};

const resolveCellTone = (
  bitOn: boolean,
  accentOn: boolean,
  isCenterAnchor: boolean,
): AgentPixelCell["tone"] => {
  if (!bitOn && !isCenterAnchor) return "off";
  return accentOn && !isCenterAnchor ? "accent" : "primary";
};

const buildPlaceholderPixelMark = (): AgentPixelMarkSpec => {
  const cells: AgentPixelCell[] = [];
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      cells.push({ row, col, tone: row === 2 || col === 2 ? "primary" : "off" });
    }
  }
  return {
    cells,
    fillToken: "var(--ui-muted-foreground)",
    accentToken: "var(--ui-foreground)",
    emptyToken: "var(--ui-muted)",
    patternKey: "0010000100111110010000100",
    seedHex: "PX-0000",
  };
};

const toneToChar = (tone: AgentPixelCell["tone"]): string => {
  if (tone === "off") return "0";
  return tone === "accent" ? "2" : "1";
};

const buildHashedPixelCells = (
  h1: number,
  h2: number,
): { cells: readonly AgentPixelCell[]; patternKey: string } => {
  const cells: AgentPixelCell[] = [];
  let patternKey = "";
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const mirrorCol = col <= 2 ? col : 4 - col;
      const bitIndex = row * 3 + mirrorCol;
      const bitOn = ((h1 >>> (bitIndex % 31)) & 1) === 1;
      const accentOn = ((h2 >>> ((bitIndex + 5) % 31)) & 3) === 0;
      const tone = resolveCellTone(bitOn, accentOn, row === 2 && col === 2);
      cells.push({ row, col, tone });
      patternKey += toneToChar(tone);
    }
  }
  return { cells, patternKey };
};

export const buildAgentPixelMark = (name: string): AgentPixelMarkSpec => {
  const normalized = name.trim().toLowerCase();
  if (!normalized) return buildPlaceholderPixelMark();

  const h1 = hashAgentName(normalized);
  const h2 = hashAgentName(`${normalized}#mark`);
  const fillToken = PIXEL_MARK_PALETTE[h1 % PIXEL_MARK_PALETTE.length] ?? "var(--ui-primary)";
  const { cells, patternKey } = buildHashedPixelCells(h1, h2);

  return {
    cells,
    fillToken,
    accentToken: "var(--ui-foreground)",
    emptyToken: "var(--ui-muted)",
    patternKey,
    seedHex: `PX-${(h1 & 0xffff).toString(16).toUpperCase().padStart(4, "0")}`,
  };
};

const formatDirectoryNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const isAgentsDirectoryDataEmpty = (data?: AgentsDirectoryData): boolean =>
  !data || data.agents.length === 0;

const getDirectoryStatusLabel = (
  status: AgentDirectoryStatus,
  labels: AgentsDirectoryLabels,
): string => {
  const map: Record<AgentDirectoryStatus, string> = {
    active: labels.statusActive,
    idle: labels.statusIdle,
    paused: labels.statusPaused,
    degraded: labels.statusDegraded,
  };
  return map[status];
};

const getDirectoryRunStatusLabel = (
  status: AgentDirectoryRunStatus,
  labels: AgentsDirectoryLabels,
): string => {
  const map: Record<AgentDirectoryRunStatus, string> = {
    completed: labels.runStatusCompleted,
    running: labels.runStatusRunning,
    failed: labels.runStatusFailed,
  };
  return map[status];
};

const filterDirectoryAgents = (
  agents: readonly AgentDirectoryItem[],
  statusFilter: AgentDirectoryStatusFilter,
  query: string,
): readonly AgentDirectoryItem[] => {
  const needle = query.trim().toLowerCase();
  return agents.filter((agent) => {
    if (statusFilter !== "all" && agent.status !== statusFilter) return false;
    if (!needle) return true;
    const haystack =
      `${agent.name} ${agent.role} ${agent.description} ${agent.model}`.toLowerCase();
    return haystack.includes(needle);
  });
};

const createDirectoryItemFromPayload = (
  payload: AgentDirectoryCreatePayload,
  index: number,
  labels: AgentsDirectoryLabels,
): AgentDirectoryItem => ({
  id: `agent-new-${index + 1}`,
  name: payload.name,
  role: payload.role || labels.createPreviewDefaultRole,
  description: payload.description || payload.role || labels.createPreviewDefaultRole,
  status: "active",
  model: payload.model,
  totalRuns: 0,
  lastActiveAt: labels.justCreatedTime,
  config: {
    temperature: payload.temperature,
    maxTokens: 16384,
    timeoutSec: 45,
    tools: payload.tools,
  },
  recentRuns: [],
});

const useDirectoryControlledState = <T,>(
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

const stripAgentsDirectoryProps = (
  props: AgentsDirectoryScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    statusFilter: _sf,
    defaultStatusFilter: _dsf,
    onStatusFilterChange: _osfc,
    searchQuery: _sq,
    defaultSearchQuery: _dsq,
    onSearchQueryChange: _osqc,
    createOpen: _co,
    defaultCreateOpen: _dco,
    onCreateOpenChange: _ococ,
    onCreateAgent: _oca,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface AgentPixelMarkProps {
  name: string;
  size?: number;
  slot?: string;
}

const AgentPixelMark = ({
  name,
  size = 36,
  slot = "agents-directory-pixel-mark",
}: AgentPixelMarkProps) => {
  const spec = buildAgentPixelMark(name);
  return (
    <svg
      aria-hidden="true"
      data-slot={slot}
      data-pixel-pattern={spec.patternKey}
      data-pixel-seed={spec.seedHex}
      width={size}
      height={size}
      viewBox="0 0 28 28"
      className="shrink-0"
    >
      {spec.cells.map((cell) => {
        const fill =
          cell.tone === "primary"
            ? spec.fillToken
            : cell.tone === "accent"
              ? spec.accentToken
              : spec.emptyToken;
        return (
          <rect
            key={`${cell.row}-${cell.col}`}
            x={2 + cell.col * 5}
            y={2 + cell.row * 5}
            width={4}
            height={4}
            rx={1}
            fill={fill}
            fillOpacity={cell.tone === "off" ? 0.35 : cell.tone === "accent" ? 0.72 : 1}
          />
        );
      })}
    </svg>
  );
};

interface DirectoryHeaderBarProps {
  title: string;
  subtitle?: string;
  teamName?: string;
  totalCount: number;
  activeCount: number;
  statusFilter: AgentDirectoryStatusFilter;
  searchQuery: string;
  labels: AgentsDirectoryLabels;
  formatValue?: (value: number) => string;
  onStatusFilterChange: (next: AgentDirectoryStatusFilter) => void;
  onSearchQueryChange: (query: string) => void;
  onOpenCreate: () => void;
}

const DirectoryHeaderActions = (
  props: Pick<
    DirectoryHeaderBarProps,
    "totalCount" | "activeCount" | "labels" | "formatValue" | "onOpenCreate"
  >,
) => (
  <div className="flex flex-wrap items-center gap-2">
    <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-foreground">
      {props.labels.totalAgentsSummary(formatDirectoryNumber(props.totalCount, props.formatValue))}
    </span>
    <span className="rounded-full bg-success/12 px-2.5 py-0.5 text-[11px] font-medium text-success">
      {props.labels.activeAgentsSummary(
        formatDirectoryNumber(props.activeCount, props.formatValue),
      )}
    </span>
    <button
      type="button"
      data-slot="agents-directory-create-trigger"
      onClick={props.onOpenCreate}
      className={agentsDirectoryPrimaryButtonClass}
    >
      <Plus className="size-3.5" aria-hidden="true" />
      <span>{props.labels.createButtonLabel}</span>
    </button>
  </div>
);

const DirectoryHeaderTop = (
  props: Pick<
    DirectoryHeaderBarProps,
    | "title"
    | "subtitle"
    | "teamName"
    | "totalCount"
    | "activeCount"
    | "labels"
    | "formatValue"
    | "onOpenCreate"
  >,
) => (
  <div className="flex flex-wrap items-center justify-between gap-3">
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-info">
        <Users className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="m-0 truncate text-sm font-semibold text-foreground">{props.title}</h2>
          {props.teamName && (
            <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              {props.teamName}
            </span>
          )}
        </div>
        {props.subtitle && (
          <p className="m-0 truncate text-xs text-muted-foreground">{props.subtitle}</p>
        )}
      </div>
    </div>
    <DirectoryHeaderActions
      totalCount={props.totalCount}
      activeCount={props.activeCount}
      labels={props.labels}
      formatValue={props.formatValue}
      onOpenCreate={props.onOpenCreate}
    />
  </div>
);

const DirectoryFilterRow = (
  props: Pick<
    DirectoryHeaderBarProps,
    "statusFilter" | "searchQuery" | "labels" | "onStatusFilterChange" | "onSearchQueryChange"
  >,
) => (
  <div className="flex flex-wrap items-center justify-between gap-2.5">
    <div className="relative w-full max-w-xs">
      <Search
        className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        type="search"
        value={props.searchQuery}
        onChange={(ev) => props.onSearchQueryChange(ev.target.value)}
        aria-label={props.labels.searchAriaLabel}
        placeholder={props.labels.searchPlaceholder}
        className={`${agentsDirectoryInputClass} pl-8`}
      />
    </div>
    <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
      <legend className="sr-only">{props.labels.filterLegend}</legend>
      <button
        type="button"
        aria-pressed={props.statusFilter === "all"}
        onClick={() => props.onStatusFilterChange("all")}
        className={agentsDirectoryFilterChipVariants({ active: props.statusFilter === "all" })}
      >
        {props.labels.filterAll}
      </button>
      {DIRECTORY_STATUS_ORDER.map((status) => (
        <button
          key={status}
          type="button"
          aria-pressed={props.statusFilter === status}
          onClick={() => props.onStatusFilterChange(status)}
          className={agentsDirectoryFilterChipVariants({ active: props.statusFilter === status })}
        >
          {getDirectoryStatusLabel(status, props.labels)}
        </button>
      ))}
    </fieldset>
  </div>
);

const DirectoryHeaderBar = (props: DirectoryHeaderBarProps) => (
  <header
    data-slot="agents-directory-header"
    className="flex shrink-0 flex-col gap-3 border-b border-border bg-card px-5 py-3.5"
  >
    <DirectoryHeaderTop
      title={props.title}
      subtitle={props.subtitle}
      teamName={props.teamName}
      totalCount={props.totalCount}
      activeCount={props.activeCount}
      labels={props.labels}
      formatValue={props.formatValue}
      onOpenCreate={props.onOpenCreate}
    />
    <DirectoryFilterRow
      statusFilter={props.statusFilter}
      searchQuery={props.searchQuery}
      labels={props.labels}
      onStatusFilterChange={props.onStatusFilterChange}
      onSearchQueryChange={props.onSearchQueryChange}
    />
  </header>
);
interface DirectoryAgentCardProps {
  agent: AgentDirectoryItem;
  selected: boolean;
  labels: AgentsDirectoryLabels;
  formatValue?: (value: number) => string;
  onSelect: (agentId: string) => void;
}

const DirectoryAgentCard = ({
  agent,
  selected,
  labels,
  formatValue,
  onSelect,
}: DirectoryAgentCardProps) => (
  <button
    type="button"
    aria-pressed={selected}
    data-slot="agents-directory-card"
    data-agent-id={agent.id}
    data-status={agent.status}
    onClick={() => onSelect(agent.id)}
    className={agentsDirectoryCardVariants({ selected })}
  >
    <div className="flex w-full items-start justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background p-1">
          <AgentPixelMark name={agent.name} size={32} />
        </span>
        <div className="min-w-0">
          <h2 className="m-0 truncate text-sm font-semibold text-foreground">{agent.name}</h2>
          <p className="m-0 mt-0.5 truncate text-xs text-muted-foreground">{agent.role}</p>
        </div>
      </div>
      <span className={agentsDirectoryStatusBadgeVariants({ status: agent.status })}>
        {getDirectoryStatusLabel(agent.status, labels)}
      </span>
    </div>
    <p className="m-0 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
      {agent.description}
    </p>
    <div className="flex w-full flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-[11px] text-muted-foreground">
      <div className="flex items-center gap-2">
        <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-medium text-foreground">
          {agent.model}
        </span>
        <span className="font-mono">
          {labels.runsCountLabel(formatDirectoryNumber(agent.totalRuns, formatValue))}
        </span>
      </div>
      <span className="inline-flex items-center gap-1 font-mono text-[10px]">
        <Clock className="size-3" aria-hidden="true" />
        {agent.lastActiveAt}
      </span>
    </div>
  </button>
);

interface DirectoryGridPaneProps {
  regionLabel: string;
  agents: readonly AgentDirectoryItem[];
  selectedAgentId: string;
  hasDrawerOpen: boolean;
  labels: AgentsDirectoryLabels;
  formatValue?: (value: number) => string;
  onSelectAgent: (agentId: string) => void;
}

const DirectoryGridPane = (props: DirectoryGridPaneProps) => (
  <section
    aria-label={props.regionLabel}
    data-slot="agents-directory-grid"
    className="flex min-h-0 flex-1 flex-col bg-background"
  >
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={`${agentsDirectoryScrollAreaClass} p-5`}
    >
      {props.agents.length === 0 ? (
        <p className="m-0 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center text-xs text-muted-foreground">
          {props.labels.emptyFilterHint}
        </p>
      ) : (
        <div
          className={
            props.hasDrawerOpen
              ? "grid grid-cols-1 gap-4 @[860px]:grid-cols-2"
              : "grid grid-cols-1 gap-4 @[640px]:grid-cols-2 @[1060px]:grid-cols-3"
          }
        >
          {props.agents.map((agent) => (
            <DirectoryAgentCard
              key={agent.id}
              agent={agent}
              selected={agent.id === props.selectedAgentId}
              labels={props.labels}
              formatValue={props.formatValue}
              onSelect={props.onSelectAgent}
            />
          ))}
        </div>
      )}
    </div>
  </section>
);
const DirectoryConfigParams = ({
  agent,
  labels,
  formatValue,
}: {
  agent: AgentDirectoryItem;
  labels: AgentsDirectoryLabels;
  formatValue?: (value: number) => string;
}) => (
  <dl className="m-0 grid grid-cols-2 gap-2">
    <div className="rounded-lg border border-border bg-card px-2.5 py-2">
      <dt className="text-[10px] text-muted-foreground">{labels.modelLabel}</dt>
      <dd className="m-0 mt-0.5 truncate font-mono text-xs font-medium text-foreground">
        {agent.model}
      </dd>
    </div>
    <div className="rounded-lg border border-border bg-card px-2.5 py-2">
      <dt className="text-[10px] text-muted-foreground">{labels.temperatureLabel}</dt>
      <dd className="m-0 mt-0.5 font-mono text-xs font-medium text-foreground">
        {formatDirectoryNumber(agent.config.temperature, formatValue)}
      </dd>
    </div>
    <div className="rounded-lg border border-border bg-card px-2.5 py-2">
      <dt className="text-[10px] text-muted-foreground">{labels.maxTokensLabel}</dt>
      <dd className="m-0 mt-0.5 font-mono text-xs font-medium text-foreground">
        {formatDirectoryNumber(agent.config.maxTokens, formatValue)}
      </dd>
    </div>
    <div className="rounded-lg border border-border bg-card px-2.5 py-2">
      <dt className="text-[10px] text-muted-foreground">{labels.timeoutLabel}</dt>
      <dd className="m-0 mt-0.5 font-mono text-xs font-medium text-foreground">
        {formatDirectoryNumber(agent.config.timeoutSec, formatValue)}s
      </dd>
    </div>
  </dl>
);

const DirectoryConfigSection = ({
  agent,
  labels,
  formatValue,
}: {
  agent: AgentDirectoryItem;
  labels: AgentsDirectoryLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="space-y-2.5 rounded-xl border border-border bg-background p-3.5">
    <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
      <SlidersHorizontal className="size-3.5 text-info" aria-hidden="true" />
      <h3 className="m-0 text-xs font-semibold">{labels.configHeading}</h3>
    </div>
    <DirectoryConfigParams agent={agent} labels={labels} formatValue={formatValue} />
    {agent.config.tools.length > 0 && (
      <div className="space-y-1.5">
        <p className="m-0 text-[11px] font-medium text-muted-foreground">{labels.toolsLabel}</p>
        <div className="flex flex-wrap gap-1.5">
          {agent.config.tools.map((tool) => (
            <span
              key={tool}
              className="rounded-md border border-border bg-card px-2 py-0.5 font-mono text-[10px] text-foreground"
            >
              {tool}
            </span>
          ))}
        </div>
      </div>
    )}
    {agent.config.systemPromptExcerpt && (
      <div className="space-y-1">
        <p className="m-0 text-[11px] font-medium text-muted-foreground">
          {labels.promptExcerptLabel}
        </p>
        <p className="m-0 rounded-lg border border-border bg-card p-2.5 text-xs leading-relaxed text-foreground">
          {agent.config.systemPromptExcerpt}
        </p>
      </div>
    )}
  </div>
);

const DirectoryRunsSection = ({
  agent,
  labels,
}: {
  agent: AgentDirectoryItem;
  labels: AgentsDirectoryLabels;
}) => (
  <div className="space-y-2.5 rounded-xl border border-border bg-background p-3.5">
    <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
      <Activity className="size-3.5 text-info" aria-hidden="true" />
      <h3 className="m-0 text-xs font-semibold">{labels.recentRunsHeading}</h3>
    </div>
    {agent.recentRuns.length === 0 ? (
      <p className="m-0 rounded-lg border border-dashed border-border bg-card px-3 py-4 text-center text-xs text-muted-foreground">
        {labels.emptyRunsHint}
      </p>
    ) : (
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {agent.recentRuns.map((run) => (
          <li
            key={run.id}
            data-slot="agents-directory-run-item"
            className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2"
          >
            <div className="min-w-0">
              <p className="m-0 truncate text-xs font-medium text-foreground">{run.taskTitle}</p>
              <p className="m-0 mt-0.5 font-mono text-[10px] text-muted-foreground">
                {run.id} · {run.durationLabel} · {run.timestamp}
              </p>
            </div>
            <span className={agentsDirectoryRunStatusVariants({ status: run.status })}>
              {getDirectoryRunStatusLabel(run.status, labels)}
            </span>
          </li>
        ))}
      </ul>
    )}
  </div>
);

const DirectoryDrawerIdentity = ({
  agent,
  labels,
  formatValue,
}: {
  agent: AgentDirectoryItem;
  labels: AgentsDirectoryLabels;
  formatValue?: (value: number) => string;
}) => (
  <>
    <div className="flex items-start gap-3">
      <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl border border-border bg-background p-1.5">
        <AgentPixelMark name={agent.name} size={42} />
      </span>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <h3 className="m-0 truncate text-sm font-semibold text-foreground">{agent.name}</h3>
          <span className={agentsDirectoryStatusBadgeVariants({ status: agent.status })}>
            {getDirectoryStatusLabel(agent.status, labels)}
          </span>
        </div>
        <p className="m-0 text-xs text-muted-foreground">{agent.role}</p>
        <p className="m-0 text-xs leading-relaxed text-foreground">{agent.description}</p>
      </div>
    </div>
    <dl className="m-0 grid grid-cols-3 gap-2">
      <div className="rounded-xl border border-border bg-background px-2.5 py-2">
        <dt className="text-[10px] text-muted-foreground">{labels.successRateLabel}</dt>
        <dd className="m-0 mt-0.5 font-mono text-xs font-semibold text-foreground">
          {agent.successRate !== undefined
            ? `${formatDirectoryNumber(agent.successRate, formatValue)}%`
            : "—"}
        </dd>
      </div>
      <div className="rounded-xl border border-border bg-background px-2.5 py-2">
        <dt className="text-[10px] text-muted-foreground">{labels.totalRunsLabel}</dt>
        <dd className="m-0 mt-0.5 font-mono text-xs font-semibold text-foreground">
          {formatDirectoryNumber(agent.totalRuns, formatValue)}
        </dd>
      </div>
      <div className="rounded-xl border border-border bg-background px-2.5 py-2">
        <dt className="text-[10px] text-muted-foreground">{labels.lastActiveLabel}</dt>
        <dd className="m-0 mt-0.5 truncate font-mono text-xs font-medium text-foreground">
          {agent.lastActiveAt}
        </dd>
      </div>
    </dl>
  </>
);

interface DirectoryDetailDrawerProps {
  regionLabel: string;
  agent: AgentDirectoryItem;
  labels: AgentsDirectoryLabels;
  formatValue?: (value: number) => string;
  onClose: () => void;
}

const DirectoryDetailDrawer = ({
  regionLabel,
  agent,
  labels,
  formatValue,
  onClose,
}: DirectoryDetailDrawerProps) => (
  <aside
    aria-label={regionLabel}
    data-slot="agents-directory-drawer"
    data-agent-id={agent.id}
    className="flex min-h-0 flex-col border-t border-border bg-card @[940px]:w-[380px] @[940px]:shrink-0 @[940px]:border-t-0 @[940px]:border-l"
  >
    <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-4 py-3">
      <h2 className="m-0 truncate text-xs font-semibold text-foreground">{labels.drawerHeading}</h2>
      <button
        type="button"
        aria-label={labels.closeDrawerAriaLabel}
        onClick={onClose}
        className={agentsDirectoryIconButtonClass}
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={`${agentsDirectoryScrollAreaClass} flex flex-col gap-4 p-4`}
    >
      <DirectoryDrawerIdentity agent={agent} labels={labels} formatValue={formatValue} />
      <DirectoryRunsSection agent={agent} labels={labels} />
      <DirectoryConfigSection agent={agent} labels={labels} formatValue={formatValue} />
    </div>
  </aside>
);
interface CreateDraftState {
  name: string;
  role: string;
  description: string;
  model: string;
  temperature: number;
  selectedTools: readonly string[];
  nameError: string;
}

const useCreateAgentForm = (
  defaultModel: string,
  emptyNameError: string,
  onSubmit: (payload: AgentDirectoryCreatePayload) => void,
) => {
  const [draft, setDraft] = useState<CreateDraftState>({
    name: "",
    role: "",
    description: "",
    model: defaultModel,
    temperature: 0.2,
    selectedTools: [],
    nameError: "",
  });

  const patch = (next: Partial<CreateDraftState>) => setDraft((prev) => ({ ...prev, ...next }));
  const toggleTool = (tool: string) =>
    setDraft((prev) => ({
      ...prev,
      selectedTools: prev.selectedTools.includes(tool)
        ? prev.selectedTools.filter((item) => item !== tool)
        : [...prev.selectedTools, tool],
    }));

  const handleSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    if (!draft.name.trim()) {
      patch({ nameError: emptyNameError });
      return;
    }
    onSubmit({
      name: draft.name.trim(),
      role: draft.role.trim(),
      description: draft.description.trim(),
      model: draft.model,
      tools: draft.selectedTools,
      temperature: draft.temperature,
    });
  };

  return { draft, patch, toggleTool, handleSubmit };
};

const CreatePreviewBanner = ({
  name,
  role,
  labels,
}: {
  name: string;
  role: string;
  labels: AgentsDirectoryLabels;
}) => {
  const markSpec = buildAgentPixelMark(name);
  return (
    <div
      data-slot="agents-directory-create-preview"
      className="flex items-center gap-3.5 rounded-xl border border-border bg-background p-3.5"
    >
      <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl border border-border bg-card p-1.5">
        <AgentPixelMark name={name} size={44} slot="agents-directory-create-preview-mark" />
      </span>
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-medium text-muted-foreground">
            {labels.createPreviewHeading}
          </span>
          <span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
            {markSpec.seedHex}
          </span>
        </div>
        <p className="m-0 truncate text-sm font-semibold text-foreground">
          {name.trim() || labels.createPreviewEmptyName}
        </p>
        <p className="m-0 truncate text-xs text-muted-foreground">
          {role.trim() || labels.createPreviewDefaultRole}
        </p>
      </div>
    </div>
  );
};

const CreateIdentityFields = ({
  draft,
  patch,
  labels,
}: {
  draft: CreateDraftState;
  patch: (next: Partial<CreateDraftState>) => void;
  labels: AgentsDirectoryLabels;
}) => (
  <>
    <label className="flex flex-col gap-1">
      <span className="text-xs font-medium text-foreground">{labels.createNameLabel}</span>
      <input
        type="text"
        value={draft.name}
        onChange={(ev) => patch({ name: ev.target.value, nameError: "" })}
        aria-label={labels.createNameLabel}
        placeholder={labels.createNamePlaceholder}
        className={agentsDirectoryInputClass}
      />
      {draft.nameError && (
        <span role="alert" className="text-[11px] text-destructive">
          {draft.nameError}
        </span>
      )}
    </label>
    <label className="flex flex-col gap-1">
      <span className="text-xs font-medium text-foreground">{labels.createRoleLabel}</span>
      <input
        type="text"
        value={draft.role}
        onChange={(ev) => patch({ role: ev.target.value })}
        aria-label={labels.createRoleLabel}
        placeholder={labels.createRolePlaceholder}
        className={agentsDirectoryInputClass}
      />
    </label>
    <label className="flex flex-col gap-1">
      <span className="text-xs font-medium text-foreground">{labels.createDescriptionLabel}</span>
      <textarea
        rows={2}
        value={draft.description}
        onChange={(ev) => patch({ description: ev.target.value })}
        aria-label={labels.createDescriptionLabel}
        placeholder={labels.createDescriptionPlaceholder}
        className="box-border w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-ring/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      />
    </label>
  </>
);

const CreateModelRow = ({
  draft,
  patch,
  models,
  labels,
}: {
  draft: CreateDraftState;
  patch: (next: Partial<CreateDraftState>) => void;
  models: readonly string[];
  labels: AgentsDirectoryLabels;
}) => (
  <div className="grid grid-cols-2 gap-2.5">
    <label className="flex flex-col gap-1">
      <span className="text-xs font-medium text-foreground">{labels.createModelLabel}</span>
      <select
        value={draft.model}
        onChange={(ev) => patch({ model: ev.target.value })}
        aria-label={labels.createModelLabel}
        className={agentsDirectoryInputClass}
      >
        {models.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
    </label>
    <label className="flex flex-col gap-1">
      <span className="text-xs font-medium text-foreground">{labels.createTemperatureLabel}</span>
      <input
        type="number"
        min={0}
        max={1}
        step={0.1}
        value={draft.temperature}
        onChange={(ev) => patch({ temperature: Number(ev.target.value) })}
        aria-label={labels.createTemperatureLabel}
        className={agentsDirectoryInputClass}
      />
    </label>
  </div>
);

const CreateToolsPicker = ({
  tools,
  selectedTools,
  legend,
  onToggleTool,
}: {
  tools: readonly string[];
  selectedTools: readonly string[];
  legend: string;
  onToggleTool: (tool: string) => void;
}) => (
  <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
    <legend className="mb-1 text-xs font-medium text-foreground">{legend}</legend>
    {tools.map((tool) => {
      const active = selectedTools.includes(tool);
      return (
        <button
          key={tool}
          type="button"
          aria-pressed={active}
          onClick={() => onToggleTool(tool)}
          className={agentsDirectoryFilterChipVariants({ active })}
        >
          <span className="font-mono text-[11px]">{tool}</span>
        </button>
      );
    })}
  </fieldset>
);
const DEFAULT_MODEL_OPTIONS: readonly string[] = [
  "Atlas-Reasoning-3",
  "Pulse-Fast-2",
  "Nova-Coder-4",
];

const DEFAULT_TOOL_OPTIONS: readonly string[] = [
  "kb.search",
  "ticket.read",
  "metrics.query",
  "notify.send",
];

const CreateAgentForm = ({
  models,
  tools,
  labels,
  onClose,
  onSubmit,
}: {
  models: readonly string[];
  tools: readonly string[];
  labels: AgentsDirectoryLabels;
  onClose: () => void;
  onSubmit: (payload: AgentDirectoryCreatePayload) => void;
}) => {
  const { draft, patch, toggleTool, handleSubmit } = useCreateAgentForm(
    models[0] ?? "Atlas-Reasoning-3",
    labels.createNameError,
    onSubmit,
  );
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <CreatePreviewBanner name={draft.name} role={draft.role} labels={labels} />
      <CreateIdentityFields draft={draft} patch={patch} labels={labels} />
      <CreateModelRow draft={draft} patch={patch} models={models} labels={labels} />
      <CreateToolsPicker
        tools={tools}
        selectedTools={draft.selectedTools}
        legend={labels.createToolsLegend}
        onToggleTool={toggleTool}
      />
      <div className="flex items-center justify-end gap-2 pt-1">
        <button type="button" onClick={onClose} className={agentsDirectorySecondaryButtonClass}>
          {labels.cancelAction}
        </button>
        <button type="submit" className={agentsDirectoryPrimaryButtonClass}>
          {labels.submitCreateAction}
        </button>
      </div>
    </form>
  );
};

interface DirectoryCreateDialogProps {
  open: boolean;
  models?: readonly string[];
  tools?: readonly string[];
  labels: AgentsDirectoryLabels;
  onClose: () => void;
  onSubmit: (payload: AgentDirectoryCreatePayload) => void;
}

const DirectoryCreateDialog = ({
  open,
  models,
  tools,
  labels,
  onClose,
  onSubmit,
}: DirectoryCreateDialogProps) => {
  const titleId = useId();
  if (!open) return null;

  return (
    <div className="absolute inset-0 z-(--ui-z-modal) flex items-center justify-center bg-foreground/20 p-4">
      <dialog
        open
        aria-labelledby={titleId}
        data-slot="agents-directory-create-dialog"
        className="static m-0 box-border flex max-h-full w-full max-w-md flex-col gap-3 overflow-y-auto rounded-2xl border border-border bg-card p-5 text-foreground shadow-lg"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5">
            <h2 id={titleId} className="m-0 text-sm font-semibold text-foreground">
              {labels.createDialogTitle}
            </h2>
            <p className="m-0 text-xs text-muted-foreground">{labels.createDialogDescription}</p>
          </div>
          <button
            type="button"
            aria-label={labels.cancelAction}
            onClick={onClose}
            className={agentsDirectoryIconButtonClass}
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </div>
        <CreateAgentForm
          models={models && models.length > 0 ? models : DEFAULT_MODEL_OPTIONS}
          tools={tools && tools.length > 0 ? tools : DEFAULT_TOOL_OPTIONS}
          labels={labels}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      </dialog>
    </div>
  );
};
const EMPTY_DIRECTORY_DATA: AgentsDirectoryData = {
  title: "",
  agents: [],
};

const useDirectoryViewControls = <TSource,>(props: AgentsDirectoryScreenProps<TSource>) => {
  const [selectedAgentId, setSelectedAgentId] = useDirectoryControlledState(
    props.selectedAgentId,
    props.defaultSelectedAgentId ?? "",
    props.onSelectAgent,
  );
  const [statusFilter, setStatusFilter] = useDirectoryControlledState<AgentDirectoryStatusFilter>(
    props.statusFilter,
    props.defaultStatusFilter ?? "all",
    props.onStatusFilterChange,
  );
  const [searchQuery, setSearchQuery] = useDirectoryControlledState(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchQueryChange,
  );
  const [createOpen, setCreateOpen] = useDirectoryControlledState(
    props.createOpen,
    props.defaultCreateOpen ?? false,
    props.onCreateOpenChange,
  );
  return {
    selectedAgentId,
    setSelectedAgentId,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    createOpen,
    setCreateOpen,
  };
};

const useAgentsDirectoryState = <TSource,>(props: AgentsDirectoryScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentsDirectoryData, TSource>(props);
  const model = adapted ?? EMPTY_DIRECTORY_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENTS_DIRECTORY_LABELS, ...props.labels }),
    [props.labels],
  );
  const [createdAgents, setCreatedAgents] = useState<readonly AgentDirectoryItem[]>([]);
  const controls = useDirectoryViewControls(props);
  const allAgents = useMemo(
    () => [...createdAgents, ...model.agents],
    [createdAgents, model.agents],
  );
  const filteredAgents = useMemo(
    () => filterDirectoryAgents(allAgents, controls.statusFilter, controls.searchQuery),
    [allAgents, controls.statusFilter, controls.searchQuery],
  );
  const selectedAgent = allAgents.find((agent) => agent.id === controls.selectedAgentId);

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentsDirectoryDataEmpty(adapted)),
    allAgents,
    filteredAgents,
    selectedAgent,
    setCreatedAgents,
    ...controls,
  };
};

interface DirectoryWorkspaceProps {
  uid: string;
  state: ReturnType<typeof useAgentsDirectoryState>;
  formatValue?: (value: number) => string;
  onCreateAgent?: (payload: AgentDirectoryCreatePayload) => void;
}

const DirectoryMainBody = ({
  uid,
  state,
  formatValue,
}: Pick<DirectoryWorkspaceProps, "uid" | "state" | "formatValue">) => (
  <div className="flex min-h-0 flex-1 flex-col overflow-hidden @[940px]:flex-row">
    <DirectoryGridPane
      regionLabel={`${state.labels.gridRegionLabel} (${uid})`}
      agents={state.filteredAgents}
      selectedAgentId={state.selectedAgentId}
      hasDrawerOpen={Boolean(state.selectedAgent)}
      labels={state.labels}
      formatValue={formatValue}
      onSelectAgent={state.setSelectedAgentId}
    />
    {state.selectedAgent && (
      <DirectoryDetailDrawer
        regionLabel={`${state.labels.drawerRegionLabel} (${uid})`}
        agent={state.selectedAgent}
        labels={state.labels}
        formatValue={formatValue}
        onClose={() => state.setSelectedAgentId("")}
      />
    )}
  </div>
);

const DirectoryWorkspace = ({
  uid,
  state,
  formatValue,
  onCreateAgent,
}: DirectoryWorkspaceProps) => {
  const activeCount = state.allAgents.filter((agent) => agent.status === "active").length;
  const handleCreateSubmit = (payload: AgentDirectoryCreatePayload) => {
    const newItem = createDirectoryItemFromPayload(payload, state.allAgents.length, state.labels);
    state.setCreatedAgents((prev) => [newItem, ...prev]);
    state.setSelectedAgentId(newItem.id);
    state.setCreateOpen(false);
    onCreateAgent?.(payload);
  };

  return (
    <>
      <DirectoryHeaderBar
        title={state.model.title}
        subtitle={state.model.subtitle}
        teamName={state.model.teamName}
        totalCount={state.allAgents.length}
        activeCount={activeCount}
        statusFilter={state.statusFilter}
        searchQuery={state.searchQuery}
        labels={state.labels}
        formatValue={formatValue}
        onStatusFilterChange={state.setStatusFilter}
        onSearchQueryChange={state.setSearchQuery}
        onOpenCreate={() => state.setCreateOpen(true)}
      />
      <DirectoryMainBody uid={uid} state={state} formatValue={formatValue} />
      <DirectoryCreateDialog
        open={state.createOpen}
        models={state.model.availableModels}
        tools={state.model.availableTools}
        labels={state.labels}
        onClose={() => state.setCreateOpen(false)}
        onSubmit={handleCreateSubmit}
      />
    </>
  );
};

const wrapDirectoryShell = <TSource,>(
  props: AgentsDirectoryScreenProps<TSource>,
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

export const AgentsDirectoryScreen = <TSource = AgentsDirectoryData,>(
  props: AgentsDirectoryScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useAgentsDirectoryState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentsDirectoryProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agents-directory-screen"
      data-in-shell={inShell ? "true" : "false"}
      className={cn(agentsDirectoryRootVariants({ inShell }), !inShell && props.className)}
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
        className="flex min-h-full flex-1 flex-col"
      >
        <DirectoryWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onCreateAgent={props.onCreateAgent}
        />
      </DataState>
    </div>
  );

  return wrapDirectoryShell(props, domProps, screenNode);
};
