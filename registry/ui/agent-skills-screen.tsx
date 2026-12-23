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
import { Blocks, Check, Clock, Download, Package, Search, Shield, X, Zap } from "lucide-react";
import { type ComponentProps, useCallback, useId, useMemo, useState } from "react";

export const agentSkillsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "min-h-[680px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentSkillsTabVariants = cva(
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

export const agentSkillsCardVariants = cva(
  "box-border flex min-w-0 flex-col justify-between gap-2.5 rounded-xl border-0 bg-card p-3.5 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.025)] transition-shadow duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "ring-1 ring-signal",
        false: "hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_2px_6px_rgba(0,0,0,0.04)]",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentSkillsSwitchTrackVariants = cva(
  "relative box-border inline-flex h-4.5 w-8 shrink-0 cursor-pointer appearance-none items-center rounded-full border-0 p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "bg-primary",
        false: "bg-secondary shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const agentSkillsSwitchThumbVariants = cva(
  "pointer-events-none block size-3.5 rounded-full bg-card shadow-xs transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "translate-x-3.5",
        false: "translate-x-0",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const agentSkillsRunStatusVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        succeeded: "bg-success/12 text-success",
        running: "bg-info/12 text-info",
        failed: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "succeeded" },
  },
);

export const agentSkillsRiskBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      risk: {
        low: "bg-secondary text-muted-foreground",
        medium: "bg-warning/14 text-warning",
        high: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { risk: "low" },
  },
);

export const agentSkillsHeaderClass = "box-border flex shrink-0 flex-col bg-card";

export const agentSkillsScrollClass =
  "min-h-0 flex-1 overflow-y-auto bg-card p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const agentSkillsInputClass =
  "box-border h-7 w-full rounded-lg border-0 bg-card px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:shadow-[0_0_0_1px_var(--ui-ring)]";

export const agentSkillsPrimaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const agentSkillsSecondaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
export type AgentSkillsTab = "installed" | "discover";
export type AgentSkillRunStatus = "succeeded" | "running" | "failed";
export type AgentSkillPermissionRisk = "low" | "medium" | "high";

export interface AgentSkillPermission {
  id: string;
  name: string;
  scope?: string;
  riskLevel?: AgentSkillPermissionRisk;
}

export interface AgentSkillRunRecord {
  id: string;
  summary: string;
  timeLabel: string;
  durationLabel?: string;
  status: AgentSkillRunStatus;
}

export interface AgentSkillItem {
  id: string;
  name: string;
  monogram?: string;
  category: string;
  version?: string;
  author?: string;
  description: string;
  installed: boolean;
  enabled?: boolean;
  triggers: readonly string[];
  permissions: readonly AgentSkillPermission[];
  dependencies?: readonly string[];
  recentRuns?: readonly AgentSkillRunRecord[];
}

export interface AgentSkillsScreenData {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  skills: readonly AgentSkillItem[];
}

export interface AgentSkillsScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  installedCountBadge: (count: string) => string;
  enabledCountBadge: (count: string) => string;
  tabsAriaLabel: string;
  tabInstalled: string;
  tabDiscover: string;
  searchLabel: string;
  searchPlaceholder: string;
  toggleSkillAriaLabel: (name: string) => string;
  selectSkillAriaLabel: (name: string) => string;
  installAction: string;
  installedActionLabel: string;
  installSkillAriaLabel: (name: string) => string;
  enabledLabel: string;
  disabledLabel: string;
  permissionsCountLabel: (count: string) => string;
  runsCountLabel: (count: string) => string;
  noMatchingSkills: string;
  drawerRegionLabel: string;
  drawerHeading: string;
  closeDrawerAriaLabel: string;
  triggersHeading: string;
  triggersSubtitle: string;
  permissionsHeading: string;
  dependenciesHeading: string;
  recentRunsHeading: string;
  emptyRunsHint: string;
  emptyDependenciesHint: string;
  riskLow: string;
  riskMedium: string;
  riskHigh: string;
  runSucceeded: string;
  runRunning: string;
  runFailed: string;
}

export interface AgentSkillsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeTab?: AgentSkillsTab;
  defaultActiveTab?: AgentSkillsTab;
  searchQuery?: string;
  defaultSearchQuery?: string;
  selectedSkillId?: string | null;
  defaultSelectedSkillId?: string | null;
  enabledMap?: Readonly<Record<string, boolean>>;
  installedIds?: readonly string[];
  onTabChange?: (tab: AgentSkillsTab) => void;
  onSearchChange?: (query: string) => void;
  onSelectSkill?: (skill: AgentSkillItem | null) => void;
  onToggleSkill?: (skill: AgentSkillItem, enabled: boolean) => void;
  onInstallSkill?: (skill: AgentSkillItem) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentSkillsScreenLabels>;
}

export type AgentSkillsScreenProps<TSource = AgentSkillsScreenData> = AgentSkillsScreenBaseProps &
  DataSourceProps<AgentSkillsScreenData, TSource>;
