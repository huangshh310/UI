// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import {
  BadgeCheck,
  CalendarClock,
  FolderKanban,
  LayoutGrid,
  PanelLeftClose,
  PanelLeftOpen,
  PlaySquare,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { motion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export const sidebarRootClass = (
  collapsed: boolean,
  variant: AgentOpsStyleVariant,
  className?: string,
): string =>
  cn(
    "relative flex h-full shrink-0 flex-col gap-3 overflow-hidden rounded-xl bg-sidebar px-3 pt-3.5 pb-3 text-foreground antialiased",
    "transition-[width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
    collapsed ? "w-14" : "w-[272px]",
    variant === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
    className,
  );

export const sidebarIconBtnClass = (size: "sm" | "md" | "lg", elevated = false): string =>
  cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border-0 text-muted-foreground transition-colors duration-150",
    "hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    size === "sm" && "size-6",
    size === "md" && "size-7",
    size === "lg" && "size-8",
    elevated
      ? "bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)] hover:bg-card"
      : "bg-transparent",
  );

export const navRowButtonClass = (active: boolean, collapsed: boolean): string =>
  cn(
    "group relative flex cursor-pointer items-center rounded-md border-0 text-[13px] leading-5 transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
    collapsed ? "mx-auto size-8 justify-center p-0" : "h-8 w-full gap-2.5 pr-1.5 pl-2 text-left",
    active
      ? "bg-accent font-medium text-foreground"
      : "bg-transparent text-foreground hover:bg-accent/70",
  );

export const navKbdClass = (): string =>
  "inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-card px-1.5 text-[11px] leading-4 font-medium text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)]";

export const navBadgeClass = (): string =>
  "inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-info-soft px-1.5 text-xs leading-none font-medium text-info tabular-nums";

export const agentCardClass = (active: boolean, variant: AgentOpsStyleVariant): string =>
  cn(
    "relative grid grid-cols-[minmax(0,1fr)_auto] gap-y-2.5 rounded-[10px] bg-card px-3 pt-2.5 pb-3 transition-shadow duration-150",
    variant === "classic"
      ? "border border-border shadow-xs hover:shadow-sm"
      : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_2px_6px_rgba(0,0,0,0.06)]",
    active && "ring-1 ring-border-strong",
  );

export const agentCollapsedTileClass = (active: boolean, enabled: boolean): string =>
  cn(
    "mx-auto flex size-8 cursor-pointer items-center justify-center rounded-lg border-0 transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    active
      ? "bg-accent ring-1 ring-border-strong"
      : "bg-card shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-accent",
    !enabled && "opacity-60",
  );

export const agentSwitchTrackClass = (checked: boolean): string =>
  cn(
    "relative z-10 inline-flex h-4 w-7 shrink-0 cursor-pointer items-center rounded-full border-0 p-0.5 transition-colors duration-200",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    checked ? "bg-primary" : "bg-secondary ring-1 ring-inset ring-input",
  );

export const agentSwitchThumbClass = (checked: boolean): string =>
  cn(
    "pointer-events-none block size-3 rounded-full shadow-xs transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
    checked ? "translate-x-3 bg-primary-foreground" : "translate-x-0 bg-card",
  );

export const toolChipClass = (index: number, disabled: boolean): string =>
  cn(
    "inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)] transition-[filter,opacity] duration-200",
    index > 0 && "-ml-1.5",
    disabled && "opacity-50 grayscale",
  );

export const markCellColorClass = (tone: AgentOpsMarkTone): string => {
  if (tone === "teal") return "bg-palette-teal";
  if (tone === "purple") return "bg-palette-purple";
  if (tone === "amber") return "bg-palette-amber";
  if (tone === "green") return "bg-palette-green";
  return "bg-palette-blue";
};

export const healthDotClass = (tone: AgentOpsHealthTone): string => {
  if (tone === "warn") return "size-1.5 shrink-0 rounded-full bg-warning";
  if (tone === "bad") return "size-1.5 shrink-0 rounded-full bg-destructive";
  return "size-1.5 shrink-0 rounded-full bg-success";
};

export const barFillClass = (
  empty: boolean,
  hasRetry: boolean,
  dimmed: boolean,
  isCurrent: boolean,
): string => {
  const base =
    "block h-full w-full origin-bottom rounded-[2px] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
  if (empty) return `${base} bg-foreground/[0.06]`;
  const color = hasRetry ? "bg-palette-pink" : "bg-palette-blue";
  const fade = dimmed ? "opacity-35" : isCurrent ? "opacity-75" : "";
  return cn(base, color, fade);
};
export type AgentOpsStyleVariant = "clean" | "classic";

export type AgentOpsHealthTone = "ok" | "warn" | "bad";

export type AgentOpsMarkTone = "blue" | "teal" | "purple" | "amber" | "green";

export type AgentOpsToolTone =
  "mail" | "crm" | "chat" | "billing" | "docs" | "code" | "webhook" | "db";

export type AgentOpsNavIcon =
  "search" | "agents" | "runs" | "approvals" | "schedules" | "folder" | "shield";

export interface AgentOpsToolItem {
  id: string;
  label: string;
  tone?: AgentOpsToolTone;
  icon?: ReactNode;
}

export interface AgentOpsNavItem {
  id: string;
  label: string;
  icon?: AgentOpsNavIcon | ReactNode;
  shortcut?: string;
  count?: number;
  badge?: boolean;
  selectable?: boolean;
}

export interface AgentOpsPinnedAgent {
  id: string;
  name: string;
  enabled: boolean;
  busy?: boolean;
  runsCount: number;
  markPattern?: readonly number[];
  markTone?: AgentOpsMarkTone;
  tools: readonly AgentOpsToolItem[];
}

export interface AgentOpsHourBucket {
  hour: number;
  label?: string;
  runs: number;
  hasRetry?: boolean;
  isCurrent?: boolean;
}

export interface AgentOpsActivitySummary {
  title?: string;
  healthLabel?: string;
  healthTone?: AgentOpsHealthTone;
  totalRuns?: number;
  retryCount?: number;
  buckets: readonly AgentOpsHourBucket[];
}

export interface AgentOpsUser {
  name: string;
  role: string;
  avatar?: string;
}

export interface AgentOpsWorkspace {
  name: string;
  logo?: ReactNode;
}

export interface AgentOpsActiveMeta {
  kind: "nav" | "agent";
  label: string;
}

export interface AgentOpsSidebarData {
  workspace: AgentOpsWorkspace;
  navItems: readonly AgentOpsNavItem[];
  pinnedAgents: readonly AgentOpsPinnedAgent[];
  activity?: AgentOpsActivitySummary;
  user?: AgentOpsUser;
}

