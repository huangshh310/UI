// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AppShell 与 AppShellInset：三栏可折叠可调宽应用外壳核心实现。
 */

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
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  CornerDownLeft,
  FileText,
  Folder,
  Globe,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Pin,
  Plus,
  Search,
  Share2,
  Sparkles,
  SquarePen,
  Terminal,
  X,
} from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const appShellRootVariants = cva(
  "@container relative box-border flex h-[740px] min-h-[560px] w-full min-w-0 overflow-hidden text-[13px] text-foreground antialiased",
  {
    variants: {
      frame: {
        flat: "bg-card",
        inset: "bg-background",
        floating: "bg-background",
        island: "bg-card",
      },
    },
    defaultVariants: { frame: "inset" },
  },
);

export const appShellSidebarVariants = cva(
  "box-border hidden shrink-0 flex-col overflow-hidden transition-[width] duration-(--ui-duration-slow) ease-(--ui-ease-out) @[780px]:flex",
  {
    variants: {
      frame: {
        flat: "border-r border-solid border-border/80 bg-background/70",
        inset: "bg-transparent",
        floating:
          "my-2 ml-2 rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)]",
        island: "my-2 ml-2 rounded-xl bg-background shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { frame: "inset" },
  },
);

export const appShellMainWrapperVariants = cva(
  "relative box-border flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden",
  {
    variants: {
      frame: {
        flat: "bg-card",
        inset:
          "@[780px]:my-2 @[780px]:rounded-xl bg-card @[780px]:border @[780px]:border-solid @[780px]:border-border/80",
        floating: "bg-transparent",
        island: "bg-transparent",
      },
    },
    defaultVariants: { frame: "inset" },
  },
);

export const appShellWorkspaceVariants = cva(
  "box-border hidden shrink-0 flex-col overflow-hidden transition-[width] duration-(--ui-duration-slow) ease-(--ui-ease-out) @[780px]:flex",
  {
    variants: {
      frame: {
        flat: "border-l border-solid border-border/80 bg-card",
        inset: "my-2 mr-2 ml-1 rounded-xl border border-solid border-border/80 bg-secondary/45",
        floating:
          "my-2 mr-2 ml-1 rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)]",
        island:
          "my-2 mr-2 ml-1 rounded-xl bg-background shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { frame: "inset" },
  },
);

export const appShellIconButtonClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[7px] border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.04] hover:text-foreground dark:hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const appShellFloatingTriggerClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[7px] border-0 bg-card p-0 text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)] transition-all duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const appShellNavItemClass =
  "box-border flex h-[30px] w-full cursor-pointer appearance-none items-center gap-2 rounded-lg border-0 bg-transparent px-2 text-left text-[13px] font-normal text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.03] hover:text-foreground dark:hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current=page]:bg-foreground/[0.055] dark:aria-[current=page]:bg-white/10 aria-[current=page]:font-medium aria-[current=page]:text-foreground";

export const appShellRailItemClass =
  "box-border inline-flex size-8 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.04] hover:text-foreground dark:hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current=page]:bg-foreground/[0.06] dark:aria-[current=page]:bg-white/10 aria-[current=page]:text-foreground";

export const appShellSearchTriggerClass =
  "box-border flex h-8 w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 bg-card pr-1.5 pl-2.5 text-left text-[13px] text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)] transition-shadow duration-(--ui-duration-fast) outline-none hover:text-foreground hover:shadow-[0_0_0_0.5px_var(--ui-input),0_1px_3px_rgba(0,0,0,0.06)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const appShellSectionCardClass =
  "box-border overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.08),0_1px_2px_0_rgba(0,0,0,0.04)]";

export const appShellMenuSurfaceClass =
  "box-border z-(--ui-z-dropdown) min-w-56 overflow-hidden rounded-xl bg-popover p-1 text-popover-foreground shadow-lg ring-1 ring-border/70";

export const appShellMenuItemClass =
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-[7px] border-0 bg-transparent px-2.5 py-1.5 text-left text-[13px] text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const appShellDangerMenuItemClass =
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-[7px] border-0 bg-transparent px-2.5 py-1.5 text-left text-[13px] text-destructive transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const appShellScrollAreaClass =
  "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
/** 四种应用外壳布局变体：内嵌白卡、平铺细线、浮动卡片、岛式嵌板 */
export type AppShellFrameVariant = "inset" | "flat" | "floating" | "island";

/** 主导航项 */
export interface AppShellNavItem {
  id: string;
  label: string;
  icon?: ReactNode;
  count?: number | string;
}

/** 项目分组下的嵌套会话项 */
export interface AppShellChatItem {
  id: string;
  title: string;
  projectId: string;
  pinned?: boolean;
  updatedAt?: string;
}

/** 侧边栏项目条目 */
export interface AppShellProjectItem {
  id: string;
  label: string;
  icon?: ReactNode;
  count?: number | string;
}

/** 侧边栏底部叠加公告卡片 */
export interface AppShellAnnouncement {
  id: string;
  eyebrow?: string;
  title: string;
  actionLabel?: string;
}

/** 侧边栏底部新手引导进度卡片 */
export interface AppShellGettingStarted {
  title: string;
  percent: number;
  statusText?: string;
}

/** 工作区或账户下拉菜单项 */
export interface AppShellMenuItem {
  id: string;
  label: string;
  group?: string;
  shortcut?: string;
  hasSubmenu?: boolean;
  danger?: boolean;
}

/** 命令面板条目 */
export interface AppShellCommandItem {
  id: string;
  label: string;
  description?: string;
  group: string;
  shortcut?: string;
  icon?: ReactNode;
}

/** 右侧工作区标签页 */
export interface AppShellWorkspaceTab {
  id: string;
  title: string;
  url?: string;
}

/** 右侧工作区工具列表项 */
export interface AppShellWorkspaceTool {
  id: string;
  label: string;
  shortcut?: string;
  icon?: ReactNode;
}

/** 右侧工作区推荐来源项 */
export interface AppShellSuggestedSource {
  id: string;
  title: string;
  domain: string;
  monogram?: string;
  href?: string;
}

/** 工作区身份信息 */
export interface AppShellWorkspaceInfo {
  name: string;
  monogram?: string;
  icon?: ReactNode;
}

/** 账户信息 */
export interface AppShellUserInfo {
  name: string;
  email?: string;
  initials?: string;
}

/** 中央主内容区顶部动作行配置 */
export interface AppShellHeaderConfig {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
}

/** AppShell 数据模型：由使用者直接提供或经 adapter 转换 */
export interface AppShellData {
  workspace?: AppShellWorkspaceInfo;
  user?: AppShellUserInfo;
  navItems?: readonly AppShellNavItem[];
  projects?: readonly AppShellProjectItem[];
  chats?: readonly AppShellChatItem[];
  announcements?: readonly AppShellAnnouncement[];
  gettingStarted?: AppShellGettingStarted;
  workspaceMenuItems?: readonly AppShellMenuItem[];
  userMenuItems?: readonly AppShellMenuItem[];
  commands?: readonly AppShellCommandItem[];
  workspaceTabs?: readonly AppShellWorkspaceTab[];
  workspaceTools?: readonly AppShellWorkspaceTool[];
  suggestedSources?: readonly AppShellSuggestedSource[];
}

/** 组件内部全部可见文案与无障碍标签 */
export interface AppShellLabels extends DataStateLabels {
  workspaceFallback: string;
  mainNavLabel: string;
  projectsHeading: string;
  searchPlaceholder: string;
  searchShortcut: string;
  collapseSidebar: string;
  expandSidebar: string;
  openSidebar: string;
  closeSidebar: string;
  resizeSidebar: string;
  workspacePanelLabel: string;
  openWorkspace: string;
  closeWorkspace: string;
  resizeWorkspace: string;
  newTab: string;
  closeTab: (title: string) => string;
  workspaceSearchPlaceholder: string;
  toolsHeading: string;
  suggestedHeading: string;
  moreForTool: (label: string) => string;
  dismissAnnouncement: string;
  gettingStartedProgress: (percent: string) => string;
  userMenuTrigger: string;
  workspaceMenuTrigger: string;
  shareAction: string;
  moreAction: string;
  commandDialogLabel: string;
  commandPlaceholder: string;
  commandEmpty: string;
  commandFooterHint: string;
  commandAskQuery: (query: string) => string;
  emptySlotTitle: string;
  emptySlotDescription: string;
  pinChat: string;
  unpinChat: string;
}

export interface AppShellBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 外壳表面形态变体，默认 inset */
  frame?: AppShellFrameVariant;
  /** 中央区域顶部动作条配置；flat 变体默认展示当前导航标题，传 false 显式隐藏 */
  header?: AppShellHeaderConfig | false;
  /** 主内容区页面内容 */
  children?: ReactNode;
  /** 替换右侧工作区默认 Tools / Suggested 内容 */
  workspaceContent?: ReactNode;
  /** 是否显示右侧工作区面板能力，默认 true */
  showWorkspace?: boolean;
  /** 受控当前激活导航或项目 ID */
  activeNav?: string;
  /** 非受控初始激活导航 ID */
  defaultActiveNav?: string;
  /** 导航或项目切换回调 */
  onNavChange?: (navId: string) => void;
  /** 受控左栏折叠态 */
  sidebarCollapsed?: boolean;
  /** 非受控初始左栏折叠态 */
  defaultSidebarCollapsed?: boolean;
  /** 左栏折叠切换回调 */
  onSidebarCollapsedChange?: (collapsed: boolean) => void;
  /** 受控右栏展开态 */
  workspaceOpen?: boolean;
  /** 非受控初始右栏展开态 */
  defaultWorkspaceOpen?: boolean;
  /** 右栏展开切换回调 */
  onWorkspaceOpenChange?: (open: boolean) => void;
  /** 受控左栏宽度（px） */
  sidebarWidth?: number;
  /** 非受控初始左栏宽度（px） */
  defaultSidebarWidth?: number;
  /** 左栏拖拽调宽回调 */
  onSidebarWidthChange?: (width: number) => void;
  /** 受控右栏宽度（px） */
  workspaceWidth?: number;
  /** 非受控初始右栏宽度（px） */
  defaultWorkspaceWidth?: number;
  /** 右栏拖拽调宽回调 */
  onWorkspaceWidthChange?: (width: number) => void;
  /** 受控激活的右栏标签页 ID */
  activeTabId?: string;
  /** 非受控初始右栏标签页 ID */
  defaultActiveTabId?: string;
  /** 切换右栏标签页回调 */
  onActiveTabChange?: (tabId: string) => void;
  /** 受控命令面板打开状态 */
  commandOpen?: boolean;
  /** 非受控初始命令面板状态 */
  defaultCommandOpen?: boolean;
  /** 命令面板状态变更回调 */
  onCommandOpenChange?: (open: boolean) => void;
  /** 选择项目下嵌套会话回调 */
  onSelectChat?: (chatId: string) => void;
  /** 固定或取消固定会话回调 */
  onPinChat?: (chatId: string, pinned: boolean) => void;
  /** 关闭公告卡片回调 */
  onDismissAnnouncement?: (announcementId: string) => void;
  /** 点击公告卡片操作行回调 */
  onAnnouncementAction?: (announcementId: string) => void;
  /** 点击新手引导进度卡回调 */
  onGettingStartedClick?: () => void;
  /** 点击工作区菜单项回调 */
  onWorkspaceMenuAction?: (itemId: string) => void;
  /** 点击用户菜单项回调 */
  onUserMenuAction?: (itemId: string) => void;
  /** 执行命令面板条目或自定义查询回调 */
  onCommandSelect?: (commandId: string, query?: string) => void;
  /** 点击顶部标题下拉回调 */
  onHeaderTitleClick?: () => void;
  /** 点击顶部分享按钮回调 */
  onShare?: () => void;
  /** 点击顶部更多按钮回调 */
  onMore?: () => void;
  /** 在右侧工作区提交搜索或网址回调 */
  onWorkspaceSearch?: (query: string) => void;
  /** 点击工作区工具回调 */
  onToolSelect?: (toolId: string) => void;
  /** 点击工作区工具更多菜单回调 */
  onToolMore?: (toolId: string) => void;
  /** 点击工作区推荐来源回调 */
  onSuggestedSelect?: (sourceId: string) => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍名称 */
  labels?: Partial<AppShellLabels>;
}

