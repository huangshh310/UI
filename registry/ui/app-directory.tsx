// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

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
  ArrowUpRight,
  BarChart3,
  Calendar,
  Check,
  ChevronRight,
  Code2,
  CreditCard,
  FileText,
  FolderKanban,
  HardDrive,
  LayoutGrid,
  Link2,
  ListFilter,
  MessageSquare,
  Palette,
  Search,
  Star,
  Unlink2,
  Users,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type MutableRefObject,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export const directoryRootClass = (surface: AppDirectorySurface, className?: string): string =>
  cn(
    "@container/adc box-border w-full min-w-0 font-sans text-[13px] leading-5 text-foreground antialiased",
    surface === "classic" && "rounded-[22px] bg-muted/75 p-1.5 ring-1 ring-border/75",
    className,
  );

export const directoryCardShellClass = (surface: AppDirectorySurface): string =>
  surface === "classic"
    ? "rounded-2xl border border-border bg-card px-5 py-6 shadow-xs @min-[560px]/adc:px-9 @min-[560px]/adc:py-8"
    : "py-2 pb-4";

export const directoryLayoutClass = (surface: AppDirectorySurface): string =>
  surface === "classic"
    ? "mt-6 grid grid-cols-1 gap-4 @min-[820px]/adc:grid-cols-[200px_minmax(0,1fr)] @min-[820px]/adc:gap-8"
    : "mt-6 grid grid-cols-1 gap-4 @min-[820px]/adc:grid-cols-[184px_minmax(0,1fr)] @min-[820px]/adc:gap-7";

export const directoryTitleClass = (surface: AppDirectorySurface): string =>
  surface === "classic"
    ? "m-0 text-[26px] leading-8 font-semibold tracking-tight text-foreground"
    : "m-0 text-2xl leading-8 font-medium tracking-tight text-foreground";

export const directorySearchBoxClass = (surface: AppDirectorySurface): string =>
  cn(
    "flex flex-1 items-center gap-2 transition-[background-color,box-shadow] duration-150",
    surface === "classic"
      ? "h-9 rounded-[10px] border border-border bg-card px-3 focus-within:border-border-strong focus-within:shadow-xs"
      : "h-8 rounded-lg bg-secondary/75 px-2.5 focus-within:bg-card focus-within:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_2px_6px_rgba(0,0,0,0.06)]",
  );

export const directoryFilterBtnClass = (surface: AppDirectorySurface, active: boolean): string =>
  cn(
    "inline-flex shrink-0 cursor-pointer items-center gap-1.5 border-0 text-[13px] leading-5 font-medium transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    surface === "classic" ? "h-9 rounded-[10px] px-3.5" : "h-8 rounded-lg px-3",
    active
      ? "bg-info-soft text-info"
      : surface === "classic"
        ? "border border-border bg-card text-foreground shadow-2xs hover:bg-accent/60"
        : "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)] hover:bg-accent/60",
  );

export const directoryNavItemClass = (surface: AppDirectorySurface, active: boolean): string =>
  cn(
    "flex shrink-0 cursor-pointer items-center gap-2 rounded-md border-0 text-left text-[13px] leading-5 transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    "@min-[820px]/adc:w-full",
    surface === "classic" ? "h-8 px-2.5" : "h-7 px-2",
    active
      ? "bg-secondary font-medium text-foreground"
      : "bg-transparent font-normal text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
  );

export const directoryAppCardClass = (surface: AppDirectorySurface, dashed = false): string =>
  cn(
    "flex flex-col transition-shadow duration-150",
    surface === "classic" ? "rounded-2xl p-4" : "rounded-xl p-4",
    dashed
      ? surface === "classic"
        ? "border border-dashed border-border bg-secondary/25"
        : "bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_4px_10px_-2px_rgba(0,0,0,0.08)]"
      : surface === "classic"
        ? "border border-border bg-card shadow-2xs hover:border-border-strong hover:shadow-sm"
        : "bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_4px_10px_-2px_rgba(0,0,0,0.08)]",
  );

const TILE_TONE_CLASSES: Record<AppDirectoryTileTone, string> = {
  surface:
    "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)]",
  ink: "bg-primary text-primary-foreground shadow-[inset_0_0_0_0.5px_rgba(255,255,255,0.12)]",
  indigo: "bg-palette-purple text-white shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.08)]",
  purple: "bg-context-file text-white shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.08)]",
  orange: "bg-palette-orange text-white shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.08)]",
  blue: "bg-signal text-signal-foreground shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.08)]",
  sky: "bg-palette-blue text-white shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.08)]",
  amber: "bg-palette-amber text-foreground shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.08)]",
};

export const appTileClass = (
  tone: AppDirectoryTileTone,
  surface: AppDirectorySurface,
  mini = false,
): string =>
  cn(
    "inline-flex shrink-0 items-center justify-center",
    mini
      ? surface === "classic"
        ? "size-8 rounded-[9px] ring-2 ring-card"
        : "size-6 rounded-md ring-2 ring-card"
      : surface === "classic"
        ? "size-10 rounded-[11px]"
        : "size-8 rounded-lg",
    TILE_TONE_CLASSES[tone],
  );

export const connectButtonClass = (
  state: "off" | "busy" | "on",
  surface: AppDirectorySurface,
): string =>
  cn(
    "group/conn inline-flex items-center justify-center gap-1.5 border-0 text-[13px] leading-5 font-medium transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    surface === "classic" ? "h-[30px] rounded-[9px] px-3" : "h-7 rounded-md px-2.5",
    state === "off" &&
      "cursor-pointer bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)] hover:bg-accent/65",
    state === "busy" &&
      "cursor-progress bg-secondary/80 text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
    state === "on" &&
      "cursor-pointer bg-success-soft text-success hover:bg-destructive-soft hover:text-destructive focus-visible:bg-destructive-soft focus-visible:text-destructive",
  );
export type AppDirectorySurface = "clean" | "classic";

export type AppDirectoryStatusFilter = "all" | "connected" | "disconnected";

export type AppDirectoryCategoryIcon =
  | "star"
  | "grid"
  | "analytics"
  | "automation"
  | "billing"
  | "communication"
  | "crm"
  | "design"
  | "development"
  | "docs"
  | "product"
  | "scheduling"
  | "storage";

