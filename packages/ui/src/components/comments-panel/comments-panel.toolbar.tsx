"use client";

/** CommentsPanel 工具栏：All / Questions / Edits 筛选与排序菜单。 */
import { ArrowUpDown } from "lucide-react";
import { cn } from "@matt-ui/utils";
import { Menu } from "../menu/index.js";
import type { MenuItemNode } from "../menu/index.js";
import type { CommentsPanelFilter, CommentsPanelSort } from "./comments-panel.types.js";
import {
  COMMENTS_PANEL_FOCUS,
  COMMENTS_PANEL_ICON_BUTTON,
  commentsPanelTabVariants,
} from "./comments-panel.variants.js";

const FILTERS = [
  { value: "all", label: "全部" },
  { value: "questions", label: "提问" },
  { value: "edits", label: "编辑" },
] as const;

const SortMenu = ({
  sort,
  onSortChange,
}: {
  sort: CommentsPanelSort;
  onSortChange: (sort: CommentsPanelSort) => void;
}) => {
  const items: MenuItemNode[] = [
    {
      type: "radio-group",
      id: "comments-panel-sort",
      value: sort,
      onValueChange: (value) => onSortChange(value as CommentsPanelSort),
      items: [
        { id: "newest", label: "最新优先", radioValue: "newest" },
        { id: "oldest", label: "最早优先", radioValue: "oldest" },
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
          aria-label="排序评论"
          title="排序评论"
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
  onSelect,
}: {
  value: CommentsPanelFilter;
  label: string;
  active: boolean;
  editCount: number;
  panelId: string;
  tabIdPrefix: string;
  onSelect: () => void;
}) => (
  <button
    type="button"
    role="tab"
    id={`${tabIdPrefix}-tab-${value}`}
    aria-label={value === "edits" && editCount > 0 ? `${label}，${editCount} 个` : undefined}
    aria-selected={active}
    aria-controls={panelId}
    onClick={onSelect}
    className={cn(commentsPanelTabVariants({ active }), COMMENTS_PANEL_FOCUS)}
  >
    {label}
    {value === "edits" && editCount > 0 && (
      <span
        className={cn(
          "inline-flex h-4 min-w-4 items-center justify-center rounded-[5px] px-1 text-[11px] leading-none tabular-nums",
          active ? "bg-background text-muted-foreground" : "bg-secondary text-muted-foreground",
        )}
      >
        {editCount}
      </span>
    )}
  </button>
);

export const CommentsPanelToolbar = ({
  filter,
  onFilterChange,
  sort,
  onSortChange,
  editCount,
  panelId,
  tabIdPrefix,
}: {
  filter: CommentsPanelFilter;
  onFilterChange: (filter: CommentsPanelFilter) => void;
  sort: CommentsPanelSort;
  onSortChange: (sort: CommentsPanelSort) => void;
  editCount: number;
  panelId: string;
  tabIdPrefix: string;
}) => (
  <div className="flex shrink-0 items-center justify-between px-4 pt-2.5 pb-3">
    <div role="tablist" aria-label="筛选评论" className="flex items-center gap-2">
      {FILTERS.map((item) => (
        <FilterTab
          key={item.value}
          value={item.value}
          label={item.label}
          active={filter === item.value}
          editCount={editCount}
          panelId={panelId}
          tabIdPrefix={tabIdPrefix}
          onSelect={() => onFilterChange(item.value)}
        />
      ))}
    </div>
    <SortMenu sort={sort} onSortChange={onSortChange} />
  </div>
);
