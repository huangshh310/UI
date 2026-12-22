// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Suggestions / Suggestion：无外框灵感启动卡、发丝分隔追问列表与流式追问胶囊组。
 * 建议条目由使用者经 data 提供（可经 adapter 转换）；缺少数据时进入空态，不渲染内置样例。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { type ComponentProps, type ReactNode, useMemo, useState } from "react";

export const SUGGESTION_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const SUGGESTIONS_GRID_COLUMNS: Record<SuggestionsColumns, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
};

export const suggestionPillVariants = cva(
  `inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-solid font-sans font-medium transition-[transform,border-color,background-color,box-shadow] duration-(--ui-duration-fast) hover:-translate-y-px active:translate-y-0 ${SUGGESTION_FOCUS_RING}`,
  {
    variants: {
      variant: {
        default:
          "border-border/85 bg-card text-foreground shadow-[0_2px_8px_-4px_rgba(15,23,42,0.12)] hover:border-foreground/25 hover:bg-accent/40 hover:shadow-[0_6px_16px_-8px_rgba(15,23,42,0.18)] dark:border-white/12 dark:hover:border-white/22",
        ghost:
          "border-transparent bg-secondary/75 text-foreground hover:bg-secondary dark:bg-white/[0.08] dark:hover:bg-white/[0.12]",
        signal:
          "border-foreground/15 bg-secondary/90 text-foreground hover:border-foreground/30 hover:bg-accent dark:border-white/15 dark:bg-secondary dark:hover:bg-accent",
      },
      size: {
        sm: "h-7 px-3 text-[11.5px]",
        md: "h-8.5 px-3.5 text-xs",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  },
);

export const suggestionCardVariants = cva(
  `group flex cursor-pointer items-start justify-between gap-3 rounded-2xl border border-solid text-left transition-[transform,border-color,background-color,box-shadow] duration-(--ui-duration-fast) hover:-translate-y-0.5 active:translate-y-0 ${SUGGESTION_FOCUS_RING}`,
  {
    variants: {
      surface: {
        default:
          "border-border/85 bg-card shadow-[0_4px_14px_-10px_rgba(15,23,42,0.14)] hover:border-foreground/22 hover:bg-card hover:shadow-[0_12px_26px_-14px_rgba(15,23,42,0.2)] dark:border-white/10 dark:hover:border-white/20",
        ghost:
          "border-border/75 bg-secondary/45 hover:border-border hover:bg-secondary/75 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-white/20 dark:hover:bg-white/[0.08]",
        glass:
          "border-border/80 bg-popover/90 shadow-xs backdrop-blur-xl hover:border-foreground/22 hover:bg-popover dark:border-white/12 dark:bg-popover/85 dark:hover:border-white/22",
      },
      size: {
        sm: "p-3.5",
        md: "p-4",
      },
    },
    defaultVariants: {
      surface: "default",
      size: "md",
    },
  },
);

export const suggestionListContainerVariants = cva(
  "flex w-full flex-col divide-y divide-border/75 overflow-hidden rounded-2xl border border-solid font-sans dark:divide-white/10",
  {
    variants: {
      surface: {
        default:
          "border-border/85 bg-card shadow-[0_8px_24px_-16px_rgba(15,23,42,0.14)] dark:border-white/10",
        ghost: "border-border/75 bg-transparent dark:border-white/10",
        glass:
          "border-border/80 bg-popover/90 shadow-xs backdrop-blur-xl dark:border-white/12 dark:bg-popover/85",
      },
    },
    defaultVariants: {
      surface: "default",
    },
  },
);

/** Suggestions 默认文案 */
export const DEFAULT_SUGGESTIONS_LABELS: SuggestionsLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无建议",
  allCategory: "全部",
  categoryGroup: "按分类筛选建议",
};
export type SuggestionsVariant = "pills" | "cards" | "list";
export type SuggestionSize = "sm" | "md";
export type SuggestionSurface = "default" | "ghost" | "glass";
export type SuggestionPillVariant = "default" | "ghost" | "signal";
export type SuggestionsColumns = 1 | 2 | 3;

export interface SuggestionItem {
  id: string;
  /** 展示标题或胶囊短句 */
  label: string;
  /** 点击后实际提交或回填的完整提示词（省略时回退为 label） */
  prompt?: string;
  /** 卡片或列表形态下的补充说明 */
  description?: string;
  /** 可选分类标签（卡片形态支持按分类筛选） */
  category?: string;
  /** 可选右侧或行尾等宽徽章（如快捷键或推荐标识） */
  badge?: string;
  /** 可选前置图标 */
  icon?: ReactNode;
}

/** Suggestions 的数据模型：建议条目列表 */
export type SuggestionsData = SuggestionItem[];

/** Suggestions 内部生成的全部文案 */
export interface SuggestionsLabels extends DataStateLabels {
  /** 分类筛选中「全部」选项的文字 */
  allCategory: string;
  /** 分类筛选组的无障碍名称 */
  categoryGroup: string;
}

export interface SuggestionsBaseProps
  extends Omit<ComponentProps<"div">, "onSelect">, DataStatusProps {
  /** 视觉形态：pills 紧凑追问胶囊条，cards 空态灵感卡片网格，list 简洁追问列表 */
  variant?: SuggestionsVariant;
  /** 尺寸密度，默认 md */
  size?: SuggestionSize;
  /** 容器与卡片表面质感，默认 default */
  surface?: SuggestionSurface;
  /** pills 形态下是否启用单行横向滚动轨道，默认 false */
  scrollable?: boolean;
  /** cards 形态下的桌面栅格列数，默认 2 */
  columns?: SuggestionsColumns;
  /** 选中某条建议时的回调，返回对应的完整 prompt 文本与原始条目 */
  onSelect?: (prompt: string, item?: SuggestionItem) => void;
  /** 是否在卡片形态顶部展示分类筛选胶囊，默认 true */
  showCategoryFilter?: boolean;
  /** 受控的当前分类；null 表示全部 */
  category?: string | null;
  /** 非受控的初始分类；默认 null（全部） */
  defaultCategory?: string | null;
  /** 切换分类筛选时触发；null 表示全部 */
  onCategoryChange?: (category: string | null) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<SuggestionsLabels>;
}

export type SuggestionsProps<TSource = SuggestionsData> = SuggestionsBaseProps &
  DataSourceProps<SuggestionsData, TSource>;

export interface SuggestionProps extends Omit<ComponentProps<"button">, "onSelect"> {
  /** 该建议对应的提示词文本 */
  suggestion: string;
  /** 点击选中回调 */
  onSelect?: (suggestion: string) => void;
  /** 胶囊外观风格，默认 default */
  variant?: SuggestionPillVariant;
  /** 胶囊尺寸，默认 md */
  size?: SuggestionSize;
  /** 可选尾部等宽徽章 */
  badge?: string;
  /** 前置微图标 */
  icon?: ReactNode;
}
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

const SuggestionPills = ({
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

interface SuggestionCategoryOption {
  value: string | null;
  label: string;
}

const SuggestionCategoryRow = ({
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

const SuggestionListRow = ({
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
function useSuggestionCategory({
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
function useCategoryFilter(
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
const EMPTY_ITEMS: SuggestionItem[] = [];

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: SuggestionsProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    variant: _variant,
    size: _size,
    surface: _surface,
    scrollable: _scrollable,
    columns: _columns,
    onSelect: _onSelect,
    showCategoryFilter: _showCategoryFilter,
    category: _category,
    defaultCategory: _defaultCategory,
    onCategoryChange: _onCategoryChange,
    labels: _labels,
    className: _className,
    children: _children,
    ...rest
  } = props;
  return rest;
}

interface CardsBodyProps<TSource> {
  props: SuggestionsProps<TSource>;
  items: SuggestionItem[];
  labels: SuggestionsLabels;
  renderState: (content: ReactNode) => ReactNode;
}

function SuggestionsCardsBody<TSource>({
  props,
  items,
  labels,
  renderState,
}: CardsBodyProps<TSource>) {
  const { active, select } = useSuggestionCategory(props);
  const { options, effective, visible } = useCategoryFilter(
    items,
    active,
    props.showCategoryFilter ?? true,
    labels.allCategory,
  );
  return (
    <>
      {options.length > 0 && (
        <SuggestionCategoryRow
          options={options}
          active={effective}
          label={labels.categoryGroup}
          onSelect={select}
        />
      )}
      {renderState(
        <SuggestionStarterGrid
          items={visible}
          surface={props.surface ?? "default"}
          size={props.size ?? "md"}
          columns={props.columns ?? 2}
          onSelect={props.onSelect}
        />,
      )}
    </>
  );
}

function rootClassName<TSource>(props: SuggestionsProps<TSource>, mode: string) {
  if (mode === "list") return suggestionListContainerVariants({ surface: props.surface });
  if (mode === "cards") return "flex w-full flex-col gap-3 font-sans";
  return cn(
    "flex w-full items-center gap-2 font-sans",
    props.scrollable ? "flex-nowrap overflow-x-auto pb-1" : "flex-wrap",
  );
}

function listOrPills<TSource>(props: SuggestionsProps<TSource>, items: SuggestionItem[]) {
  const size = props.size ?? "md";
  if (props.children != null) return props.children;
  if (props.variant === "list") {
    return items.map((item) => (
      <SuggestionListRow key={item.id} item={item} size={size} onSelect={props.onSelect} />
    ));
  }
  return (
    <SuggestionPills
      items={items}
      size={size}
      surface={props.surface ?? "default"}
      onSelect={props.onSelect}
    />
  );
}

export function Suggestions<TSource = SuggestionsData>(props: SuggestionsProps<TSource>) {
  const items = useAdaptedData(props) ?? EMPTY_ITEMS;
  const hasChildren = props.children != null;
  const mode = hasChildren ? "pills" : (props.variant ?? "pills");
  const labels = useMemo(
    () => ({ ...DEFAULT_SUGGESTIONS_LABELS, ...props.labels }),
    [props.labels],
  );
  const status = resolveDataStatus(props.status, !hasChildren && items.length === 0);
  const renderState = (content: ReactNode) => (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
    >
      {content}
    </DataState>
  );

  return (
    <div
      data-slot="suggestions"
      data-variant={mode}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(rootClassName(props, mode), props.className)}
      {...nativeDivProps(props)}
    >
      {mode === "cards" ? (
        <SuggestionsCardsBody
          props={props}
          items={items}
          labels={labels}
          renderState={renderState}
        />
      ) : (
        renderState(listOrPills(props, items))
      )}
    </div>
  );
}
