"use client";

import { ArrowLeft, MoreHorizontal, Search, Terminal } from "lucide-react";
import { useState } from "react";
import { cn } from "@matt-ui/utils";
import type { AppShellLabels, AppShellWorkspaceTool } from "./app-shell-inset.types.js";
import { appShellSectionCardClass } from "./app-shell-inset.variants.js";

export const WorkspaceUrlForm = ({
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

export const ActiveToolView = ({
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

export const ToolListCard = ({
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