export type AppShellProps<TSource = AppShellData> = AppShellBaseProps &
  DataSourceProps<AppShellData, TSource>;

export type AppShellInsetProps<TSource = AppShellData> = Omit<AppShellBaseProps, "frame"> &
  DataStatusProps &
  DataSourceProps<AppShellData, TSource>;
const SIDEBAR_WIDTH_MIN = 220;
const SIDEBAR_WIDTH_MAX = 380;
const SIDEBAR_WIDTH_DEFAULT = 272;
const SIDEBAR_COLLAPSED_FLAT = 68;
const SIDEBAR_COLLAPSED_COMPACT = 52;

const WORKSPACE_WIDTH_MIN = 280;
const WORKSPACE_WIDTH_MAX = 560;
const WORKSPACE_WIDTH_DEFAULT = 360;

const DEFAULT_APP_SHELL_LABELS: AppShellLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  workspaceFallback: "工作区",
  mainNavLabel: "主导航",
  projectsHeading: "项目",
  searchPlaceholder: "搜索…",
  searchShortcut: "⌘K",
  collapseSidebar: "折叠侧边栏",
  expandSidebar: "展开侧边栏",
  openSidebar: "打开侧边栏",
  closeSidebar: "关闭侧边栏",
  resizeSidebar: "调整侧边栏宽度",
  workspacePanelLabel: "工作区面板",
  openWorkspace: "打开工作区面板",
  closeWorkspace: "关闭工作区面板",
  resizeWorkspace: "调整工作区面板宽度",
  newTab: "新标签页",
  closeTab: (title) => `关闭标签页 ${title}`,
  workspaceSearchPlaceholder: "搜索或输入网址",
  toolsHeading: "工具",
  suggestedHeading: "推荐来源",
  moreForTool: (label) => `${label} 更多操作`,
  dismissAnnouncement: "关闭通知",
  gettingStartedProgress: (percent) => `已完成 ${percent}`,
  userMenuTrigger: "打开账户菜单",
  workspaceMenuTrigger: "切换工作区",
  shareAction: "分享",
  moreAction: "更多操作",
  commandDialogLabel: "命令面板",
  commandPlaceholder: "输入命令或搜索…",
  commandEmpty: "未找到匹配命令",
  commandFooterHint: "使用方向键选择 · Enter 确认 · Esc 关闭",
  commandAskQuery: (query) => `向助手询问“${query}”`,
  emptySlotTitle: "页面内容插槽",
  emptySlotDescription: "此应用外壳提供双侧可调栏与独立滚动容器，可在内部挂载任意页面模板。",
  pinChat: "置顶会话",
  unpinChat: "取消置顶",
};

const clampShellWidth = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, Math.round(value)));

const getMonogram = (text: string): string => {
  const cleaned = text.trim();
  if (!cleaned) return "W";
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0]?.[0] ?? ""}${words[1]?.[0] ?? ""}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
};

const isSafeAppShellHref = (href?: string): boolean => {
  if (!href) return false;
  const trimmed = href.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const groupShellMenuItems = (
  items: readonly AppShellMenuItem[],
): readonly (readonly AppShellMenuItem[])[] => {
  const buckets = new Map<string, AppShellMenuItem[]>();
  for (const item of items) {
    const key = item.group ?? "__default__";
    const list = buckets.get(key) ?? [];
    list.push(item);
    buckets.set(key, list);
  }
  return [...buckets.values()];
};

const filterShellCommands = (
  commands: readonly AppShellCommandItem[],
  query: string,
): readonly AppShellCommandItem[] => {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return commands;
  return commands.filter(
    (item) =>
      item.label.toLowerCase().includes(normalized) ||
      item.group.toLowerCase().includes(normalized) ||
      (item.description?.toLowerCase().includes(normalized) ?? false),
  );
};

const groupShellCommands = (
  commands: readonly AppShellCommandItem[],
): readonly { group: string; items: readonly AppShellCommandItem[] }[] => {
  const map = new Map<string, AppShellCommandItem[]>();
  for (const item of commands) {
    const list = map.get(item.group) ?? [];
    list.push(item);
    map.set(item.group, list);
  }
  return [...map.entries()].map(([group, items]) => ({ group, items }));
};

const listCount = (items?: readonly unknown[]): number => items?.length ?? 0;

const isAppShellDataEmpty = (data?: AppShellData): boolean => {
  if (!data) return true;
  if (data.workspace?.name) return false;
  const total =
    listCount(data.navItems) +
    listCount(data.projects) +
    listCount(data.workspaceTools) +
    listCount(data.suggestedSources);
  return total === 0;
};

const formatShellNumber = (value: number | string, formatter?: (num: number) => string): string => {
  if (typeof value === "string") return value;
  return formatter ? formatter(value) : new Intl.NumberFormat().format(value);
};

const useShellControlledState = <T,>(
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
interface AppShellCommandDialogProps {
  open: boolean;
  commands: readonly AppShellCommandItem[];
  labels: AppShellLabels;
  onClose: () => void;
  onSelect?: (commandId: string, query?: string) => void;
}

const KeycapBadge = ({ shortcut }: { shortcut: string }) => {
  const tokens =
    shortcut.length === 2 && shortcut.startsWith("⌘") ? ["⌘", shortcut.slice(1)] : [shortcut];
  return (
    <span className="inline-flex shrink-0 items-center gap-1">
      {tokens.map((tok) => (
        <kbd
          key={tok}
          className="inline-flex min-w-5 items-center justify-center rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted-foreground shadow-[inset_0_0_0_0.5px_var(--ui-border)]"
        >
          {tok}
        </kbd>
      ))}
    </span>
  );
};

const CommandRow = ({
  item,
  onPick,
}: {
  item: AppShellCommandItem;
  onPick: (id: string) => void;
}) => (
  <button
    type="button"
    onClick={() => onPick(item.id)}
    className="box-border flex h-9 w-full cursor-pointer appearance-none items-center justify-between gap-3 rounded-lg border-0 bg-transparent px-2.5 text-left text-[13px] text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
  >
    <span className="flex min-w-0 items-center gap-2.5">
      {item.icon && (
        <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-[6px] bg-secondary text-muted-foreground">
          {item.icon}
        </span>
      )}
      <span className="truncate font-medium">{item.label}</span>
      {item.description && (
        <span className="truncate text-xs text-muted-foreground">{item.description}</span>
      )}
    </span>
    {item.shortcut && <KeycapBadge shortcut={item.shortcut} />}
  </button>
);

const CommandGroupList = ({
  groups,
  query,
  labels,
  onPick,
}: {
  groups: readonly { group: string; items: readonly AppShellCommandItem[] }[];
  query: string;
  labels: AppShellLabels;
  onPick: (id: string, customQuery?: string) => void;
}) => {
  const trimmed = query.trim();
  if (groups.length === 0 && !trimmed) {
    return (
      <p className="m-0 py-10 text-center text-xs text-muted-foreground">{labels.commandEmpty}</p>
    );
  }
  return (
    <div className="space-y-3 p-2">
      {trimmed && (
        <button
          type="button"
          onClick={() => onPick("__ask__", trimmed)}
          className="box-border flex h-9 w-full cursor-pointer appearance-none items-center gap-2.5 rounded-lg border-0 bg-secondary px-2.5 text-left text-[13px] font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          <Sparkles className="size-3.5 shrink-0 text-info" aria-hidden="true" />
          <span className="truncate">{labels.commandAskQuery(trimmed)}</span>
        </button>
      )}
      {groups.map(({ group, items }) => (
        <div key={group} className="space-y-0.5">
          <p className="m-0 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">{group}</p>
          {items.map((item) => (
            <CommandRow key={item.id} item={item} onPick={(id) => onPick(id)} />
          ))}
        </div>
      ))}
    </div>
  );
};

const CommandSearchBar = ({
  inputRef,
  query,
  placeholder,
  onChange,
}: {
  inputRef: React.RefObject<HTMLInputElement | null>;
  query: string;
  placeholder: string;
  onChange: (value: string) => void;
}) => (
  <div className="flex h-12 items-center gap-2.5 border-b border-border px-3.5">
    <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    <input
      ref={inputRef}
      type="search"
      value={query}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      aria-label={placeholder}
      className="min-w-0 flex-1 border-0 bg-transparent text-[13.5px] text-foreground outline-none placeholder:text-muted-foreground"
    />
    <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-[6px] bg-secondary text-muted-foreground shadow-[inset_0_0_0_0.5px_var(--ui-border)]">
      <CornerDownLeft className="size-3" aria-hidden="true" />
    </span>
  </div>
);

const CommandDialogBody = ({
  commands,
  labels,
  onClose,
  onSelect,
}: Omit<AppShellCommandDialogProps, "open">) => {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const groups = useMemo(
    () => groupShellCommands(filterShellCommands(commands, query)),
    [commands, query],
  );
  const handlePick = (id: string, customQuery?: string) => {
    onSelect?.(id, customQuery);
    onClose();
  };

  return (
    <dialog
      open
      aria-label={labels.commandDialogLabel}
      data-slot="app-shell-command-dialog"
      className="relative z-(--ui-z-modal) m-0 box-border flex max-h-[420px] w-full max-w-[540px] flex-col overflow-hidden rounded-2xl border-0 bg-popover p-0 text-popover-foreground shadow-xl"
    >
      <CommandSearchBar
        inputRef={inputRef}
        query={query}
        placeholder={labels.commandPlaceholder}
        onChange={setQuery}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <CommandGroupList groups={groups} query={query} labels={labels} onPick={handlePick} />
      </div>
      <div className="flex items-center justify-between border-t border-border bg-secondary/45 px-3.5 py-2 text-[11px] text-muted-foreground">
        <span>{labels.commandFooterHint}</span>
        <KeycapBadge shortcut="⌘K" />
      </div>
    </dialog>
  );
};

const AppShellCommandDialog = ({
  open,
  commands,
  labels,
  onClose,
  onSelect,
}: AppShellCommandDialogProps) => {
  if (!open) return null;
  return (
    <div
      data-slot="app-shell-command-backdrop"
      className="absolute inset-0 z-(--ui-z-modal) flex items-start justify-center p-4 pt-12"
    >
      <button
        type="button"
        aria-label={labels.closeSidebar}
        onClick={onClose}
        className="absolute inset-0 cursor-default appearance-none border-0 bg-black/12 p-0 dark:bg-black/45"
      />
      <CommandDialogBody
        commands={commands}
        labels={labels}
        onClose={onClose}
        onSelect={onSelect}
      />
    </div>
  );
};
const DEFAULT_GUIDE_STEPS = [
  { id: "ws-name", label: "命名并确认工作区" },
  { id: "ws-invite", label: "邀请团队成员加入" },
  { id: "ws-app", label: "连接首个知识库或工具" },
  { id: "ws-chat", label: "发起首条智能体协作对话" },
] as const;

const GuideStepList = ({
  doneIds,
  onToggle,
}: {
  doneIds: readonly string[];
  onToggle: (id: string) => void;
}) => (
  <div className="mt-2.5 space-y-1 border-t border-border pt-2">
    {DEFAULT_GUIDE_STEPS.map((step) => {
      const done = doneIds.includes(step.id);
      return (
        <button
          key={step.id}
          type="button"
          aria-pressed={done}
          onClick={() => onToggle(step.id)}
          className="box-border flex w-full cursor-pointer appearance-none items-center gap-2 rounded-md border-0 bg-transparent px-1.5 py-1 text-left text-xs transition-colors outline-none hover:bg-accent/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex size-3.5 shrink-0 items-center justify-center rounded-full",
              done
                ? "bg-primary text-primary-foreground"
                : "border border-muted-foreground/50 bg-transparent",
            )}
          >
            {done && <Check className="size-2.5" />}
          </span>
          <span className={done ? "text-muted-foreground line-through" : "text-foreground"}>
            {step.label}
          </span>
        </button>
      );
    })}
  </div>
);

