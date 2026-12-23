"use client";

/**
 * AppShell 内部状态 Hooks：面板展开/宽度、多标签页管理与命令面板快捷键。
 */
import { useEffect, useMemo, useState, type ComponentProps, type RefObject } from "react";
import {
  SIDEBAR_WIDTH_DEFAULT,
  useShellControlledState,
  WORKSPACE_WIDTH_DEFAULT,
} from "./app-shell-inset.a-model.js";
import type {
  AppShellBaseProps,
  AppShellData,
  AppShellWorkspaceTab,
} from "./app-shell-inset.types.js";

export const resolveActiveShellTitle = (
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

export const useShellWorkspaceTabs = (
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

export const useShellPanelState = (props: AppShellBaseProps, model: AppShellData) => {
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

export const useShellRootShortcut = (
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

export const stripShellControlProps = (
  props: AppShellBaseProps & { data?: unknown; adapter?: unknown },
): Omit<ComponentProps<"div">, "children"> => {
  const domProps: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!SHELL_CONTROL_KEYS.has(key)) domProps[key] = value;
  }
  return domProps as Omit<ComponentProps<"div">, "children">;
};