export interface AgentOpsSidebarTextLabels extends DataStateLabels {
  sidebarLabel: string;
  primaryNavLabel: string;
  collapseLabel: string;
  expandLabel: string;
  pinnedGroupLabel: string;
  filterAgentsLabel: string;
  activityGroupLabel: string;
  histogramLabel: string;
  nowSuffix: string;
  withRetriesLabel: string;
  noRetriesLabel: string;
  pausedLabel: string;
  runsUnit: string;
  retriesUnit: string;
  settingsLabel: string;
  toggleAgentLabel: (name: string, enabled: boolean) => string;
}

export interface AgentOpsSidebarBaseProps
  extends Omit<ComponentProps<"aside">, "onSelect">, DataStatusProps {
  variant?: AgentOpsStyleVariant;
  workspace?: AgentOpsWorkspace;
  navItems?: readonly AgentOpsNavItem[];
  pinnedAgents?: readonly AgentOpsPinnedAgent[];
  activity?: AgentOpsActivitySummary;
  user?: AgentOpsUser;
  activeId?: string;
  defaultActiveId?: string;
  onActiveChange?: (id: string, meta: AgentOpsActiveMeta) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  onToggleAgent?: (agentId: string, enabled: boolean) => void;
  onQuickFind?: () => void;
  onFilterAgents?: () => void;
  onWorkspaceClick?: () => void;
  onSettingsClick?: () => void;
  liveTicker?: boolean;
  liveIntervalMs?: number;
  label?: string;
  textLabels?: Partial<AgentOpsSidebarTextLabels>;
}

export type AgentOpsSidebarProps<TSource = AgentOpsSidebarData> = AgentOpsSidebarBaseProps &
  DataSourceProps<AgentOpsSidebarData, TSource>;
const DEFAULT_AGENT_OPS_LABELS: AgentOpsSidebarTextLabels = {
  loading: "正在加载智能体运维侧边栏…",
  empty: "暂无可用的导航或智能体数据",
  error: "智能体运维数据加载失败",
  retry: "重新加载",
  sidebarLabel: "智能体运维导航",
  primaryNavLabel: "主导航",
  collapseLabel: "收起侧边栏",
  expandLabel: "展开侧边栏",
  pinnedGroupLabel: "置顶智能体",
  filterAgentsLabel: "筛选置顶智能体",
  activityGroupLabel: "过去 24 小时",
  histogramLabel: "24 小时运行分布，使用左右方向键查看各时段详情",
  nowSuffix: "当前",
  withRetriesLabel: "含自动重试",
  noRetriesLabel: "无重试",
  pausedLabel: "已暂停",
  runsUnit: "次运行",
  retriesUnit: "次重试",
  settingsLabel: "工作区设置",
  toggleAgentLabel: (name, enabled) => `${enabled ? "暂停" : "启用"}${name}`,
};

const DEFAULT_MARK_PATTERNS: readonly (readonly number[])[] = [
  [0, 2, 4, 6, 7, 8],
  [3, 4, 5, 6, 7, 8],
  [0, 1, 3, 4, 7, 8],
  [1, 2, 4, 5, 6, 8],
];

const DEFAULT_MARK_TONES: readonly AgentOpsMarkTone[] = [
  "blue",
  "teal",
  "purple",
  "amber",
  "green",
];

const isSafeOpsAvatarUrl = (url?: string): boolean => {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
};

const extractOpsInitials = (name: string): string => {
  const clean = name.trim();
  if (!clean) return "?";
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
};

const resolveMarkCells = (pattern: readonly number[] | undefined, index: number): Set<number> =>
  new Set(
    pattern ?? DEFAULT_MARK_PATTERNS[index % DEFAULT_MARK_PATTERNS.length] ?? [0, 2, 4, 6, 7, 8],
  );

const resolveMarkTone = (tone: AgentOpsMarkTone | undefined, index: number): AgentOpsMarkTone =>
  tone ?? DEFAULT_MARK_TONES[index % DEFAULT_MARK_TONES.length] ?? "blue";

const formatHourRange = (hour: number): string => {
  const start = String(((hour % 24) + 24) % 24).padStart(2, "0");
  const end = String((((hour + 1) % 24) + 24) % 24).padStart(2, "0");
  return `${start}:00–${end}:00`;
};

interface NormalizedActivityMetrics {
  buckets: readonly AgentOpsHourBucket[];
  maxRuns: number;
  totalRuns: number;
  retryCount: number;
}

const computeActivityMetrics = (
  activity: AgentOpsActivitySummary,
  extraRuns: number,
): NormalizedActivityMetrics => {
  const buckets = activity.buckets.map((bucket) =>
    bucket.isCurrent && extraRuns > 0 ? { ...bucket, runs: bucket.runs + extraRuns } : bucket,
  );
  const maxRuns = Math.max(1, ...buckets.map((b) => b.runs));
  const summedRuns = buckets.reduce((acc, b) => acc + b.runs, 0);
  const totalRuns = (activity.totalRuns ?? summedRuns) + extraRuns;
  const retryCount = activity.retryCount ?? buckets.filter((b) => b.hasRetry).length;
  return { buckets, maxRuns, totalRuns, retryCount };
};

const resolveDefaultActiveId = (
  navItems: readonly AgentOpsNavItem[],
  pinnedAgents: readonly AgentOpsPinnedAgent[],
): string => {
  const firstAgent = pinnedAgents[0];
  if (firstAgent) return firstAgent.id;
  const firstSelectableNav = navItems.find((item) => item.selectable ?? !item.shortcut);
  return firstSelectableNav?.id ?? "";
};

const computeTooltipLeftPercent = (index: number, count: number): number => {
  if (count <= 0) return 50;
  return ((index + 0.5) / count) * 100;
};

const nextHistogramBarIndex = (key: string, current: number, total: number): number | null => {
  if (key === "ArrowLeft") return Math.max(0, current - 1);
  if (key === "ArrowRight") return Math.min(total - 1, current + 1);
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return null;
};

const formatBarAriaLabel = (
  bucket: AgentOpsHourBucket,
  labels: AgentOpsSidebarTextLabels,
): string => {
  const rangeLabel = bucket.label ?? formatHourRange(bucket.hour);
  const retryText = bucket.hasRetry ? labels.withRetriesLabel : labels.noRetriesLabel;
  return `${rangeLabel}，${bucket.runs} ${labels.runsUnit}，${retryText}`;
};
const subscribeReduced = (onChange: () => void): (() => void) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => undefined;
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

const readReduced = (): boolean => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

const useOpsReducedMotion = (): boolean =>
  useSyncExternalStore(subscribeReduced, readReduced, () => false);

