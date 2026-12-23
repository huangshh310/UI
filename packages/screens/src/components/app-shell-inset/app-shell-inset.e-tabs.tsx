"use client";

/**
 * AppShell 右侧工作区顶部标签栏：抬升白胶囊激活态、内嵌关闭按钮与操作按钮。
 */
import { Globe, PanelRightClose, Plus, X } from "lucide-react";
import { cn } from "@matt-ui/utils";
import type {
  AppShellFrameVariant,
  AppShellLabels,
  AppShellWorkspaceTab,
} from "./app-shell-inset.types.js";
import { appShellIconButtonClass } from "./app-shell-inset.variants.js";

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

export interface WorkspaceTabStripProps {
  frame: AppShellFrameVariant;
  tabs: readonly AppShellWorkspaceTab[];
  activeTabId: string;
  labels: AppShellLabels;
  onSelectTab: (id: string) => void;
  onAddTab: () => void;
  onCloseTab: (id: string) => void;
  onCloseWorkspace: () => void;
}

export const WorkspaceTabStrip = (p: WorkspaceTabStripProps) => (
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