export type AppDirectoryGlyphKind =
  | "chat-grid"
  | "doc-block"
  | "orbit-track"
  | "prism"
  | "git-node"
  | "ledger-bars"
  | "spark-bolt"
  | "crm-rings"
  | "video-cam"
  | "wave-chat"
  | "clock-ring"
  | "calendar-grid"
  | "flow-branch"
  | "funnel-bars"
  | "trend-line"
  | "receipt-check"
  | "cube-box"
  | "tri-drive"
  | "form-cursor"
  | "sprint-arrows"
  | "inbox-smile"
  | "sheet-cells";

export type AppDirectoryTileTone =
  "surface" | "ink" | "indigo" | "purple" | "orange" | "blue" | "sky" | "amber";

export interface AppDirectoryCategory {
  id: string;
  label: string;
  icon?: AppDirectoryCategoryIcon | ReactNode;
}

export interface AppDirectoryItem {
  id: string;
  name: string;
  vendor: string;
  description: string;
  categories: readonly string[];
  essential?: boolean;
  verified?: boolean;
  connected?: boolean;
  tileTone?: AppDirectoryTileTone;
  glyph?: AppDirectoryGlyphKind;
  icon?: ReactNode;
}

export interface AppDirectoryData {
  title?: ReactNode;
  subtitle?: ReactNode;
  learnMoreLabel?: string;
  learnMoreHref?: string;
  categories: readonly AppDirectoryCategory[];
  apps: readonly AppDirectoryItem[];
}

export interface AppDirectoryLabels extends DataStateLabels {
  regionLabel: string;
  windowBarTitle: string;
  categoriesNavLabel: string;
  defaultTitle: string;
  defaultSubtitle: string;
  learnMoreFallback: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  filterButtonLabel: string;
  filterAllLabel: string;
  filterConnectedLabel: string;
  filterDisconnectedLabel: string;
  verifiedLabel: string;
  connectLabel: string;
  connectingLabel: string;
  connectedLabel: string;
  disconnectLabel: string;
  discoverMoreTitle: string;
  viewAllLabel: string;
  emptyMatchText: string;
  clearFilterLabel: string;
  connectedCount: (count: number) => string;
  vendorPrefix: (vendor: string) => string;
  searchResultsHeading: (query: string) => string;
  discoverMoreCount: (count: number) => string;
  connectAria: (name: string) => string;
  disconnectAria: (name: string) => string;
}

export interface AppDirectoryBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  surface?: AppDirectorySurface;
  title?: ReactNode;
  subtitle?: ReactNode;
  activeCategory?: string;
  defaultCategory?: string;
  onCategoryChange?: (categoryId: string) => void;
  searchQuery?: string;
  defaultSearchQuery?: string;
  onSearchChange?: (query: string) => void;
  statusFilter?: AppDirectoryStatusFilter;
  defaultStatusFilter?: AppDirectoryStatusFilter;
  onStatusFilterChange?: (filter: AppDirectoryStatusFilter) => void;
  connectedIds?: readonly string[];
  defaultConnectedIds?: readonly string[];
  onConnectChange?: (appId: string, connected: boolean, app: AppDirectoryItem) => void;
  connectDelayMs?: number;
  onLearnMore?: () => void;
  label?: string;
  textLabels?: Partial<AppDirectoryLabels>;
}

export type AppDirectoryProps<TSource = AppDirectoryData> = AppDirectoryBaseProps &
  DataSourceProps<AppDirectoryData, TSource>;
const ESSENTIALS_CATEGORY_ID = "essentials";
const ALL_APPS_CATEGORY_ID = "all";

const DEFAULT_APP_DIRECTORY_LABELS: AppDirectoryLabels = {
  loading: "正在加载应用集成目录…",
  empty: "暂无可展示的集成应用",
  error: "应用集成目录加载失败",
  retry: "重新加载",
  regionLabel: "应用集成目录",
  windowBarTitle: "应用目录",
  categoriesNavLabel: "应用分类导航",
  defaultTitle: "应用集成",
  defaultSubtitle: "连接团队日常使用的协作、研发与业务工具。",
  learnMoreFallback: "了解更多",
  searchPlaceholder: "搜索应用",
  searchAriaLabel: "搜索集成应用",
  filterButtonLabel: "筛选",
  filterAllLabel: "全部应用",
  filterConnectedLabel: "已连接",
  filterDisconnectedLabel: "未连接",
  verifiedLabel: "官方认证",
  connectLabel: "连接",
  connectingLabel: "连接中…",
  connectedLabel: "已连接",
  disconnectLabel: "断开连接",
  discoverMoreTitle: "发现更多",
  viewAllLabel: "查看全部",
  emptyMatchText: "未找到匹配的应用。",
  clearFilterLabel: "清除筛选",
  connectedCount: (count) => `已连接 ${count} 项`,
  vendorPrefix: (vendor) => `由 ${vendor} 提供`,
  searchResultsHeading: (query) => `“${query}” 的搜索结果`,
  discoverMoreCount: (count) => `+${count} 款应用`,
  connectAria: (name) => `连接 ${name}`,
  disconnectAria: (name) => `断开 ${name} 连接`,
};

