"use client";

import { MoreHorizontal, Terminal } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@matt-ui/utils";
import { getMonogram, isSafeAppShellHref } from "./app-shell-inset.a-model.js";
import { WorkspaceTabStrip } from "./app-shell-inset.e-tabs.js";
import { ActiveToolView, WorkspaceUrlForm } from "./app-shell-inset.e-tools.js";
import type {
  AppShellLabels,
  AppShellSuggestedSource,
  AppShellWorkspaceTab,
  AppShellWorkspaceTool,
} from "./app-shell-inset.types.js";
import { appShellScrollAreaClass, appShellSectionCardClass } from "./app-shell-inset.variants.js";

export interface AppShellWorkspaceContentProps {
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
    {showDivider && <div className="mx-2 ml-11 h-px bg-border/80" aria-hidden="true" />}
    <div className="group flex h-10 items-center justify-between gap-2 rounded-lg px-2 transition-colors duration-(--ui-duration-fast) hover:bg-accent/65">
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

const SUGGESTED_ROW_CLS =
  "flex h-12 w-full items-center gap-2.5 rounded-lg px-2 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent/65 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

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
        className={cn(appShellScrollAreaClass, "space-y-4 px-3 pt-1 pb-3")}
      >
        {props.customContent ??
          (openedTool ? (
            <ActiveToolView
              title={openedTool}
              note={scratchpad}
              onNoteChange={setScratchpad}
              onBack={() => setOpenedTool(null)}
            />
          ) : (
            <WorkspaceDefaultBody
              props={props}
              onOpenTool={handleOpenTool}
              onSearch={handleSearch}
            />
          ))}
      </div>
    </div>
  );
};
