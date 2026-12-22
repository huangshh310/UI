// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * SpotlightSearch：磨砂聚焦搜索与分栏实时预览弹层。数据由使用者提供（data，可经 adapter 转换），
 * 支持分类筛选、最近搜索回填、全键盘导航与加载 / 空 / 错误状态视图。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { Dialog } from "@base-ui/react/dialog";
import { Clock, CornerDownLeft, Search, X } from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const SPOTLIGHT_SIZE_MAP: Record<SpotlightSearchSize, string> = {
  md: "max-w-xl",
  lg: "max-w-2xl",
};

export const SPOTLIGHT_TRIGGER_CLASS =
  "inline-flex h-9 cursor-pointer items-center gap-2.5 rounded-xl border border-solid border-border/85 bg-background px-3 font-sans text-sm font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] outline-none transition-[border-color,background-color,box-shadow] duration-(--ui-duration-fast) hover:border-foreground/22 hover:bg-card focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring dark:border-white/12 dark:bg-card/90 dark:hover:border-white/22 dark:hover:bg-card";

export const SPOTLIGHT_PANEL_CLASS =
  "fixed top-[13vh] left-1/2 z-(--ui-z-modal) w-[calc(100vw-2rem)] -translate-x-1/2 overflow-hidden rounded-2xl border border-solid border-border/80 bg-popover/96 text-popover-foreground backdrop-blur-xl outline-none shadow-[0_24px_64px_-12px_rgba(0,0,0,0.2),0_4px_16px_-4px_rgba(0,0,0,0.06)] dark:border-white/10 dark:bg-popover/95 dark:shadow-[0_30px_80px_-14px_rgba(0,0,0,0.8)]";

export const SPOTLIGHT_KBD_CLASS =
  "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-md border border-solid border-border/85 bg-secondary/75 px-1.5 font-mono text-[10px] font-medium leading-none text-muted-foreground shadow-[0_1px_0_rgba(0,0,0,0.05)] dark:border-white/12 dark:bg-white/7 dark:shadow-[0_1px_0_rgba(0,0,0,0.35)]";
export type SpotlightSearchSize = "md" | "lg";

export interface SpotlightSearchItem {
  id: string;
  title: string;
  description?: string;
  category: string;
  shortcut?: string;
  /** 可选条目前置图标 */
  icon?: ReactNode;
  /** 预览分栏底部的补充元信息 */
  meta?: string;
  /** 右侧预览分栏展示的摘要 */
  preview?: string;
}

/** 组件数据模型：候选搜索条目列表 */
export type SpotlightSearchData = readonly SpotlightSearchItem[];

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface SpotlightSearchLabels extends DataStateLabels {
  /** 弹层无障碍标题 */
  dialogTitle: string;
  /** 默认触发按钮文案 */
  trigger: string;
  /** 搜索输入框的无障碍名称 */
  inputAriaLabel: string;
  /** 搜索输入框的默认占位文案 */
  placeholder: string;
  /** 清空搜索按钮的无障碍名称 */
  clearSearch: string;
  /** 全部分类筛选标签 */
  allCategory: string;
  /** 最近搜索前缀文案 */
  recentPrefix: string;
  /** 有数据但筛选后无匹配时的提示文案 */
  noMatch: string;
  /** 预览分栏缺少摘要时的默认文案 */
  previewFallback: string;
  /** 预览分栏底部缺少元信息时的默认文案 */
  metaFallback: string;
  /** 底部键盘上下切换提示 */
  navigateHint: string;
  /** 底部键盘回车打开提示 */
  openHint: string;
  /** 底部结果计数文案 */
  resultCount: (count: number) => string;
}

