"use client";

/**
 * KanbanBoardScreen 看板列与任务卡片视图：支持原生拖拽、快捷按钮及键盘 Alt+方向键跨列移动。
 */
import { ArrowLeft, ArrowRight, Calendar, Plus, User } from "lucide-react";
import { useState, type DragEvent, type KeyboardEvent } from "react";
import { formatKanbanNumber, getKanbanPriorityLabel } from "./kanban-board-screen.a-model.js";
import type { KanbanBoardLabels, KanbanColumn, KanbanIssue } from "./kanban-board-screen.types.js";
import {
  kanbanColumnDotVariants,
  kanbanColumnShellVariants,
  kanbanIconButtonClass,
  kanbanIssueCardVariants,
  kanbanPriorityBadgeVariants,
  kanbanScrollAreaClass,
} from "./kanban-board-screen.variants.js";

export interface KanbanBoardViewProps {
  columns: readonly KanbanColumn[];
  issues: readonly KanbanIssue[];
  selectedIssueId: string;
  labels: KanbanBoardLabels;
  formatValue?: (value: number) => string;
  onSelectIssue: (issueId: string) => void;
  onMoveIssue: (issueId: string, targetColumnId: string) => void;
  onQuickAddToColumn: (columnId: string) => void;
}

interface KanbanIssueCardProps {
  issue: KanbanIssue;
  prevColumn?: KanbanColumn;
  nextColumn?: KanbanColumn;
  selected: boolean;
  labels: KanbanBoardLabels;
  onSelect: (issueId: string) => void;
  onMove: (issueId: string, targetColumnId: string) => void;
  onDragStartIssue: (issueId: string) => void;
}

const KanbanIssueCardFooter = ({
  issue,
  prevColumn,
  nextColumn,
  labels,
  onMove,
}: Pick<KanbanIssueCardProps, "issue" | "prevColumn" | "nextColumn" | "labels" | "onMove">) => (
  <div className="flex items-center justify-between gap-2 border-t border-border/50 pt-2">
    <div className="flex min-w-0 items-center gap-2.5 text-[11px] text-muted-foreground">
      <span className="inline-flex min-w-0 items-center gap-1 truncate">
        <User className="size-3 shrink-0" aria-hidden="true" />
        <span className="truncate">{issue.assignee ?? labels.unassignedLabel}</span>
      </span>
      {issue.dueDate && (
        <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10.5px] tabular-nums">
          <Calendar className="size-3 shrink-0" aria-hidden="true" />
          {issue.dueDate}
        </span>
      )}
    </div>
    <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity duration-(--ui-duration-fast) group-hover/card:opacity-100 group-focus-within/card:opacity-100">
      <button
        type="button"
        disabled={!prevColumn}
        aria-label={labels.movePrevLabel(issue.title, prevColumn?.title ?? "")}
        onClick={() => prevColumn && onMove(issue.id, prevColumn.id)}
        className={kanbanIconButtonClass}
      >
        <ArrowLeft className="size-3" aria-hidden="true" />
      </button>
      <button
        type="button"
        disabled={!nextColumn}
        aria-label={labels.moveNextLabel(issue.title, nextColumn?.title ?? "")}
        onClick={() => nextColumn && onMove(issue.id, nextColumn.id)}
        className={kanbanIconButtonClass}
      >
        <ArrowRight className="size-3" aria-hidden="true" />
      </button>
    </div>
  </div>
);

const KanbanIssueCardBody = ({
  issue,
  selected,
  labels,
  onSelect,
  onKeyDown,
}: {
  issue: KanbanIssue;
  selected: boolean;
  labels: KanbanBoardLabels;
  onSelect: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={onSelect}
    onKeyDown={onKeyDown}
    className="box-border flex w-full cursor-pointer appearance-none flex-col gap-1.5 rounded-md border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
  >
    <div className="flex w-full items-center justify-between gap-2">
      <span className="font-mono text-[10.5px] text-muted-foreground">{issue.key}</span>
      <span className={kanbanPriorityBadgeVariants({ priority: issue.priority })}>
        {getKanbanPriorityLabel(issue.priority, labels)}
      </span>
    </div>
    <span className="text-[12.5px] font-medium leading-snug text-foreground">{issue.title}</span>
    {issue.tags && issue.tags.length > 0 && (
      <div className="flex flex-wrap gap-1">
        {issue.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-[5px] bg-secondary/70 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
          >
            {tag}
          </span>
        ))}
      </div>
    )}
  </button>
);

const KanbanIssueCard = (props: KanbanIssueCardProps) => {
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!event.altKey) return;
    if (event.key === "ArrowLeft" && props.prevColumn) {
      event.preventDefault();
      props.onMove(props.issue.id, props.prevColumn.id);
    } else if (event.key === "ArrowRight" && props.nextColumn) {
      event.preventDefault();
      props.onMove(props.issue.id, props.nextColumn.id);
    }
  };

  return (
    <div
      draggable
      data-slot="kanban-issue-card"
      data-issue-id={props.issue.id}
      data-priority={props.issue.priority}
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", props.issue.id);
        event.dataTransfer.effectAllowed = "move";
        props.onDragStartIssue(props.issue.id);
      }}
      className={kanbanIssueCardVariants({ selected: props.selected })}
    >
      <KanbanIssueCardBody
        issue={props.issue}
        selected={props.selected}
        labels={props.labels}
        onSelect={() => props.onSelect(props.issue.id)}
        onKeyDown={handleKeyDown}
      />
      <KanbanIssueCardFooter
        issue={props.issue}
        prevColumn={props.prevColumn}
        nextColumn={props.nextColumn}
        labels={props.labels}
        onMove={props.onMove}
      />
    </div>
  );
};