const GettingStartedTrigger = ({
  card,
  expanded,
  percentText,
  computedPercent,
  labels,
  onToggle,
}: {
  card: AppShellGettingStarted;
  expanded: boolean;
  percentText: string;
  computedPercent: number;
  labels: AppShellLabels;
  onToggle: () => void;
}) => (
  <button
    type="button"
    aria-expanded={expanded}
    onClick={onToggle}
    className="box-border block w-full cursor-pointer appearance-none border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
  >
    <span className="flex items-center justify-between gap-2">
      <span className="truncate text-[13px] font-medium text-foreground">{card.title}</span>
      <ChevronRight
        className={cn(
          "size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-normal)",
          expanded && "rotate-90",
        )}
        aria-hidden="true"
      />
    </span>
    <span className="mt-0.5 block text-[11px] text-muted-foreground">
      <span>{labels.gettingStartedProgress(percentText)}</span>
      {card.statusText && <span className="ml-1 font-medium text-info">· {card.statusText}</span>}
    </span>
    <span className="mt-2 block h-[3px] w-full overflow-hidden rounded-full bg-secondary">
      <span
        className="block h-full rounded-full bg-signal transition-[width] duration-(--ui-duration-normal)"
        style={{ width: `${computedPercent}%` }}
      />
    </span>
  </button>
);