export interface SpotlightSearchBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onSelect">, DataStatusProps {
  /** 受控打开状态 */
  open?: boolean;
  /** 初始打开状态 */
  defaultOpen?: boolean;
  /** 打开状态回调 */
  onOpenChange?: (open: boolean) => void;
  /** 受控搜索词 */
  query?: string;
  /** 非受控初始搜索词 */
  defaultQuery?: string;
  /** 搜索词变更回调 */
  onQueryChange?: (query: string) => void;
  /** 受控分类筛选；空字符串表示全部 */
  category?: string;
  /** 非受控初始分类筛选；默认空字符串（全部） */
  defaultCategory?: string;
  /** 分类筛选变更回调 */
  onCategoryChange?: (category: string) => void;
  /** 触发按钮文案；传 null 时隐藏触发按钮 */
  triggerLabel?: ReactNode | null;
  /** 触发按钮右侧展示的快捷键键帽提示 */
  shortcutHint?: string;
  /** 是否注册全局快捷键打开（默认 false，避免多实例冲突） */
  enableGlobalShortcut?: boolean;
  /** 全局快捷键字母，默认 k */
  shortcutKey?: string;
  /** 搜索占位提示 */
  placeholder?: string;
  /** 弹窗宽度预设 */
  size?: SpotlightSearchSize;
  /** 是否显示底部键盘导航与结果计数栏 */
  showFooter?: boolean;
  /** 最近搜索关键词胶囊 */
  recentQueries?: readonly string[];
  /** 覆盖组件内部文案与状态文案 */
  labels?: Partial<SpotlightSearchLabels>;
  /** 选中回调 */
  onSelect?: (item: SpotlightSearchItem) => void;
}

export type SpotlightSearchProps<TSource = SpotlightSearchData> = SpotlightSearchBaseProps &
  DataSourceProps<SpotlightSearchData, TSource>;
interface CategoryBarProps {
  categories: readonly string[];
  active: string;
  allLabel: string;
  onSelect: (category: string) => void;
}

