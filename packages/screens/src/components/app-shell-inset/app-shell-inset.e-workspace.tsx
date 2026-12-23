"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@matt-ui/utils";
import { getMonogram, isSafeAppShellHref } from "./app-shell-inset.a-model.js";
import { WorkspaceTabStrip } from "./app-shell-inset.e-tabs.js";
import { ActiveToolView, ToolListCard, WorkspaceUrlForm } from "./app-shell-inset.e-tools.js";
import type {
  AppShellFrameVariant,
  AppShellLabels,
  AppShellSuggestedSource,
  AppShellWorkspaceTab,
  AppShellWorkspaceTool,
} from "./app-shell-inset.types.js";
import { appShellScrollAreaClass, appShellSectionCardClass } from "./app-shell-inset.variants.js";

export interface AppShellWorkspaceContentProps {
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

export const AppShellWorkspaceContent = (props: AppShellWorkspaceContentProps) => {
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