const AppShellGettingStartedCard = ({
  card,
  labels,
  formatValue,
  onClick,
}: {
  card: AppShellGettingStarted;
  labels: AppShellLabels;
  formatValue?: (value: number) => string;
  onClick?: () => void;
}) => {
  const [expanded, setExpanded] = useState(false);
  const [doneIds, setDoneIds] = useState<readonly string[]>(() =>
    card.percent >= 25 ? [DEFAULT_GUIDE_STEPS[0].id] : [],
  );
  const computedPercent = expanded
    ? Math.round((doneIds.length / DEFAULT_GUIDE_STEPS.length) * 100)
    : Math.min(100, Math.max(0, Math.round(card.percent)));
  const percentText = `${formatShellNumber(computedPercent, formatValue)}%`;
  const toggleStep = (id: string) => {
    setDoneIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  return (
    <div
      data-slot="app-shell-getting-started"
      className={cn(appShellSectionCardClass, "px-3 py-2.5 transition-shadow hover:shadow-sm")}
    >
      <GettingStartedTrigger
        card={card}
        expanded={expanded}
        percentText={percentText}
        computedPercent={computedPercent}
        labels={labels}
        onToggle={() => {
          setExpanded((prev) => !prev);
          onClick?.();
        }}
      />
      {expanded && <GuideStepList doneIds={doneIds} onToggle={toggleStep} />}
    </div>
  );
};
interface AppShellPopoverMenuProps {
  open: boolean;
  label: string;
  items: readonly AppShellMenuItem[];
  header?: { title: string; subtitle?: string; monogram?: string };
  positionClass: string;
  onClose: () => void;
  onSelect?: (id: string) => void;
}

const MenuGroupRows = ({
  group,
  onPick,
}: {
  group: readonly AppShellMenuItem[];
  onPick: (id: string) => void;
}) => (
  <>
    {group.map((item) => (
      <button
        key={item.id}
        type="button"
        role="menuitem"
        onClick={() => onPick(item.id)}
        className={item.danger ? appShellDangerMenuItemClass : appShellMenuItemClass}
      >
        <span className="truncate">{item.label}</span>
        {item.hasSubmenu ? (
          <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        ) : (
          item.shortcut && (
            <span className="font-mono text-[11px] text-muted-foreground">{item.shortcut}</span>
          )
        )}
      </button>
    ))}
  </>
);

const PopoverMenuHeader = ({
  header,
}: {
  header: { title: string; subtitle?: string; monogram?: string };
}) => (
  <div className="mb-1 flex items-center gap-2.5 border-b border-border px-2.5 py-2">
    {header.monogram && (
      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-info/12 text-[10px] font-semibold text-info">
        {header.monogram}
      </span>
    )}
    <div className="min-w-0">
      <p className="m-0 truncate text-xs font-semibold text-foreground">{header.title}</p>
      {header.subtitle && (
        <p className="m-0 truncate text-[11px] text-muted-foreground">{header.subtitle}</p>
      )}
    </div>
  </div>
);

const useMenuOutsideClose = (
  ref: React.RefObject<HTMLDivElement | null>,
  open: boolean,
  onClose: () => void,
) => {
  useEffect(() => {
    if (!open) return;
    const handlePointer = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) onClose();
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [ref, open, onClose]);
};

const AppShellPopoverMenu = ({
  open,
  label,
  items,
  header,
  positionClass,
  onClose,
  onSelect,
}: AppShellPopoverMenuProps) => {
  const ref = useRef<HTMLDivElement>(null);
  useMenuOutsideClose(ref, open, onClose);
  if (!open || items.length === 0) return null;

  const groups = groupShellMenuItems(items);
  const handlePick = (id: string) => {
    onSelect?.(id);
    onClose();
  };

  return (
    <div
      ref={ref}
      role="menu"
      aria-label={label}
      data-slot="app-shell-popover-menu"
      className={cn(appShellMenuSurfaceClass, "absolute", positionClass)}
    >
      {header && <PopoverMenuHeader header={header} />}
      {groups.map((group, index) => (
        <div
          key={group[0]?.id ?? index}
          className={index > 0 ? "mt-1 border-t border-border pt-1" : undefined}
        >
          <MenuGroupRows group={group} onPick={handlePick} />
        </div>
      ))}
    </div>
  );
};

interface AppShellAnnouncementsProps {
  announcements: readonly AppShellAnnouncement[];
  labels: AppShellLabels;
  onDismiss: (id: string) => void;
  onAction?: (id: string) => void;
}

const AnnouncementBehindCard = ({ item }: { item: AppShellAnnouncement }) => (
  <div
    aria-hidden="true"
    className="mx-2 -mb-3 flex items-center justify-between gap-2 rounded-t-xl bg-card px-3 pt-2 pb-4 text-[11px] font-medium text-info shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)]"
  >
    <span className="truncate">{item.eyebrow ?? item.title}</span>
    <X className="size-3 shrink-0 text-muted-foreground/70" />
  </div>
);

const AppShellAnnouncements = ({
  announcements,
  labels,
  onDismiss,
  onAction,
}: AppShellAnnouncementsProps) => {
  const active = announcements[0];
  if (!active) return null;
  const behind = announcements[1];

  return (
    <div data-slot="app-shell-announcements" className="relative pt-1">
      {behind && <AnnouncementBehindCard item={behind} />}
      <div
        className={cn(appShellSectionCardClass, "relative z-10 transition-shadow hover:shadow-sm")}
      >
        <div className="flex items-start justify-between gap-2 px-3 py-2.5">
          <div className="min-w-0">
            {active.eyebrow && (
              <p className="m-0 text-[11px] font-medium text-info">{active.eyebrow}</p>
            )}
            <p className="m-0 mt-0.5 text-[13px] font-medium text-foreground">{active.title}</p>
          </div>
          <button
            type="button"
            aria-label={labels.dismissAnnouncement}
            onClick={() => onDismiss(active.id)}
            className="box-border inline-flex size-5 shrink-0 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </div>
        {active.actionLabel && onAction && (
          <button
            type="button"
            onClick={() => onAction(active.id)}
            className="box-border flex w-full cursor-pointer appearance-none items-center justify-between border-0 border-t border-border bg-transparent px-3 py-2 text-left text-xs text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent/55 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
          >
            <span>{active.actionLabel}</span>
            <ChevronRight className="size-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
};
const ChatBranchRow = ({
  chat,
  labels,
  onSelectChat,
  onPinChat,
}: {
  chat: AppShellChatItem;
  labels: AppShellLabels;
  onSelectChat?: (chatId: string) => void;
  onPinChat?: (chatId: string, pinned: boolean) => void;
}) => (
  <div className="group relative flex h-[28px] items-center gap-1 rounded-lg transition-colors duration-(--ui-duration-fast) hover:bg-accent/70">
    <button
      type="button"
      onClick={() => onSelectChat?.(chat.id)}
      className="box-border flex min-w-0 flex-1 cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 bg-transparent px-2 py-1 text-left text-[12.5px] text-muted-foreground outline-none group-hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      <span className="truncate">{chat.title}</span>
      {chat.pinned && (
        <span className="size-1.5 shrink-0 rounded-full bg-signal" aria-hidden="true" />
      )}
    </button>
    {onPinChat && (
      <button
        type="button"
        aria-label={chat.pinned ? labels.unpinChat : labels.pinChat}
        onClick={() => onPinChat(chat.id, !chat.pinned)}
        className={cn(
          "box-border mr-0.5 inline-flex size-6 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-opacity duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
          chat.pinned
            ? "text-info opacity-100"
            : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100",
        )}
      >
        <Pin className="size-3" aria-hidden="true" />
      </button>
    )}
  </div>
);

const ProjectLeafRow = ({
  project,
  active,
  onSelect,
}: {
  project: AppShellProjectItem;
  active: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    aria-current={active ? "page" : undefined}
    onClick={onSelect}
    className={appShellNavItemClass}
  >
    <span className="inline-flex size-4 shrink-0 items-center justify-center" aria-hidden="true">
      {project.icon ?? <Folder className="size-3.5" />}
    </span>
    <span className="min-w-0 flex-1 truncate">{project.label}</span>
  </button>
);

interface ProjectChatBranchProps {
  project: AppShellProjectItem;
  chats: readonly AppShellChatItem[];
  activeNav: string;
  labels: AppShellLabels;
  onSelectNav: (id: string) => void;
  onSelectChat?: (id: string) => void;
  onPinChat?: (id: string, pinned: boolean) => void;
}

const ProjectToggleRow = ({
  project,
  expanded,
  onToggle,
}: {
  project: AppShellProjectItem;
  expanded: boolean;
  onToggle: () => void;
}) => (
  <button
    type="button"
    aria-expanded={expanded}
    onClick={onToggle}
    className={cn(appShellNavItemClass, "group")}
  >
    <span
      className="relative inline-flex size-4 shrink-0 items-center justify-center"
      aria-hidden="true"
    >
      <span className="transition-opacity duration-(--ui-duration-fast) group-hover:opacity-0">
        {project.icon ?? <Folder className="size-3.5" />}
      </span>
      <ChevronRight
        className={cn(
          "absolute size-3.5 opacity-0 transition-all duration-(--ui-duration-fast) group-hover:opacity-100",
          expanded && "rotate-90",
        )}
      />
    </span>
    <span className="min-w-0 flex-1 truncate">{project.label}</span>
  </button>
);

const ProjectChatBranch = ({
  project,
  chats,
  activeNav,
  labels,
  onSelectNav,
  onSelectChat,
  onPinChat,
}: ProjectChatBranchProps) => {
  const [expanded, setExpanded] = useState(true);
  const projectChats = chats.filter((chat) => chat.projectId === project.id);

  if (projectChats.length === 0) {
    return (
      <ProjectLeafRow
        project={project}
        active={activeNav === project.id}
        onSelect={() => onSelectNav(project.id)}
      />
    );
  }

  return (
    <div className="space-y-0.5">
      <ProjectToggleRow
        project={project}
        expanded={expanded}
        onToggle={() => setExpanded((prev) => !prev)}
      />
      {expanded && (
        <div className="space-y-0.5 pl-5">
          {projectChats.map((chat) => (
            <ChatBranchRow
              key={chat.id}
              chat={chat}
              labels={labels}
              onSelectChat={onSelectChat}
              onPinChat={onPinChat}
            />
          ))}
        </div>
      )}
    </div>
  );
};
interface AppShellCollapsedRailProps {
  frame: AppShellFrameVariant;
  data: AppShellData;
  activeNav: string;
  navAriaLabel: string;
  labels: AppShellLabels;
  onSelectNav: (id: string) => void;
  onToggleCollapse: () => void;
  onOpenCommand: () => void;
  onUserMenuAction?: (id: string) => void;
}

const RailBrandTrigger = ({
  frame,
  label,
  badge,
  onToggle,
}: {
  frame: AppShellFrameVariant;
  label: string;
  badge: React.ReactNode;
  onToggle: () => void;
}) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    onClick={onToggle}
    className="group relative box-border inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-[7px] border-0 bg-foreground text-[11px] font-semibold text-background transition-colors duration-(--ui-duration-fast) outline-none group-hover/rail:bg-accent group-hover/rail:text-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
  >
    {frame === "flat" ? (
      <span aria-hidden="true">{badge}</span>
    ) : (
      <>
        <span
          aria-hidden="true"
          className="transition-opacity duration-(--ui-duration-fast) group-hover/rail:opacity-0"
        >
          {badge}
        </span>
        <PanelLeftOpen
          className="absolute size-4 opacity-0 transition-opacity duration-(--ui-duration-fast) group-hover/rail:opacity-100"
          aria-hidden="true"
        />
      </>
    )}
  </button>
);

const RailNavItems = ({
  data,
  activeNav,
  navAriaLabel,
  onSelectNav,
}: Pick<AppShellCollapsedRailProps, "data" | "activeNav" | "navAriaLabel" | "onSelectNav">) => {
  const navItems = data.navItems ?? [];
  const projects = data.projects ?? [];
  return (
    <nav
      aria-label={navAriaLabel}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(appShellScrollAreaClass, "mt-2 flex w-full flex-col items-center gap-0.5 py-1")}
    >
      {navItems.map((item) => (
        <button
          key={item.id}
          type="button"
          title={item.label}
          aria-label={item.label}
          aria-current={activeNav === item.id ? "page" : undefined}
          onClick={() => onSelectNav(item.id)}
          className={appShellRailItemClass}
        >
          {item.icon ?? <SquarePen className="size-4" aria-hidden="true" />}
        </button>
      ))}
      {projects.length > 0 && <div className="my-2.5 h-[0.5px] w-7 bg-border" />}
      {projects.map((project) => (
        <button
          key={project.id}
          type="button"
          title={project.label}
          aria-label={project.label}
          aria-current={activeNav === project.id ? "page" : undefined}
          onClick={() => onSelectNav(project.id)}
          className={appShellRailItemClass}
        >
          {project.icon ?? <Folder className="size-4" aria-hidden="true" />}
        </button>
      ))}
    </nav>
  );
};

const RailUserAvatar = ({
  data,
  labels,
  onUserMenuAction,
}: Pick<AppShellCollapsedRailProps, "data" | "labels" | "onUserMenuAction">) => {
  const [open, setOpen] = useState(false);
  if (!data.user) return null;
  const initials = data.user.initials ?? getMonogram(data.user.name);
  return (
    <div className="relative pt-2">
      <button
        type="button"
        aria-label={labels.userMenuTrigger}
        title={data.user.name}
        onClick={() => setOpen((prev) => !prev)}
        className="box-border inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-info/14 text-[10px] font-semibold text-info outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span aria-hidden="true">{initials}</span>
      </button>
      <AppShellPopoverMenu
        open={open}
        label={labels.userMenuTrigger}
        items={data.userMenuItems ?? []}
        header={{ title: data.user.name, subtitle: data.user.email, monogram: initials }}
        positionClass="bottom-10 left-0"
        onClose={() => setOpen(false)}
        onSelect={onUserMenuAction}
      />
    </div>
  );
};

const AppShellCollapsedRail = ({
  frame,
  data,
  activeNav,
  navAriaLabel,
  labels,
  onSelectNav,
  onToggleCollapse,
  onOpenCommand,
  onUserMenuAction,
}: AppShellCollapsedRailProps) => {
  const wsName = data.workspace?.name ?? labels.workspaceFallback;
  const monogram = data.workspace?.monogram ?? getMonogram(wsName);

  return (
    <div
      data-slot="app-shell-rail"
      className="group/rail relative flex h-full flex-col items-center py-2.5"
    >
      <span className="sr-only">{wsName}</span>
      <div className="flex flex-col items-center gap-2">
        <RailBrandTrigger
          frame={frame}
          label={labels.expandSidebar}
          badge={data.workspace?.icon ?? monogram.slice(0, 1)}
          onToggle={onToggleCollapse}
        />
        <button
          type="button"
          aria-label={labels.searchPlaceholder}
          title={labels.searchPlaceholder}
          onClick={onOpenCommand}
          className="box-border inline-flex size-[30px] cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-card p-0 text-muted-foreground shadow-xs transition-shadow duration-(--ui-duration-fast) outline-none hover:text-foreground hover:shadow-sm focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Search className="size-3.5" aria-hidden="true" />
        </button>
      </div>
      <RailNavItems
        data={data}
        activeNav={activeNav}
        navAriaLabel={navAriaLabel}
        onSelectNav={onSelectNav}
      />
      <RailUserAvatar data={data} labels={labels} onUserMenuAction={onUserMenuAction} />
    </div>
  );
};
interface AppShellSidebarContentProps {
  frame: AppShellFrameVariant;
  data: AppShellData;
  activeNav: string;
  collapsed: boolean;
  navAriaLabel: string;
  announcements: readonly AppShellAnnouncement[];
  labels: AppShellLabels;
  formatValue?: (value: number) => string;
  onSelectNav: (id: string) => void;
  onToggleCollapse: () => void;
  onOpenCommand: () => void;
  onSelectChat?: (chatId: string) => void;
  onPinChat?: (chatId: string, pinned: boolean) => void;
  onDismissAnnouncement: (id: string) => void;
  onAnnouncementAction?: (id: string) => void;
  onGettingStartedClick?: () => void;
  onWorkspaceMenuAction?: (id: string) => void;
  onUserMenuAction?: (id: string) => void;
}

const WorkspaceSwitcherButton = ({
  open,
  triggerLabel,
  workspaceName,
  icon,
  hasMenu,
  onToggle,
}: {
  open: boolean;
  triggerLabel: string;
  workspaceName: string;
  icon: React.ReactNode;
  hasMenu: boolean;
  onToggle: () => void;
}) => (
  <button
    type="button"
    aria-expanded={open}
    title={triggerLabel}
    onClick={onToggle}
    className="box-border flex min-w-0 cursor-pointer appearance-none items-center gap-2 rounded-lg border-0 bg-transparent px-1.5 py-1 text-left outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
  >
    <span className="sr-only">{triggerLabel}</span>
    <span
      aria-hidden="true"
      className="inline-flex size-5 shrink-0 items-center justify-center rounded-md bg-foreground text-[11px] font-bold text-background"
    >
      {icon}
    </span>
    <span className="truncate text-[13px] font-semibold text-foreground">{workspaceName}</span>
    {hasMenu && (
      <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
    )}
  </button>
);

const SidebarWorkspaceHeader = (
  p: Pick<
    AppShellSidebarContentProps,
    "data" | "labels" | "onToggleCollapse" | "onWorkspaceMenuAction"
  >,
) => {
  const [wsMenuOpen, setWsMenuOpen] = useState(false);
  const workspaceName = p.data.workspace?.name ?? p.labels.workspaceFallback;
  const monogram = p.data.workspace?.monogram ?? getMonogram(workspaceName);
  const menuItems = p.data.workspaceMenuItems ?? [];
  return (
    <div className="relative flex h-12 shrink-0 items-center justify-between gap-1 px-2.5">
      <WorkspaceSwitcherButton
        open={wsMenuOpen}
        triggerLabel={p.labels.workspaceMenuTrigger}
        workspaceName={workspaceName}
        icon={p.data.workspace?.icon ?? monogram.slice(0, 1)}
        hasMenu={menuItems.length > 0}
        onToggle={() => setWsMenuOpen((prev) => !prev)}
      />
      <button
        type="button"
        aria-label={p.labels.collapseSidebar}
        title={p.labels.collapseSidebar}
        onClick={p.onToggleCollapse}
        className={appShellIconButtonClass}
      >
        <PanelLeftClose className="size-4" aria-hidden="true" />
      </button>
      <AppShellPopoverMenu
        open={wsMenuOpen}
        label={p.labels.workspaceMenuTrigger}
        items={menuItems}
        positionClass="top-11 left-2.5"
        onClose={() => setWsMenuOpen(false)}
        onSelect={p.onWorkspaceMenuAction}
      />
    </div>
  );
};

const SidebarUserFooter = ({
  data,
  labels,
  onUserMenuAction,
}: Pick<AppShellSidebarContentProps, "data" | "labels" | "onUserMenuAction">) => {
  const [open, setOpen] = useState(false);
  if (!data.user) return null;
  const initials = data.user.initials ?? getMonogram(data.user.name);
  const menuItems = data.userMenuItems ?? [];

  return (
    <div className="relative pt-0.5">
      <button
        type="button"
        aria-expanded={open}
        title={labels.userMenuTrigger}
        onClick={() => setOpen((prev) => !prev)}
        className="box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 bg-transparent px-1.5 py-1.5 text-left outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <span className="sr-only">{labels.userMenuTrigger}</span>
        <span className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-info/14 text-[10px] font-semibold text-info"
          >
            {initials}
          </span>
          <span className="truncate text-xs font-medium text-foreground">{data.user.name}</span>
        </span>
        {menuItems.length > 0 && (
          <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
      </button>
      <AppShellPopoverMenu
        open={open}
        label={labels.userMenuTrigger}
        items={menuItems}
        header={{ title: data.user.name, subtitle: data.user.email, monogram: initials }}
        positionClass="bottom-10 left-0"
        onClose={() => setOpen(false)}
        onSelect={onUserMenuAction}
      />
    </div>
  );
};

const PrimaryNavSection = ({
  items,
  activeNav,
  formatValue,
  onSelectNav,
}: {
  items: readonly AppShellNavItem[];
  activeNav: string;
  formatValue?: (value: number) => string;
  onSelectNav: (id: string) => void;
}) => {
  if (items.length === 0) return null;
  return (
    <div className="space-y-0.5">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-current={activeNav === item.id ? "page" : undefined}
          onClick={() => onSelectNav(item.id)}
          className={appShellNavItemClass}
        >
          <span
            className="inline-flex size-4 shrink-0 items-center justify-center"
            aria-hidden="true"
          >
            {item.icon ?? <SquarePen className="size-4" />}
          </span>
          <span className="min-w-0 flex-1 truncate">{item.label}</span>
          {item.count !== undefined && (
            <span className="font-mono text-[11px] text-muted-foreground">
              {formatShellNumber(item.count, formatValue)}
            </span>
          )}
        </button>
      ))}
    </div>
  );
};

const SidebarFooterStack = (props: AppShellSidebarContentProps) => (
  <div className="mt-2 shrink-0 space-y-2">
    <AppShellAnnouncements
      announcements={props.announcements}
      labels={props.labels}
      onDismiss={props.onDismissAnnouncement}
      onAction={props.onAnnouncementAction}
    />
    {props.data.gettingStarted && (
      <AppShellGettingStartedCard
        card={props.data.gettingStarted}
        labels={props.labels}
        formatValue={props.formatValue}
        onClick={props.onGettingStartedClick}
      />
    )}
    <SidebarUserFooter
      data={props.data}
      labels={props.labels}
      onUserMenuAction={props.onUserMenuAction}
    />
  </div>
);

const ProjectsNavSection = (props: AppShellSidebarContentProps) => {
  const projects = props.data.projects ?? [];
  if (projects.length === 0) return null;
  return (
    <div className="space-y-0.5">
      <p className="m-0 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
        {props.labels.projectsHeading}
      </p>
      {projects.map((project) => (
        <ProjectChatBranch
          key={project.id}
          project={project}
          chats={props.data.chats ?? []}
          activeNav={props.activeNav}
          labels={props.labels}
          onSelectNav={props.onSelectNav}
          onSelectChat={props.onSelectChat}
          onPinChat={props.onPinChat}
        />
      ))}
    </div>
  );
};

const AppShellSidebarContent = (props: AppShellSidebarContentProps) => {
  if (props.collapsed) return <AppShellCollapsedRail {...props} />;
  const { data, labels } = props;

  return (
    <div data-slot="app-shell-sidebar-inner" className="relative flex h-full flex-col">
      <SidebarWorkspaceHeader
        data={data}
        labels={labels}
        onToggleCollapse={props.onToggleCollapse}
        onWorkspaceMenuAction={props.onWorkspaceMenuAction}
      />
      <div className="flex min-h-0 flex-1 flex-col px-2.5 pb-2.5">
        <div className="shrink-0">
          <button
            type="button"
            onClick={props.onOpenCommand}
            className={appShellSearchTriggerClass}
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{labels.searchPlaceholder}</span>
            </span>
            <kbd className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted-foreground shadow-[inset_0_0_0_0.5px_var(--ui-border)]">
              {labels.searchShortcut}
            </kbd>
          </button>
        </div>
        <nav
          aria-label={props.navAriaLabel}
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          className={cn(appShellScrollAreaClass, "mt-2.5 space-y-4 pr-0.5")}
        >
          <PrimaryNavSection
            items={data.navItems ?? []}
            activeNav={props.activeNav}
            formatValue={props.formatValue}
            onSelectNav={props.onSelectNav}
          />
          <ProjectsNavSection {...props} />
        </nav>
        <SidebarFooterStack {...props} />
      </div>
    </div>
  );
};
const WorkspaceTabItem = ({
  tab,
  selected,
  canClose,
  closeLabel,
  onSelect,
  onClose,
}: {
  tab: AppShellWorkspaceTab;
  selected: boolean;
  canClose: boolean;
  closeLabel: string;
  onSelect: () => void;
  onClose: () => void;
}) => (
  <div
    className={cn(
      "inline-flex h-7 max-w-40 shrink-0 items-center rounded-[7px] transition-all duration-(--ui-duration-fast)",
      selected
        ? "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)]"
        : "text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground dark:hover:bg-white/[0.07]",
    )}
  >
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onSelect}
      className={cn(
        "box-border inline-flex h-full min-w-0 cursor-pointer appearance-none items-center gap-1.5 rounded-[7px] border-0 bg-transparent text-left text-[12.5px] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
        selected && canClose ? "pr-1 pl-2.5 font-medium" : "px-2.5",
        selected && !canClose && "font-medium",
      )}
    >
      <Globe className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="truncate">{tab.title}</span>
    </button>
    {selected && canClose && (
      <button
        type="button"
        aria-label={closeLabel}
        title={closeLabel}
        onClick={onClose}
        className="box-border mr-1 inline-flex size-5 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[5px] border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-foreground/[0.06] hover:text-foreground dark:hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <X className="size-3" aria-hidden="true" />
      </button>
    )}
  </div>
);

interface WorkspaceTabStripProps {
  frame: AppShellFrameVariant;
  tabs: readonly AppShellWorkspaceTab[];
  activeTabId: string;
  labels: AppShellLabels;
  onSelectTab: (id: string) => void;
  onAddTab: () => void;
  onCloseTab: (id: string) => void;
  onCloseWorkspace: () => void;
}

const WorkspaceTabStrip = (p: WorkspaceTabStripProps) => (
  <header
    className={cn(
      "flex h-12 shrink-0 items-center justify-between gap-1 px-2.5",
      p.frame === "flat" && "border-b border-solid border-border/80",
    )}
  >
    <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto py-0.5">
      <div
        role="tablist"
        aria-label={p.labels.workspacePanelLabel}
        className="flex min-w-0 items-center gap-1"
      >
        {p.tabs.map((tab) => (
          <WorkspaceTabItem
            key={tab.id}
            tab={tab}
            selected={tab.id === p.activeTabId}
            canClose={p.tabs.length > 1}
            closeLabel={p.labels.closeTab(tab.title)}
            onSelect={() => p.onSelectTab(tab.id)}
            onClose={() => p.onCloseTab(tab.id)}
          />
        ))}
      </div>
      <button
        type="button"
        aria-label={p.labels.newTab}
        title={p.labels.newTab}
        onClick={p.onAddTab}
        className={appShellIconButtonClass}
      >
        <Plus className="size-3.5" aria-hidden="true" />
      </button>
    </div>
    <button
      type="button"
      aria-label={p.labels.closeWorkspace}
      title={p.labels.closeWorkspace}
      onClick={p.onCloseWorkspace}
      className={appShellIconButtonClass}
    >
      <PanelRightClose className="size-4" aria-hidden="true" />
    </button>
  </header>
);
const WorkspaceUrlForm = ({
  placeholder,
  onSearch,
}: {
  placeholder: string;
  onSearch?: (query: string) => void;
}) => {
  const [urlQuery, setUrlQuery] = useState("");
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (urlQuery.trim()) onSearch?.(urlQuery.trim());
      }}
      className="flex h-[34px] items-center gap-2 rounded-[10px] bg-card px-3 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)] transition-shadow duration-(--ui-duration-fast) focus-within:outline-2 focus-within:outline-solid focus-within:outline-offset-1 focus-within:outline-ring"
    >
      <Search className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <input
        type="search"
        value={urlQuery}
        onChange={(event) => setUrlQuery(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="min-w-0 flex-1 border-0 bg-transparent text-[12.5px] text-foreground outline-none placeholder:text-muted-foreground"
      />
    </form>
  );
};