const CategoryBar = ({ categories, active, allLabel, onSelect }: CategoryBarProps) => {
  if (categories.length === 0) return null;
  const options = [
    { value: "", label: allLabel },
    ...categories.map((c) => ({ value: c, label: c })),
  ];
  return (
    <div
      data-slot="spotlight-search-categories"
      className="flex flex-wrap items-center gap-1.5 border-b border-solid border-border/75 bg-secondary/25 px-3.5 py-2 dark:border-white/8 dark:bg-white/[0.02]"
    >
      {options.map((opt) => {
        const selected = active === opt.value;
        return (
          <button
            key={opt.value || "__all__"}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(opt.value)}
            className={cn(
              "h-6.5 cursor-pointer rounded-full border border-solid px-2.5 font-sans text-xs font-medium outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
              selected
                ? "border-primary bg-primary text-primary-foreground shadow-xs"
                : "border-transparent bg-transparent text-muted-foreground hover:bg-accent/80 hover:text-foreground dark:hover:bg-white/10",
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};

interface RecentRowProps {
  recentQueries: readonly string[];
  prefixLabel: string;
  onPick: (term: string) => void;
}

const RecentRow = ({ recentQueries, prefixLabel, onPick }: RecentRowProps) => (
  <div
    data-slot="spotlight-search-recent"
    className="flex flex-wrap items-center gap-1.5 border-b border-solid border-border/75 px-3.5 py-2 text-xs text-muted-foreground dark:border-white/8"
  >
    <Clock aria-hidden="true" className="size-3" />
    <span>{prefixLabel}</span>
    {recentQueries.map((term) => (
      <button
        key={term}
        type="button"
        onClick={() => onPick(term)}
        className="cursor-pointer rounded-lg border border-solid border-border/80 bg-background px-2 py-0.5 text-xs font-medium text-foreground outline-none transition-colors hover:border-foreground/22 hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring dark:border-white/10 dark:bg-card"
      >
        {term}
      </button>
    ))}
  </div>
);

interface SpotlightInputBarProps {
  query: string;
  placeholder: string;
  labels: SpotlightSearchLabels;
  listId: string;
  activeOptionId?: string;
  onChange: (next: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}

const SpotlightInputBar = ({
  query,
  placeholder,
  labels,
  listId,
  activeOptionId,
  onChange,
  onKeyDown,
}: SpotlightInputBarProps) => (
  <div
    data-slot="spotlight-search-input"
    className="flex items-center gap-2.5 border-b border-solid border-border/75 px-4 py-3 dark:border-white/8"
  >
    <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
    <input
      type="search"
      aria-label={labels.inputAriaLabel}
      aria-controls={listId}
      aria-activedescendant={activeOptionId}
      value={query}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={onKeyDown}
      placeholder={placeholder}
      className="h-6 min-w-0 flex-1 border-0 bg-transparent font-sans text-sm text-foreground outline-none placeholder:text-muted-foreground"
    />
    {query && (
      <button
        type="button"
        aria-label={labels.clearSearch}
        onClick={() => onChange("")}
        className="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
    )}
    <kbd className={SPOTLIGHT_KBD_CLASS}>ESC</kbd>
  </div>
);

const PreviewPane = ({
  active,
  labels,
}: {
  active?: SpotlightSearchItem;
  labels: SpotlightSearchLabels;
}) =>
  active ? (
    <div
      data-slot="spotlight-search-preview"
      className="hidden flex-col justify-between bg-secondary/20 p-4 dark:bg-white/[0.02] sm:col-span-2 sm:flex"
    >
      <div>
        <div className="flex items-center gap-2">
          {active.icon && (
            <span
              aria-hidden="true"
              className="inline-flex size-7 items-center justify-center rounded-lg border border-solid border-border/80 bg-background text-foreground dark:border-white/10 dark:bg-card"
            >
              {active.icon}
            </span>
          )}
          <span className="inline-flex items-center rounded-full border border-solid border-border/80 bg-secondary/80 px-2.5 py-0.5 text-[11px] font-medium text-foreground dark:border-white/10 dark:bg-white/8">
            {active.category}
          </span>
        </div>
        <p className="m-0 mt-3 text-sm font-semibold tracking-tight text-foreground">
          {active.title}
        </p>
        <p className="m-0 mt-1.5 text-xs leading-relaxed text-muted-foreground">
          {active.preview ?? active.description ?? labels.previewFallback}
        </p>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-solid border-border/75 pt-2.5 dark:border-white/8">
        <span className="truncate font-mono text-[11px] text-muted-foreground">
          {active.meta ?? labels.metaFallback}
        </span>
        {active.shortcut && <kbd className={SPOTLIGHT_KBD_CLASS}>{active.shortcut}</kbd>}
      </div>
    </div>
  ) : null;

interface ResultItemRowProps {
  id: string;
  item: SpotlightSearchItem;
  selected: boolean;
  onHover: () => void;
  onChoose: () => void;
}

const ResultItemRow = ({ id, item, selected, onHover, onChoose }: ResultItemRowProps) => {
  const rowRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (selected) rowRef.current?.scrollIntoView?.({ block: "nearest" });
  }, [selected]);
  return (
    <button
      ref={rowRef}
      id={id}
      type="button"
      data-slot="spotlight-search-item"
      aria-current={selected ? "true" : undefined}
      onMouseEnter={onHover}
      onClick={onChoose}
      className={cn(
        "flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-solid px-2.5 py-2 text-left outline-none transition-colors duration-(--ui-duration-instant) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        selected
          ? "border-border/85 bg-accent/85 text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-white/10 dark:bg-white/10"
          : "border-transparent bg-transparent text-foreground hover:bg-accent/55 dark:hover:bg-white/6",
      )}
    >
      {item.icon && (
        <span
          aria-hidden="true"
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-solid border-border/75 bg-background text-muted-foreground dark:border-white/10 dark:bg-card"
        >
          {item.icon}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center justify-between gap-2">
          <span className="truncate text-sm font-medium">{item.title}</span>
          <span className="shrink-0 rounded-full bg-secondary/85 px-2 py-0.5 text-[10px] font-medium text-muted-foreground dark:bg-white/8">
            {item.category}
          </span>
        </span>
        {item.description && (
          <span className="truncate text-xs text-muted-foreground">{item.description}</span>
        )}
      </span>
      {selected && (
        <CornerDownLeft aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
      )}
    </button>
  );
};

interface ResultSplitPaneProps {
  listId: string;
  items: readonly SpotlightSearchItem[];
  activeIndex: number;
  labels: SpotlightSearchLabels;
  onHover: (index: number) => void;
  onChoose: (item: SpotlightSearchItem) => void;
}

const ResultSplitPane = ({
  listId,
  items,
  activeIndex,
  labels,
  onHover,
  onChoose,
}: ResultSplitPaneProps) => {
  if (items.length === 0) {
    return (
      <p
        id={listId}
        data-slot="spotlight-search-results"
        className="m-0 py-10 text-center text-xs text-muted-foreground"
      >
        {labels.noMatch}
      </p>
    );
  }
  return (
    <div
      data-slot="spotlight-search-results"
      className="grid grid-cols-1 divide-border/75 dark:divide-white/8 sm:grid-cols-5 sm:divide-x"
    >
      <div
        id={listId}
        data-slot="spotlight-search-list"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 搜索结果滚动区域允许键盘聚焦滚动
        tabIndex={0}
        className="max-h-72 overflow-y-auto p-1.5 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring sm:col-span-3"
      >
        {items.map((item, idx) => (
          <ResultItemRow
            key={item.id}
            id={`${listId}-opt-${item.id}`}
            item={item}
            selected={idx === activeIndex}
            onHover={() => onHover(idx)}
            onChoose={() => onChoose(item)}
          />
        ))}
      </div>
      <PreviewPane active={items[activeIndex]} labels={labels} />
    </div>
  );
};

const SpotlightFooterBar = ({
  count,
  labels,
}: {
  count: number;
  labels: SpotlightSearchLabels;
}) => (
  <div
    data-slot="spotlight-search-footer"
    className="flex items-center justify-between gap-3 border-t border-solid border-border/75 bg-secondary/35 px-4 py-2 text-[11px] text-muted-foreground dark:border-white/8 dark:bg-white/[0.03]"
  >
    <div className="flex items-center gap-3">
      <span className="inline-flex items-center gap-1.5">
        <kbd className={SPOTLIGHT_KBD_CLASS}>↑↓</kbd>
        <span>{labels.navigateHint}</span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <kbd className={SPOTLIGHT_KBD_CLASS}>↵</kbd>
        <span>{labels.openHint}</span>
      </span>
    </div>
    <span className="font-mono tabular-nums">{labels.resultCount(count)}</span>
  </div>
);
export const DEFAULT_SPOTLIGHT_LABELS: SpotlightSearchLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  dialogTitle: "聚焦搜索",
  trigger: "聚焦搜索",
  inputAriaLabel: "聚焦搜索输入框",
  placeholder: "搜索组件、文档或操作…",
  clearSearch: "清空搜索",
  allCategory: "全部",
  recentPrefix: "最近：",
  noMatch: "未找到匹配结果",
  previewFallback: "按下回车打开详情",
  metaFallback: "回车打开",
  navigateHint: "切换",
  openHint: "打开",
  resultCount: (count) => `${count} 项结果`,
};

function stripSpotlightProps<TSource>(props: SpotlightSearchProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    open: _open,
    defaultOpen: _defaultOpen,
    onOpenChange: _onOpenChange,
    query: _query,
    defaultQuery: _defaultQuery,
    onQueryChange: _onQueryChange,
    category: _category,
    defaultCategory: _defaultCategory,
    onCategoryChange: _onCategoryChange,
    triggerLabel: _triggerLabel,
    shortcutHint: _shortcutHint,
    enableGlobalShortcut: _enableGlobalShortcut,
    shortcutKey: _shortcutKey,
    placeholder: _placeholder,
    size: _size,
    showFooter: _showFooter,
    recentQueries: _recentQueries,
    labels: _labels,
    onSelect: _onSelect,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function filterSpotlightItems(
  items: readonly SpotlightSearchItem[],
  category: string,
  query: string,
) {
  const q = query.trim().toLowerCase();
  return items.filter(
    (item) =>
      (!category || item.category === category) &&
      (!q || `${item.title} ${item.description ?? ""} ${item.category}`.toLowerCase().includes(q)),
  );
}

function useSpotlightState(items: readonly SpotlightSearchItem[], props: SpotlightSearchBaseProps) {
  const [innerOpen, setInnerOpen] = useState(props.defaultOpen ?? false);
  const [innerQuery, setInnerQuery] = useState(props.defaultQuery ?? "");
  const [innerCategory, setInnerCategory] = useState(props.defaultCategory ?? "");
  const [activeIndex, setActiveIndex] = useState(0);
  const isOpen = props.open ?? innerOpen;
  const query = props.query ?? innerQuery;
  const category = props.category ?? innerCategory;
  const categories = useMemo(() => [...new Set(items.map((item) => item.category))], [items]);
  const filtered = useMemo(
    () => filterSpotlightItems(items, category, query),
    [items, category, query],
  );
  const setQuery = (next: string) => {
    if (props.query === undefined) setInnerQuery(next);
    setActiveIndex(0);
    props.onQueryChange?.(next);
  };
  const setCategory = (next: string) => {
    if (props.category === undefined) setInnerCategory(next);
    setActiveIndex(0);
    props.onCategoryChange?.(next);
  };
  const setOpen = (next: boolean) => {
    if (props.open === undefined) setInnerOpen(next);
    if (!next) {
      if (props.query === undefined) setInnerQuery("");
      if (props.category === undefined) setInnerCategory("");
      setActiveIndex(0);
    }
    props.onOpenChange?.(next);
  };
  return {
    isOpen,
    setOpen,
    query,
    setQuery,
    category,
    setCategory,
    activeIndex,
    setActiveIndex,
    categories,
    filtered,
  };
}

function handleInputNavigation(
  event: KeyboardEvent<HTMLInputElement>,
  filtered: readonly SpotlightSearchItem[],
  activeIndex: number,
  setActiveIndex: (next: number) => void,
  onChoose: (item: SpotlightSearchItem) => void,
) {
  if (filtered.length === 0) return;
  if (event.key === "ArrowDown") {
    event.preventDefault();
    setActiveIndex((activeIndex + 1) % filtered.length);
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    setActiveIndex((activeIndex - 1 + filtered.length) % filtered.length);
  } else if (event.key === "Enter" && !event.nativeEvent.isComposing) {
    event.preventDefault();
    const target = filtered[Math.min(activeIndex, filtered.length - 1)];
    if (target) onChoose(target);
  }
}
const SPRING = { type: "spring" as const, stiffness: 390, damping: 32 };
const EMPTY_ITEMS: readonly SpotlightSearchItem[] = [];

const useGlobalSpotlightShortcut = (enabled: boolean, key: string, toggle: () => void) => {
  const toggleRef = useRef(toggle);
  useEffect(() => {
    toggleRef.current = toggle;
  }, [toggle]);
  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === key.toLowerCase()) {
        event.preventDefault();
        toggleRef.current();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled, key]);
};

const SpotlightTriggerButton = ({
  triggerLabel,
  shortcutHint,
}: {
  triggerLabel: ReactNode | null;
  shortcutHint?: string;
}) => {
  if (triggerLabel === null) return null;
  return (
    <Dialog.Trigger data-slot="spotlight-search-trigger" className={SPOTLIGHT_TRIGGER_CLASS}>
      <Search aria-hidden="true" className="size-3.5 text-muted-foreground" />
      <span>{triggerLabel}</span>
      {shortcutHint && (
        <kbd aria-hidden="true" className={SPOTLIGHT_KBD_CLASS}>
          {shortcutHint}
        </kbd>
      )}
    </Dialog.Trigger>
  );
};

interface SpotlightPopupProps {
  props: SpotlightSearchBaseProps;
  status: DataStatus;
  labels: SpotlightSearchLabels;
  state: ReturnType<typeof useSpotlightState>;
  nativeProps: Omit<ComponentProps<"div">, "children" | "onSelect" | "className">;
  onChoose: (item: SpotlightSearchItem) => void;
}

const SpotlightPopupHeader = ({
  props,
  labels,
  state,
  listId,
  activeOptionId,
  status,
  onChoose,
}: Omit<SpotlightPopupProps, "nativeProps"> & { listId: string; activeOptionId?: string }) => (
  <>
    <Dialog.Title className="sr-only">{labels.dialogTitle}</Dialog.Title>
    <SpotlightInputBar
      query={state.query}
      placeholder={props.placeholder ?? labels.placeholder}
      labels={labels}
      listId={listId}
      activeOptionId={activeOptionId}
      onChange={state.setQuery}
      onKeyDown={(e) =>
        status === "success" &&
        handleInputNavigation(e, state.filtered, state.activeIndex, state.setActiveIndex, onChoose)
      }
    />
    <CategoryBar
      categories={state.categories}
      active={state.category}
      allLabel={labels.allCategory}
      onSelect={state.setCategory}
    />
    {!state.query && (props.recentQueries?.length ?? 0) > 0 && (
      <RecentRow
        recentQueries={props.recentQueries!}
        prefixLabel={labels.recentPrefix}
        onPick={state.setQuery}
      />
    )}
  </>
);

const SpotlightResultRegion = ({
  props,
  status,
  labels,
  state,
  listId,
  safeIndex,
  onChoose,
}: Omit<SpotlightPopupProps, "nativeProps"> & { listId: string; safeIndex: number }) => (
  <DataState
    status={status}
    error={props.error}
    onRetry={props.onRetry}
    loadingState={props.loadingState}
    emptyState={props.emptyState}
    errorState={props.errorState}
    labels={labels}
    skeletonRows={4}
  >
    <ResultSplitPane
      listId={listId}
      items={state.filtered}
      activeIndex={safeIndex}
      labels={labels}
      onHover={state.setActiveIndex}
      onChoose={onChoose}
    />
  </DataState>
);

const SpotlightPopupContent = (p: SpotlightPopupProps) => {
  const listId = useId();
  const size = p.props.size ?? "md";
  const safeIndex = Math.min(p.state.activeIndex, Math.max(0, p.state.filtered.length - 1));
  const activeItem = p.status === "success" ? p.state.filtered[safeIndex] : undefined;
  const activeOptionId = activeItem ? `${listId}-opt-${activeItem.id}` : undefined;
  return (
    <Dialog.Popup
      {...p.nativeProps}
      aria-busy={p.status === "loading" || undefined}
      data-slot="spotlight-search"
      data-size={size}
      data-status={p.status}
      className={cn(SPOTLIGHT_PANEL_CLASS, SPOTLIGHT_SIZE_MAP[size], p.props.className)}
      render={
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: -8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={SPRING}
        />
      }
    >
      <SpotlightPopupHeader {...p} listId={listId} activeOptionId={activeOptionId} />
      <SpotlightResultRegion {...p} listId={listId} safeIndex={safeIndex} />
      {(p.props.showFooter ?? true) && (
        <SpotlightFooterBar
          count={p.status === "success" ? p.state.filtered.length : 0}
          labels={p.labels}
        />
      )}
    </Dialog.Popup>
  );
};

export function SpotlightSearch<TSource = SpotlightSearchData>(
  props: SpotlightSearchProps<TSource>,
) {
  const adapted = useAdaptedData(props);
  const items = adapted ?? EMPTY_ITEMS;
  const status = resolveDataStatus(props.status, adapted === undefined || adapted.length === 0);
  const labels = useMemo(() => ({ ...DEFAULT_SPOTLIGHT_LABELS, ...props.labels }), [props.labels]);
  const state = useSpotlightState(items, props);
  useGlobalSpotlightShortcut(props.enableGlobalShortcut ?? false, props.shortcutKey ?? "k", () =>
    state.setOpen(!state.isOpen),
  );
  const choose = (item: SpotlightSearchItem) => {
    props.onSelect?.(item);
    state.setOpen(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <Dialog.Root open={state.isOpen} onOpenChange={state.setOpen}>
        <SpotlightTriggerButton
          triggerLabel={props.triggerLabel === undefined ? labels.trigger : props.triggerLabel}
          shortcutHint={props.shortcutHint}
        />
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-(--ui-z-overlay) bg-black/25 backdrop-blur-[6px] dark:bg-black/65" />
          <SpotlightPopupContent
            props={props}
            status={status}
            labels={labels}
            state={state}
            nativeProps={stripSpotlightProps(props)}
            onChoose={choose}
          />
        </Dialog.Portal>
      </Dialog.Root>
    </MotionConfig>
  );
}