const isSafeLearnMoreUrl = (url?: string): boolean => {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const extractAppInitials = (name: string): string => {
  const clean = name.trim();
  return clean ? clean.slice(0, 2).toUpperCase() : "AP";
};

const computeCategoryCounts = (
  categories: readonly AppDirectoryCategory[],
  apps: readonly AppDirectoryItem[],
): ReadonlyMap<string, number> => {
  const counts = new Map<string, number>();
  for (const cat of categories) {
    if (cat.id === ALL_APPS_CATEGORY_ID) {
      counts.set(cat.id, apps.length);
    } else if (cat.id === ESSENTIALS_CATEGORY_ID) {
      counts.set(cat.id, apps.filter((app) => Boolean(app.essential)).length);
    } else {
      counts.set(cat.id, apps.filter((app) => app.categories.includes(cat.id)).length);
    }
  }
  return counts;
};

const matchesStatus = (connected: boolean, filter: AppDirectoryStatusFilter): boolean => {
  if (filter === "connected") return connected;
  if (filter === "disconnected") return !connected;
  return true;
};

const matchesCategory = (app: AppDirectoryItem, categoryId: string): boolean => {
  if (categoryId === ALL_APPS_CATEGORY_ID) return true;
  if (categoryId === ESSENTIALS_CATEGORY_ID) return Boolean(app.essential);
  return app.categories.includes(categoryId);
};

const filterDirectoryApps = (
  apps: readonly AppDirectoryItem[],
  connectedSet: ReadonlySet<string>,
  categoryId: string,
  query: string,
  statusFilter: AppDirectoryStatusFilter,
): readonly AppDirectoryItem[] => {
  const q = query.trim().toLowerCase();
  return apps.filter((app) => {
    if (!matchesStatus(connectedSet.has(app.id), statusFilter)) return false;
    if (q) {
      const hay = `${app.name} ${app.vendor} ${app.description}`.toLowerCase();
      return hay.includes(q);
    }
    return matchesCategory(app, categoryId);
  });
};

const resolveDiscoverApps = (apps: readonly AppDirectoryItem[]): readonly AppDirectoryItem[] =>
  apps.filter((app) => !app.essential);

const nextStatusMenuIndex = (key: string, idx: number, total: number): number | null => {
  if (key === "ArrowDown") return (idx + 1) % total;
  if (key === "ArrowUp") return (idx - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return null;
};

const statusFilterLabel = (
  filter: AppDirectoryStatusFilter,
  labels: AppDirectoryLabels,
): string => {
  if (filter === "connected") return labels.filterConnectedLabel;
  if (filter === "disconnected") return labels.filterDisconnectedLabel;
  return labels.filterAllLabel;
};
const ChatGridSvg = () => (
  <>
    <rect x="2" y="2" width="5" height="5" rx="1.5" fill="var(--ui-palette-cyan)" />
    <rect x="9" y="2" width="5" height="5" rx="1.5" fill="var(--ui-palette-green)" />
    <rect x="2" y="9" width="5" height="5" rx="1.5" fill="var(--ui-palette-pink)" />
    <rect x="9" y="9" width="5" height="5" rx="1.5" fill="var(--ui-palette-amber)" />
  </>
);

const DocBlockSvg = () => (
  <>
    <rect x="2.5" y="2" width="11" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M5.5 6H10.5M5.5 9H10.5M5.5 11.5H8.5"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
  </>
);

const OrbitTrackSvg = () => (
  <>
    <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M4.2 11.8L11.8 4.2M6.2 13L13 6.2"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </>
);

const PrismSvg = () => (
  <>
    <circle cx="6.2" cy="4.5" r="2.1" fill="var(--ui-palette-red)" />
    <circle cx="10.2" cy="4.5" r="2.1" fill="var(--ui-palette-orange)" />
    <circle cx="6.2" cy="8.5" r="2.1" fill="var(--ui-palette-purple)" />
    <circle cx="10.2" cy="8.5" r="2.1" fill="var(--ui-palette-cyan)" />
    <circle cx="6.2" cy="12.2" r="2.1" fill="var(--ui-palette-green)" />
  </>
);

const GitNodeSvg = () => (
  <>
    <circle cx="5" cy="4.2" r="1.7" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="11" cy="5.5" r="1.7" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="5" cy="12" r="1.7" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M5 6V10.2M11 7.3C11 9.5 8.5 10 5 10"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </>
);

const LedgerBarsSvg = () => (
  <path
    d="M4 5.5H12M4 8.5H10.5M4 11.5H8.5"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
  />
);

const SparkBoltSvg = () => (
  <path d="M9.4 2L4 8.8H7.8L6.6 14L12 7.2H8.2L9.4 2Z" fill="currentColor" />
);

const CrmRingsSvg = () => (
  <>
    <circle cx="8" cy="8" r="2.5" stroke="var(--ui-palette-orange)" strokeWidth="1.6" />
    <circle cx="12.5" cy="3.8" r="1.5" fill="var(--ui-palette-orange)" />
    <circle cx="3.5" cy="12.2" r="1.5" fill="var(--ui-palette-amber)" />
    <path
      d="M9.8 6.2L11.4 4.8M6.2 9.8L4.6 11.2"
      stroke="var(--ui-palette-orange)"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </>
);

const VideoCamSvg = () => (
  <>
    <rect x="2.2" y="4.5" width="8.2" height="7" rx="1.8" fill="currentColor" />
    <path d="M10.8 7L14 5.2V10.8L10.8 9V7Z" fill="currentColor" />
  </>
);

const WaveChatSvg = () => (
  <>
    <rect x="2.5" y="3.5" width="11" height="8" rx="3" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="6.2" cy="7.5" r="1.1" fill="currentColor" />
    <circle cx="9.8" cy="7.5" r="1.1" fill="currentColor" />
  </>
);

const ClockRingSvg = () => (
  <>
    <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 5V8.2L10.5 9.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </>
);

const CalendarGridSvg = () => (
  <>
    <rect
      x="2.5"
      y="3.2"
      width="11"
      height="10.2"
      rx="2"
      stroke="var(--ui-palette-blue)"
      strokeWidth="1.4"
    />
    <path d="M2.5 6.8H13.5" stroke="var(--ui-palette-green)" strokeWidth="1.4" />
    <circle cx="6" cy="9.8" r="1.1" fill="var(--ui-palette-orange)" />
    <circle cx="10" cy="9.8" r="1.1" fill="var(--ui-palette-blue)" />
  </>
);

const FlowBranchSvg = () => (
  <>
    <rect x="2.5" y="3" width="4" height="4" rx="1" fill="currentColor" />
    <rect x="9.5" y="3" width="4" height="4" rx="1" fill="currentColor" opacity="0.7" />
    <rect x="6" y="9.5" width="4" height="4" rx="1" fill="currentColor" />
    <path d="M4.5 7V8.5H11.5V7M8 8.5V9.5" stroke="currentColor" strokeWidth="1.3" />
  </>
);

const FunnelBarsSvg = () => (
  <>
    <rect x="3" y="8" width="2.2" height="5" rx="1" fill="currentColor" />
    <rect x="6.9" y="5" width="2.2" height="8" rx="1" fill="currentColor" />
    <rect x="10.8" y="3" width="2.2" height="10" rx="1" fill="currentColor" />
  </>
);

const TrendLineSvg = () => (
  <>
    <path
      d="M2.5 11.5L6.2 7.5L9 9.6L13.5 4.2"
      stroke="var(--ui-palette-orange)"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="13.5" cy="4.2" r="1.4" fill="var(--ui-palette-blue)" />
  </>
);

const ReceiptCheckSvg = () => (
  <>
    <rect x="3" y="2.5" width="10" height="11" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M5.6 8.2L7.3 9.9L10.6 6.4"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </>
);

const CubeBoxSvg = () => (
  <path
    d="M8 2.2L13.2 5.2V10.8L8 13.8L2.8 10.8V5.2L8 2.2Z"
    stroke="var(--ui-palette-blue)"
    strokeWidth="1.5"
    strokeLinejoin="round"
  />
);

const TriDriveSvg = () => (
  <>
    <path
      d="M8 2.8L13 11.8H3L8 2.8Z"
      stroke="var(--ui-palette-green)"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <path
      d="M5.5 11.8H13"
      stroke="var(--ui-palette-blue)"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </>
);

const FormCursorSvg = () => (
  <>
    <rect x="2.5" y="4" width="11" height="8" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M5.5 6.8V9.2M8 8H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </>
);

const SprintArrowsSvg = () => (
  <path
    d="M4 11.5L8 4.5L12 11.5M5.5 9.2H10.5"
    stroke="var(--ui-palette-blue)"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);

const InboxSmileSvg = () => (
  <>
    <rect x="2.5" y="3" width="11" height="10" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M5.5 9.2C6.4 10.4 9.6 10.4 10.5 9.2"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </>
);

const SheetCellsSvg = () => (
  <>
    <rect x="2.5" y="3" width="5" height="4.4" rx="1" fill="var(--ui-palette-amber)" />
    <rect x="8.5" y="3" width="5" height="4.4" rx="1" fill="var(--ui-palette-blue)" />
    <rect
      x="2.5"
      y="8.6"
      width="11"
      height="4.4"
      rx="1"
      fill="var(--ui-palette-red)"
      opacity="0.85"
    />
  </>
);

const GLYPH_MAP: Record<AppDirectoryGlyphKind, () => ReactNode> = {
  "chat-grid": ChatGridSvg,
  "doc-block": DocBlockSvg,
  "orbit-track": OrbitTrackSvg,
  prism: PrismSvg,
  "git-node": GitNodeSvg,
  "ledger-bars": LedgerBarsSvg,
  "spark-bolt": SparkBoltSvg,
  "crm-rings": CrmRingsSvg,
  "video-cam": VideoCamSvg,
  "wave-chat": WaveChatSvg,
  "clock-ring": ClockRingSvg,
  "calendar-grid": CalendarGridSvg,
  "flow-branch": FlowBranchSvg,
  "funnel-bars": FunnelBarsSvg,
  "trend-line": TrendLineSvg,
  "receipt-check": ReceiptCheckSvg,
  "cube-box": CubeBoxSvg,
  "tri-drive": TriDriveSvg,
  "form-cursor": FormCursorSvg,
  "sprint-arrows": SprintArrowsSvg,
  "inbox-smile": InboxSmileSvg,
  "sheet-cells": SheetCellsSvg,
};

function AppGlyphIcon({ glyph, size = 16 }: { glyph: AppDirectoryGlyphKind; size?: number }) {
  const Body = GLYPH_MAP[glyph];
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <Body />
    </svg>
  );
}
const CATEGORY_ICON_MAP: Record<AppDirectoryCategoryIcon, () => ReactNode> = {
  star: () => <Star size={14} strokeWidth={1.6} aria-hidden="true" />,
  grid: () => <LayoutGrid size={14} strokeWidth={1.6} aria-hidden="true" />,
  analytics: () => <BarChart3 size={14} strokeWidth={1.6} aria-hidden="true" />,
  automation: () => <Zap size={14} strokeWidth={1.6} aria-hidden="true" />,
  billing: () => <CreditCard size={14} strokeWidth={1.6} aria-hidden="true" />,
  communication: () => <MessageSquare size={14} strokeWidth={1.6} aria-hidden="true" />,
  crm: () => <Users size={14} strokeWidth={1.6} aria-hidden="true" />,
  design: () => <Palette size={14} strokeWidth={1.6} aria-hidden="true" />,
  development: () => <Code2 size={14} strokeWidth={1.6} aria-hidden="true" />,
  docs: () => <FileText size={14} strokeWidth={1.6} aria-hidden="true" />,
  product: () => <FolderKanban size={14} strokeWidth={1.6} aria-hidden="true" />,
  scheduling: () => <Calendar size={14} strokeWidth={1.6} aria-hidden="true" />,
  storage: () => <HardDrive size={14} strokeWidth={1.6} aria-hidden="true" />,
};

function renderCategoryGlyph(icon: AppDirectoryCategoryIcon | ReactNode | undefined): ReactNode {
  if (icon && typeof icon !== "string") return icon;
  const renderer = icon ? CATEGORY_ICON_MAP[icon as AppDirectoryCategoryIcon] : undefined;
  return renderer ? renderer() : <LayoutGrid size={14} strokeWidth={1.6} aria-hidden="true" />;
}

function StatusFilterIcon({ filter }: { filter: AppDirectoryStatusFilter }) {
  if (filter === "connected") return <Link2 size={14} strokeWidth={1.6} aria-hidden="true" />;
  if (filter === "disconnected") return <Unlink2 size={14} strokeWidth={1.6} aria-hidden="true" />;
  return <LayoutGrid size={14} strokeWidth={1.6} aria-hidden="true" />;
}

function VerifiedScallopBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex shrink-0 items-center text-signal" title={label}>
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M8 1.4L9.7 2.8L11.9 2.5L12.6 4.6L14.6 5.6L14.1 7.8L15.1 9.8L13.5 11.4L13.4 13.6L11.2 14L9.6 15.5L7.6 14.5L5.4 15.1L4.2 13.3L2 12.8L2 10.6L0.8 8.7L2 6.8L2 4.6L4.2 4.1L5.4 2.3L7.6 2.9L8 1.4Z"
          fill="currentColor"
        />
        <path
          d="M5.4 8.2L7.2 10L10.8 6.4"
          stroke="var(--ui-signal-foreground)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}

function ConnectSpinner() {
  return (
    <span
      aria-hidden="true"
      className="inline-block size-3 shrink-0 animate-spin rounded-full border-[1.5px] border-current border-t-transparent motion-reduce:animate-none"
    />
  );
}
const FILTER_OPTIONS: readonly AppDirectoryStatusFilter[] = ["all", "connected", "disconnected"];

function LearnMoreTrigger({
  label,
  href,
  surface,
  onLearnMore,
}: {
  label?: string;
  href?: string;
  surface: AppDirectorySurface;
  onLearnMore?: () => void;
}) {
  if (!label) return null;
  const tone =
    surface === "classic"
      ? "text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
      : "text-signal hover:underline underline-offset-4";
  const shared = `ml-1.5 inline-flex items-center gap-0.5 font-medium ${tone}`;

  if (isSafeLearnMoreUrl(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={shared}>
        <span>{label}</span>
        <ArrowUpRight size={12} strokeWidth={1.8} aria-hidden="true" />
      </a>
    );
  }
  if (!onLearnMore) return null;
  return (
    <button
      type="button"
      onClick={onLearnMore}
      className={`${shared} cursor-pointer border-0 bg-transparent p-0 text-[13px]`}
    >
      <span>{label}</span>
      <ArrowUpRight size={12} strokeWidth={1.8} aria-hidden="true" />
    </button>
  );
}

function DirectoryIntroHeader({
  title,
  subtitle,
  learnMoreLabel,
  learnMoreHref,
  connectedCount,
  surface,
  labels,
  onLearnMore,
}: {
  title: ReactNode;
  subtitle: ReactNode;
  learnMoreLabel?: string;
  learnMoreHref?: string;
  connectedCount: number;
  surface: AppDirectorySurface;
  labels: AppDirectoryLabels;
  onLearnMore?: () => void;
}) {
  return (
    <header className="flex flex-col justify-between gap-2 @min-[560px]/adc:flex-row @min-[560px]/adc:items-start @min-[560px]/adc:gap-6">
      <div className="min-w-0">
        <h2 className={directoryTitleClass(surface)}>{title}</h2>
        <p className="m-0 mt-1 text-[13px] leading-5 text-muted-foreground">
          <span>{subtitle}</span>
          <LearnMoreTrigger
            label={learnMoreLabel}
            href={learnMoreHref}
            surface={surface}
            onLearnMore={onLearnMore}
          />
        </p>
      </div>
      {surface === "clean" ? (
        <span
          data-connected-counter=""
          className="shrink-0 text-xs leading-5 text-muted-foreground tabular-nums @min-[560px]/adc:mt-1.5"
        >
          {labels.connectedCount(connectedCount)}
        </span>
      ) : null}
    </header>
  );
}

function useDismissFilterMenu(
  open: boolean,
  wrapRef: MutableRefObject<HTMLDivElement | null>,
  triggerRef: MutableRefObject<HTMLButtonElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) onClose();
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      onClose();
      triggerRef.current?.focus();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose, open, triggerRef, wrapRef]);
}