const ActiveToolView = ({
  title,
  note,
  onNoteChange,
  onBack,
}: {
  title: string;
  note: string;
  onNoteChange: (val: string) => void;
  onBack: () => void;
}) => (
  <div className={cn(appShellSectionCardClass, "flex flex-col gap-2.5 p-3")}>
    <div className="flex items-center justify-between gap-2 border-b border-border pb-2">
      <span className="truncate text-[13px] font-medium text-foreground">{title}</span>
      <button
        type="button"
        onClick={onBack}
        className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border-0 bg-secondary px-2 text-[11px] font-medium text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <ArrowLeft className="size-3" aria-hidden="true" />
        <span>返回</span>
      </button>
    </div>
    <textarea
      rows={7}
      aria-label={title}
      value={note}
      onChange={(event) => onNoteChange(event.target.value)}
      placeholder="在此记录命令输出、临时笔记或引用链接…"
      className="box-border w-full resize-none rounded-lg border-0 bg-secondary/60 p-2.5 font-mono text-xs leading-relaxed text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    />
  </div>
);

const ToolRowTrailing = ({
  tool,
  moreLabel,
  onMore,
}: {
  tool: AppShellWorkspaceTool;
  moreLabel: string;
  onMore?: (id: string) => void;
}) => (
  <div className="flex shrink-0 items-center">
    {tool.shortcut && (
      <kbd
        className={cn(
          "rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
          onMore && "group-focus-within:hidden group-hover:hidden",
        )}
      >
        {tool.shortcut}
      </kbd>
    )}
    {onMore && (
      <button
        type="button"
        aria-label={moreLabel}
        onClick={() => onMore(tool.id)}
        className="box-border hidden size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground outline-none group-focus-within:inline-flex group-hover:inline-flex hover:bg-accent hover:text-foreground focus-visible:inline-flex focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <MoreHorizontal className="size-3.5" aria-hidden="true" />
      </button>
    )}
  </div>
);

const ToolRow = ({
  tool,
  moreLabel,
  showDivider,
  onSelect,
  onMore,
}: {
  tool: AppShellWorkspaceTool;
  moreLabel: string;
  showDivider: boolean;
  onSelect?: (tool: AppShellWorkspaceTool) => void;
  onMore?: (id: string) => void;
}) => (
  <div>
    {showDivider && <div className="mx-2 ml-11 h-px bg-border/60" aria-hidden="true" />}
    <div className="group flex h-10 items-center justify-between gap-2 rounded-lg px-2 transition-colors duration-(--ui-duration-fast) hover:bg-foreground/[0.03] dark:hover:bg-white/[0.06]">
      <button
        type="button"
        onClick={() => onSelect?.(tool)}
        className="box-border flex min-w-0 flex-1 cursor-pointer appearance-none items-center gap-2.5 border-0 bg-transparent p-0 text-left text-[13px] font-medium text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <span className="inline-flex size-[26px] shrink-0 items-center justify-center rounded-[7px] bg-secondary text-muted-foreground">
          {tool.icon ?? <Terminal className="size-3.5" aria-hidden="true" />}
        </span>
        <span className="truncate">{tool.label}</span>
      </button>
      <ToolRowTrailing tool={tool} moreLabel={moreLabel} onMore={onMore} />
    </div>
  </div>
);

