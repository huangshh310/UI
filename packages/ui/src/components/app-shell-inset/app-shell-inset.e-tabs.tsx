"use client";

/**
 * AppShell 右侧工作区顶部标签栏：抬升白胶囊激活态、非激活标签间细竖线与操作按钮。
 */
import { Globe, PanelRightClose, Plus, X } from "lucide-react";
import { cn } from "@matt-ui/utils";
import type { AppShellLabels, AppShellWorkspaceTab } from "./app-shell-inset.types.js";
import { appShellIconButtonClass } from "./app-shell-inset.variants.js";

const WorkspaceTabButton = ({
  tab,
  selected,
  onSelect,
}: {
  tab: AppShellWorkspaceTab;
  selected: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    role="tab"
    aria-selected={selected}
    onClick={onSelect}
    className={cn(
      "box-border inline-flex h-7 max-w-36 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-[7px] border-0 bg-transparent px-2.5 text-left text-[12.5px] transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
      selected
        ? "bg-card font-medium text-foreground shadow-xs"
        : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
    )}
  >
    <Globe className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
    <span className="truncate">{tab.title}</span>
  </button>
);

export interface WorkspaceTabStripProps {
  tabs: readonly AppShellWorkspaceTab[];
  activeTabId: string;
  labels: AppShellLabels;
  onSelectTab: (id: string) => void;
  onAddTab: () => void;
  onCloseTab: (id: string) => void;
  onCloseWorkspace: () => void;
}

const WorkspaceTabActions = ({
  activeTab,
  canClose,
  labels,
  onCloseTab,
  onAddTab,
}: {
  activeTab?: AppShellWorkspaceTab;
  canClose: boolean;
  labels: AppShellLabels;
  onCloseTab: (id: string) => void;
  onAddTab: () => void;
}) => (
  <>
    {activeTab && canClose && (
      <button
        type="button"
        aria-label={labels.closeTab(activeTab.title)}
        title={labels.closeTab(activeTab.title)}
        onClick={() => onCloseTab(activeTab.id)}
        className={appShellIconButtonClass}
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    )}
    <button
      type="button"
      aria-label={labels.newTab}
      title={labels.newTab}
      onClick={onAddTab}
      className={appShellIconButtonClass}
    >
      <Plus className="size-3.5" aria-hidden="true" />
    </button>
  </>
);

export const WorkspaceTabStrip = ({
  tabs,
  activeTabId,
  labels,
  onSelectTab,
  onAddTab,
  onCloseTab,
  onCloseWorkspace,
}: WorkspaceTabStripProps) => {
  const activeTab = tabs.find((item) => item.id === activeTabId) ?? tabs[0];
  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-1 px-2.5">
      <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto py-0.5">
        <div
          role="tablist"
          aria-label={labels.workspacePanelLabel}
          className="flex min-w-0 items-center gap-1"
        >
          {tabs.map((tab) => (
            <WorkspaceTabButton
              key={tab.id}
              tab={tab}
              selected={tab.id === activeTabId}
              onSelect={() => onSelectTab(tab.id)}
            />
          ))}
        </div>
        <WorkspaceTabActions
          activeTab={activeTab}
          canClose={tabs.length > 1}
          labels={labels}
          onCloseTab={onCloseTab}
          onAddTab={onAddTab}
        />
      </div>
      <button
        type="button"
        aria-label={labels.closeWorkspace}
        title={labels.closeWorkspace}
        onClick={onCloseWorkspace}
        className={appShellIconButtonClass}
      >
        <PanelRightClose className="size-4" aria-hidden="true" />
      </button>
    </header>
  );
};