const DEFAULT_AGENT_SKILLS_LABELS: AgentSkillsScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "智能体技能库",
  defaultSubtitle: "管理已安装技能的启停状态，发现可接入的新能力并查阅自动触发条件与权限依赖。",
  installedCountBadge: (count) => `已安装 ${count} 项`,
  enabledCountBadge: (count) => `已启用 ${count} 项`,
  tabsAriaLabel: "技能库视图切换",
  tabInstalled: "已安装技能",
  tabDiscover: "发现与安装",
  searchLabel: "搜索智能体技能",
  searchPlaceholder: "按技能名称、简介、分类或触发条件搜索…",
  toggleSkillAriaLabel: (name) => `切换技能启停状态：${name}`,
  selectSkillAriaLabel: (name) => `查看技能详情：${name}`,
  installAction: "安装",
  installedActionLabel: "已安装",
  installSkillAriaLabel: (name) => `安装技能：${name}`,
  enabledLabel: "已启用",
  disabledLabel: "已停用",
  permissionsCountLabel: (count) => `权限 ${count} 项`,
  runsCountLabel: (count) => `近期运行 ${count} 次`,
  noMatchingSkills: "当前页签与搜索条件下暂无匹配的技能。",
  drawerRegionLabel: "技能详情抽屉",
  drawerHeading: "技能详情",
  closeDrawerAriaLabel: "关闭技能详情抽屉",
  triggersHeading: "自动触发条件（When it steps in）",
  triggersSubtitle: "满足以下任一上下文信号时，智能体会自动调用该技能介入处理。",
  permissionsHeading: "所需权限清单",
  dependenciesHeading: "依赖与前置条件",
  recentRunsHeading: "最近运行记录",
  emptyRunsHint: "该技能尚未产生运行记录，安装并启用后将在此展示调用轨迹。",
  emptyDependenciesHint: "无额外外部连接器依赖。",
  riskLow: "只读低风险",
  riskMedium: "受控写操作",
  riskHigh: "高敏变更权限",
  runSucceeded: "成功",
  runRunning: "执行中",
  runFailed: "失败",
};

const isAgentSkillsDataEmpty = (data?: AgentSkillsScreenData): boolean => {
  if (!data) return true;
  return data.skills.length === 0;
};