const ToolListCard = ({
  tools,
  labels,
  onToolSelect,
  onToolMore,
}: {
  tools: readonly AppShellWorkspaceTool[];
  labels: AppShellLabels;
  onToolSelect?: (tool: AppShellWorkspaceTool) => void;
  onToolMore?: (id: string) => void;
}) => {
  if (tools.length === 0) return null;
  return (
    <section className="space-y-1.5">
      <p className="m-0 px-1 text-[12px] font-medium text-muted-foreground">
        {labels.toolsHeading}
      </p>
      <div className={cn(appShellSectionCardClass, "p-1")}>
        {tools.map((tool, index) => (
          <ToolRow
            key={tool.id}
            tool={tool}
            moreLabel={labels.moreForTool(tool.label)}
            showDivider={index > 0}
            onSelect={onToolSelect}
            onMore={onToolMore}
          />
        ))}
      </div>
    </section>
  );
};
interface AppShellWorkspaceContentProps {
  frame: AppShellFrameVariant;
  tabs: readonly AppShellWorkspaceTab[];
  activeTabId: string;
  tools: readonly AppShellWorkspaceTool[];
  suggested: readonly AppShellSuggestedSource[];
  labels: AppShellLabels;
  customContent?: ReactNode;
  onSelectTab: (id: string) => void;
  onAddTab: () => void;
  onCloseTab: (id: string) => void;
  onCloseWorkspace: () => void;
  onSearch?: (query: string) => void;
  onToolSelect?: (toolId: string) => void;
  onToolMore?: (toolId: string) => void;
  onSuggestedSelect?: (sourceId: string) => void;
}

const SUGGESTED_ROW_CLS =
  "flex h-12 w-full items-center gap-2.5 rounded-lg px-2 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.03] dark:hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

const SuggestedRowInner = ({ source }: { source: AppShellSuggestedSource }) => {
  const monogram = source.monogram ?? getMonogram(source.title).slice(0, 1);
  return (
    <>
      <span className="inline-flex size-[26px] shrink-0 items-center justify-center rounded-[7px] bg-secondary font-mono text-[11px] font-semibold text-muted-foreground">
        {monogram}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[12.5px] font-medium text-foreground">
          {source.title}
        </span>
        <span className="block truncate text-[11px] text-muted-foreground">{source.domain}</span>
      </span>
    </>
  );
};

const SuggestedRow = ({
  source,
  showDivider,
  onSelect,
}: {
  source: AppShellSuggestedSource;
  showDivider: boolean;
  onSelect?: (id: string) => void;
}) => (
  <div>
    {showDivider && <div className="mx-2 ml-11 h-px bg-border/80" aria-hidden="true" />}
    {source.href && isSafeAppShellHref(source.href) ? (
      <a
        href={source.href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => onSelect?.(source.id)}
        className={cn(SUGGESTED_ROW_CLS, "no-underline")}
      >
        <SuggestedRowInner source={source} />
      </a>
    ) : (
      <button
        type="button"
        onClick={() => onSelect?.(source.id)}
        className={cn(
          SUGGESTED_ROW_CLS,
          "box-border cursor-pointer appearance-none border-0 bg-transparent",
        )}
      >
        <SuggestedRowInner source={source} />
      </button>
    )}
  </div>
);

const SuggestedListCard = ({
  suggested,
  heading,
  onSelect,
}: {
  suggested: readonly AppShellSuggestedSource[];
  heading: string;
  onSelect?: (id: string) => void;
}) => {
  if (suggested.length === 0) return null;
  return (
    <section className="space-y-1.5">
      <p className="m-0 px-1 text-[12px] font-medium text-muted-foreground">{heading}</p>
      <div className={cn(appShellSectionCardClass, "p-1")}>
        {suggested.map((source, index) => (
          <SuggestedRow
            key={source.id}
            source={source}
            showDivider={index > 0}
            onSelect={onSelect}
          />
        ))}
      </div>
    </section>
  );
};

const WorkspaceDefaultBody = ({
  props,
  onOpenTool,
  onSearch,
}: {
  props: AppShellWorkspaceContentProps;
  onOpenTool: (tool: AppShellWorkspaceTool) => void;
  onSearch: (query: string) => void;
}) => (
  <>
    <WorkspaceUrlForm placeholder={props.labels.workspaceSearchPlaceholder} onSearch={onSearch} />
    <ToolListCard
      tools={props.tools}
      labels={props.labels}
      onToolSelect={onOpenTool}
      onToolMore={props.onToolMore}
    />
    <SuggestedListCard
      suggested={props.suggested}
      heading={props.labels.suggestedHeading}
      onSelect={props.onSuggestedSelect}
    />
  </>
);

const WORKSPACE_INSET_BODY_CLS =
  "rounded-t-[10px] bg-card shadow-[0_-0.5px_0_var(--ui-border),0_-1px_2px_rgba(0,0,0,0.03)]";

const WorkspaceBodyContent = ({
  props,
  openedTool,
  scratchpad,
  onNoteChange,
  onBack,
  onOpenTool,
  onSearch,
}: {
  props: AppShellWorkspaceContentProps;
  openedTool: string | null;
  scratchpad: string;
  onNoteChange: (val: string) => void;
  onBack: () => void;
  onOpenTool: (tool: AppShellWorkspaceTool) => void;
  onSearch: (query: string) => void;
}) => {
  if (props.customContent) return <>{props.customContent}</>;
  if (openedTool) {
    return (
      <ActiveToolView
        title={openedTool}
        note={scratchpad}
        onNoteChange={onNoteChange}
        onBack={onBack}
      />
    );
  }
  return <WorkspaceDefaultBody props={props} onOpenTool={onOpenTool} onSearch={onSearch} />;
};

const AppShellWorkspaceContent = (props: AppShellWorkspaceContentProps) => {
  const [openedTool, setOpenedTool] = useState<string | null>(null);
  const [scratchpad, setScratchpad] = useState("");
  const handleOpenTool = (tool: AppShellWorkspaceTool) => {
    setOpenedTool(tool.label);
    props.onToolSelect?.(tool.id);
  };
  const handleSearch = (q: string) => {
    setOpenedTool(q);
    props.onSearch?.(q);
  };

  return (
    <div data-slot="app-shell-workspace-inner" className="flex h-full flex-col">
      <WorkspaceTabStrip
        frame={props.frame}
        tabs={props.tabs}
        activeTabId={props.activeTabId}
        labels={props.labels}
        onSelectTab={props.onSelectTab}
        onAddTab={props.onAddTab}
        onCloseTab={props.onCloseTab}
        onCloseWorkspace={props.onCloseWorkspace}
      />
      <div
        role="tabpanel"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={cn(
          appShellScrollAreaClass,
          "space-y-5 px-4 py-3.5",
          props.frame === "inset" && WORKSPACE_INSET_BODY_CLS,
        )}
      >
        <WorkspaceBodyContent
          props={props}
          openedTool={openedTool}
          scratchpad={scratchpad}
          onNoteChange={setScratchpad}
          onBack={() => setOpenedTool(null)}
          onOpenTool={handleOpenTool}
          onSearch={handleSearch}
        />
      </div>
    </div>
  );
};
interface AppShellResizeHandleProps {
  side: "left" | "right";
  value: number;
  min: number;
  max: number;
  label: string;
  onChange: (next: number) => void;
}

const bindResizeDrag = (
  side: "left" | "right",
  startX: number,
  startWidth: number,
  min: number,
  max: number,
  onChange: (next: number) => void,
) => {
  const handleMove = (moveEvent: PointerEvent) => {
    const delta = side === "left" ? moveEvent.clientX - startX : startX - moveEvent.clientX;
    onChange(clampShellWidth(startWidth + delta, min, max));
  };
  const handleUp = () => {
    window.removeEventListener("pointermove", handleMove);
    window.removeEventListener("pointerup", handleUp);
  };
  window.addEventListener("pointermove", handleMove);
  window.addEventListener("pointerup", handleUp);
};

const AppShellResizeHandle = ({
  side,
  value,
  min,
  max,
  label,
  onChange,
}: AppShellResizeHandleProps) => {
  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    bindResizeDrag(side, event.clientX, value, min, max, onChange);
  };
  const handleKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    const step = side === "left" ? 16 : -16;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      onChange(clampShellWidth(value + step, min, max));
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      onChange(clampShellWidth(value - step, min, max));
    }
  };

  return (
    <button
      type="button"
      aria-label={label}
      data-slot="app-shell-resize-handle"
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
      className="group relative z-(--ui-z-sticky) hidden w-0 shrink-0 cursor-col-resize appearance-none border-0 bg-transparent p-0 select-none outline-none @[780px]:block"
    >
      <span className="absolute inset-y-2 -left-1.5 w-3 transition-colors group-hover:bg-foreground/15 group-focus-visible:bg-ring/30" />
    </button>
  );
};

interface AppShellMainHeaderProps {
  frame: AppShellFrameVariant;
  header?: AppShellHeaderConfig | false;
  fallbackTitle: string;
  showWorkspace: boolean;
  workspaceOpen: boolean;
  labels: AppShellLabels;
  onOpenMobileSidebar: () => void;
  onOpenMobileWorkspace: () => void;
  onOpenWorkspace: () => void;
  onHeaderTitleClick?: () => void;
  onShare?: () => void;
  onMore?: () => void;
}

const WorkspaceHeaderTriggers = ({
  showWorkspace,
  workspaceOpen,
  openLabel,
  onOpenMobile,
  onOpenDesktop,
}: {
  showWorkspace: boolean;
  workspaceOpen: boolean;
  openLabel: string;
  onOpenMobile: () => void;
  onOpenDesktop: () => void;
}) => {
  if (!showWorkspace) return null;
  return (
    <>
      <button
        type="button"
        aria-label={openLabel}
        onClick={onOpenMobile}
        className={cn(appShellIconButtonClass, "@[780px]:hidden")}
      >
        <PanelRightOpen className="size-4" aria-hidden="true" />
      </button>
      {!workspaceOpen && (
        <button
          type="button"
          aria-label={openLabel}
          title={openLabel}
          onClick={onOpenDesktop}
          className={cn(appShellFloatingTriggerClass, "hidden @[780px]:inline-flex")}
        >
          <PanelRightOpen className="size-4" aria-hidden="true" />
        </button>
      )}
    </>
  );
};

const HeaderActionButtons = (
  props: Pick<
    AppShellMainHeaderProps,
    | "showWorkspace"
    | "workspaceOpen"
    | "labels"
    | "onOpenMobileWorkspace"
    | "onOpenWorkspace"
    | "onShare"
    | "onMore"
  > & { actions?: ReactNode },
) => (
  <div className="flex shrink-0 items-center gap-1">
    {props.actions}
    {props.onShare && (
      <button
        type="button"
        aria-label={props.labels.shareAction}
        onClick={props.onShare}
        className={appShellIconButtonClass}
      >
        <Share2 className="size-4" aria-hidden="true" />
      </button>
    )}
    {props.onMore && (
      <button
        type="button"
        aria-label={props.labels.moreAction}
        onClick={props.onMore}
        className={appShellIconButtonClass}
      >
        <MoreHorizontal className="size-4" aria-hidden="true" />
      </button>
    )}
    <WorkspaceHeaderTriggers
      showWorkspace={props.showWorkspace}
      workspaceOpen={props.workspaceOpen}
      openLabel={props.labels.openWorkspace}
      onOpenMobile={props.onOpenMobileWorkspace}
      onOpenDesktop={props.onOpenWorkspace}
    />
  </div>
);

