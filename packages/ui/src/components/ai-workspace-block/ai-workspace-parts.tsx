"use client";

/**
 * AiWorkspaceBlock 内部会话侧栏部件：标题、新建入口与线程列表。
 */
import { cn } from "@matt-ui/utils";
import { MessageSquare, Plus } from "lucide-react";
import type { ReactNode } from "react";
import type {
  AiThread,
  AiWorkspaceBlockLabels,
  AiWorkspaceVariant,
} from "./ai-workspace-block.types.js";
import { AI_WORKSPACE_FOCUS_RING } from "./ai-workspace-block.variants.js";

const ThreadButton = ({
  thread,
  active,
  compact,
  onSelect,
}: {
  thread: AiThread;
  active: boolean;
  compact: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    data-slot="ai-workspace-thread"
    aria-current={active ? "true" : undefined}
    onClick={onSelect}
    className={cn(
      "flex shrink-0 cursor-pointer items-center justify-between gap-2 rounded-lg border border-solid border-transparent px-2.5 py-1.5 text-left text-xs transition-colors",
      AI_WORKSPACE_FOCUS_RING,
      active
        ? "bg-accent/70 font-medium text-foreground"
        : "bg-transparent text-muted-foreground hover:bg-accent/40 hover:text-foreground",
    )}
  >
    <span className="flex min-w-0 items-center gap-2">
      <MessageSquare aria-hidden="true" className="size-3.5 shrink-0 opacity-75" />
      <span className="truncate">{thread.title}</span>
    </span>
    {!compact && (
      <span className="hidden shrink-0 font-mono text-[10px] text-muted-foreground tabular-nums @2xl:inline">
        {thread.updatedAt}
      </span>
    )}
  </button>
);

const SidebarHeader = ({
  title,
  count,
  labels,
  onNew,
}: {
  title: ReactNode;
  count?: number;
  labels: AiWorkspaceBlockLabels;
  onNew?: () => void;
}) => (
  <div
    data-slot="ai-workspace-sidebar-header"
    className="flex items-center justify-between gap-2 px-1"
  >
    <div className="flex min-w-0 items-center gap-2">
      <span className="truncate text-xs font-semibold tracking-tight text-foreground">{title}</span>
      {count !== undefined && (
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{count}</span>
      )}
    </div>
    {onNew && (
      <button
        type="button"
        aria-label={labels.newThread}
        onClick={onNew}
        className={cn(
          "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-solid border-transparent bg-transparent text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
          AI_WORKSPACE_FOCUS_RING,
        )}
      >
        <Plus aria-hidden="true" className="size-3.5" />
      </button>
    )}
  </div>
);

export interface ThreadSidebarProps {
  title: ReactNode;
  variant: AiWorkspaceVariant;
  /** 非成功态传 undefined：只保留标题与新建入口 */
  threads: AiThread[] | undefined;
  activeId: string;
  labels: AiWorkspaceBlockLabels;
  onSelect: (id: string) => void;
  onNew?: () => void;
}

export const ThreadSidebar = ({
  title,
  variant,
  threads,
  activeId,
  labels,
  onSelect,
  onNew,
}: ThreadSidebarProps) => {
  const isCompact = variant === "compact";
  return (
    <div
      data-slot="ai-workspace-sidebar"
      className={cn(
        "flex shrink-0 flex-col gap-2.5 border-b border-solid border-border/75 bg-muted/35 p-3",
        !isCompact && "@2xl:w-60 @2xl:border-r @2xl:border-b-0",
      )}
    >
      <SidebarHeader title={title} count={threads?.length} labels={labels} onNew={onNew} />
      {threads && threads.length > 0 && (
        <fieldset
          aria-label={labels.threadList}
          className={cn(
            "m-0 flex min-w-0 flex-row gap-1 overflow-x-auto border-0 p-0",
            !isCompact && "@2xl:flex-col",
          )}
        >
          {threads.map((thread) => (
            <ThreadButton
              key={thread.id}
              thread={thread}
              active={activeId === thread.id}
              compact={isCompact}
              onSelect={() => onSelect(thread.id)}
            />
          ))}
        </fieldset>
      )}
    </div>
  );
};