const formatAgentSkillsCount = (value: number, formatter?: (val: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(Math.round(value));

const isSkillInstalled = (
  skill: AgentSkillItem,
  controlledInstalledIds?: readonly string[],
  localInstalledIds?: readonly string[],
): boolean => {
  if (controlledInstalledIds) return controlledInstalledIds.includes(skill.id);
  if (skill.installed) return true;
  return localInstalledIds ? localInstalledIds.includes(skill.id) : false;
};

const isSkillEnabled = (
  skill: AgentSkillItem,
  controlledEnabledMap?: Readonly<Record<string, boolean>>,
  localEnabledMap?: Readonly<Record<string, boolean>>,
): boolean => {
  if (controlledEnabledMap && Object.hasOwn(controlledEnabledMap, skill.id)) {
    return Boolean(controlledEnabledMap[skill.id]);
  }
  if (localEnabledMap && Object.hasOwn(localEnabledMap, skill.id)) {
    return Boolean(localEnabledMap[skill.id]);
  }
  return skill.enabled ?? true;
};

const getSkillRiskLabel = (
  risk: AgentSkillPermissionRisk,
  labels: AgentSkillsScreenLabels,
): string => {
  const map: Record<AgentSkillPermissionRisk, string> = {
    low: labels.riskLow,
    medium: labels.riskMedium,
    high: labels.riskHigh,
  };
  return map[risk];
};

const getSkillRunStatusLabel = (
  status: AgentSkillRunStatus,
  labels: AgentSkillsScreenLabels,
): string => {
  const map: Record<AgentSkillRunStatus, string> = {
    succeeded: labels.runSucceeded,
    running: labels.runRunning,
    failed: labels.runFailed,
  };
  return map[status];
};

const filterAgentSkills = (
  skills: readonly AgentSkillItem[],
  activeTab: AgentSkillsTab,
  query: string,
  controlledInstalledIds?: readonly string[],
  localInstalledIds?: readonly string[],
): readonly AgentSkillItem[] => {
  const normalized = query.trim().toLowerCase();
  return skills.filter((skill) => {
    const installed = isSkillInstalled(skill, controlledInstalledIds, localInstalledIds);
    if (activeTab === "installed" && !installed) return false;
    if (activeTab === "discover" && skill.installed) return false;
    if (!normalized) return true;
    const haystack = [
      skill.name,
      skill.description,
      skill.category,
      skill.author ?? "",
      ...skill.triggers,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalized);
  });
};

const useAgentSkillsControlledState = <T,>(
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

const stripAgentSkillsProps = (
  props: AgentSkillsScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    activeTab: _at,
    defaultActiveTab: _dat,
    searchQuery: _sq,
    defaultSearchQuery: _dsq,
    selectedSkillId: _ss,
    defaultSelectedSkillId: _dss,
    enabledMap: _em,
    installedIds: _ii,
    onTabChange: _otc,
    onSearchChange: _osc,
    onSelectSkill: _oss,
    onToggleSkill: _ots,
    onInstallSkill: _ois,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
const AgentSkillsTitleBlock = ({
  title,
  subtitle,
  workspaceName,
  labels,
}: {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  labels: AgentSkillsScreenLabels;
}) => (
  <div className="flex min-w-0 flex-wrap items-center gap-2">
    <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <Blocks className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <h2 className="m-0 truncate text-[12px] font-semibold text-foreground">
        {title ?? labels.defaultTitle}
      </h2>
    </div>
    {workspaceName && (
      <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
        {workspaceName}
      </span>
    )}
    <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[820px]:inline">
      {subtitle ?? labels.defaultSubtitle}
    </p>
  </div>
);

const AgentSkillsTabBar = ({
  activeTab,
  installedCount,
  discoverCount,
  panelId,
  labels,
  formatValue,
  onTabChange,
}: {
  activeTab: AgentSkillsTab;
  installedCount: number;
  discoverCount: number;
  panelId: string;
  labels: AgentSkillsScreenLabels;
  formatValue?: (val: number) => string;
  onTabChange: (tab: AgentSkillsTab) => void;
}) => (
  <div
    role="tablist"
    aria-label={labels.tabsAriaLabel}
    className="flex flex-wrap items-center gap-1.5"
  >
    <button
      type="button"
      role="tab"
      aria-selected={activeTab === "installed"}
      aria-controls={panelId}
      onClick={() => onTabChange("installed")}
      className={agentSkillsTabVariants({ active: activeTab === "installed" })}
    >
      <span>{labels.tabInstalled}</span>
      <span className="font-mono text-[10.5px] tabular-nums">
        {formatAgentSkillsCount(installedCount, formatValue)}
      </span>
    </button>
    <button
      type="button"
      role="tab"
      aria-selected={activeTab === "discover"}
      aria-controls={panelId}
      onClick={() => onTabChange("discover")}
      className={agentSkillsTabVariants({ active: activeTab === "discover" })}
    >
      <span>{labels.tabDiscover}</span>
      <span className="font-mono text-[10.5px] tabular-nums">
        {formatAgentSkillsCount(discoverCount, formatValue)}
      </span>
    </button>
  </div>
);

const AgentSkillsSearchBox = ({
  searchQuery,
  labels,
  onSearchChange,
}: {
  searchQuery: string;
  labels: AgentSkillsScreenLabels;
  onSearchChange: (query: string) => void;
}) => {
  const searchId = useId();
  return (
    <div className="relative w-full @[640px]:max-w-xs">
      <label htmlFor={searchId} className="sr-only">
        {labels.searchLabel}
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        id={searchId}
        type="search"
        value={searchQuery}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder={labels.searchPlaceholder}
        className={`${agentSkillsInputClass} pl-8`}
      />
    </div>
  );
};

interface AgentSkillsHeaderProps {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  activeTab: AgentSkillsTab;
  installedCount: number;
  enabledCount: number;
  discoverCount: number;
  searchQuery: string;
  panelId: string;
  labels: AgentSkillsScreenLabels;
  formatValue?: (val: number) => string;
  onTabChange: (tab: AgentSkillsTab) => void;
  onSearchChange: (query: string) => void;
}

const AgentSkillsHeader = (props: AgentSkillsHeaderProps) => (
  <header data-slot="agent-skills-header" className={agentSkillsHeaderClass}>
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <AgentSkillsTitleBlock
        title={props.title}
        subtitle={props.subtitle}
        workspaceName={props.workspaceName}
        labels={props.labels}
      />
      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
        <span className="inline-flex h-7 items-center rounded-[5px] bg-secondary/75 px-2 font-mono text-[11px] font-medium text-foreground tabular-nums">
          {props.labels.installedCountBadge(
            formatAgentSkillsCount(props.installedCount, props.formatValue),
          )}
        </span>
        <span className="inline-flex h-7 items-center rounded-[5px] bg-success/12 px-2 font-mono text-[11px] font-medium text-success tabular-nums">
          {props.labels.enabledCountBadge(
            formatAgentSkillsCount(props.enabledCount, props.formatValue),
          )}
        </span>
      </div>
    </div>
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <AgentSkillsTabBar
        activeTab={props.activeTab}
        installedCount={props.installedCount}
        discoverCount={props.discoverCount}
        panelId={props.panelId}
        labels={props.labels}
        formatValue={props.formatValue}
        onTabChange={props.onTabChange}
      />
      <AgentSkillsSearchBox
        searchQuery={props.searchQuery}
        labels={props.labels}
        onSearchChange={props.onSearchChange}
      />
    </div>
  </header>
);
const SKILL_ICON_TONES = [
  "bg-signal/12 text-signal",
  "bg-info/12 text-info",
  "bg-success/12 text-success",
  "bg-warning/14 text-warning",
] as const;

const resolveSkillIconTone = (id: string): string => {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash + id.charCodeAt(i)) % SKILL_ICON_TONES.length;
  }
  return SKILL_ICON_TONES[hash] ?? SKILL_ICON_TONES[0];
};

const AgentSkillSwitchControl = ({
  skill,
  enabled,
  labels,
  onToggleSkill,
}: {
  skill: AgentSkillItem;
  enabled: boolean;
  labels: AgentSkillsScreenLabels;
  onToggleSkill: (skill: AgentSkillItem, nextEnabled: boolean) => void;
}) => (
  <div className="flex shrink-0 items-center gap-2">
    <span className="text-[11px] text-muted-foreground">
      {enabled ? labels.enabledLabel : labels.disabledLabel}
    </span>
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={labels.toggleSkillAriaLabel(skill.name)}
      onClick={() => onToggleSkill(skill, !enabled)}
      className={agentSkillsSwitchTrackVariants({ checked: enabled })}
    >
      <span className={agentSkillsSwitchThumbVariants({ checked: enabled })} />
    </button>
  </div>
);

const AgentSkillInstallButton = ({
  skill,
  installed,
  labels,
  onInstallSkill,
}: {
  skill: AgentSkillItem;
  installed: boolean;
  labels: AgentSkillsScreenLabels;
  onInstallSkill: (skill: AgentSkillItem) => void;
}) => (
  <button
    type="button"
    disabled={installed}
    aria-label={labels.installSkillAriaLabel(skill.name)}
    onClick={() => onInstallSkill(skill)}
    className={agentSkillsPrimaryBtnClass}
  >
    {installed ? (
      <Check className="size-3" aria-hidden="true" />
    ) : (
      <Download className="size-3" aria-hidden="true" />
    )}
    <span>{installed ? labels.installedActionLabel : labels.installAction}</span>
  </button>
);

const AgentSkillCardSummaryButton = ({
  skill,
  selected,
  labels,
  onSelectSkill,
}: {
  skill: AgentSkillItem;
  selected: boolean;
  labels: AgentSkillsScreenLabels;
  onSelectSkill: (skill: AgentSkillItem) => void;
}) => {
  const monogram = skill.monogram ?? skill.name.slice(0, 1).toUpperCase();
  const iconTone = resolveSkillIconTone(skill.id);
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={labels.selectSkillAriaLabel(skill.name)}
      onClick={() => onSelectSkill(skill)}
      className="flex min-w-0 flex-1 cursor-pointer appearance-none flex-col gap-2 border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div className="flex items-start gap-2.5">
        <span
          className={`inline-flex size-7 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-semibold ${iconTone}`}
        >
          {monogram}
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <h2 className="m-0 truncate text-[13px] font-semibold text-foreground">{skill.name}</h2>
            {skill.version && (
              <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted-foreground tabular-nums">
                v{skill.version}
              </span>
            )}
          </div>
          <span className="mt-1 inline-flex rounded-[5px] bg-secondary/80 px-1.5 py-0.5 text-[10px] leading-none font-medium text-muted-foreground">
            {skill.category}
          </span>
        </div>
      </div>
      <p className="m-0 text-xs leading-relaxed text-muted-foreground">{skill.description}</p>
    </button>
  );
};

const AgentSkillCardFooter = ({
  skill,
  activeTab,
  labels,
  formatValue,
}: {
  skill: AgentSkillItem;
  activeTab: AgentSkillsTab;
  labels: AgentSkillsScreenLabels;
  formatValue?: (val: number) => string;
}) => {
  const runCount = skill.recentRuns?.length ?? 0;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-2 text-[10.5px] text-muted-foreground">
      <span className="inline-flex items-center gap-1 rounded-[5px] bg-secondary/70 px-1.5 py-0.5 font-mono text-foreground/80 tabular-nums">
        <Shield className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span>
          {labels.permissionsCountLabel(
            formatAgentSkillsCount(skill.permissions.length, formatValue),
          )}
        </span>
      </span>
      {skill.triggers[0] && (
        <span className="inline-flex max-w-[220px] items-center gap-1 truncate">
          <Zap className="size-3 shrink-0 text-signal" aria-hidden="true" />
          <span className="truncate">{skill.triggers[0]}</span>
        </span>
      )}
      {activeTab === "installed" && (
        <span className="rounded-[5px] bg-secondary/70 px-1.5 py-0.5 font-mono tabular-nums">
          {labels.runsCountLabel(formatAgentSkillsCount(runCount, formatValue))}
        </span>
      )}
    </div>
  );
};