const HeaderTitleSlot = ({
  title,
  openSidebarLabel,
  onOpenMobileSidebar,
  onHeaderTitleClick,
}: {
  title: ReactNode;
  openSidebarLabel: string;
  onOpenMobileSidebar: () => void;
  onHeaderTitleClick?: () => void;
}) => (
  <div className="flex min-w-0 items-center gap-1.5">
    <button
      type="button"
      aria-label={openSidebarLabel}
      onClick={onOpenMobileSidebar}
      className={cn(appShellIconButtonClass, "@[780px]:hidden")}
    >
      <PanelLeftOpen className="size-4" aria-hidden="true" />
    </button>
    {onHeaderTitleClick ? (
      <button
        type="button"
        onClick={onHeaderTitleClick}
        className="box-border inline-flex min-w-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-transparent px-2 py-1 text-left text-[13px] font-semibold text-foreground outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <span className="truncate">{title}</span>
        <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      </button>
    ) : (
      <span className="truncate px-1 text-[13px] font-semibold text-foreground">{title}</span>
    )}
  </div>
);

const AppShellMainHeader = (props: AppShellMainHeaderProps) => {
  const showDesktop =
    props.header !== false && (props.frame === "flat" || props.header !== undefined);
  const title = props.header ? props.header.title : props.fallbackTitle;
  const actions = props.header ? props.header.actions : undefined;

  return (
    <>
      <header
        data-slot="app-shell-header"
        className={cn(
          "flex h-12 shrink-0 items-center justify-between gap-2 px-3",
          props.frame === "flat" && "border-b border-solid border-border/80",
          showDesktop ? "flex" : "flex @[780px]:hidden",
        )}
      >
        <HeaderTitleSlot
          title={title}
          openSidebarLabel={props.labels.openSidebar}
          onOpenMobileSidebar={props.onOpenMobileSidebar}
          onHeaderTitleClick={props.onHeaderTitleClick}
        />
        <HeaderActionButtons
          actions={actions}
          showWorkspace={props.showWorkspace}
          workspaceOpen={props.workspaceOpen}
          labels={props.labels}
          onOpenMobileWorkspace={props.onOpenMobileWorkspace}
          onOpenWorkspace={props.onOpenWorkspace}
          onShare={props.onShare}
          onMore={props.onMore}
        />
      </header>
      {!showDesktop && props.showWorkspace && !props.workspaceOpen && (
        <div className="pointer-events-none absolute top-3 right-3 z-(--ui-z-sticky) hidden @[780px]:block">
          <button
            type="button"
            aria-label={props.labels.openWorkspace}
            title={props.labels.openWorkspace}
            onClick={props.onOpenWorkspace}
            className={cn(appShellFloatingTriggerClass, "pointer-events-auto")}
          >
            <PanelRightOpen className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
};
interface AppShellMobileDrawerProps {
  open: boolean;
  side: "left" | "right";
  label: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}

const AppShellMobileDrawer = ({
  open,
  side,
  label,
  closeLabel,
  onClose,
  children,
}: AppShellMobileDrawerProps) => {
  if (!open) return null;
  return (
    <div
      data-slot="app-shell-drawer-backdrop"
      className="absolute inset-0 z-(--ui-z-overlay) flex @[780px]:hidden"
    >
      <button
        type="button"
        aria-label={closeLabel}
        onClick={onClose}
        className="absolute inset-0 cursor-default appearance-none border-0 bg-foreground/25 p-0"
      />
      {side === "right" && <div className="flex-1" />}
      <dialog
        open
        aria-label={label}
        className={cn(
          "relative z-(--ui-z-modal) m-0 flex h-full w-72 max-w-[85%] flex-col bg-card p-0 text-foreground shadow-xl",
          side === "left" ? "border-r border-border" : "border-l border-border",
        )}
      >
        <button
          type="button"
          aria-label={closeLabel}
          onClick={onClose}
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:right-2 focus:z-(--ui-z-popover) focus:rounded focus:bg-card focus:px-2 focus:py-1 focus:text-xs"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
        {children}
      </dialog>
    </div>
  );
};

const AppShellEmptySlot = ({ labels }: { labels: AppShellLabels }) => (
  <div
    data-slot="app-shell-placeholder"
    className="flex min-h-full flex-col items-center justify-center px-6 py-16 text-center"
  >
    <span className="inline-flex size-8 items-center justify-center rounded-lg bg-secondary/80 text-muted-foreground">
      <FileText className="size-4" aria-hidden="true" />
    </span>
    <p className="m-0 mt-3 text-[13px] font-semibold text-foreground">{labels.emptySlotTitle}</p>
    <p className="m-0 mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
      {labels.emptySlotDescription}
    </p>
  </div>
);
const resolveActiveShellTitle = (
  model: AppShellData,
  activeNav: string,
  fallback: string,
): string => {
  const nav = model.navItems?.find((item) => item.id === activeNav);
  if (nav) return nav.label;
  const project = model.projects?.find((item) => item.id === activeNav);
  if (project) return project.label;
  return model.workspace?.name ?? fallback;
};

const useShellWorkspaceTabs = (
  initialTabs: readonly AppShellWorkspaceTab[] | undefined,
  defaultLabel: string,
  controlledActiveId: string | undefined,
  defaultActiveId: string | undefined,
  onActiveTabChange?: (tabId: string) => void,
) => {
  const seed = useMemo<readonly AppShellWorkspaceTab[]>(
    () => (initialTabs?.length ? initialTabs : [{ id: "tab-1", title: defaultLabel }]),
    [initialTabs, defaultLabel],
  );
  const [extraTabs, setExtraTabs] = useState<AppShellWorkspaceTab[]>([]);
  const [closedIds, setClosedIds] = useState<string[]>([]);
  const tabs = useMemo(() => {
    const merged = [...seed, ...extraTabs].filter((tab) => !closedIds.includes(tab.id));
    return merged.length > 0 ? merged : [{ id: "tab-fallback", title: defaultLabel }];
  }, [seed, extraTabs, closedIds, defaultLabel]);

  const [activeTabId, setActiveTabId] = useShellControlledState(
    controlledActiveId,
    defaultActiveId ?? tabs[0]!.id,
    onActiveTabChange,
  );
  const resolvedId = tabs.some((tab) => tab.id === activeTabId) ? activeTabId : tabs[0]!.id;

  const addTab = () => {
    const id = `tab-${Date.now()}-${extraTabs.length + 1}`;
    setExtraTabs((prev) => [...prev, { id, title: defaultLabel }]);
    setActiveTabId(id);
  };
  const closeTab = (id: string) => {
    if (tabs.length <= 1) return;
    setClosedIds((prev) => [...prev, id]);
    if (resolvedId !== id) return;
    const next = tabs.find((tab) => tab.id !== id);
    if (next) setActiveTabId(next.id);
  };

  return { tabs, activeTabId: resolvedId, setActiveTabId, addTab, closeTab };
};

const getInitialNavId = (props: AppShellBaseProps, model: AppShellData): string =>
  props.defaultActiveNav ?? model.navItems?.[0]?.id ?? model.projects?.[0]?.id ?? "";

const useShellSizeState = (props: AppShellBaseProps) => {
  const [sbWidth, setSbWidth] = useShellControlledState(
    props.sidebarWidth,
    props.defaultSidebarWidth ?? SIDEBAR_WIDTH_DEFAULT,
    props.onSidebarWidthChange,
  );
  const [wsWidth, setWsWidth] = useShellControlledState(
    props.workspaceWidth,
    props.defaultWorkspaceWidth ?? WORKSPACE_WIDTH_DEFAULT,
    props.onWorkspaceWidthChange,
  );
  return { sbWidth, setSbWidth, wsWidth, setWsWidth };
};

const useShellPanelState = (props: AppShellBaseProps, model: AppShellData) => {
  const [activeNav, setActiveNav] = useShellControlledState(
    props.activeNav,
    getInitialNavId(props, model),
    props.onNavChange,
  );
  const [collapsed, setCollapsed] = useShellControlledState(
    props.sidebarCollapsed,
    props.defaultSidebarCollapsed ?? false,
    props.onSidebarCollapsedChange,
  );
  const [wsOpen, setWsOpen] = useShellControlledState(
    props.workspaceOpen,
    props.defaultWorkspaceOpen ?? true,
    props.onWorkspaceOpenChange,
  );
  const [cmdOpen, setCmdOpen] = useShellControlledState(
    props.commandOpen,
    props.defaultCommandOpen ?? false,
    props.onCommandOpenChange,
  );
  const sizes = useShellSizeState(props);
  return {
    activeNav,
    setActiveNav,
    collapsed,
    setCollapsed,
    wsOpen,
    setWsOpen,
    cmdOpen,
    setCmdOpen,
    ...sizes,
  };
};

const useShellRootShortcut = (
  ref: RefObject<HTMLDivElement | null>,
  cmdOpen: boolean,
  setCmdOpen: (next: boolean) => void,
) => {
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const handleKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCmdOpen(!cmdOpen);
      }
    };
    node.addEventListener("keydown", handleKey);
    return () => node.removeEventListener("keydown", handleKey);
  }, [ref, cmdOpen, setCmdOpen]);
};

const SHELL_CONTROL_KEYS = new Set<string>([
  "data",
  "adapter",
  "status",
  "error",
  "onRetry",
  "loadingState",
  "emptyState",
  "errorState",
  "frame",
  "header",
  "children",
  "workspaceContent",
  "showWorkspace",
  "formatValue",
  "labels",
  "className",
  "style",
  "onSelectChat",
  "onPinChat",
  "onDismissAnnouncement",
  "onAnnouncementAction",
  "onGettingStartedClick",
  "onWorkspaceMenuAction",
  "onUserMenuAction",
  "onCommandSelect",
  "onHeaderTitleClick",
  "onShare",
  "onMore",
  "onWorkspaceSearch",
  "onToolSelect",
  "onToolMore",
  "onSuggestedSelect",
  "activeNav",
  "defaultActiveNav",
  "onNavChange",
  "sidebarCollapsed",
  "defaultSidebarCollapsed",
  "onSidebarCollapsedChange",
  "workspaceOpen",
  "defaultWorkspaceOpen",
  "onWorkspaceOpenChange",
  "sidebarWidth",
  "defaultSidebarWidth",
  "onSidebarWidthChange",
  "workspaceWidth",
  "defaultWorkspaceWidth",
  "onWorkspaceWidthChange",
  "activeTabId",
  "defaultActiveTabId",
  "onActiveTabChange",
  "commandOpen",
  "defaultCommandOpen",
  "onCommandOpenChange",
]);

const stripShellControlProps = (
  props: AppShellBaseProps & { data?: unknown; adapter?: unknown },
): Omit<ComponentProps<"div">, "children"> => {
  const domProps: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!SHELL_CONTROL_KEYS.has(key)) domProps[key] = value;
  }
  return domProps as Omit<ComponentProps<"div">, "children">;
};
interface ShellOverlaysProps {
  mobileSidebar: boolean;
  mobileWs: boolean;
  showWorkspace: boolean;
  cmdOpen: boolean;
  model: AppShellData;
  labels: AppShellLabels;
  sidebarProps: AppShellSidebarContentProps;
  workspaceProps: AppShellWorkspaceContentProps;
  onCloseMobileSidebar: () => void;
  onCloseMobileWs: () => void;
  onCloseCmd: () => void;
  onCommandSelect?: (id: string, query?: string) => void;
}

