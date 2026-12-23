"use client";

/**
 * AppShell 桌面面板与移动端浮层装配器。
 */
import {
  SIDEBAR_COLLAPSED_COMPACT,
  SIDEBAR_COLLAPSED_FLAT,
  SIDEBAR_WIDTH_MAX,
  SIDEBAR_WIDTH_MIN,
  WORKSPACE_WIDTH_MAX,
  WORKSPACE_WIDTH_MIN,
} from "./app-shell-inset.a-model.js";
import { AppShellCommandDialog } from "./app-shell-inset.b-command.js";
import {
  AppShellSidebarContent,
  type AppShellSidebarContentProps,
} from "./app-shell-inset.d-sidebar.js";
import {
  AppShellWorkspaceContent,
  type AppShellWorkspaceContentProps,
} from "./app-shell-inset.e-workspace.js";
import { AppShellResizeHandle } from "./app-shell-inset.f-chrome.js";
import { AppShellMobileDrawer } from "./app-shell-inset.f-overlays.js";
import type {
  AppShellData,
  AppShellFrameVariant,
  AppShellLabels,
} from "./app-shell-inset.types.js";
import { appShellSidebarVariants, appShellWorkspaceVariants } from "./app-shell-inset.variants.js";

export interface ShellOverlaysProps {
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

export const ShellOverlays = (p: ShellOverlaysProps) => (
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

export const ShellWorkspacePane = ({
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

export const ShellSidebarPane = ({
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
