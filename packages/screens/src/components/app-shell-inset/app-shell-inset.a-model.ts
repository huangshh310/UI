/**
 * AppShell 纯函数辅助工具、默认文案与受控状态 Hook。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AppShellCommandItem,
  AppShellData,
  AppShellLabels,
  AppShellMenuItem,
} from "./app-shell-inset.types.js";

export const SIDEBAR_WIDTH_MIN = 220;
export const SIDEBAR_WIDTH_MAX = 380;
export const SIDEBAR_WIDTH_DEFAULT = 272;
export const SIDEBAR_COLLAPSED_FLAT = 68;
export const SIDEBAR_COLLAPSED_COMPACT = 52;

export const WORKSPACE_WIDTH_MIN = 280;
export const WORKSPACE_WIDTH_MAX = 560;
export const WORKSPACE_WIDTH_DEFAULT = 360;

export const DEFAULT_APP_SHELL_LABELS: AppShellLabels = {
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

export const clampShellWidth = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, Math.round(value)));

export const getMonogram = (text: string): string => {
  const cleaned = text.trim();
  if (!cleaned) return "W";
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0]?.[0] ?? ""}${words[1]?.[0] ?? ""}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
};

export const isSafeAppShellHref = (href?: string): boolean => {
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

export const groupShellMenuItems = (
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

export const filterShellCommands = (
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

export const groupShellCommands = (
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

export const isAppShellDataEmpty = (data?: AppShellData): boolean => {
  if (!data) return true;
  if (data.workspace?.name) return false;
  const total =
    listCount(data.navItems) +
    listCount(data.projects) +
    listCount(data.workspaceTools) +
    listCount(data.suggestedSources);
  return total === 0;
};

export const formatShellNumber = (
  value: number | string,
  formatter?: (num: number) => string,
): string => {
  if (typeof value === "string") return value;
  return formatter ? formatter(value) : new Intl.NumberFormat().format(value);
};

export const useShellControlledState = <T>(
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