function useLiveOpsTicker(enabled: boolean, reducedMotion: boolean, intervalMs = 2800): number {
  const [ticks, setTicks] = useState(0);
  useEffect(() => {
    if (!enabled || reducedMotion) return;
    const id = window.setInterval(() => setTicks((prev) => prev + 1), Math.max(800, intervalMs));
    return () => window.clearInterval(id);
  }, [enabled, intervalMs, reducedMotion]);
  return ticks;
}

const applyAgentState = (
  agents: readonly AgentOpsPinnedAgent[],
  overrides: Record<string, boolean>,
  ticks: number,
): readonly AgentOpsPinnedAgent[] =>
  agents.map((agent) => {
    const enabled = Object.hasOwn(overrides, agent.id)
      ? Boolean(overrides[agent.id])
      : agent.enabled;
    return { ...agent, enabled, runsCount: enabled ? agent.runsCount + ticks : agent.runsCount };
  });

interface SidebarInteractiveState {
  collapsed: boolean;
  activeId: string;
  resolvedAgents: readonly AgentOpsPinnedAgent[];
  toggleCollapse: () => void;
  selectNav: (item: AgentOpsNavItem) => void;
  selectAgent: (agent: AgentOpsPinnedAgent) => void;
  toggleAgent: (agentId: string, nextEnabled: boolean) => void;
}

function useSelectionCallbacks<TSource>(
  props: AgentOpsSidebarProps<TSource>,
  setInnerActiveId: (id: string) => void,
) {
  const selectNav = useCallback(
    (item: AgentOpsNavItem) => {
      if (props.activeId === undefined) setInnerActiveId(item.id);
      props.onActiveChange?.(item.id, { kind: "nav", label: item.label });
    },
    [props, setInnerActiveId],
  );
  const selectAgent = useCallback(
    (agent: AgentOpsPinnedAgent) => {
      if (props.activeId === undefined) setInnerActiveId(agent.id);
      props.onActiveChange?.(agent.id, { kind: "agent", label: agent.name });
    },
    [props, setInnerActiveId],
  );
  return { selectNav, selectAgent };
}

function useSidebarState<TSource>(
  props: AgentOpsSidebarProps<TSource>,
  navItems: readonly AgentOpsNavItem[],
  pinnedAgents: readonly AgentOpsPinnedAgent[],
  ticks: number,
): SidebarInteractiveState {
  const [innerCollapsed, setInnerCollapsed] = useState(props.defaultCollapsed ?? false);
  const [innerActiveId, setInnerActiveId] = useState(
    () => props.defaultActiveId ?? resolveDefaultActiveId(navItems, pinnedAgents),
  );
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const collapsed = props.collapsed ?? innerCollapsed;
  const activeId = props.activeId ?? innerActiveId;
  const resolvedAgents = useMemo(
    () => applyAgentState(pinnedAgents, overrides, ticks),
    [overrides, pinnedAgents, ticks],
  );
  const toggleCollapse = useCallback(() => {
    const next = !collapsed;
    if (props.collapsed === undefined) setInnerCollapsed(next);
    props.onCollapsedChange?.(next);
  }, [collapsed, props]);
  const { selectNav, selectAgent } = useSelectionCallbacks(props, setInnerActiveId);
  const toggleAgent = useCallback(
    (agentId: string, nextEnabled: boolean) => {
      setOverrides((prev) => ({ ...prev, [agentId]: nextEnabled }));
      props.onToggleAgent?.(agentId, nextEnabled);
    },
    [props],
  );
  return {
    collapsed,
    activeId,
    resolvedAgents,
    toggleCollapse,
    selectNav,
    selectAgent,
    toggleAgent,
  };
}
const MARK_CELL_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;
const TWINKLE_DELAYS = [0, 0.24, 0.12, 0.36, 0.48, 0.18, 0.3, 0.42, 0.08] as const;

function DefaultWorkspaceGlyph() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="4.5" height="4.5" rx="1.2" fill="currentColor" />
      <rect x="9.5" y="2" width="4.5" height="4.5" rx="1.2" fill="currentColor" opacity="0.55" />
      <rect x="2" y="9.5" width="4.5" height="4.5" rx="1.2" fill="currentColor" opacity="0.55" />
      <rect x="9.5" y="9.5" width="4.5" height="4.5" rx="1.2" fill="currentColor" />
    </svg>
  );
}

function renderNavGlyph(icon: AgentOpsNavIcon | ReactNode | undefined): ReactNode {
  if (icon && typeof icon !== "string") return icon;
  switch (icon) {
    case "search":
      return <Search size={15} strokeWidth={1.75} aria-hidden="true" />;
    case "agents":
      return <LayoutGrid size={15} strokeWidth={1.75} aria-hidden="true" />;
    case "runs":
      return <PlaySquare size={15} strokeWidth={1.75} aria-hidden="true" />;
    case "approvals":
      return <BadgeCheck size={15} strokeWidth={1.75} aria-hidden="true" />;
    case "schedules":
      return <CalendarClock size={15} strokeWidth={1.75} aria-hidden="true" />;
    case "folder":
      return <FolderKanban size={15} strokeWidth={1.75} aria-hidden="true" />;
    case "shield":
      return <ShieldCheck size={15} strokeWidth={1.75} aria-hidden="true" />;
    default:
      return <LayoutGrid size={15} strokeWidth={1.75} aria-hidden="true" />;
  }
}

function SidebarFoldGlyph({ collapsed }: { collapsed: boolean }) {
  return collapsed ? (
    <PanelLeftOpen size={15} strokeWidth={1.75} aria-hidden="true" />
  ) : (
    <PanelLeftClose size={15} strokeWidth={1.75} aria-hidden="true" />
  );
}

function FilterGlyph() {
  return <SlidersHorizontal size={13} strokeWidth={1.75} aria-hidden="true" />;
}

function SettingsGlyph() {
  return <Settings size={15} strokeWidth={1.75} aria-hidden="true" />;
}

const MailToolSvg = () => (
  <>
    <rect
      x="1.5"
      y="3"
      width="11"
      height="8"
      rx="1.8"
      fill="var(--ui-palette-red)"
      opacity="0.16"
    />
    <path
      d="M2.2 4.2L7 7.6L11.8 4.2"
      stroke="var(--ui-palette-red)"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2.2 4.2V9.8"
      stroke="var(--ui-palette-blue)"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path
      d="M11.8 4.2V9.8"
      stroke="var(--ui-palette-green)"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </>
);

const CrmToolSvg = () => (
  <>
    <circle cx="7" cy="7" r="2.2" stroke="var(--ui-palette-orange)" strokeWidth="1.5" />
    <circle cx="11.2" cy="3.2" r="1.3" fill="var(--ui-palette-orange)" />
    <circle cx="3" cy="10.8" r="1.3" fill="var(--ui-palette-amber)" />
    <path
      d="M8.6 5.5L10.3 4.1M5.4 8.5L3.9 9.9"
      stroke="var(--ui-palette-orange)"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
  </>
);

