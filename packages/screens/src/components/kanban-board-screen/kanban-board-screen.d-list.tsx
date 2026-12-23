"use client";

/**
 * KanbanBoardScreen 紧凑可排序任务列表视图与选中任务详情条。
 */
import { ArrowUp, ArrowUpDown, Calendar, User } from "lucide-react";
import { getKanbanPriorityLabel } from "./kanban-board-screen.a-model.js";
import type {
  KanbanBoardLabels,
  KanbanColumn,
  KanbanIssue,
  KanbanSortBy,
} from "./kanban-board-screen.types.js";
import {
  kanbanColumnDotVariants,
  kanbanPriorityBadgeVariants,
  kanbanScrollAreaClass,
  kanbanSelectClass,
} from "./kanban-board-screen.variants.js";

export interface KanbanListViewProps {
  columns: readonly KanbanColumn[];
  issues: readonly KanbanIssue[];
  selectedIssueId: string;
  sortBy: KanbanSortBy;
  labels: KanbanBoardLabels;
  onSortByChange: (sortBy: KanbanSortBy) => void;
  onSelectIssue: (issueId: string) => void;
  onMoveIssue: (issueId: string, targetColumnId: string) => void;
}

const HEAD_CELL_CLASS =
  "border-b border-border/60 bg-card px-3.5 py-2 text-left text-[10.5px] font-semibold tracking-[0.04em] text-muted-foreground uppercase";

const KanbanListSortHeader = ({
  field,
  label,
  activeSort,
  onSort,
}: {
  field: Exclude<KanbanSortBy, "default">;
  label: string;
  activeSort: KanbanSortBy;
  onSort: (next: KanbanSortBy) => void;
}) => {
  const active = activeSort === field;
  const Icon = active ? ArrowUp : ArrowUpDown;
  return (
    <th scope="col" aria-sort={active ? "ascending" : "none"} className={HEAD_CELL_CLASS}>
      <button
        type="button"
        onClick={() => onSort(active ? "default" : field)}
        className="box-border inline-flex cursor-pointer appearance-none items-center gap-1 border-0 bg-transparent p-0 text-[10.5px] font-semibold tracking-[0.04em] text-muted-foreground uppercase outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {label}
        <Icon className="size-3 shrink-0" aria-hidden="true" />
      </button>
    </th>
  );
};

const KanbanListTableHead = ({
  sortBy,
  labels,
  onSortByChange,
}: {
  sortBy: KanbanSortBy;
  labels: KanbanBoardLabels;
  onSortByChange: (sortBy: KanbanSortBy) => void;
}) => (
  <thead className="sticky top-0 z-10">
    <tr>
      <KanbanListSortHeader
        field="key"
        label={labels.fieldKey}
        activeSort={sortBy}
        onSort={onSortByChange}
      />
      <th scope="col" className={HEAD_CELL_CLASS}>
        {labels.fieldTitle}
      </th>
      <th scope="col" className={HEAD_CELL_CLASS}>
        {labels.fieldColumn}
      </th>
      <KanbanListSortHeader
        field="priority"
        label={labels.fieldPriority}
        activeSort={sortBy}
        onSort={onSortByChange}
      />
      <th scope="col" className={HEAD_CELL_CLASS}>
        {labels.fieldAssignee}
      </th>
      <KanbanListSortHeader
        field="dueDate"
        label={labels.fieldDueDate}
        activeSort={sortBy}
        onSort={onSortByChange}
      />
    </tr>
  </thead>
);

const KanbanListColumnCell = ({
  issue,
  columns,
  labels,
  onMoveIssue,
}: {
  issue: KanbanIssue;
  columns: readonly KanbanColumn[];
  labels: KanbanBoardLabels;
  onMoveIssue: (issueId: string, targetColumnId: string) => void;
}) => {
  const activeColumn = columns.find((column) => column.id === issue.columnId);
  return (
    <td className="border-b border-border/60 px-3.5 py-2">
      <div className="inline-flex items-center gap-1.5">
        <span
          className={kanbanColumnDotVariants({ tone: activeColumn?.tone ?? "neutral" })}
          aria-hidden="true"
        />
        <select
          aria-label={labels.changeColumnLabel(issue.title)}
          value={issue.columnId}
          onChange={(event) => onMoveIssue(issue.id, event.target.value)}
          className={kanbanSelectClass}
        >
          {columns.map((column) => (
            <option key={column.id} value={column.id}>
              {column.title}
            </option>
          ))}
        </select>
      </div>
    </td>
  );
};

const CELL_CLASS = "border-b border-border/60 px-3.5 py-2";

