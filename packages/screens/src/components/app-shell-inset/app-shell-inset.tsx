"use client";

/**
 * AppShell 与 AppShellInset：三栏可折叠可调宽应用外壳核心实现。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useRef, useState } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { DEFAULT_APP_SHELL_LABELS, isAppShellDataEmpty } from "./app-shell-inset.a-model.js";
import type { AppShellSidebarContentProps } from "./app-shell-inset.d-sidebar.js";
import type { AppShellWorkspaceContentProps } from "./app-shell-inset.e-workspace.js";
import { AppShellMainHeader } from "./app-shell-inset.f-chrome.js";
import { AppShellEmptySlot } from "./app-shell-inset.f-overlays.js";
import {
  resolveActiveShellTitle,
  stripShellControlProps,
  useShellPanelState,
  useShellRootShortcut,
  useShellWorkspaceTabs,
} from "./app-shell-inset.g-hooks.js";
import { ShellOverlays, ShellSidebarPane, ShellWorkspacePane } from "./app-shell-inset.h-panes.js";
import type { AppShellData, AppShellInsetProps, AppShellProps } from "./app-shell-inset.types.js";
import {
  appShellMainWrapperVariants,
  appShellRootVariants,
  appShellScrollAreaClass,
} from "./app-shell-inset.variants.js";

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