const ChatToolSvg = () => (
  <>
    <rect x="2.2" y="2.2" width="4" height="4" rx="1.2" fill="var(--ui-palette-cyan)" />
    <rect x="7.8" y="2.2" width="4" height="4" rx="1.2" fill="var(--ui-palette-green)" />
    <rect x="2.2" y="7.8" width="4" height="4" rx="1.2" fill="var(--ui-palette-pink)" />
    <rect x="7.8" y="7.8" width="4" height="4" rx="1.2" fill="var(--ui-palette-amber)" />
  </>
);

const BillingToolSvg = () => (
  <>
    <rect x="1.8" y="2.2" width="10.4" height="9.6" rx="2.2" fill="var(--ui-palette-purple)" />
    <path
      d="M4.6 5.6H9.4M4.6 8.4H7.8"
      stroke="var(--ui-primary-foreground)"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </>
);

const DocsToolSvg = () => (
  <>
    <rect
      x="2.4"
      y="1.8"
      width="9.2"
      height="10.4"
      rx="1.8"
      stroke="var(--ui-foreground)"
      strokeWidth="1.3"
    />
    <path
      d="M4.8 5H9.2M4.8 7.5H9.2M4.8 9.8H7.4"
      stroke="var(--ui-foreground)"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </>
);

const CodeToolSvg = () => (
  <>
    <path
      d="M4.8 4.4L2.2 7L4.8 9.6"
      stroke="var(--ui-palette-teal)"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.2 4.4L11.8 7L9.2 9.6"
      stroke="var(--ui-palette-blue)"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </>
);

const WebhookToolSvg = () => (
  <>
    <circle cx="4.2" cy="9.5" r="1.8" stroke="var(--ui-palette-purple)" strokeWidth="1.4" />
    <circle cx="9.8" cy="9.5" r="1.8" stroke="var(--ui-palette-pink)" strokeWidth="1.4" />
    <circle cx="7" cy="4.2" r="1.8" stroke="var(--ui-palette-blue)" strokeWidth="1.4" />
  </>
);

const DbToolSvg = () => (
  <>
    <ellipse cx="7" cy="3.6" rx="4.2" ry="1.6" stroke="var(--ui-palette-green)" strokeWidth="1.3" />
    <path
      d="M2.8 3.6V10.2C2.8 11.1 4.7 11.8 7 11.8C9.3 11.8 11.2 11.1 11.2 10.2V3.6"
      stroke="var(--ui-palette-green)"
      strokeWidth="1.3"
    />
  </>
);

const TOOL_SVG_MAP: Record<AgentOpsToolTone, () => ReactNode> = {
  mail: MailToolSvg,
  crm: CrmToolSvg,
  chat: ChatToolSvg,
  billing: BillingToolSvg,
  docs: DocsToolSvg,
  code: CodeToolSvg,
  webhook: WebhookToolSvg,
  db: DbToolSvg,
};

function ToolToneGlyph({ tone }: { tone: AgentOpsToolTone }) {
  const Body = TOOL_SVG_MAP[tone];
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <Body />
    </svg>
  );
}

function AgentPixelMark({
  pattern,
  tone,
  index,
  enabled,
  busy,
  reducedMotion,
}: {
  pattern?: readonly number[];
  tone?: AgentOpsMarkTone;
  index: number;
  enabled: boolean;
  busy: boolean;
  reducedMotion: boolean;
}) {
  const litCells = resolveMarkCells(pattern, index);
  const cellColor = markCellColorClass(resolveMarkTone(tone, index));
  const animateBusy = enabled && busy && !reducedMotion;

  return (
    <span
      aria-hidden="true"
      data-busy={animateBusy ? "true" : undefined}
      className={`grid size-4 shrink-0 grid-cols-3 place-content-center gap-[1.5px] transition-opacity duration-200 ${
        enabled ? "opacity-100" : "opacity-40"
      }`}
    >
      {MARK_CELL_INDICES.map((cell) => {
        const isLit = litCells.has(cell);
        if (!isLit)
          return <span key={cell} className="size-[3px] rounded-[0.75px] bg-transparent" />;
        if (!animateBusy) {
          return <span key={cell} className={`size-[3px] rounded-[0.75px] ${cellColor}`} />;
        }
        return (
          <motion.span
            key={cell}
            className={`size-[3px] rounded-[0.75px] ${cellColor}`}
            animate={{ opacity: [1, 0.25, 1] }}
            transition={{
              duration: 1.2,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
              delay: TWINKLE_DELAYS[cell] ?? 0,
            }}
          />
        );
      })}
    </span>
  );
}
const MAX_VISIBLE_TOOLS = 4;

function AgentToolChain({
  tools,
  disabled,
}: {
  tools: readonly AgentOpsToolItem[];
  disabled: boolean;
}) {
  const visible = tools.slice(0, MAX_VISIBLE_TOOLS);
  const overflow = Math.max(0, tools.length - MAX_VISIBLE_TOOLS);

  return (
    <div className="flex items-center">
      {visible.map((tool, idx) => (
        <span
          key={tool.id}
          title={tool.label}
          className={toolChipClass(idx, disabled)}
          style={{ zIndex: visible.length - idx }}
        >
          {tool.icon ?? <ToolToneGlyph tone={tool.tone ?? "code"} />}
        </span>
      ))}
      {overflow > 0 ? (
        <span
          className={`${toolChipClass(visible.length, disabled)} text-[11px] font-medium text-muted-foreground tabular-nums`}
        >
          +{overflow}
        </span>
      ) : null}
    </div>
  );
}

function AgentCardHeader({
  agent,
  index,
  reducedMotion,
  labels,
  onToggle,
}: {
  agent: AgentOpsPinnedAgent;
  index: number;
  reducedMotion: boolean;
  labels: AgentOpsSidebarTextLabels;
  onToggle: () => void;
}) {
  const handleSwitchClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onToggle();
  };

  return (
    <>
      <div className="pointer-events-none relative z-10 flex h-5 min-w-0 items-center gap-2.5">
        <AgentPixelMark
          pattern={agent.markPattern}
          tone={agent.markTone}
          index={index}
          enabled={agent.enabled}
          busy={Boolean(agent.busy)}
          reducedMotion={reducedMotion}
        />
        <span className="truncate text-[13px] leading-5 font-medium text-foreground">
          {agent.name}
        </span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={agent.enabled}
        aria-label={labels.toggleAgentLabel(agent.name, agent.enabled)}
        onClick={handleSwitchClick}
        className={agentSwitchTrackClass(agent.enabled)}
      >
        <span aria-hidden="true" className={agentSwitchThumbClass(agent.enabled)} />
      </button>
    </>
  );
}

