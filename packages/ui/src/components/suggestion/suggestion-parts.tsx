"use client";

/**
 * Suggestions 的子部件：单条胶囊、分类筛选、卡片网格、垂直追问列表行与分类状态。
 */
import { cn } from "@matt-ui/utils";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useMemo, useState } from "react";
import type {
  SuggestionItem,
  SuggestionProps,
  SuggestionSize,
  SuggestionSurface,
  SuggestionsBaseProps,
  SuggestionsColumns,
} from "./suggestion.types.js";
import {
  SUGGESTIONS_GRID_COLUMNS,
  SUGGESTION_FOCUS_RING,
  suggestionCardVariants,
  suggestionPillVariants,
} from "./suggestion.variants.js";

type SelectHandler = SuggestionsBaseProps["onSelect"];

const promptOf = (item: SuggestionItem) => item.prompt ?? item.label;

export const Suggestion = ({
  suggestion,
  onSelect,
  variant = "default",
  size = "md",
  badge,
  icon,
  className,
  onClick,
  children,
  ...props
}: SuggestionProps) => (
  <button
    type="button"
    data-slot="suggestion"
    data-variant={variant}
    onClick={(event) => {
      onSelect?.(suggestion);
      onClick?.(event);
    }}
    className={cn(suggestionPillVariants({ variant, size }), className)}
    {...props}
  >
    {icon && <span className="shrink-0 text-muted-foreground">{icon}</span>}
    <span>{children ?? suggestion}</span>
    {badge && (
      <span className="rounded-md bg-background/85 px-1.5 py-0.5 font-mono text-[10px] text-foreground/80 dark:bg-black/35 dark:text-foreground/85">
        {badge}
      </span>
    )}
  </button>
);

export const SuggestionPills = ({
  items,
  size,
  surface,
  onSelect,
}: {
  items: SuggestionItem[];
  size: SuggestionSize;
  surface: SuggestionSurface;
  onSelect?: SelectHandler;
}) =>
  items.map((item) => (
    <Suggestion
      key={item.id}
      size={size}
      variant={surface === "ghost" ? "ghost" : "default"}
      badge={item.badge}
      suggestion={promptOf(item)}
      icon={item.icon}
      onSelect={(prompt) => onSelect?.(prompt, item)}
    >
      {item.label}
    </Suggestion>
  ));

export interface SuggestionCategoryOption {
  value: string | null;
  label: string;
}

export const SuggestionCategoryRow = ({
  options,
  active,
  label,
  onSelect,
}: {
  options: SuggestionCategoryOption[];
  active: string | null;
  label: string;
  onSelect: (category: string | null) => void;
}) => (
  <fieldset
    data-slot="suggestions-categories"
    className="m-0 inline-flex w-fit min-w-0 flex-wrap items-center gap-0.5 rounded-full border-0 bg-muted/70 p-0.5 dark:bg-white/[0.06]"
  >
    <legend className="sr-only">{label}</legend>
    {options.map((option) => (
      <button
        key={option.value ?? ""}
        type="button"
        aria-pressed={active === option.value}
        onClick={() => onSelect(option.value)}
        className={cn(
          `h-7 cursor-pointer rounded-full border-0 px-3 font-sans text-xs font-medium transition-all duration-(--ui-duration-fast) ${SUGGESTION_FOCUS_RING}`,
          active === option.value
            ? "bg-card text-foreground shadow-xs dark:bg-white/14"
            : "bg-transparent text-muted-foreground hover:text-foreground",
        )}
      >
        {option.label}
      </button>
    ))}
  </fieldset>
);

const SuggestionCard = ({
  item,
  surface,
  size,
  onSelect,
}: {
  item: SuggestionItem;
  surface: SuggestionSurface;
  size: SuggestionSize;
  onSelect?: SelectHandler;
}) => (
  <button
    type="button"
    data-slot="suggestion-card"
    onClick={() => onSelect?.(promptOf(item), item)}
    className={suggestionCardVariants({ surface, size })}
  >
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-1.5">
        {item.icon && <span className="shrink-0 text-muted-foreground">{item.icon}</span>}
        <span className="truncate font-sans text-xs font-medium text-foreground">{item.label}</span>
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
);

export const SuggestionStarterGrid = ({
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
  onSelect?: SelectHandler;
}) => (
  <div
    data-slot="suggestions-grid"
    className={cn("grid gap-2.5", SUGGESTIONS_GRID_COLUMNS[columns])}
  >
    {items.map((item) => (
      <SuggestionCard key={item.id} item={item} surface={surface} size={size} onSelect={onSelect} />
    ))}
  </div>
);

export const SuggestionListRow = ({
  item,
  size,
  onSelect,
}: {
  item: SuggestionItem;
  size: SuggestionSize;
  onSelect?: SelectHandler;
}) => (
  <button
    type="button"
    data-slot="suggestion-row"
    onClick={() => onSelect?.(promptOf(item), item)}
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

/** 分类筛选状态：支持受控 category 与非受控 defaultCategory；null 表示全部 */
export function useSuggestionCategory({
  category,
  defaultCategory,
  onCategoryChange,
}: Pick<SuggestionsBaseProps, "category" | "defaultCategory" | "onCategoryChange">) {
  const [inner, setInner] = useState<string | null>(defaultCategory ?? null);
  const select = (next: string | null) => {
    if (category === undefined) setInner(next);
    onCategoryChange?.(next);
  };
  return { active: category === undefined ? inner : category, select };
}

/** 卡片形态的分类选项与按当前分类过滤后的条目；条目分类少于两个时不提供筛选 */
export function useCategoryFilter(
  items: SuggestionItem[],
  active: string | null,
  enabled: boolean,
  allLabel: string,
) {
  const categories = useMemo(
    () => Array.from(new Set(items.flatMap((item) => (item.category ? [item.category] : [])))),
    [items],
  );
  const filterable = enabled && categories.length > 1;
  const effective = filterable && active !== null && categories.includes(active) ? active : null;
  const visible = useMemo(
    () => (effective === null ? items : items.filter((item) => item.category === effective)),
    [items, effective],
  );
  const options: SuggestionCategoryOption[] = filterable
    ? [{ value: null, label: allLabel }, ...categories.map((value) => ({ value, label: value }))]
    : [];
  return { options, effective, visible };
}