const ShellOverlays = (p: ShellOverlaysProps) => (
  <>
    <AppShellMobileDrawer
      open={p.mobileSidebar}
      side="left"
      label={p.labels.mainNavLabel}
      closeLabel={p.labels.closeSidebar}
      onClose={p.onCloseMobileSidebar}
    >
      <AppShellSidebarContent {...p.sidebarProps} collapsed={false} />
    </AppShellMobileDrawer>
    {p.showWorkspace && (
      <AppShellMobileDrawer
        open={p.mobileWs}
        side="right"
        label={p.labels.workspacePanelLabel}
        closeLabel={p.labels.closeWorkspace}
        onClose={p.onCloseMobileWs}
      >
        <AppShellWorkspaceContent {...p.workspaceProps} />
      </AppShellMobileDrawer>
    )}
    <AppShellCommandDialog
      open={p.cmdOpen}
      commands={p.model.commands ?? []}
      labels={p.labels}
      onClose={p.onCloseCmd}
      onSelect={p.onCommandSelect}
    />
  </>
);

const ShellWorkspacePane = ({
  frame,
  uid,
  showWorkspace,
  wsOpen,
  wsWidth,
  labels,
  workspaceProps,
  onResize,
}: {
  frame: AppShellFrameVariant;
  uid: string;
  showWorkspace: boolean;
  wsOpen: boolean;
  wsWidth: number;
  labels: AppShellLabels;
  workspaceProps: AppShellWorkspaceContentProps;
  onResize: (width: number) => void;
}) => {
  if (!showWorkspace || !wsOpen) return null;
  return (
    <>
      <AppShellResizeHandle
        side="right"
        value={wsWidth}
        min={WORKSPACE_WIDTH_MIN}
        max={WORKSPACE_WIDTH_MAX}
        label={labels.resizeWorkspace}
        onChange={onResize}
      />
      <aside
        aria-label={`${labels.workspacePanelLabel} (${uid})`}
        data-slot="app-shell-workspace"
        className={appShellWorkspaceVariants({ frame })}
        style={{ width: wsWidth }}
      >
        <AppShellWorkspaceContent {...workspaceProps} />
      </aside>
    </>
  );
};

const ShellSidebarPane = ({
  frame,
  uid,
  collapsed,
  sbWidth,
  labels,
  sidebarProps,
  onResize,
}: {
  frame: AppShellFrameVariant;
  uid: string;
  collapsed: boolean;
  sbWidth: number;
  labels: AppShellLabels;
  sidebarProps: AppShellSidebarContentProps;
  onResize: (width: number) => void;
}) => {
  const collapsedW = frame === "flat" ? SIDEBAR_COLLAPSED_FLAT : SIDEBAR_COLLAPSED_COMPACT;
  return (
    <>
      <aside
        aria-label={`${labels.workspaceFallback}侧边栏 (${uid})`}
        data-slot="app-shell-sidebar"
        className={appShellSidebarVariants({ frame })}
        style={{ width: collapsed ? collapsedW : sbWidth }}
      >
        <AppShellSidebarContent {...sidebarProps} />
      </aside>
      {!collapsed && (
        <AppShellResizeHandle
          side="left"
          value={sbWidth}
          min={SIDEBAR_WIDTH_MIN}
          max={SIDEBAR_WIDTH_MAX}
          label={labels.resizeSidebar}
          onChange={onResize}
        />
      )}
    </>
  );
};
const useShellDerived = <TSource,>(props: AppShellProps<TSource>) => {
  const adapted = useAdaptedData<AppShellData, TSource>(props);
  const model = useMemo<AppShellData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo(() => ({ ...DEFAULT_APP_SHELL_LABELS, ...props.labels }), [props.labels]);
  const state = useShellPanelState(props, model);
  const tabState = useShellWorkspaceTabs(
    model.workspaceTabs,
    labels.newTab,
    props.activeTabId,
    props.defaultActiveTabId,
    props.onActiveTabChange,
  );
  const resolvedStatus = resolveDataStatus(
    props.status,
    isAppShellDataEmpty(adapted) && !props.children,
  );
  const activeTitle = resolveActiveShellTitle(model, state.activeNav, labels.workspaceFallback);
  return { model, labels, state, tabState, resolvedStatus, activeTitle };
};

const createWorkspaceProps = <TSource,>(
  props: AppShellProps<TSource>,
  derived: ReturnType<typeof useShellDerived<TSource>>,
  frame: NonNullable<AppShellProps<TSource>["frame"]>,
  onCloseMobileWs: () => void,
): AppShellWorkspaceContentProps => ({
  frame,
  tabs: derived.tabState.tabs,
  activeTabId: derived.tabState.activeTabId,
  tools: derived.model.workspaceTools ?? [],
  suggested: derived.model.suggestedSources ?? [],
  labels: derived.labels,
  customContent: props.workspaceContent,
  onSelectTab: derived.tabState.setActiveTabId,
  onAddTab: derived.tabState.addTab,
  onCloseTab: derived.tabState.closeTab,
  onCloseWorkspace: () => {
    derived.state.setWsOpen(false);
    onCloseMobileWs();
  },
  onSearch: props.onWorkspaceSearch,
  onToolSelect: props.onToolSelect,
  onToolMore: props.onToolMore,
  onSuggestedSelect: props.onSuggestedSelect,
});

const createSidebarProps = <TSource,>(
  props: AppShellProps<TSource>,
  derived: ReturnType<typeof useShellDerived<TSource>>,
  ctx: {
    frame: NonNullable<AppShellProps<TSource>["frame"]>;
    uid: string;
    announcements: readonly NonNullable<AppShellData["announcements"]>[number][];
    onDismiss: (id: string) => void;
    onCloseMobile: () => void;
  },
): AppShellSidebarContentProps => ({
  frame: ctx.frame,
  data: derived.model,
  activeNav: derived.state.activeNav,
  collapsed: derived.state.collapsed,
  navAriaLabel: `${derived.labels.mainNavLabel} (${ctx.uid})`,
  announcements: ctx.announcements,
  labels: derived.labels,
  formatValue: props.formatValue,
  onSelectChat: props.onSelectChat,
  onPinChat: props.onPinChat,
  onDismissAnnouncement: ctx.onDismiss,
  onAnnouncementAction: props.onAnnouncementAction,
  onGettingStartedClick: props.onGettingStartedClick,
  onWorkspaceMenuAction: props.onWorkspaceMenuAction,
  onUserMenuAction: props.onUserMenuAction,
  onSelectNav: (id) => {
    derived.state.setActiveNav(id);
    ctx.onCloseMobile();
  },
  onToggleCollapse: () => derived.state.setCollapsed(!derived.state.collapsed),
  onOpenCommand: () => {
    ctx.onCloseMobile();
    derived.state.setCmdOpen(true);
  },
});

const useShellBindings = <TSource,>(props: AppShellProps<TSource>, uid: string) => {
  const frame = props.frame ?? "inset";
  const derived = useShellDerived(props);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [mobileWs, setMobileWs] = useState(false);
  const announcements = useMemo(
    () => (derived.model.announcements ?? []).filter((item) => !dismissedIds.includes(item.id)),
    [derived.model.announcements, dismissedIds],
  );
  const sidebarProps = createSidebarProps(props, derived, {
    frame,
    uid,
    announcements,
    onDismiss: (id) => {
      setDismissedIds((prev) => [...prev, id]);
      props.onDismissAnnouncement?.(id);
    },
    onCloseMobile: () => setMobileSidebar(false),
  });
  const workspaceProps = createWorkspaceProps(props, derived, frame, () => setMobileWs(false));
  return {
    ...derived,
    frame,
    sidebarProps,
    workspaceProps,
    mobileSidebar,
    setMobileSidebar,
    mobileWs,
    setMobileWs,
  };
};

interface ShellMainColumnProps<TSource> {
  props: AppShellProps<TSource>;
  b: ReturnType<typeof useShellBindings<TSource>>;
  uid: string;
  showWorkspace: boolean;
}

const ShellMainColumn = <TSource,>({
  props,
  b,
  uid,
  showWorkspace,
}: ShellMainColumnProps<TSource>) => (
  <div
    data-slot="app-shell-main-frame"
    className={cn(
      appShellMainWrapperVariants({ frame: b.frame }),
      b.frame === "inset" && (!showWorkspace || !b.state.wsOpen) && "@[780px]:mr-2",
    )}
  >
    <AppShellMainHeader
      frame={b.frame}
      header={props.header}
      fallbackTitle={b.activeTitle}
      showWorkspace={showWorkspace}
      workspaceOpen={b.state.wsOpen}
      labels={b.labels}
      onOpenMobileSidebar={() => b.setMobileSidebar(true)}
      onOpenMobileWorkspace={() => b.setMobileWs(true)}
      onOpenWorkspace={() => b.state.setWsOpen(true)}
      onHeaderTitleClick={props.onHeaderTitleClick}
      onShare={props.onShare}
      onMore={props.onMore}
    />
    <section
      aria-label={`${b.activeTitle} (${uid})`}
      data-slot="app-shell-main"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={appShellScrollAreaClass}
    >
      <DataState
        status={b.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={b.labels}
        className="min-h-full"
      >
        {props.children ?? <AppShellEmptySlot labels={b.labels} />}
      </DataState>
    </section>
  </div>
);

const ShellTrailingLayers = <TSource,>({
  props,
  b,
  uid,
  showWorkspace,
}: {
  props: AppShellProps<TSource>;
  b: ReturnType<typeof useShellBindings<TSource>>;
  uid: string;
  showWorkspace: boolean;
}) => (
  <>
    <ShellWorkspacePane
      frame={b.frame}
      uid={uid}
      showWorkspace={showWorkspace}
      wsOpen={b.state.wsOpen}
      wsWidth={b.state.wsWidth}
      labels={b.labels}
      workspaceProps={b.workspaceProps}
      onResize={b.state.setWsWidth}
    />
    <ShellOverlays
      mobileSidebar={b.mobileSidebar}
      mobileWs={b.mobileWs}
      showWorkspace={showWorkspace}
      cmdOpen={b.state.cmdOpen}
      model={b.model}
      labels={b.labels}
      sidebarProps={b.sidebarProps}
      workspaceProps={b.workspaceProps}
      onCloseMobileSidebar={() => b.setMobileSidebar(false)}
      onCloseMobileWs={() => b.setMobileWs(false)}
      onCloseCmd={() => b.state.setCmdOpen(false)}
      onCommandSelect={props.onCommandSelect}
    />
  </>
);

export const AppShell = <TSource = AppShellData,>(props: AppShellProps<TSource>) => {
  const showWorkspace = props.showWorkspace ?? true;
  const uid = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const b = useShellBindings(props, uid);
  useShellRootShortcut(rootRef, b.state.cmdOpen, b.state.setCmdOpen);

  return (
    <div
      {...stripShellControlProps(props)}
      ref={rootRef}
      data-slot="app-shell"
      data-frame={b.frame}
      data-sidebar-collapsed={b.state.collapsed ? "true" : "false"}
      data-workspace-open={b.state.wsOpen ? "true" : "false"}
      className={cn(appShellRootVariants({ frame: b.frame }), props.className)}
      style={props.style}
    >
      <ShellSidebarPane
        frame={b.frame}
        uid={uid}
        collapsed={b.state.collapsed}
        sbWidth={b.state.sbWidth}
        labels={b.labels}
        sidebarProps={b.sidebarProps}
        onResize={b.state.setSbWidth}
      />
      <ShellMainColumn props={props} b={b} uid={uid} showWorkspace={showWorkspace} />
      <ShellTrailingLayers props={props} b={b} uid={uid} showWorkspace={showWorkspace} />
    </div>
  );
};

export const AppShellInset = <TSource = AppShellData,>(props: AppShellInsetProps<TSource>) => (
  <AppShell {...(props as AppShellProps<TSource>)} frame="inset" />
);