function ExpandedAgentCard({
  agent,
  index,
  active,
  variant,
  reducedMotion,
  labels,
  onSelect,
  onToggle,
}: {
  agent: AgentOpsPinnedAgent;
  index: number;
  active: boolean;
  variant: AgentOpsStyleVariant;
  reducedMotion: boolean;
  labels: AgentOpsSidebarTextLabels;
  onSelect: () => void;
  onToggle: () => void;
}) {
  return (
    <li
      data-agent-id={agent.id}
      data-off={agent.enabled ? undefined : "true"}
      className={agentCardClass(active, variant)}
    >
      <button
        type="button"
        aria-label={agent.name}
        aria-current={active ? "page" : undefined}
        onClick={onSelect}
        className="absolute inset-0 z-0 cursor-pointer rounded-[10px] border-0 bg-transparent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      />
      <AgentCardHeader
        agent={agent}
        index={index}
        reducedMotion={reducedMotion}
        labels={labels}
        onToggle={onToggle}
      />
      <div className="pointer-events-none relative z-10 col-span-2 flex items-center justify-between gap-2">
        <AgentToolChain tools={agent.tools} disabled={!agent.enabled} />
        <span className="shrink-0 text-xs leading-4 text-muted-foreground tabular-nums">
          {agent.enabled ? `${agent.runsCount} ${labels.runsUnit}` : labels.pausedLabel}
        </span>
      </div>
    </li>
  );
}

function CollapsedAgentTile({
  agent,
  index,
  active,
  reducedMotion,
  onSelect,
}: {
  agent: AgentOpsPinnedAgent;
  index: number;
  active: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
}) {
  return (
    <li data-agent-id={agent.id}>
      <button
        type="button"
        title={agent.name}
        aria-label={agent.name}
        aria-current={active ? "page" : undefined}
        onClick={onSelect}
        className={agentCollapsedTileClass(active, agent.enabled)}
      >
        <AgentPixelMark
          pattern={agent.markPattern}
          tone={agent.markTone}
          index={index}
          enabled={agent.enabled}
          busy={Boolean(agent.busy)}
          reducedMotion={reducedMotion}
        />
      </button>
    </li>
  );
}

interface PinnedAgentsGroupProps {
  agents: readonly AgentOpsPinnedAgent[];
  activeId: string;
  collapsed: boolean;
  variant: AgentOpsStyleVariant;
  reducedMotion: boolean;
  labels: AgentOpsSidebarTextLabels;
  onSelectAgent: (agent: AgentOpsPinnedAgent) => void;
  onToggleAgent: (agentId: string, nextEnabled: boolean) => void;
  onFilterAgents?: () => void;
}

function PinnedGroupHeader({
  labels,
  onFilterAgents,
}: {
  labels: AgentOpsSidebarTextLabels;
  onFilterAgents?: () => void;
}) {
  return (
    <div className="flex h-6 items-center justify-between pr-0.5 pl-2">
      <span className="text-xs leading-4 font-medium text-muted-foreground">
        {labels.pinnedGroupLabel}
      </span>
      <button
        type="button"
        aria-label={labels.filterAgentsLabel}
        onClick={onFilterAgents}
        className={sidebarIconBtnClass("sm")}
      >
        <FilterGlyph />
      </button>
    </div>
  );
}

function PinnedAgentsGroup(props: PinnedAgentsGroupProps) {
  const { agents, activeId, collapsed, labels } = props;
  if (agents.length === 0) return null;
  const listClass = collapsed
    ? "m-0 flex list-none flex-col gap-1.5 p-0"
    : "m-0 flex list-none flex-col gap-2 p-0";

  return (
    <section aria-label={labels.pinnedGroupLabel} className="flex flex-col gap-1.5">
      {collapsed ? null : (
        <PinnedGroupHeader labels={labels} onFilterAgents={props.onFilterAgents} />
      )}
      <ul className={listClass}>
        {agents.map((agent, index) =>
          collapsed ? (
            <CollapsedAgentTile
              key={agent.id}
              agent={agent}
              index={index}
              active={activeId === agent.id}
              reducedMotion={props.reducedMotion}
              onSelect={() => props.onSelectAgent(agent)}
            />
          ) : (
            <ExpandedAgentCard
              key={agent.id}
              agent={agent}
              index={index}
              active={activeId === agent.id}
              variant={props.variant}
              reducedMotion={props.reducedMotion}
              labels={labels}
              onSelect={() => props.onSelectAgent(agent)}
              onToggle={() => props.onToggleAgent(agent.id, !agent.enabled)}
            />
          ),
        )}
      </ul>
    </section>
  );
}
const AXIS_TICKS = ["00", "06", "12", "18", "23"] as const;

function ActivityBarTooltip({
  bucket,
  index,
  total,
  labels,
}: {
  bucket: AgentOpsHourBucket;
  index: number;
  total: number;
  labels: AgentOpsSidebarTextLabels;
}) {
  const leftPercent = computeTooltipLeftPercent(index, total);
  const rangeLabel = bucket.label ?? formatHourRange(bucket.hour);
  const heading = bucket.isCurrent ? `${rangeLabel} · ${labels.nowSuffix}` : rangeLabel;

  return (
    <div
      data-aos-tooltip=""
      style={{ left: `clamp(72px, ${leftPercent}%, calc(100% - 72px))` }}
      className="pointer-events-none absolute bottom-[calc(100%+8px)] z-20 w-36 -translate-x-1/2 rounded-lg bg-popover px-2.5 py-2 text-xs leading-4 text-popover-foreground shadow-md ring-1 ring-border transition-[left,opacity] duration-150"
    >
      <p className="m-0 font-medium text-popover-foreground tabular-nums">{heading}</p>
      <div className="mt-1.5 flex items-center gap-1.5 text-muted-foreground tabular-nums">
        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-[2px] bg-palette-blue" />
        <span>
          {bucket.runs} {labels.runsUnit}
        </span>
      </div>
      <div className="mt-1 flex items-center gap-1.5 text-muted-foreground">
        <span
          aria-hidden="true"
          className={
            bucket.hasRetry
              ? "size-1.5 shrink-0 rounded-[2px] bg-palette-pink"
              : "size-1.5 shrink-0 rounded-[2px] bg-foreground/20"
          }
        />
        <span>{bucket.hasRetry ? labels.withRetriesLabel : labels.noRetriesLabel}</span>
      </div>
    </div>
  );
}