interface AgentSkillCardProps {
  skill: AgentSkillItem;
  activeTab: AgentSkillsTab;
  selected: boolean;
  installed: boolean;
  enabled: boolean;
  labels: AgentSkillsScreenLabels;
  formatValue?: (val: number) => string;
  onSelectSkill: (skill: AgentSkillItem) => void;
  onToggleSkill: (skill: AgentSkillItem, nextEnabled: boolean) => void;
  onInstallSkill: (skill: AgentSkillItem) => void;
}

const AgentSkillCard = (props: AgentSkillCardProps) => (
  <article
    data-slot="agent-skills-card"
    data-skill-id={props.skill.id}
    className={agentSkillsCardVariants({ selected: props.selected })}
  >
    <div className="flex items-start justify-between gap-3">
      <AgentSkillCardSummaryButton
        skill={props.skill}
        selected={props.selected}
        labels={props.labels}
        onSelectSkill={props.onSelectSkill}
      />
      {props.activeTab === "installed" ? (
        <AgentSkillSwitchControl
          skill={props.skill}
          enabled={props.enabled}
          labels={props.labels}
          onToggleSkill={props.onToggleSkill}
        />
      ) : (
        <AgentSkillInstallButton
          skill={props.skill}
          installed={props.installed}
          labels={props.labels}
          onInstallSkill={props.onInstallSkill}
        />
      )}
    </div>
    <AgentSkillCardFooter
      skill={props.skill}
      activeTab={props.activeTab}
      labels={props.labels}
      formatValue={props.formatValue}
    />
  </article>
);