function StatusFilterMenuItem({
  option,
  checked,
  labels,
  onMountEl,
  onSelect,
  onKeyDown,
}: {
  option: AppDirectoryStatusFilter;
  checked: boolean;
  labels: AppDirectoryLabels;
  onMountEl: (el: HTMLButtonElement | null) => void;
  onSelect: () => void;
  onKeyDown: (event: ReactKeyboardEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      ref={onMountEl}
      type="button"
      role="menuitemradio"
      aria-checked={checked}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      className="flex h-7 w-full cursor-pointer items-center gap-2 rounded-md border-0 bg-transparent px-2 text-left text-[13px] text-popover-foreground transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
    >
      <span className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground">
        <StatusFilterIcon filter={option} />
      </span>
      <span className={`min-w-0 flex-1 truncate ${checked ? "font-medium" : "font-normal"}`}>
        {statusFilterLabel(option, labels)}
      </span>
      <Check
        size={14}
        strokeWidth={2}
        aria-hidden="true"
        className={`shrink-0 text-signal ${checked ? "opacity-100" : "opacity-0"}`}
      />
    </button>
  );
}

function StatusFilterMenu({
  statusFilter,
  labels,
  onSelect,
}: {
  statusFilter: AppDirectoryStatusFilter;
  labels: AppDirectoryLabels;
  onSelect: (next: AppDirectoryStatusFilter) => void;
}) {
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const handleKey = (index: number, event: ReactKeyboardEvent<HTMLButtonElement>) => {
    const next = nextStatusMenuIndex(event.key, index, FILTER_OPTIONS.length);
    if (next === null) return;
    event.preventDefault();
    itemRefs.current[next]?.focus();
  };

  return (
    <div
      role="menu"
      aria-label={labels.filterButtonLabel}
      className="absolute right-0 z-(--ui-z-dropdown) mt-1.5 flex min-w-[184px] flex-col gap-0.5 rounded-[10px] bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-border"
    >
      {FILTER_OPTIONS.map((option, idx) => (
        <StatusFilterMenuItem
          key={option}
          option={option}
          checked={statusFilter === option}
          labels={labels}
          onMountEl={(el) => {
            itemRefs.current[idx] = el;
          }}
          onSelect={() => onSelect(option)}
          onKeyDown={(event) => handleKey(idx, event)}
        />
      ))}
    </div>
  );
}

function FilterDropdownControl({
  statusFilter,
  surface,
  labels,
  onStatusFilterChange,
}: {
  statusFilter: AppDirectoryStatusFilter;
  surface: AppDirectorySurface;
  labels: AppDirectoryLabels;
  onStatusFilterChange: (next: AppDirectoryStatusFilter) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  useDismissFilterMenu(menuOpen, wrapRef, triggerRef, () => setMenuOpen(false));
  const filterActive = statusFilter !== "all";
  const btnText = filterActive ? statusFilterLabel(statusFilter, labels) : labels.filterButtonLabel;

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        data-active={filterActive ? "true" : undefined}
        onClick={() => setMenuOpen((prev) => !prev)}
        className={directoryFilterBtnClass(surface, filterActive)}
      >
        <ListFilter size={14} strokeWidth={1.7} aria-hidden="true" />
        <span>{btnText}</span>
      </button>
      {menuOpen ? (
        <StatusFilterMenu
          statusFilter={statusFilter}
          labels={labels}
          onSelect={(next) => {
            onStatusFilterChange(next);
            setMenuOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}

interface DirectoryToolbarProps {
  query: string;
  statusFilter: AppDirectoryStatusFilter;
  surface: AppDirectorySurface;
  labels: AppDirectoryLabels;
  onQueryChange: (next: string) => void;
  onStatusFilterChange: (next: AppDirectoryStatusFilter) => void;
}

function DirectoryToolbar({
  query,
  statusFilter,
  surface,
  labels,
  onQueryChange,
  onStatusFilterChange,
}: DirectoryToolbarProps) {
  return (
    <div className="mt-5 flex items-center gap-2">
      <label className={directorySearchBoxClass(surface)}>
        <Search
          size={15}
          strokeWidth={1.6}
          aria-hidden="true"
          className="shrink-0 text-muted-foreground"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={labels.searchPlaceholder}
          aria-label={labels.searchAriaLabel}
          autoComplete="off"
          className="h-full min-w-0 flex-1 border-0 bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
      </label>
      <FilterDropdownControl
        statusFilter={statusFilter}
        surface={surface}
        labels={labels}
        onStatusFilterChange={onStatusFilterChange}
      />
    </div>
  );
}
function DirectoryCategoryNav({
  categories,
  counts,
  activeCategory,
  surface,
  labels,
  onSelectCategory,
}: {
  categories: readonly AppDirectoryCategory[];
  counts: ReadonlyMap<string, number>;
  activeCategory: string;
  surface: AppDirectorySurface;
  labels: AppDirectoryLabels;
  onSelectCategory: (categoryId: string) => void;
}) {
  const navId = useId();
  return (
    <nav
      aria-label={`${labels.categoriesNavLabel} ${navId}`}
      className="flex flex-row gap-1 overflow-x-auto pb-1 [scrollbar-width:none] @min-[820px]/adc:flex-col @min-[820px]/adc:gap-0.5 @min-[820px]/adc:overflow-visible @min-[820px]/adc:pb-0 [&::-webkit-scrollbar]:hidden"
    >
      {categories.map((cat) => {
        const active = activeCategory === cat.id;
        const count = counts.get(cat.id) ?? 0;
        return (
          <button
            key={cat.id}
            type="button"
            aria-current={active ? "true" : undefined}
            onClick={() => onSelectCategory(cat.id)}
            className={directoryNavItemClass(surface, active)}
          >
            <span className="inline-flex size-4 shrink-0 items-center justify-center">
              {renderCategoryGlyph(cat.icon)}
            </span>
            <span className="min-w-0 truncate @min-[820px]/adc:flex-1">{cat.label}</span>
            <span className="hidden shrink-0 text-xs leading-4 text-muted-foreground tabular-nums @min-[820px]/adc:inline">
              {count}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

function AppIconTile({
  app,
  surface,
  mini = false,
}: {
  app: AppDirectoryItem;
  surface: AppDirectorySurface;
  mini?: boolean;
}) {
  const tone = app.tileTone ?? "surface";
  const iconSize = mini ? 13 : surface === "classic" ? 20 : 17;
  return (
    <span aria-hidden="true" className={appTileClass(tone, surface, mini)}>
      {app.icon ??
        (app.glyph ? (
          <AppGlyphIcon glyph={app.glyph} size={iconSize} />
        ) : (
          <span className="text-[11px] font-semibold">{extractAppInitials(app.name)}</span>
        ))}
    </span>
  );
}

function AppConnectButton({
  app,
  connected,
  busy,
  surface,
  labels,
  onToggle,
}: {
  app: AppDirectoryItem;
  connected: boolean;
  busy: boolean;
  surface: AppDirectorySurface;
  labels: AppDirectoryLabels;
  onToggle: () => void;
}) {
  const state = busy ? "busy" : connected ? "on" : "off";
  const ariaLabel = connected ? labels.disconnectAria(app.name) : labels.connectAria(app.name);

  return (
    <button
      type="button"
      disabled={busy}
      data-state={state}
      aria-label={ariaLabel}
      onClick={onToggle}
      className={`mt-auto self-start ${connectButtonClass(state, surface)}`}
    >
      {state === "busy" ? (
        <>
          <ConnectSpinner />
          <span>{labels.connectingLabel}</span>
        </>
      ) : null}
      {state === "off" ? <span>{labels.connectLabel}</span> : null}
      {state === "on" ? (
        <>
          <Link2 size={14} strokeWidth={1.7} aria-hidden="true" className="shrink-0" />
          <span className="group-hover/conn:hidden group-focus-visible/conn:hidden">
            {labels.connectedLabel}
          </span>
          <span className="hidden group-hover/conn:inline group-focus-visible/conn:inline">
            {labels.disconnectLabel}
          </span>
        </>
      ) : null}
    </button>
  );
}

interface DirectoryAppCardProps {
  app: AppDirectoryItem;
  index: number;
  connected: boolean;
  busy: boolean;
  surface: AppDirectorySurface;
  reducedMotion: boolean;
  labels: AppDirectoryLabels;
  onToggleConnect: () => void;
}

function DirectoryAppCard({
  app,
  index,
  connected,
  busy,
  surface,
  reducedMotion,
  labels,
  onToggleConnect,
}: DirectoryAppCardProps) {
  const delay = Math.min(index * 0.025, 0.28);

  return (
    <motion.li
      data-app-id={app.id}
      data-connected={connected ? "true" : undefined}
      initial={reducedMotion ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reducedMotion ? { duration: 0 } : { duration: 0.24, delay, ease: "easeOut" }}
      className={directoryAppCardClass(surface)}
    >
      <div className="flex items-center gap-2.5">
        <AppIconTile app={app} surface={surface} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <span className="truncate text-[13px] leading-5 font-medium text-foreground">
              {app.name}
            </span>
            {app.verified ? <VerifiedScallopBadge label={labels.verifiedLabel} /> : null}
          </div>
          <p className="m-0 truncate text-xs leading-4 text-muted-foreground">
            {labels.vendorPrefix(app.vendor)}
          </p>
        </div>
      </div>
      <p className="mt-3 mb-4 line-clamp-2 min-h-[40px] text-[13px] leading-5 text-muted-foreground">
        {app.description}
      </p>
      <AppConnectButton
        app={app}
        connected={connected}
        busy={busy}
        surface={surface}
        labels={labels}
        onToggle={onToggleConnect}
      />
    </motion.li>
  );
}

function DiscoverMoreCard({
  extraApps,
  surface,
  labels,
  onViewAll,
}: {
  extraApps: readonly AppDirectoryItem[];
  surface: AppDirectorySurface;
  labels: AppDirectoryLabels;
  onViewAll: () => void;
}) {
  const stackApps = extraApps.slice(0, 3);
  return (
    <li data-discover-card="" className={`justify-between ${directoryAppCardClass(surface, true)}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="m-0 text-[13px] leading-5 font-medium text-foreground">
            {labels.discoverMoreTitle}
          </p>
          <p className="m-0 mt-0.5 text-xs leading-4 text-muted-foreground tabular-nums">
            {labels.discoverMoreCount(extraApps.length)}
          </p>
        </div>
        <div className="flex items-center">
          {stackApps.map((app, idx) => (
            <span key={app.id} className={idx > 0 ? "-ml-1.5" : undefined}>
              <AppIconTile app={app} surface={surface} mini />
            </span>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={onViewAll}
        className={`mt-4 self-start ${connectButtonClass("off", surface)}`}
      >
        <span>{labels.viewAllLabel}</span>
        <ChevronRight size={13} strokeWidth={1.8} aria-hidden="true" />
      </button>
    </li>
  );
}

function DirectoryEmptyMatch({
  surface,
  labels,
  onClear,
}: {
  surface: AppDirectorySurface;
  labels: AppDirectoryLabels;
  onClear: () => void;
}) {
  const boxClass =
    surface === "classic"
      ? "flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border px-4 py-12 text-center"
      : "flex flex-col items-center justify-center gap-3 rounded-xl bg-secondary/45 px-4 py-12 text-center";

  return (
    <div data-empty-match="" className={boxClass}>
      <p className="m-0 text-[13px] leading-5 text-muted-foreground">{labels.emptyMatchText}</p>
      <button type="button" onClick={onClear} className={connectButtonClass("off", surface)}>
        {labels.clearFilterLabel}
      </button>
    </div>
  );
}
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

const useDirectoryReducedMotion = (): boolean =>
  useSyncExternalStore(subscribeReduced, readReduced, () => false);

const toggleInSet = (prev: ReadonlySet<string>, id: string, add: boolean): ReadonlySet<string> => {
  const next = new Set(prev);
  if (add) next.add(id);
  else next.delete(id);
  return next;
};

const resolveInitialConnected = (
  defaultIds: readonly string[] | undefined,
  data: AppDirectoryData | undefined,
): ReadonlySet<string> =>
  defaultIds
    ? new Set(defaultIds)
    : new Set((data?.apps ?? []).filter((app) => Boolean(app.connected)).map((app) => app.id));

function useConnectionControl<TSource>(
  props: AppDirectoryProps<TSource>,
  data: AppDirectoryData | undefined,
) {
  const [innerSet, setInnerSet] = useState<ReadonlySet<string>>(() =>
    resolveInitialConnected(props.defaultConnectedIds, data),
  );
  const [busyIds, setBusyIds] = useState<ReadonlySet<string>>(() => new Set());
  const timersRef = useRef<Map<string, number>>(new Map());
  const connectedSet = useMemo(
    () => (props.connectedIds ? new Set(props.connectedIds) : innerSet),
    [innerSet, props.connectedIds],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const id of timers.values()) window.clearTimeout(id);
      timers.clear();
    };
  }, []);

  const commitToggle = useCallback(
    (app: AppDirectoryItem, nextConnected: boolean) => {
      if (!props.connectedIds) setInnerSet((prev) => toggleInSet(prev, app.id, nextConnected));
      props.onConnectChange?.(app.id, nextConnected, app);
    },
    [props],
  );

  const toggleConnect = useCallback(
    (app: AppDirectoryItem) => {
      if (busyIds.has(app.id)) return;
      const isConnected = connectedSet.has(app.id);
      const delay = props.connectDelayMs ?? 320;
      if (isConnected || delay <= 0) {
        commitToggle(app, !isConnected);
        return;
      }
      setBusyIds((prev) => toggleInSet(prev, app.id, true));
      const timerId = window.setTimeout(() => {
        timersRef.current.delete(app.id);
        setBusyIds((prev) => toggleInSet(prev, app.id, false));
        commitToggle(app, true);
      }, delay);
      timersRef.current.set(app.id, timerId);
    },
    [busyIds, commitToggle, connectedSet, props.connectDelayMs],
  );

  return { connectedSet, busyIds, toggleConnect };
}

function useFilterControl<TSource>(
  props: AppDirectoryProps<TSource>,
  data: AppDirectoryData | undefined,
) {
  const [innerCategory, setInnerCategory] = useState(
    () => props.defaultCategory ?? data?.categories[0]?.id ?? ESSENTIALS_CATEGORY_ID,
  );
  const [innerQuery, setInnerQuery] = useState(props.defaultSearchQuery ?? "");
  const [innerStatus, setInnerStatus] = useState<AppDirectoryStatusFilter>(
    props.defaultStatusFilter ?? "all",
  );
  const setCategory = useCallback(
    (next: string) => {
      if (props.activeCategory === undefined) setInnerCategory(next);
      props.onCategoryChange?.(next);
    },
    [props],
  );
  const setQuery = useCallback(
    (next: string) => {
      if (props.searchQuery === undefined) setInnerQuery(next);
      props.onSearchChange?.(next);
    },
    [props],
  );
  const setStatusFilter = useCallback(
    (next: AppDirectoryStatusFilter) => {
      if (props.statusFilter === undefined) setInnerStatus(next);
      props.onStatusFilterChange?.(next);
    },
    [props],
  );
  const clearFilters = useCallback(() => {
    setQuery("");
    setStatusFilter("all");
  }, [setQuery, setStatusFilter]);
  return {
    category: props.activeCategory ?? innerCategory,
    query: props.searchQuery ?? innerQuery,
    statusFilter: props.statusFilter ?? innerStatus,
    setCategory,
    setQuery,
    setStatusFilter,
    clearFilters,
  };
}

function useAppDirectoryState<TSource>(
  props: AppDirectoryProps<TSource>,
  data: AppDirectoryData | undefined,
) {
  const filters = useFilterControl(props, data);
  const conn = useConnectionControl(props, data);
  return { ...filters, ...conn };
}
const pickSectionAttrs = (
  props: AppDirectoryProps<unknown>,
): Omit<ComponentProps<"section">, "title"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    surface: _sf,
    title: _t,
    subtitle: _sub,
    activeCategory: _ac,
    defaultCategory: _dc,
    onCategoryChange: _occ,
    searchQuery: _sq,
    defaultSearchQuery: _dsq,
    onSearchChange: _osc,
    statusFilter: _sf2,
    defaultStatusFilter: _dsf,
    onStatusFilterChange: _osfc,
    connectedIds: _ci,
    defaultConnectedIds: _dci,
    onConnectChange: _ocnc,
    connectDelayMs: _cdm,
    onLearnMore: _olm,
    label: _la,
    textLabels: _tl,
    className: _cn,
    ...rest
  } = props;
  return rest;
};

type DirectoryState = ReturnType<typeof useAppDirectoryState>;

interface DirectoryStageProps {
  data: AppDirectoryData;
  state: DirectoryState;
  surface: AppDirectorySurface;
  reducedMotion: boolean;
  labels: AppDirectoryLabels;
}

function DirectoryAppGrid({
  filtered,
  extraApps,
  showDiscover,
  state,
  surface,
  reducedMotion,
  labels,
}: {
  filtered: readonly AppDirectoryItem[];
  extraApps: readonly AppDirectoryItem[];
  showDiscover: boolean;
  state: DirectoryState;
  surface: AppDirectorySurface;
  reducedMotion: boolean;
  labels: AppDirectoryLabels;
}) {
  return (
    <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 @min-[560px]/adc:grid-cols-2 @min-[820px]/adc:grid-cols-3">
      {filtered.map((app, index) => (
        <DirectoryAppCard
          key={app.id}
          app={app}
          index={index}
          connected={state.connectedSet.has(app.id)}
          busy={state.busyIds.has(app.id)}
          surface={surface}
          reducedMotion={reducedMotion}
          labels={labels}
          onToggleConnect={() => state.toggleConnect(app)}
        />
      ))}
      {showDiscover ? (
        <DiscoverMoreCard
          extraApps={extraApps}
          surface={surface}
          labels={labels}
          onViewAll={() => state.setCategory(ALL_APPS_CATEGORY_ID)}
        />
      ) : null}
    </ul>
  );
}

function DirectoryMainStage({ data, state, surface, reducedMotion, labels }: DirectoryStageProps) {
  const filtered = useMemo(
    () =>
      filterDirectoryApps(
        data.apps,
        state.connectedSet,
        state.category,
        state.query,
        state.statusFilter,
      ),
    [data.apps, state.category, state.connectedSet, state.query, state.statusFilter],
  );
  const extraApps = useMemo(() => resolveDiscoverApps(data.apps), [data.apps]);
  const showDiscover =
    state.category === ESSENTIALS_CATEGORY_ID &&
    !state.query.trim() &&
    state.statusFilter === "all" &&
    extraApps.length > 0;
  const catLabel =
    data.categories.find((cat) => cat.id === state.category)?.label ?? state.category;
  const heading = state.query.trim() ? labels.searchResultsHeading(state.query.trim()) : catLabel;

  return (
    <div className="min-w-0 flex-1">
      <h3
        aria-live="polite"
        className="m-0 mb-3 flex items-baseline gap-2 text-[13px] leading-5 font-medium text-foreground"
      >
        <span>{heading}</span>
        <span className="text-xs leading-4 font-normal text-muted-foreground tabular-nums">
          {filtered.length}
        </span>
      </h3>
      {filtered.length === 0 ? (
        <DirectoryEmptyMatch surface={surface} labels={labels} onClear={state.clearFilters} />
      ) : (
        <DirectoryAppGrid
          filtered={filtered}
          extraApps={extraApps}
          showDiscover={showDiscover}
          state={state}
          surface={surface}
          reducedMotion={reducedMotion}
          labels={labels}
        />
      )}
    </div>
  );
}

function ClassicWindowBar({
  labels,
  connectedCount,
}: {
  labels: AppDirectoryLabels;
  connectedCount: number;
}) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5 text-sm font-medium text-foreground">
      <span>{labels.windowBarTitle}</span>
      <span
        data-connected-counter=""
        className="text-[13px] font-normal text-muted-foreground tabular-nums"
      >
        {labels.connectedCount(connectedCount)}
      </span>
    </div>
  );
}

interface DirectoryBodyProps extends DirectoryStageProps {
  props: AppDirectoryProps<unknown>;
}

function DirectoryBody({ data, props, state, surface, reducedMotion, labels }: DirectoryBodyProps) {
  const categoryCounts = useMemo(
    () => computeCategoryCounts(data.categories, data.apps),
    [data.apps, data.categories],
  );

  return (
    <>
      {surface === "classic" ? (
        <ClassicWindowBar labels={labels} connectedCount={state.connectedSet.size} />
      ) : null}
      <div className={directoryCardShellClass(surface)}>
        <DirectoryIntroHeader
          title={props.title ?? data.title ?? labels.defaultTitle}
          subtitle={props.subtitle ?? data.subtitle ?? labels.defaultSubtitle}
          learnMoreLabel={data.learnMoreLabel}
          learnMoreHref={data.learnMoreHref}
          connectedCount={state.connectedSet.size}
          surface={surface}
          labels={labels}
          onLearnMore={props.onLearnMore}
        />
        <DirectoryToolbar
          query={state.query}
          statusFilter={state.statusFilter}
          surface={surface}
          labels={labels}
          onQueryChange={state.setQuery}
          onStatusFilterChange={state.setStatusFilter}
        />
        <div className={directoryLayoutClass(surface)}>
          <DirectoryCategoryNav
            categories={data.categories}
            counts={categoryCounts}
            activeCategory={state.category}
            surface={surface}
            labels={labels}
            onSelectCategory={state.setCategory}
          />
          <DirectoryMainStage
            data={data}
            state={state}
            surface={surface}
            reducedMotion={reducedMotion}
            labels={labels}
          />
        </div>
      </div>
    </>
  );
}

export function AppDirectory<TSource = AppDirectoryData>(props: AppDirectoryProps<TSource>) {
  const regionId = useId();
  const adapted = useAdaptedData<AppDirectoryData, TSource>(props);
  const surface = props.surface ?? "clean";
  const reducedMotion = useDirectoryReducedMotion();
  const labels = useMemo(
    () => ({ ...DEFAULT_APP_DIRECTORY_LABELS, ...props.textLabels }),
    [props.textLabels],
  );
  const state = useAppDirectoryState(props, adapted);
  const isEmpty = !adapted || adapted.apps.length === 0;
  const status = resolveDataStatus(props.status, isEmpty);

  return (
    <section
      aria-label={props.label ?? `${labels.regionLabel} ${regionId}`}
      data-slot="app-directory"
      data-surface={surface}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={directoryRootClass(surface, props.className)}
      {...pickSectionAttrs(props as AppDirectoryProps<unknown>)}
    >
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={6}
      >
        {adapted ? (
          <DirectoryBody
            data={adapted}
            props={props as AppDirectoryProps<unknown>}
            state={state}
            surface={surface}
            reducedMotion={reducedMotion}
            labels={labels}
          />
        ) : null}
      </DataState>
    </section>
  );
}