function BarVisualFill({
  bucket,
  maxRuns,
  dimmed,
  reducedMotion,
}: {
  bucket: AgentOpsHourBucket;
  maxRuns: number;
  dimmed: boolean;
  reducedMotion: boolean;
}) {
  const empty = bucket.runs <= 0;
  const ratio = empty ? 1 : Math.max(0.14, bucket.runs / maxRuns);
  const pulse = Boolean(bucket.isCurrent && !empty && !reducedMotion);

  return (
    <span
      style={{ transform: `scaleY(${ratio})` }}
      className={barFillClass(empty, Boolean(bucket.hasRetry), dimmed, Boolean(bucket.isCurrent))}
    >
      {pulse ? (
        <motion.span
          aria-hidden="true"
          className="block size-full rounded-[2px] bg-primary-foreground/35"
          animate={{ opacity: [0.15, 0.55, 0.15] }}
          transition={{ duration: 1.6, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
        />
      ) : null}
    </span>
  );
}

interface HistogramBarButtonProps {
  bucket: AgentOpsHourBucket;
  index: number;
  maxRuns: number;
  activeIndex: number | null;
  rovingIndex: number;
  reducedMotion: boolean;
  labels: AgentOpsSidebarTextLabels;
  onMountButton: (el: HTMLButtonElement | null) => void;
  onActivate: () => void;
  onClear: () => void;
  onKeyDown: (event: ReactKeyboardEvent<HTMLButtonElement>) => void;
}

function HistogramBarButton({
  bucket,
  index,
  maxRuns,
  activeIndex,
  rovingIndex,
  reducedMotion,
  labels,
  onMountButton,
  onActivate,
  onClear,
  onKeyDown,
}: HistogramBarButtonProps) {
  const isActive = activeIndex === index;
  const dimmed = activeIndex !== null && !isActive;

  return (
    <button
      ref={onMountButton}
      type="button"
      tabIndex={index === rovingIndex ? 0 : -1}
      aria-label={formatBarAriaLabel(bucket, labels)}
      data-bar-index={index}
      data-retry={bucket.hasRetry ? "true" : undefined}
      data-now={bucket.isCurrent ? "true" : undefined}
      data-on={isActive ? "true" : undefined}
      onMouseEnter={onActivate}
      onMouseLeave={onClear}
      onFocus={onActivate}
      onBlur={onClear}
      onKeyDown={onKeyDown}
      className="relative flex h-12 min-w-0 flex-1 cursor-pointer items-end border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
    >
      <BarVisualFill
        bucket={bucket}
        maxRuns={maxRuns}
        dimmed={dimmed}
        reducedMotion={reducedMotion}
      />
    </button>
  );
}

function ActivityHeader({
  title,
  healthLabel,
  healthTone,
}: {
  title: string;
  healthLabel?: string;
  healthTone: "ok" | "warn" | "bad";
}) {
  return (
    <div className="flex items-center justify-between px-1">
      <span className="text-xs leading-4 font-medium text-muted-foreground">{title}</span>
      {healthLabel ? (
        <span className="flex items-center gap-1.5 text-xs leading-4 font-medium text-foreground">
          <span aria-hidden="true" className={healthDotClass(healthTone)} />
          <span>{healthLabel}</span>
        </span>
      ) : null}
    </div>
  );
}

function ActivitySummaryFooter({
  totalRuns,
  retryCount,
  labels,
}: {
  totalRuns: number;
  retryCount: number;
  labels: AgentOpsSidebarTextLabels;
}) {
  return (
    <>
      <div className="flex items-center justify-between px-1 text-[10px] leading-3 text-muted-foreground tabular-nums">
        {AXIS_TICKS.map((tick) => (
          <span key={tick}>{tick}</span>
        ))}
      </div>
      <div className="flex items-center justify-between px-1 text-xs leading-4 tabular-nums">
        <span className="font-medium text-foreground">
          {totalRuns} {labels.runsUnit}
        </span>
        <span className="text-muted-foreground">
          {retryCount} {labels.retriesUnit}
        </span>
      </div>
    </>
  );
}

interface HistogramFieldsetProps {
  buckets: readonly AgentOpsHourBucket[];
  maxRuns: number;
  reducedMotion: boolean;
  labels: AgentOpsSidebarTextLabels;
}

function useHistogramNavigation(count: number) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [rovingIndex, setRovingIndex] = useState(() => Math.max(0, count - 1));
  const barRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = useCallback(
    (index: number, event: ReactKeyboardEvent<HTMLButtonElement>) => {
      if (event.key === "Escape") {
        setActiveIndex(null);
        return;
      }
      const next = nextHistogramBarIndex(event.key, index, count);
      if (next === null) return;
      event.preventDefault();
      setRovingIndex(next);
      setActiveIndex(next);
      barRefs.current[next]?.focus();
    },
    [count],
  );

  const registerButton = useCallback((idx: number, el: HTMLButtonElement | null) => {
    barRefs.current[idx] = el;
  }, []);

  return {
    activeIndex,
    rovingIndex,
    setActiveIndex,
    setRovingIndex,
    handleKeyDown,
    registerButton,
  };
}

function HistogramFieldset({ buckets, maxRuns, reducedMotion, labels }: HistogramFieldsetProps) {
  const nav = useHistogramNavigation(buckets.length);
  const activeBucket = nav.activeIndex === null ? undefined : buckets[nav.activeIndex];

  return (
    <fieldset aria-label={labels.histogramLabel} className="relative m-0 border-0 p-0 px-1">
      {activeBucket && nav.activeIndex !== null ? (
        <ActivityBarTooltip
          bucket={activeBucket}
          index={nav.activeIndex}
          total={buckets.length}
          labels={labels}
        />
      ) : null}
      <div className="flex h-12 w-full items-end gap-[2px]">
        {buckets.map((bucket, idx) => (
          <HistogramBarButton
            key={bucket.hour}
            bucket={bucket}
            index={idx}
            maxRuns={maxRuns}
            activeIndex={nav.activeIndex}
            rovingIndex={nav.rovingIndex}
            reducedMotion={reducedMotion}
            labels={labels}
            onMountButton={(el) => nav.registerButton(idx, el)}
            onActivate={() => {
              nav.setRovingIndex(idx);
              nav.setActiveIndex(idx);
            }}
            onClear={() => nav.setActiveIndex((prev) => (prev === idx ? null : prev))}
            onKeyDown={(event) => nav.handleKeyDown(idx, event)}
          />
        ))}
      </div>
    </fieldset>
  );
}

interface ActivityHistogramSectionProps {
  activity: AgentOpsActivitySummary;
  extraRuns: number;
  reducedMotion: boolean;
  labels: AgentOpsSidebarTextLabels;
}

function ActivityHistogramSection({
  activity,
  extraRuns,
  reducedMotion,
  labels,
}: ActivityHistogramSectionProps) {
  const metrics = computeActivityMetrics(activity, extraRuns);
  const title = activity.title ?? labels.activityGroupLabel;

  return (
    <section aria-label={title} className="flex shrink-0 flex-col gap-1.5">
      <ActivityHeader
        title={title}
        healthLabel={activity.healthLabel}
        healthTone={activity.healthTone ?? "ok"}
      />
      <HistogramFieldset
        buckets={metrics.buckets}
        maxRuns={metrics.maxRuns}
        reducedMotion={reducedMotion}
        labels={labels}
      />
      <ActivitySummaryFooter
        totalRuns={metrics.totalRuns}
        retryCount={metrics.retryCount}
        labels={labels}
      />
    </section>
  );
}
function WorkspaceBrandButton({
  workspace,
  onClick,
}: {
  workspace: AgentOpsWorkspace;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-8 min-w-0 cursor-pointer items-center gap-2.5 rounded-lg border-0 bg-transparent pr-1.5 pl-1 text-left transition-colors hover:bg-accent/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-primary text-primary-foreground">
        {workspace.logo ?? <DefaultWorkspaceGlyph />}
      </span>
      <span className="truncate text-[15px] leading-5 font-medium tracking-tight text-foreground">
        {workspace.name}
      </span>
    </button>
  );
}

function SidebarHeader({
  workspace,
  collapsed,
  labels,
  onWorkspaceClick,
  onToggleCollapse,
}: {
  workspace: AgentOpsWorkspace;
  collapsed: boolean;
  labels: AgentOpsSidebarTextLabels;
  onWorkspaceClick?: () => void;
  onToggleCollapse: () => void;
}) {
  if (collapsed) {
    return (
      <header className="flex h-8 shrink-0 items-center justify-center">
        <button
          type="button"
          aria-label={labels.expandLabel}
          aria-expanded={false}
          onClick={onToggleCollapse}
          className={sidebarIconBtnClass("lg")}
        >
          <SidebarFoldGlyph collapsed={true} />
        </button>
      </header>
    );
  }
  return (
    <header className="flex h-8 shrink-0 items-center gap-1">
      <WorkspaceBrandButton workspace={workspace} onClick={onWorkspaceClick} />
      <button
        type="button"
        aria-label={labels.collapseLabel}
        aria-expanded={true}
        onClick={onToggleCollapse}
        className={`ml-auto ${sidebarIconBtnClass("md")}`}
      >
        <SidebarFoldGlyph collapsed={false} />
      </button>
    </header>
  );
}

function NavRowTrailing({ item }: { item: AgentOpsNavItem }) {
  if (item.shortcut) return <kbd className={navKbdClass()}>{item.shortcut}</kbd>;
  if (item.count === undefined) return null;
  if (item.badge) return <span className={navBadgeClass()}>{item.count}</span>;
  return <span className="text-xs leading-4 text-muted-foreground tabular-nums">{item.count}</span>;
}

interface NavListRowProps {
  item: AgentOpsNavItem;
  activeId: string;
  collapsed: boolean;
  onSelectNav: (item: AgentOpsNavItem) => void;
  onQuickFind?: () => void;
}

function CollapsedNavRow({
  item,
  active,
  onClick,
}: {
  item: AgentOpsNavItem;
  active: boolean;
  onClick: () => void;
}) {
  const showDot = Boolean(item.badge && item.count);
  const iconTone = active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground";
  return (
    <li>
      <button
        type="button"
        title={item.label}
        aria-label={item.label}
        aria-current={active ? "page" : undefined}
        onClick={onClick}
        className={navRowButtonClass(active, true)}
      >
        <span className={`inline-flex size-4 shrink-0 items-center justify-center ${iconTone}`}>
          {renderNavGlyph(item.icon)}
        </span>
        {showDot ? (
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-info"
          />
        ) : null}
      </button>
    </li>
  );
}

function NavListRow({ item, activeId, collapsed, onSelectNav, onQuickFind }: NavListRowProps) {
  const selectable = item.selectable ?? !item.shortcut;
  const active = selectable && activeId === item.id;
  const handleClick = () => (selectable ? onSelectNav(item) : onQuickFind?.());

  if (collapsed) return <CollapsedNavRow item={item} active={active} onClick={handleClick} />;
  const iconTone = active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground";

  return (
    <li>
      <button
        type="button"
        aria-current={active ? "page" : undefined}
        onClick={handleClick}
        className={navRowButtonClass(active, false)}
      >
        <span className={`inline-flex size-4 shrink-0 items-center justify-center ${iconTone}`}>
          {renderNavGlyph(item.icon)}
        </span>
        <span className="min-w-0 flex-1 truncate">{item.label}</span>
        <span className="ml-auto inline-flex shrink-0 items-center">
          <NavRowTrailing item={item} />
        </span>
      </button>
    </li>
  );
}

function PrimaryNavList({
  items,
  activeId,
  collapsed,
  labels,
  onSelectNav,
  onQuickFind,
}: {
  items: readonly AgentOpsNavItem[];
  activeId: string;
  collapsed: boolean;
  labels: AgentOpsSidebarTextLabels;
  onSelectNav: (item: AgentOpsNavItem) => void;
  onQuickFind?: () => void;
}) {
  const navId = useId();
  if (items.length === 0) return null;

  return (
    <nav aria-label={`${labels.primaryNavLabel} ${navId}`}>
      <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
        {items.map((item) => (
          <NavListRow
            key={item.id}
            item={item}
            activeId={activeId}
            collapsed={collapsed}
            onSelectNav={onSelectNav}
            onQuickFind={onQuickFind}
          />
        ))}
      </ul>
    </nav>
  );
}

function UserAvatar({ name, avatar }: { name: string; avatar?: string }) {
  const [imgFailed, setImgFailed] = useState(false);
  if (!imgFailed && isSafeOpsAvatarUrl(avatar)) {
    return (
      <img
        src={avatar}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setImgFailed(true)}
        className="size-8 shrink-0 rounded-full object-cover shadow-[0_0_0_0.5px_var(--ui-border)]"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      {extractOpsInitials(name)}
    </span>
  );
}

function UserFooter({
  user,
  collapsed,
  labels,
  onSettingsClick,
}: {
  user: AgentOpsUser;
  collapsed: boolean;
  labels: AgentOpsSidebarTextLabels;
  onSettingsClick?: () => void;
}) {
  if (collapsed) {
    return (
      <footer className="flex shrink-0 justify-center pt-2" title={`${user.name} · ${user.role}`}>
        <UserAvatar name={user.name} avatar={user.avatar} />
      </footer>
    );
  }
  return (
    <footer className="flex shrink-0 items-center gap-2.5 border-t border-border/70 px-1 pt-2.5">
      <UserAvatar name={user.name} avatar={user.avatar} />
      <div className="min-w-0 flex-1">
        <p className="m-0 truncate text-[13px] leading-4 font-medium text-foreground">
          {user.name}
        </p>
        <p className="m-0 mt-0.5 truncate text-xs leading-4 text-muted-foreground">{user.role}</p>
      </div>
      <button
        type="button"
        aria-label={labels.settingsLabel}
        onClick={onSettingsClick}
        className={sidebarIconBtnClass("md", true)}
      >
        <SettingsGlyph />
      </button>
    </footer>
  );
}
const EMPTY_NAV: readonly AgentOpsNavItem[] = [];
const EMPTY_AGENTS: readonly AgentOpsPinnedAgent[] = [];
const FALLBACK_WORKSPACE = { name: "智能体工作台" };

const pickAsideAttrs = (
  props: AgentOpsSidebarProps<unknown>,
): Omit<ComponentProps<"aside">, "onSelect"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    variant: _v,
    workspace: _ws,
    navItems: _ni,
    pinnedAgents: _pa,
    activity: _ac,
    user: _u,
    activeId: _ai,
    defaultActiveId: _dai,
    onActiveChange: _oac,
    collapsed: _co,
    defaultCollapsed: _dco,
    onCollapsedChange: _occ,
    onToggleAgent: _ota,
    onQuickFind: _oqf,
    onFilterAgents: _ofa,
    onWorkspaceClick: _owc,
    onSettingsClick: _osc,
    liveTicker: _lt,
    liveIntervalMs: _li,
    label: _la,
    textLabels: _tl,
    className: _cn,
    ...rest
  } = props;
  return rest;
};