interface AgentSkillsCatalogProps {
  panelId: string;
  activeTab: AgentSkillsTab;
  skills: readonly AgentSkillItem[];
  selectedSkillId: string | null;
  controlledInstalledIds?: readonly string[];
  localInstalledIds: readonly string[];
  controlledEnabledMap?: Readonly<Record<string, boolean>>;
  localEnabledMap: Readonly<Record<string, boolean>>;
  labels: AgentSkillsScreenLabels;
  formatValue?: (val: number) => string;
  onSelectSkill: (skill: AgentSkillItem) => void;
  onToggleSkill: (skill: AgentSkillItem, nextEnabled: boolean) => void;
  onInstallSkill: (skill: AgentSkillItem) => void;
}

const AgentSkillsCatalog = (props: AgentSkillsCatalogProps) => (
  <div
    id={props.panelId}
    role="tabpanel"
    data-slot="agent-skills-catalog"
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={agentSkillsScrollClass}
  >
    {props.skills.length === 0 ? (
      <p className="m-0 rounded-xl bg-card p-6 text-center text-xs text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        {props.labels.noMatchingSkills}
      </p>
    ) : (
      <div className="grid grid-cols-1 gap-3 @[640px]:grid-cols-2">
        {props.skills.map((skill) => (
          <AgentSkillCard
            key={skill.id}
            skill={skill}
            activeTab={props.activeTab}
            selected={props.selectedSkillId === skill.id}
            installed={isSkillInstalled(
              skill,
              props.controlledInstalledIds,
              props.localInstalledIds,
            )}
            enabled={isSkillEnabled(skill, props.controlledEnabledMap, props.localEnabledMap)}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelectSkill={props.onSelectSkill}
            onToggleSkill={props.onToggleSkill}
            onInstallSkill={props.onInstallSkill}
          />
        ))}
      </div>
    )}
  </div>
);
const AgentSkillTriggersSection = ({
  triggers,
  labels,
}: {
  triggers: readonly string[];
  labels: AgentSkillsScreenLabels;
}) => (
  <section className="overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]">
    <div className="flex flex-col gap-0.5 border-b border-border/50 px-3 py-2">
      <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-foreground">
        <Zap className="size-3.5 text-signal" aria-hidden="true" />
        <h3 className="m-0 text-[11.5px] font-semibold">{labels.triggersHeading}</h3>
      </div>
      <p className="m-0 text-[10.5px] text-muted-foreground">{labels.triggersSubtitle}</p>
    </div>
    <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
      {triggers.map((trigger) => (
        <li key={trigger} className="px-3 py-2 text-xs leading-snug text-foreground">
          {trigger}
        </li>
      ))}
    </ul>
  </section>
);

const AgentSkillDependenciesBlock = ({
  dependencies,
  labels,
}: {
  dependencies?: readonly string[];
  labels: AgentSkillsScreenLabels;
}) => (
  <div className="border-t border-border/50 px-3 py-2.5">
    <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
      <Package className="size-3 text-muted-foreground" aria-hidden="true" />
      <span>{labels.dependenciesHeading}</span>
    </div>
    {dependencies && dependencies.length > 0 ? (
      <div className="flex flex-wrap gap-1.5">
        {dependencies.map((dep) => (
          <span
            key={dep}
            className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10.5px] text-foreground"
          >
            {dep}
          </span>
        ))}
      </div>
    ) : (
      <p className="m-0 text-[11px] text-muted-foreground">{labels.emptyDependenciesHint}</p>
    )}
  </div>
);