const KanbanListTitleCell = ({
  issue,
  selected,
  onSelectIssue,
}: {
  issue: KanbanIssue;
  selected: boolean;
  onSelectIssue: (issueId: string) => void;
}) => (
  <td className={CELL_CLASS}>
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        aria-pressed={selected}
        onClick={() => onSelectIssue(issue.id)}
        className="box-border cursor-pointer appearance-none border-0 bg-transparent p-0 text-left text-[12.5px] font-medium text-foreground outline-none hover:text-signal focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {issue.title}
      </button>
      {issue.tags?.map((tag) => (
        <span
          key={tag}
          className="rounded-[5px] bg-secondary/70 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
        >
          {tag}
        </span>
      ))}
    </div>
  </td>
);

const KanbanListRow = (props: {
  issue: KanbanIssue;
  columns: readonly KanbanColumn[];
  selected: boolean;
  labels: KanbanBoardLabels;
  onSelectIssue: (issueId: string) => void;
  onMoveIssue: (issueId: string, targetColumnId: string) => void;
}) => (
  <tr
    data-slot="kanban-list-row"
    data-issue-id={props.issue.id}
    data-selected={props.selected ? "true" : undefined}
    className={
      props.selected
        ? "bg-signal/6 shadow-[inset_2px_0_0_var(--ui-signal)] transition-colors duration-(--ui-duration-fast)"
        : "bg-card transition-colors duration-(--ui-duration-fast) hover:bg-secondary/35"
    }
  >
    <td className={`${CELL_CLASS} font-mono text-[11px] text-muted-foreground`}>
      {props.issue.key}
    </td>
    <KanbanListTitleCell
      issue={props.issue}
      selected={props.selected}
      onSelectIssue={props.onSelectIssue}
    />
    <KanbanListColumnCell
      issue={props.issue}
      columns={props.columns}
      labels={props.labels}
      onMoveIssue={props.onMoveIssue}
    />
    <td className={CELL_CLASS}>
      <span className={kanbanPriorityBadgeVariants({ priority: props.issue.priority })}>
        {getKanbanPriorityLabel(props.issue.priority, props.labels)}
      </span>
    </td>
    <td className={`${CELL_CLASS} text-xs text-muted-foreground`}>
      <span className="inline-flex items-center gap-1.5">
        <User className="size-3 shrink-0" aria-hidden="true" />
        {props.issue.assignee ?? props.labels.unassignedLabel}
      </span>
    </td>
    <td className={`${CELL_CLASS} font-mono text-[11px] text-muted-foreground tabular-nums`}>
      {props.issue.dueDate ?? "—"}
    </td>
  </tr>
);

export const KanbanListView = (props: KanbanListViewProps) => (
  <section data-slot="kanban-list-view" className="flex min-h-0 flex-1 flex-col bg-card">
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={kanbanScrollAreaClass}
    >
      <table className="w-full min-w-[640px] border-collapse text-left">
        <KanbanListTableHead
          sortBy={props.sortBy}
          labels={props.labels}
          onSortByChange={props.onSortByChange}
        />
        <tbody>
          {props.issues.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-4 py-10 text-center text-xs text-muted-foreground">
                {props.labels.emptyListHint}
              </td>
            </tr>
          ) : (
            props.issues.map((issue) => (
              <KanbanListRow
                key={issue.id}
                issue={issue}
                columns={props.columns}
                selected={issue.id === props.selectedIssueId}
                labels={props.labels}
                onSelectIssue={props.onSelectIssue}
                onMoveIssue={props.onMoveIssue}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  </section>
);

export const KanbanDetailStrip = ({
  issue,
  column,
  labels,
}: {
  issue?: KanbanIssue;
  column?: KanbanColumn;
  labels: KanbanBoardLabels;
}) => {
  if (!issue) return null;

  return (
    <footer
      data-slot="kanban-detail-strip"
      className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border/60 bg-card px-4 py-2 text-xs"
    >
      <div className="flex min-w-0 flex-wrap items-center gap-2.5">
        <span className="font-mono text-[11px] text-muted-foreground">{issue.key}</span>
        <span className="font-medium text-foreground">
          {labels.detailHeading}：{issue.title}
        </span>
        {column && (
          <span className="inline-flex items-center gap-1.5 rounded-[5px] bg-secondary/70 px-1.5 py-0.5 text-[10.5px] font-medium text-foreground">
            <span className={kanbanColumnDotVariants({ tone: column.tone })} aria-hidden="true" />
            {column.title}
          </span>
        )}
        <span className={kanbanPriorityBadgeVariants({ priority: issue.priority })}>
          {getKanbanPriorityLabel(issue.priority, labels)}
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
          <User className="size-3 shrink-0" aria-hidden="true" />
          {issue.assignee ?? labels.unassignedLabel}
        </span>
        {issue.dueDate && (
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground tabular-nums">
            <Calendar className="size-3 shrink-0" aria-hidden="true" />
            {issue.dueDate}
          </span>
        )}
      </div>
      <p className="m-0 truncate text-muted-foreground">
        {issue.description ?? labels.noDescriptionHint}
      </p>
    </footer>
  );
};