interface KanbanColumnLaneProps {
  column: KanbanColumn;
  prevColumn?: KanbanColumn;
  nextColumn?: KanbanColumn;
  issues: readonly KanbanIssue[];
  selectedIssueId: string;
  isDropTarget: boolean;
  labels: KanbanBoardLabels;
  formatValue?: (value: number) => string;
  onDragOverColumn: (columnId: string, event: DragEvent<HTMLDivElement>) => void;
  onDragLeaveColumn: () => void;
  onDropColumn: (columnId: string, event: DragEvent<HTMLDivElement>) => void;
  onSelectIssue: (issueId: string) => void;
  onMoveIssue: (issueId: string, targetColumnId: string) => void;
  onDragStartIssue: (issueId: string) => void;
  onQuickAdd: (columnId: string) => void;
}

const KanbanColumnHeader = ({
  column,
  count,
  labels,
  formatValue,
  onQuickAdd,
}: {
  column: KanbanColumn;
  count: number;
  labels: KanbanBoardLabels;
  formatValue?: (value: number) => string;
  onQuickAdd: () => void;
}) => (
  <div className="flex items-center justify-between gap-2 px-1.5 pt-0.5 pb-2">
    <div className="flex min-w-0 items-center gap-2">
      <span className={kanbanColumnDotVariants({ tone: column.tone })} aria-hidden="true" />
      <h2 className="m-0 truncate text-[11px] font-semibold tracking-[0.04em] text-foreground uppercase">
        {column.title}
      </h2>
      <span className="rounded-md bg-secondary/80 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-muted-foreground tabular-nums">
        {formatKanbanNumber(count, formatValue)}
      </span>
    </div>
    <button
      type="button"
      aria-label={labels.addToColumnLabel(column.title)}
      onClick={onQuickAdd}
      className={kanbanIconButtonClass}
    >
      <Plus className="size-3.5" aria-hidden="true" />
    </button>
  </div>
);

const KanbanColumnLane = (props: KanbanColumnLaneProps) => (
  <div
    data-slot="kanban-column"
    data-column-id={props.column.id}
    data-drop-target={props.isDropTarget ? "true" : undefined}
    onDragOver={(event) => props.onDragOverColumn(props.column.id, event)}
    onDragLeave={props.onDragLeaveColumn}
    onDrop={(event) => props.onDropColumn(props.column.id, event)}
    className={kanbanColumnShellVariants({ dropTarget: props.isDropTarget })}
  >
    <KanbanColumnHeader
      column={props.column}
      count={props.issues.length}
      labels={props.labels}
      formatValue={props.formatValue}
      onQuickAdd={() => props.onQuickAdd(props.column.id)}
    />
    <div className="flex flex-1 flex-col gap-2 p-0.5">
      {props.issues.length === 0 ? (
        <p className="m-0 rounded-lg border border-dashed border-border/70 px-3 py-6 text-center text-xs text-muted-foreground">
          {props.labels.emptyColumnHint}
        </p>
      ) : (
        props.issues.map((issue) => (
          <KanbanIssueCard
            key={issue.id}
            issue={issue}
            prevColumn={props.prevColumn}
            nextColumn={props.nextColumn}
            selected={issue.id === props.selectedIssueId}
            labels={props.labels}
            onSelect={props.onSelectIssue}
            onMove={props.onMoveIssue}
            onDragStartIssue={props.onDragStartIssue}
          />
        ))
      )}
    </div>
  </div>
);

export const KanbanBoardView = (props: KanbanBoardViewProps) => {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropColumnId, setDropColumnId] = useState<string | null>(null);

  const handleDragOver = (columnId: string, event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (dropColumnId !== columnId) setDropColumnId(columnId);
  };

  const handleDrop = (columnId: string, event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const issueId = event.dataTransfer.getData("text/plain") || draggingId;
    setDraggingId(null);
    setDropColumnId(null);
    if (issueId) props.onMoveIssue(issueId, columnId);
  };

  return (
    <section data-slot="kanban-board-view" className="flex min-h-0 flex-1 flex-col bg-card">
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={`${kanbanScrollAreaClass} flex items-start gap-3 p-4`}
      >
        {props.columns.map((column, index) => (
          <KanbanColumnLane
            key={column.id}
            column={column}
            prevColumn={index > 0 ? props.columns[index - 1] : undefined}
            nextColumn={index < props.columns.length - 1 ? props.columns[index + 1] : undefined}
            issues={props.issues.filter((issue) => issue.columnId === column.id)}
            selectedIssueId={props.selectedIssueId}
            isDropTarget={dropColumnId === column.id}
            labels={props.labels}
            formatValue={props.formatValue}
            onDragOverColumn={handleDragOver}
            onDragLeaveColumn={() => setDropColumnId(null)}
            onDropColumn={handleDrop}
            onSelectIssue={props.onSelectIssue}
            onMoveIssue={props.onMoveIssue}
            onDragStartIssue={setDraggingId}
            onQuickAdd={props.onQuickAddToColumn}
          />
        ))}
      </div>
    </section>
  );
};
