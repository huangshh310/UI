"use client";

/**
 * Suggestions 的卡片网格与垂直追问列表子部件。
 */
import { cn } from "@matt-ui/utils";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import type {
  SuggestionItem,
  SuggestionSize,
  SuggestionSurface,
  SuggestionsColumns,
  SuggestionsProps,
} from "./suggestion.types.js";
import {
  SUGGESTIONS_GRID_COLUMNS,
  SUGGESTION_FOCUS_RING,
  suggestionCardVariants,
  suggestionListContainerVariants,
} from "./suggestion.variants.js";

const SuggestionCategoryRow = ({
  categories,
  active,
  onSelect,
}: {
  categories: string[];
  active: string;
  onSelect: (cat: string) => void;
}) => (
  <div className="inline-flex w-fit flex-wrap items-center gap-0.5 rounded-full bg-muted/70 p-0.5 dark:bg-white/[0.06]">
    {categories.map((cat) => (
      <button
        key={cat}
        type="button"
        aria-pressed={active === cat}
        onClick={() => onSelect(cat)}
        className={cn(
          `h-7 cursor-pointer rounded-full border-0 px-3 font-sans text-xs font-medium transition-all duration-(--ui-duration-fast) ${SUGGESTION_FOCUS_RING}`,
          active === cat
            ? "bg-card text-foreground shadow-xs dark:bg-white/14"
            : "bg-transparent text-muted-foreground hover:text-foreground",
        )}
      >
        {cat}
      </button>
    ))}
  </div>
);

const SuggestionStarterGrid = ({
  items,
  surface,
  size,
  columns,
  onSelect,
}: {
  items: SuggestionItem[];
  surface: SuggestionSurface;
  size: SuggestionSize;
  columns: SuggestionsColumns;
  onSelect?: (prompt: string, item?: SuggestionItem) => void;
}) => (
  <div className={cn("grid gap-2.5", SUGGESTIONS_GRID_COLUMNS[columns])}>
    {items.map((item) => (
      <button
        key={item.id}
        type="button"
        onClick={() => onSelect?.(item.prompt ?? item.label, item)}
        className={suggestionCardVariants({ surface, size })}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            {item.icon && <span className="shrink-0 text-muted-foreground">{item.icon}</span>}
            <span className="truncate font-sans text-xs font-medium text-foreground">
              {item.label}
            </span>
            {item.badge && (
              <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground dark:bg-white/10">
                {item.badge}
              </span>
            )}
          </div>
          {item.description && (
            <p className="m-0 mt-1 line-clamp-2 font-sans text-[11px] leading-relaxed text-muted-foreground">
              {item.description}
            </p>
          )}
        </div>
        <ArrowUpRight
          aria-hidden="true"
          className="mt-0.5 size-3.5 shrink-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) group-hover:text-foreground"
        />
      </button>
    ))}
  </div>
);

const SuggestionListRow = ({
  item,
  size,
  onSelect,
}: {
  item: SuggestionItem;
  size: SuggestionSize;
  onSelect?: (prompt: string, item?: SuggestionItem) => void;
}) => (
  <button
    type="button"
    onClick={() => onSelect?.(item.prompt ?? item.label, item)}
    className={cn(
      `group flex w-full cursor-pointer items-center justify-between gap-3 border-0 bg-transparent text-left transition-colors duration-(--ui-duration-fast) hover:bg-accent/50 ${SUGGESTION_FOCUS_RING}`,
      size === "sm" ? "px-3 py-2" : "px-3.5 py-2.5",
    )}
  >
    <div className="flex min-w-0 flex-1 items-center gap-2">
      {item.icon && <span className="shrink-0 text-muted-foreground">{item.icon}</span>}
      <div className="min-w-0 flex-1">
        <div className="truncate text-xs font-medium text-foreground">{item.label}</div>
        {item.description && (
          <div className="mt-0.5 truncate text-[11px] text-muted-foreground">
            {item.description}
          </div>
        )}
      </div>
    </div>
    <div className="flex shrink-0 items-center gap-2">
      {item.badge && (
        <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground dark:bg-white/10">
          {item.badge}
        </span>
      )}
      <ArrowRight
        aria-hidden="true"
        className="size-3.5 text-muted-foreground transition-transform duration-(--ui-duration-fast) group-hover:translate-x-0.5 group-hover:text-foreground"
      />
    </div>
  </button>
);

export const SuggestionFollowUpList = ({
  items,
  surface,
  size,
  onSelect,
  className,
  ...props
}: Omit<SuggestionsProps, "variant" | "items" | "surface" | "size"> & {
  items: SuggestionItem[];
  surface: SuggestionSurface;
  size: SuggestionSize;
}) => (
  <div
    data-slot="suggestions"
    data-variant="list"
    className={cn(suggestionListContainerVariants({ surface }), className)}
    {...props}
  >
    {items.map((item) => (
      <SuggestionListRow key={item.id} item={item} size={size} onSelect={onSelect} />
    ))}
  </div>
);

export const SuggestionsCardsPanel = ({
  items,
  showCategoryFilter,
  surface,
  size,
  columns,
  onSelect,
  className,
  ...props
}: Omit<SuggestionsProps, "variant" | "items" | "surface" | "size" | "columns"> & {
  items: SuggestionItem[];
  surface: SuggestionSurface;
  size: SuggestionSize;
  columns: SuggestionsColumns;
}) => {
  const [activeCat, setActiveCat] = useState("全部");
  const rawCats = Array.from(
    new Set(items.map((i) => i.category).filter((c): c is string => Boolean(c))),
  );
  const categories = rawCats.length > 1 ? ["全部", ...rawCats] : [];
  const effectiveCat = categories.includes(activeCat) ? activeCat : "全部";
  const visible =
    effectiveCat === "全部" ? items : items.filter((item) => item.category === effectiveCat);

  return (
    <div
      data-slot="suggestions"
      data-variant="cards"
      className={cn("flex w-full flex-col gap-3 font-sans", className)}
      {...props}
    >
      {showCategoryFilter && categories.length > 0 && (
        <SuggestionCategoryRow
          categories={categories}
          active={effectiveCat}
          onSelect={setActiveCat}
        />
      )}
      <SuggestionStarterGrid
        items={visible}
        surface={surface}
        size={size}
        columns={columns}
        onSelect={onSelect}
      />
    </div>
  );
};
