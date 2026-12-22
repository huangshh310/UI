"use client";

/**
 * KanbanBoardScreen 紧凑可排序任务列表视图与选中任务详情条。
 */
import { ArrowDown, ArrowUp, ArrowUpDown, Calendar, User } from "lucide-react";
import { getKanbanPriorityLabel } from "./kanban-board-screen.a-model.js";
import type {
  KanbanBoardLabels,
  KanbanColumn,
  KanbanIssue,
  KanbanSortBy,
} from "./kanban-board-screen.types.js";
import {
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
    <th
      scope="col"
      aria-sort={active ? "ascending" : "none"}
      className="border-b border-border bg-background px-3 py-2 text-left text-[11px] font-semibold text-muted-foreground"
    >
      <button
        type="button"
        onClick={() => onSort(active ? "default" : field)}
        className="box-border inline-flex cursor-pointer appearance-none items-center gap-1 border-0 bg-transparent p-0 text-[11px] font-semibold text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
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
      <th
        scope="col"
        className="border-b border-border bg-background px-3 py-2 text-left text-[11px] font-semibold text-muted-foreground"
      >
        {labels.fieldTitle}
      </th>
      <th
        scope="col"
        className="border-b border-border bg-background px-3 py-2 text-left text-[11px] font-semibold text-muted-foreground"
      >
        {labels.fieldColumn}
      </th>
      <KanbanListSortHeader
        field="priority"
        label={labels.fieldPriority}
        activeSort={sortBy}
        onSort={onSortByChange}
      />
      <th
        scope="col"
        className="border-b border-border bg-background px-3 py-2 text-left text-[11px] font-semibold text-muted-foreground"
      >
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
}) => (
  <td className="border-b border-border px-3 py-2">
    <select
      aria-label={labels.changeColumnLabel(issue.title)}
      value={issue.columnId}
      onChange={(event) => onMoveIssue(issue.id, event.target.value)}
      className={`${kanbanSelectClass} h-7`}
    >
      {columns.map((column) => (
        <option key={column.id} value={column.id}>
          {column.title}
        </option>
      ))}
    </select>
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
    className={props.selected ? "bg-secondary/75" : "bg-card hover:bg-accent/40"}
  >
    <td className="border-b border-border px-3 py-2 font-mono text-xs text-muted-foreground">
      {props.issue.key}
    </td>
    <td className="border-b border-border px-3 py-2">
      <button
        type="button"
        aria-pressed={props.selected}
        onClick={() => props.onSelectIssue(props.issue.id)}
        className="box-border cursor-pointer appearance-none border-0 bg-transparent p-0 text-left text-xs font-semibold text-foreground outline-none hover:text-info focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {props.issue.title}
      </button>
    </td>
    <KanbanListColumnCell
      issue={props.issue}
      columns={props.columns}
      labels={props.labels}
      onMoveIssue={props.onMoveIssue}
    />
    <td className="border-b border-border px-3 py-2">
      <span className={kanbanPriorityBadgeVariants({ priority: props.issue.priority })}>
        {getKanbanPriorityLabel(props.issue.priority, props.labels)}
      </span>
    </td>
    <td className="border-b border-border px-3 py-2 text-xs text-muted-foreground">
      {props.issue.assignee ?? props.labels.unassignedLabel}
    </td>
    <td className="border-b border-border px-3 py-2 font-mono text-xs text-muted-foreground">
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
      className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border bg-background px-4 py-2.5 text-xs"
    >
      <div className="flex min-w-0 flex-wrap items-center gap-2.5">
        <span className="font-mono text-muted-foreground">{issue.key}</span>
        <span className="font-semibold text-foreground">
          {labels.detailHeading}：{issue.title}
        </span>
        {column && (
          <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground">
            <ArrowDown className="size-3" aria-hidden="true" />
            {column.title}
          </span>
        )}
        <span className={kanbanPriorityBadgeVariants({ priority: issue.priority })}>
          {getKanbanPriorityLabel(issue.priority, labels)}
        </span>
        <span className="inline-flex items-center gap-1 text-muted-foreground">
          <User className="size-3" aria-hidden="true" />
          {issue.assignee ?? labels.unassignedLabel}
        </span>
        {issue.dueDate && (
          <span className="inline-flex items-center gap-1 font-mono text-muted-foreground">
            <Calendar className="size-3" aria-hidden="true" />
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