interface ResolvedSidebarBundle {
  workspace: AgentOpsWorkspace;
  navItems: readonly AgentOpsNavItem[];
  pinnedAgents: readonly AgentOpsPinnedAgent[];
  activity?: AgentOpsActivitySummary;
  user?: AgentOpsUser;
}

const resolveSidebarMain = <TSource,>(
  props: AgentOpsSidebarProps<TSource>,
  adapted: AgentOpsSidebarData | undefined,
) => ({
  workspace: props.workspace ?? adapted?.workspace ?? FALLBACK_WORKSPACE,
  navItems: props.navItems ?? adapted?.navItems ?? EMPTY_NAV,
  pinnedAgents: props.pinnedAgents ?? adapted?.pinnedAgents ?? EMPTY_AGENTS,
});

const resolveSidebarBundle = <TSource,>(
  props: AgentOpsSidebarProps<TSource>,
  adapted: AgentOpsSidebarData | undefined,
): ResolvedSidebarBundle => ({
  ...resolveSidebarMain(props, adapted),
  activity: props.activity ?? adapted?.activity,
  user: props.user ?? adapted?.user,
});

interface SidebarInnerProps {
  bundle: ResolvedSidebarBundle;
  state: SidebarInteractiveState;
  variant: AgentOpsStyleVariant;
  reducedMotion: boolean;
  extraRuns: number;
  labels: AgentOpsSidebarTextLabels;
  callbacks: Pick<
    AgentOpsSidebarProps<unknown>,
    "onWorkspaceClick" | "onQuickFind" | "onFilterAgents" | "onSettingsClick"
  >;
}