const AgentSkillPermissionsSection = ({
  skill,
  labels,
}: {
  skill: AgentSkillItem;
  labels: AgentSkillsScreenLabels;
}) => (
  <section className="overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]">
    <div className="flex items-center gap-1.5 border-b border-border/50 px-3 py-2 text-[11.5px] font-semibold text-foreground">
      <Shield className="size-3.5 text-warning" aria-hidden="true" />
      <h3 className="m-0 text-[11.5px] font-semibold">{labels.permissionsHeading}</h3>
    </div>
    <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
      {skill.permissions.map((perm) => (
        <li key={perm.id} className="flex items-center justify-between gap-2 px-3 py-2">
          <div className="min-w-0">
            <div className="text-xs font-medium text-foreground">{perm.name}</div>
            {perm.scope && <div className="text-[11px] text-muted-foreground">{perm.scope}</div>}
          </div>
          {perm.riskLevel && (
            <span className={agentSkillsRiskBadgeVariants({ risk: perm.riskLevel })}>
              {getSkillRiskLabel(perm.riskLevel, labels)}
            </span>
          )}
        </li>
      ))}
    </ul>
    <AgentSkillDependenciesBlock dependencies={skill.dependencies} labels={labels} />
  </section>
);

const AgentSkillRecentRunsSection = ({
  skill,
  labels,
}: {
  skill: AgentSkillItem;
  labels: AgentSkillsScreenLabels;
}) => {
  const runs = skill.recentRuns ?? [];
  return (
    <section className="overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]">
      <div className="flex items-center gap-1.5 border-b border-border/50 px-3 py-2 text-[11.5px] font-semibold text-foreground">
        <Clock className="size-3.5 text-muted-foreground" aria-hidden="true" />
        <h3 className="m-0 text-[11.5px] font-semibold">{labels.recentRunsHeading}</h3>
      </div>
      {runs.length === 0 ? (
        <p className="m-0 px-3 py-2.5 text-[11px] text-muted-foreground">{labels.emptyRunsHint}</p>
      ) : (
        <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
          {runs.map((run) => (
            <li key={run.id} className="flex flex-col gap-1 px-3 py-2">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-medium text-foreground">{run.summary}</span>
                <span className={agentSkillsRunStatusVariants({ status: run.status })}>
                  {getSkillRunStatusLabel(run.status, labels)}
                </span>
              </div>
              <div className="flex items-center gap-3 font-mono text-[10px] text-muted-foreground tabular-nums">
                <span>{run.timeLabel}</span>
                {run.durationLabel && <span>{run.durationLabel}</span>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

interface AgentSkillDrawerStatusBarProps {
  skill: AgentSkillItem;
  installed: boolean;
  enabled: boolean;
  labels: AgentSkillsScreenLabels;
  onToggleSkill: (skill: AgentSkillItem, nextEnabled: boolean) => void;
  onInstallSkill: (skill: AgentSkillItem) => void;
}

const AgentSkillDrawerStatusBar = (props: AgentSkillDrawerStatusBarProps) => (
  <div className="flex items-center justify-between gap-2 rounded-xl bg-card px-3 py-2.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
      <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 text-[10.5px] font-medium text-foreground">
        {props.skill.category}
      </span>
      {props.skill.version && (
        <span className="rounded-[5px] bg-secondary/70 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
          v{props.skill.version}
        </span>
      )}
      {props.skill.author && (
        <span className="truncate text-[11px] text-muted-foreground">{props.skill.author}</span>
      )}
    </div>
    {props.installed ? (
      <div className="flex shrink-0 items-center gap-2">
        <span className="text-[11px] text-muted-foreground">
          {props.enabled ? props.labels.enabledLabel : props.labels.disabledLabel}
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={props.enabled}
          aria-label={props.labels.toggleSkillAriaLabel(props.skill.name)}
          onClick={() => props.onToggleSkill(props.skill, !props.enabled)}
          className={agentSkillsSwitchTrackVariants({ checked: props.enabled })}
        >
          <span className={agentSkillsSwitchThumbVariants({ checked: props.enabled })} />
        </button>
      </div>
    ) : (
      <button
        type="button"
        aria-label={props.labels.installSkillAriaLabel(props.skill.name)}
        onClick={() => props.onInstallSkill(props.skill)}
        className={agentSkillsPrimaryBtnClass}
      >
        <Download className="size-3" aria-hidden="true" />
        <span>{props.labels.installAction}</span>
      </button>
    )}
  </div>
);

const AgentSkillDrawerHeader = ({
  skillName,
  labels,
  onClose,
}: {
  skillName: string;
  labels: AgentSkillsScreenLabels;
  onClose: () => void;
}) => (
  <div className="flex min-h-10 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
    <div className="flex min-w-0 items-center gap-1.5">
      <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
        {labels.drawerHeading}
      </span>
      <h2 className="m-0 truncate text-[12.5px] font-semibold text-foreground">{skillName}</h2>
    </div>
    <button
      type="button"
      aria-label={labels.closeDrawerAriaLabel}
      onClick={onClose}
      className={agentSkillsSecondaryBtnClass}
    >
      <X className="size-3.5" aria-hidden="true" />
    </button>
  </div>
);

interface AgentSkillsDrawerProps {
  skill: AgentSkillItem | null;
  installed: boolean;
  enabled: boolean;
  labels: AgentSkillsScreenLabels;
  onClose: () => void;
  onToggleSkill: (skill: AgentSkillItem, nextEnabled: boolean) => void;
  onInstallSkill: (skill: AgentSkillItem) => void;
}

const AgentSkillsDrawer = (props: AgentSkillsDrawerProps) => {
  const drawerId = useId();
  if (!props.skill) return null;

  return (
    <aside
      aria-label={`${props.labels.drawerRegionLabel} (${drawerId})`}
      data-slot="agent-skills-drawer"
      data-skill-id={props.skill.id}
      className="flex min-h-0 flex-col border-t border-border/60 bg-card @[920px]:w-[360px] @[920px]:shrink-0 @[920px]:border-t-0 @[920px]:border-l"
    >
      <AgentSkillDrawerHeader
        skillName={props.skill.name}
        labels={props.labels}
        onClose={props.onClose}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3.5 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <AgentSkillDrawerStatusBar
          skill={props.skill}
          installed={props.installed}
          enabled={props.enabled}
          labels={props.labels}
          onToggleSkill={props.onToggleSkill}
          onInstallSkill={props.onInstallSkill}
        />
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">
          {props.skill.description}
        </p>
        <AgentSkillTriggersSection triggers={props.skill.triggers} labels={props.labels} />
        <AgentSkillPermissionsSection skill={props.skill} labels={props.labels} />
        <AgentSkillRecentRunsSection skill={props.skill} labels={props.labels} />
      </div>
      {props.installed && (
        <div className="flex shrink-0 items-center gap-1.5 border-t border-border/60 bg-card px-4 py-2 text-[11px] text-success">
          <Check className="size-3.5" aria-hidden="true" />
          <span>{props.labels.installedActionLabel}</span>
        </div>
      )}
    </aside>
  );
};
const EMPTY_AGENT_SKILLS_DATA: AgentSkillsScreenData = {
  skills: [],
};

const useAgentSkillsMutations = <TSource,>(props: AgentSkillsScreenProps<TSource>) => {
  const [localEnabledMap, setLocalEnabledMap] = useState<Readonly<Record<string, boolean>>>(() =>
    Object.create(null),
  );
  const [localInstalledIds, setLocalInstalledIds] = useState<readonly string[]>([]);

  const handleToggleSkill = useCallback(
    (skill: AgentSkillItem, nextEnabled: boolean) => {
      if (props.enabledMap === undefined) {
        setLocalEnabledMap((prev) => ({ ...prev, [skill.id]: nextEnabled }));
      }
      props.onToggleSkill?.(skill, nextEnabled);
    },
    [props],
  );

  const handleInstallSkill = useCallback(
    (skill: AgentSkillItem) => {
      if (props.installedIds === undefined) {
        setLocalInstalledIds((prev) => (prev.includes(skill.id) ? prev : [...prev, skill.id]));
        setLocalEnabledMap((prev) => ({ ...prev, [skill.id]: true }));
      }
      props.onInstallSkill?.(skill);
    },
    [props],
  );

  return { localEnabledMap, localInstalledIds, handleToggleSkill, handleInstallSkill };
};

const useAgentSkillsDerived = (
  skills: readonly AgentSkillItem[],
  activeTab: AgentSkillsTab,
  searchQuery: string,
  selectedSkillId: string | null,
  controlledInstalledIds?: readonly string[],
  localInstalledIds?: readonly string[],
  controlledEnabledMap?: Readonly<Record<string, boolean>>,
  localEnabledMap?: Readonly<Record<string, boolean>>,
) => {
  const installedCount = useMemo(
    () =>
      skills.filter((skill) => isSkillInstalled(skill, controlledInstalledIds, localInstalledIds))
        .length,
    [controlledInstalledIds, localInstalledIds, skills],
  );
  const enabledCount = useMemo(
    () =>
      skills.filter(
        (skill) =>
          isSkillInstalled(skill, controlledInstalledIds, localInstalledIds) &&
          isSkillEnabled(skill, controlledEnabledMap, localEnabledMap),
      ).length,
    [controlledEnabledMap, controlledInstalledIds, localEnabledMap, localInstalledIds, skills],
  );
  const discoverCount = useMemo(() => skills.filter((skill) => !skill.installed).length, [skills]);
  const visibleSkills = useMemo(
    () =>
      filterAgentSkills(skills, activeTab, searchQuery, controlledInstalledIds, localInstalledIds),
    [activeTab, controlledInstalledIds, localInstalledIds, searchQuery, skills],
  );
  const selectedSkill = useMemo(
    () => (selectedSkillId ? (skills.find((item) => item.id === selectedSkillId) ?? null) : null),
    [selectedSkillId, skills],
  );
  return { installedCount, enabledCount, discoverCount, visibleSkills, selectedSkill };
};

const useAgentSkillsControls = <TSource,>(props: AgentSkillsScreenProps<TSource>) => {
  const [activeTab, setActiveTab] = useAgentSkillsControlledState<AgentSkillsTab>(
    props.activeTab,
    props.defaultActiveTab ?? "installed",
    props.onTabChange,
  );
  const [searchQuery, setSearchQuery] = useAgentSkillsControlledState<string>(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchChange,
  );
  const [selectedSkillId, setSelectedSkillId] = useAgentSkillsControlledState<string | null>(
    props.selectedSkillId,
    props.defaultSelectedSkillId ?? null,
  );
  return {
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    selectedSkillId,
    setSelectedSkillId,
  };
};

const useAgentSkillsState = <TSource,>(props: AgentSkillsScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentSkillsScreenData, TSource>(props);
  const model = useMemo<AgentSkillsScreenData>(() => adapted ?? EMPTY_AGENT_SKILLS_DATA, [adapted]);
  const labels = useMemo<AgentSkillsScreenLabels>(
    () => ({ ...DEFAULT_AGENT_SKILLS_LABELS, ...props.labels }),
    [props.labels],
  );
  const controls = useAgentSkillsControls(props);
  const mutations = useAgentSkillsMutations(props);
  const derived = useAgentSkillsDerived(
    model.skills,
    controls.activeTab,
    controls.searchQuery,
    controls.selectedSkillId,
    props.installedIds,
    mutations.localInstalledIds,
    props.enabledMap,
    mutations.localEnabledMap,
  );
  const handleSelectSkill = useCallback(
    (skill: AgentSkillItem | null) => {
      controls.setSelectedSkillId(skill ? skill.id : null);
      props.onSelectSkill?.(skill);
    },
    [controls, props],
  );
  return {
    model,
    labels,
    ...controls,
    handleSelectSkill,
    ...derived,
    ...mutations,
    resolvedStatus: resolveDataStatus(props.status, isAgentSkillsDataEmpty(adapted)),
  };
};

const AgentSkillsSplitWorkspace = <TSource,>({
  panelId,
  state,
  controlledInstalledIds,
  controlledEnabledMap,
  formatValue,
}: {
  panelId: string;
  state: ReturnType<typeof useAgentSkillsState<TSource>>;
  controlledInstalledIds?: readonly string[];
  controlledEnabledMap?: Readonly<Record<string, boolean>>;
  formatValue?: (val: number) => string;
}) => {
  const drawerInstalled = state.selectedSkill
    ? isSkillInstalled(state.selectedSkill, controlledInstalledIds, state.localInstalledIds)
    : false;
  const drawerEnabled = state.selectedSkill
    ? isSkillEnabled(state.selectedSkill, controlledEnabledMap, state.localEnabledMap)
    : false;

  return (
    <div className="flex min-h-0 flex-1 flex-col @[920px]:flex-row">
      <AgentSkillsCatalog
        panelId={panelId}
        activeTab={state.activeTab}
        skills={state.visibleSkills}
        selectedSkillId={state.selectedSkillId}
        controlledInstalledIds={controlledInstalledIds}
        localInstalledIds={state.localInstalledIds}
        controlledEnabledMap={controlledEnabledMap}
        localEnabledMap={state.localEnabledMap}
        labels={state.labels}
        formatValue={formatValue}
        onSelectSkill={state.handleSelectSkill}
        onToggleSkill={state.handleToggleSkill}
        onInstallSkill={state.handleInstallSkill}
      />
      <AgentSkillsDrawer
        skill={state.selectedSkill}
        installed={drawerInstalled}
        enabled={drawerEnabled}
        labels={state.labels}
        onClose={() => state.handleSelectSkill(null)}
        onToggleSkill={state.handleToggleSkill}
        onInstallSkill={state.handleInstallSkill}
      />
    </div>
  );
};

const AgentSkillsBody = <TSource,>({
  state,
  controlledInstalledIds,
  controlledEnabledMap,
  formatValue,
}: {
  state: ReturnType<typeof useAgentSkillsState<TSource>>;
  controlledInstalledIds?: readonly string[];
  controlledEnabledMap?: Readonly<Record<string, boolean>>;
  formatValue?: (val: number) => string;
}) => {
  const panelId = useId();
  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <AgentSkillsHeader
        title={state.model.title}
        subtitle={state.model.subtitle}
        workspaceName={state.model.workspaceName}
        activeTab={state.activeTab}
        installedCount={state.installedCount}
        enabledCount={state.enabledCount}
        discoverCount={state.discoverCount}
        searchQuery={state.searchQuery}
        panelId={panelId}
        labels={state.labels}
        formatValue={formatValue}
        onTabChange={state.setActiveTab}
        onSearchChange={state.setSearchQuery}
      />
      <AgentSkillsSplitWorkspace
        panelId={panelId}
        state={state}
        controlledInstalledIds={controlledInstalledIds}
        controlledEnabledMap={controlledEnabledMap}
        formatValue={formatValue}
      />
    </div>
  );
};

export const AgentSkillsScreen = <TSource = AgentSkillsScreenData,>(
  props: AgentSkillsScreenProps<TSource>,
) => {
  const state = useAgentSkillsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentSkillsProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-skills-screen"
      className={cn(agentSkillsRootVariants({ inShell }), !inShell && props.className)}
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
        <AgentSkillsBody
          state={state}
          controlledInstalledIds={props.installedIds}
          controlledEnabledMap={props.enabledMap}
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
