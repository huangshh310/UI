"use client";

/** CommentsPanel 工具栏：All / Questions / Edits 筛选与排序菜单。 */
import { ArrowUpDown } from "lucide-react";
import { cn } from "@matt-ui/utils";
import { Menu } from "../menu/index.js";
import type { MenuItemNode } from "../menu/index.js";
import type {
  CommentsPanelFilter,
  CommentsPanelLabels,
  CommentsPanelSort,
} from "./comments-panel.types.js";
import {
  COMMENTS_PANEL_FOCUS,
  COMMENTS_PANEL_ICON_BUTTON,
  commentsPanelTabVariants,
} from "./comments-panel.variants.js";

const FILTERS = [
  { value: "all", label: "filterAll" },
  { value: "questions", label: "filterQuestions" },
  { value: "edits", label: "filterEdits" },
] as const;

const isSort = (value: unknown): value is CommentsPanelSort =>
  value === "newest" || value === "oldest";

const SortMenu = ({
  sort,
  labels,
  onSortChange,
}: {
  sort: CommentsPanelSort;
  labels: CommentsPanelLabels;
  onSortChange: (sort: CommentsPanelSort) => void;
}) => {
  const items: MenuItemNode[] = [
    {
      type: "radio-group",
      id: "comments-panel-sort",
      value: sort,
      onValueChange: (value) => {
        if (isSort(value)) onSortChange(value);
      },
      items: [
        { id: "newest", label: labels.sortNewest, radioValue: "newest" },
        { id: "oldest", label: labels.sortOldest, radioValue: "oldest" },
      ],
    },
  ];

  return (
    <Menu
      align="end"
      className="min-w-40 rounded-lg shadow-sm backdrop-blur-none dark:shadow-sm"
      items={items}
      trigger={
        <button
          type="button"
          aria-label={labels.sort}
          title={labels.sort}
          className={cn(COMMENTS_PANEL_ICON_BUTTON, COMMENTS_PANEL_FOCUS)}
        >
          <ArrowUpDown aria-hidden="true" className="size-4" />
        </button>
      }
    />
  );
};

const FilterTab = ({
  value,
  label,
  active,
  editCount,
  panelId,
  tabIdPrefix,
  labels,
  onSelect,
}: {
  value: CommentsPanelFilter;
  label: string;
  active: boolean;
  editCount: number;
  labels: CommentsPanelLabels;
  panelId: string;
  tabIdPrefix: string;
  onSelect: () => void;
}) => {
  const hasEditCount = value === "edits" && editCount > 0;
  return (
    <button
      type="button"
      role="tab"
      id={`${tabIdPrefix}-tab-${value}`}
      aria-selected={active}
      aria-controls={panelId}
      onClick={onSelect}
      className={cn(commentsPanelTabVariants({ active }), COMMENTS_PANEL_FOCUS)}
    >
      {hasEditCount ? (
        <>
          <span className="sr-only">{labels.editCount(label, editCount)}</span>
          <span aria-hidden="true">{label}</span>
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex h-4 min-w-4 items-center justify-center rounded-[5px] px-1 text-[11px] leading-none tabular-nums",
              active ? "bg-background text-muted-foreground" : "bg-secondary text-muted-foreground",
            )}
          >
            {editCount}
          </span>
        </>
      ) : (
        label
      )}
    </button>
  );
};

export const CommentsPanelToolbar = ({
  filter,
  onFilterChange,
  sort,
  onSortChange,
  editCount,
  panelId,
  tabIdPrefix,
  labels,
}: {
  filter: CommentsPanelFilter;
  onFilterChange: (filter: CommentsPanelFilter) => void;
  sort: CommentsPanelSort;
  onSortChange: (sort: CommentsPanelSort) => void;
  editCount: number;
  panelId: string;
  tabIdPrefix: string;
  labels: CommentsPanelLabels;
}) => (
  <div
    data-slot="comments-panel-toolbar"
    className="flex shrink-0 items-center justify-between px-4 pt-2.5 pb-3"
  >
    <div role="tablist" aria-label={labels.filterGroup} className="flex items-center gap-2">
      {FILTERS.map((item) => (
        <FilterTab
          key={item.value}
          value={item.value}
          label={labels[item.label]}
          active={filter === item.value}
          editCount={editCount}
          panelId={panelId}
          tabIdPrefix={tabIdPrefix}
          labels={labels}
          onSelect={() => onFilterChange(item.value)}
        />
      ))}
    </div>
    <SortMenu sort={sort} labels={labels} onSortChange={onSortChange} />
  </div>
);