function SidebarScrollableMiddle(p: SidebarInnerProps) {
  const { bundle, state, labels, callbacks } = p;
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-0.5 pb-1">
      <PrimaryNavList
        items={bundle.navItems}
        activeId={state.activeId}
        collapsed={state.collapsed}
        labels={labels}
        onSelectNav={state.selectNav}
        onQuickFind={callbacks.onQuickFind}
      />
      <PinnedAgentsGroup
        agents={state.resolvedAgents}
        activeId={state.activeId}
        collapsed={state.collapsed}
        variant={p.variant}
        reducedMotion={p.reducedMotion}
        labels={labels}
        onSelectAgent={state.selectAgent}
        onToggleAgent={state.toggleAgent}
        onFilterAgents={callbacks.onFilterAgents}
      />
    </div>
  );
}

function SidebarInner(p: SidebarInnerProps) {
  const { bundle, state, labels, callbacks } = p;
  return (
    <>
      <SidebarHeader
        workspace={bundle.workspace}
        collapsed={state.collapsed}
        labels={labels}
        onWorkspaceClick={callbacks.onWorkspaceClick}
        onToggleCollapse={state.toggleCollapse}
      />
      <SidebarScrollableMiddle {...p} />
      {!state.collapsed && bundle.activity ? (
        <ActivityHistogramSection
          activity={bundle.activity}
          extraRuns={p.extraRuns}
          reducedMotion={p.reducedMotion}
          labels={labels}
        />
      ) : null}
      {bundle.user ? (
        <UserFooter
          user={bundle.user}
          collapsed={state.collapsed}
          labels={labels}
          onSettingsClick={callbacks.onSettingsClick}
        />
      ) : null}
    </>
  );
}

export function AgentOpsSidebar<TSource = AgentOpsSidebarData>(
  props: AgentOpsSidebarProps<TSource>,
) {
  const asideId = useId();
  const adapted = useAdaptedData<AgentOpsSidebarData, TSource>(props);
  const bundle = resolveSidebarBundle(props, adapted);
  const variant = props.variant ?? "clean";
  const reducedMotion = useOpsReducedMotion();
  const ticks = useLiveOpsTicker(Boolean(props.liveTicker), reducedMotion, props.liveIntervalMs);
  const state = useSidebarState(props, bundle.navItems, bundle.pinnedAgents, ticks);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_OPS_LABELS, ...props.textLabels }),
    [props.textLabels],
  );
  const isEmpty = bundle.navItems.length === 0 && bundle.pinnedAgents.length === 0;
  const activeTicks = state.resolvedAgents.some((a) => a.enabled) ? ticks : 0;

  return (
    <aside
      aria-label={props.label ?? `${labels.sidebarLabel} ${asideId}`}
      data-collapsed={state.collapsed ? "true" : undefined}
      className={sidebarRootClass(state.collapsed, variant, props.className)}
      {...pickAsideAttrs(props as AgentOpsSidebarProps<unknown>)}
    >
      <DataState
        status={resolveDataStatus(props.status, isEmpty)}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
        className="flex min-h-0 flex-1 flex-col gap-3"
      >
        <SidebarInner
          bundle={bundle}
          state={state}
          variant={variant}
          reducedMotion={reducedMotion}
          extraRuns={activeTicks}
          labels={labels}
          callbacks={props as AgentOpsSidebarProps<unknown>}
        />
      </DataState>
    </aside>
  );
}
