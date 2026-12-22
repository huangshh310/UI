// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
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
import {
  ArrowUpRight,
  Bookmark,
  CornerDownLeft,
  Cpu,
  Flame,
  Globe,
  Search,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { type ComponentProps, type FormEvent, useCallback, useId, useMemo, useState } from "react";

export const promptExplorerRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-background text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "min-h-full bg-card",
        false: "min-h-[680px] overflow-hidden rounded-2xl border border-border",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const promptExplorerTrendBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-[11px] font-medium",
  {
    variants: {
      direction: {
        up: "bg-success/12 text-success",
        down: "bg-destructive/12 text-destructive",
        flat: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { direction: "flat" },
  },
);

export const promptExplorerTabVariants = cva(
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "border-border bg-secondary shadow-xs text-foreground",
        false:
          "border-transparent bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const promptExplorerRowVariants = cva(
  "box-border flex flex-col gap-2.5 rounded-xl border p-3.5 transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      selected: {
        true: "border-border bg-secondary shadow-xs text-foreground",
        false: "border-border bg-background text-foreground hover:shadow-xs",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const promptExplorerBookmarkBtnVariants = cva(
  "box-border inline-flex size-8 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      bookmarked: {
        true: "border-border bg-secondary shadow-xs text-info",
        false: "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: { bookmarked: false },
  },
);

export const promptExplorerHeroClass =
  "box-border flex flex-col gap-4 border-b border-border bg-linear-to-b from-primary/8 via-background to-card px-4 py-5 @[640px]:px-6 @[640px]:py-7";

export const promptExplorerScrollClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const promptExplorerCardClass =
  "box-border flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-card p-4 @[640px]:p-5";

export const promptExplorerInputClass =
  "box-border h-10 w-full min-w-0 rounded-xl border border-border shadow-xs bg-card pr-3 pl-9 text-sm text-foreground transition-colors duration-(--ui-duration-fast) outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const promptExplorerSelectClass =
  "box-border h-9 min-w-[132px] cursor-pointer rounded-lg border border-border shadow-xs bg-card px-2.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const promptExplorerPrimaryBtnClass =
  "box-border inline-flex h-10 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-xl border-0 bg-primary px-4 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";

export const promptExplorerActionBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border border-border bg-card px-2.5 text-[11px] font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
export type PromptExplorerBrowseView = "split" | "popular" | "rising";

export interface PromptExplorerRegionOption {
  id: string;
  label: string;
  code?: string;
}

export interface PromptExplorerModelOption {
  id: string;
  label: string;
  badge?: string;
}

export interface PromptExplorerTrendPoint {
  month: string;
  volume: number;
}

export interface PromptExplorerItem {
  id: string;
  prompt: string;
  monthlyVolume: number;
  growthPercent: number;
  intent?: string;
  category?: string;
  regionId?: string;
  modelId?: string;
  bookmarked?: boolean;
  monthlyTrend?: readonly PromptExplorerTrendPoint[];
}

export interface PromptExplorerAnalyzePayload {
  query: string;
  region: string;
  model: string;
}

export interface PromptExplorerScreenData {
  title?: string;
  subtitle?: string;
  badge?: string;
  initialQuery?: string;
  regions?: readonly PromptExplorerRegionOption[];
  models?: readonly PromptExplorerModelOption[];
  defaultRegion?: string;
  defaultModel?: string;
  relatedPrompts?: readonly PromptExplorerItem[];
  popularPrompts?: readonly PromptExplorerItem[];
  risingPrompts?: readonly PromptExplorerItem[];
}

export interface PromptExplorerScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  defaultBadge: string;
  searchInputLabel: string;
  searchInputPlaceholder: string;
  regionFilterLabel: string;
  modelFilterLabel: string;
  analyzeAction: string;
  relatedHeading: string;
  relatedActiveTopic: (topic: string) => string;
  relatedCountSummary: (count: string) => string;
  monthlyVolumeLabel: string;
  trendBarLabel: (prompt: string, volume: string) => string;
  inspectPromptAction: string;
  inspectPromptAriaLabel: (prompt: string) => string;
  relatedEmptyHint: string;
  resetFiltersAction: string;
  browseTabsLabel: string;
  viewSplitTab: string;
  viewPopularTab: string;
  viewRisingTab: string;
  popularHeading: string;
  popularSubtitle: string;
  risingHeading: string;
  risingSubtitle: string;
  fillSearchAction: string;
  fillSearchAriaLabel: (prompt: string) => string;
  bookmarkAction: string;
  unbookmarkAction: string;
  bookmarkAriaLabel: (prompt: string, bookmarked: boolean) => string;
  bookmarkedCountSummary: (count: string) => string;
  listEmptyHint: string;
}

export interface PromptExplorerScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  query?: string;
  defaultQuery?: string;
  selectedRegion?: string;
  defaultSelectedRegion?: string;
  selectedModel?: string;
  defaultSelectedModel?: string;
  browseView?: PromptExplorerBrowseView;
  defaultBrowseView?: PromptExplorerBrowseView;
  selectedPromptId?: string;
  defaultSelectedPromptId?: string;
  bookmarkedIds?: readonly string[];
  defaultBookmarkedIds?: readonly string[];
  onQueryChange?: (query: string) => void;
  onRegionChange?: (regionId: string) => void;
  onModelChange?: (modelId: string) => void;
  onBrowseViewChange?: (view: PromptExplorerBrowseView) => void;
  onAnalyzePrompt?: (payload: PromptExplorerAnalyzePayload) => void;
  onInspectPrompt?: (item: PromptExplorerItem) => void;
  onBookmarkPrompt?: (item: PromptExplorerItem, bookmarked: boolean) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<PromptExplorerScreenLabels>;
}

export type PromptExplorerScreenProps<TSource = PromptExplorerScreenData> =
  PromptExplorerScreenBaseProps & DataSourceProps<PromptExplorerScreenData, TSource>;
const DEFAULT_PROMPT_EXPLORER_LABELS: PromptExplorerScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "AI 搜索提示词洞察",
  defaultSubtitle: "输入核心主题并按地区与模型筛选，洞察真实用户提问量、月度趋势与飙升话题。",
  defaultBadge: "提示词洞察引擎",
  searchInputLabel: "输入待分析的主题或提示词",
  searchInputPlaceholder: "例如：多框架组件库选型、企业知识库权限隔离…",
  regionFilterLabel: "地区筛选",
  modelFilterLabel: "模型筛选",
  analyzeAction: "分析提示词",
  relatedHeading: "相关用户提问与月度趋势",
  relatedActiveTopic: (topic) => `当前主题：「${topic}」`,
  relatedCountSummary: (count) => `匹配 ${count} 条提问`,
  monthlyVolumeLabel: "月搜索量",
  trendBarLabel: (prompt, volume) => `${prompt}，月搜索量 ${volume}`,
  inspectPromptAction: "深度分析",
  inspectPromptAriaLabel: (prompt) => `深度分析「${prompt}」`,
  relatedEmptyHint: "当前地区与模型条件下暂无匹配的相关提问，可重置筛选查看全部主题。",
  resetFiltersAction: "重置筛选",
  browseTabsLabel: "提示词榜单浏览模式",
  viewSplitTab: "双栏对照",
  viewPopularTab: "热门提示词",
  viewRisingTab: "飙升趋势词",
  popularHeading: "热门提示词",
  popularSubtitle: "按月度真实提问量排序的高频主题",
  risingHeading: "飙升趋势词",
  risingSubtitle: "按近 30 日提问增幅排序的新兴热点",
  fillSearchAction: "回填搜索",
  fillSearchAriaLabel: (prompt) => `一键回填搜索「${prompt}」`,
  bookmarkAction: "收藏",
  unbookmarkAction: "取消收藏",
  bookmarkAriaLabel: (prompt, bookmarked) =>
    bookmarked ? `取消收藏「${prompt}」` : `收藏「${prompt}」`,
  bookmarkedCountSummary: (count) => `已收藏 ${count} 条`,
  listEmptyHint: "当前筛选条件下暂无词条。",
};

const isPromptExplorerDataEmpty = (data?: PromptExplorerScreenData): boolean => {
  if (!data) return true;
  const hasRelated = Boolean(data.relatedPrompts && data.relatedPrompts.length > 0);
  const hasPopular = Boolean(data.popularPrompts && data.popularPrompts.length > 0);
  const hasRising = Boolean(data.risingPrompts && data.risingPrompts.length > 0);
  return !hasRelated && !hasPopular && !hasRising && !data.initialQuery;
};

const formatPromptExplorerNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const formatPromptExplorerGrowth = (growthPercent: number): string => {
  if (growthPercent > 0) return `+${growthPercent}%`;
  return `${growthPercent}%`;
};

const resolvePromptTrendDirection = (growthPercent: number): "up" | "down" | "flat" => {
  if (growthPercent > 0) return "up";
  if (growthPercent < 0) return "down";
  return "flat";
};

const collectInitialBookmarkedIds = (
  model: PromptExplorerScreenData,
  defaultBookmarkedIds?: readonly string[],
): string[] => {
  if (defaultBookmarkedIds) return [...defaultBookmarkedIds];
  const ids = new Set<string>();
  const all = [
    ...(model.relatedPrompts ?? []),
    ...(model.popularPrompts ?? []),
    ...(model.risingPrompts ?? []),
  ];
  for (const item of all) {
    if (item.bookmarked) ids.add(item.id);
  }
  return [...ids];
};

const matchesScope = (item: PromptExplorerItem, region: string, modelId: string): boolean => {
  const regionOk = !region || region === "all" || !item.regionId || item.regionId === region;
  const modelOk = !modelId || modelId === "all" || !item.modelId || item.modelId === modelId;
  return regionOk && modelOk;
};

const filterPromptExplorerItems = (
  items: readonly PromptExplorerItem[],
  region: string,
  modelId: string,
  activeQuery?: string,
): readonly PromptExplorerItem[] => {
  const scoped = items.filter((item) => matchesScope(item, region, modelId));
  const keyword = activeQuery?.trim().toLowerCase() ?? "";
  if (!keyword) return scoped;
  const matched = scoped.filter(
    (item) =>
      item.prompt.toLowerCase().includes(keyword) ||
      (item.category?.toLowerCase().includes(keyword) ?? false) ||
      (item.intent?.toLowerCase().includes(keyword) ?? false),
  );
  return matched.length > 0 ? matched : scoped;
};

const computeMaxPromptVolume = (items: readonly PromptExplorerItem[]): number => {
  let max = 0;
  for (const item of items) {
    if (item.monthlyVolume > max) max = item.monthlyVolume;
  }
  return max > 0 ? max : 1;
};

const usePromptExplorerControlledState = <T,>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

const stripPromptExplorerProps = (
  props: PromptExplorerScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    query: _qr,
    defaultQuery: _dq,
    selectedRegion: _sr,
    defaultSelectedRegion: _dsr,
    selectedModel: _sm,
    defaultSelectedModel: _dsm,
    browseView: _bv,
    defaultBrowseView: _dbv,
    selectedPromptId: _spi,
    defaultSelectedPromptId: _dspi,
    bookmarkedIds: _bi,
    defaultBookmarkedIds: _dbi,
    onQueryChange: _oqc,
    onRegionChange: _orc,
    onModelChange: _omc,
    onBrowseViewChange: _obvc,
    onAnalyzePrompt: _oap,
    onInspectPrompt: _oip,
    onBookmarkPrompt: _obp,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
const firstNonEmpty = (a: string | undefined, b: string | undefined, fallback: string): string =>
  a ?? b ?? fallback;

const usePromptExplorerFilters = <TSource,>(
  props: PromptExplorerScreenProps<TSource>,
  model: PromptExplorerScreenData,
) => {
  const regions = useMemo(() => model.regions ?? [], [model.regions]);
  const models = useMemo(() => model.models ?? [], [model.models]);
  const firstRegion = regions[0]?.id ?? "all";
  const firstModel = models[0]?.id ?? "all";
  const initQuery = firstNonEmpty(props.defaultQuery, model.initialQuery, "");
  const [query, setQuery] = usePromptExplorerControlledState(
    props.query,
    initQuery,
    props.onQueryChange,
  );
  const [activeTopic, setActiveTopic] = useState(() => props.query ?? initQuery);
  const [selectedRegion, setSelectedRegion] = usePromptExplorerControlledState(
    props.selectedRegion,
    firstNonEmpty(props.defaultSelectedRegion, model.defaultRegion, firstRegion),
    props.onRegionChange,
  );
  const [selectedModel, setSelectedModel] = usePromptExplorerControlledState(
    props.selectedModel,
    firstNonEmpty(props.defaultSelectedModel, model.defaultModel, firstModel),
    props.onModelChange,
  );
  const [browseView, setBrowseView] = usePromptExplorerControlledState<PromptExplorerBrowseView>(
    props.browseView,
    props.defaultBrowseView ?? "split",
    props.onBrowseViewChange,
  );
  return {
    regions,
    models,
    query,
    setQuery,
    activeTopic,
    setActiveTopic,
    selectedRegion,
    setSelectedRegion,
    selectedModel,
    setSelectedModel,
    browseView,
    setBrowseView,
  };
};

const usePromptExplorerBookmarks = <TSource,>(
  props: PromptExplorerScreenProps<TSource>,
  model: PromptExplorerScreenData,
) => {
  const [internalBookmarks, setInternalBookmarks] = useState<readonly string[]>(() =>
    collectInitialBookmarkedIds(model, props.defaultBookmarkedIds),
  );
  const bookmarkedList = props.bookmarkedIds ?? internalBookmarks;
  const bookmarkedSet = useMemo(() => new Set<string>(bookmarkedList), [bookmarkedList]);

  const handleToggleBookmark = useCallback(
    (item: PromptExplorerItem) => {
      const nextBookmarked = !bookmarkedSet.has(item.id);
      if (props.bookmarkedIds === undefined) {
        setInternalBookmarks((prev) =>
          nextBookmarked ? [...prev, item.id] : prev.filter((id) => id !== item.id),
        );
      }
      props.onBookmarkPrompt?.(item, nextBookmarked);
    },
    [bookmarkedSet, props],
  );

  return { bookmarkedSet, handleToggleBookmark };
};

const usePromptExplorerActions = <TSource,>(
  props: PromptExplorerScreenProps<TSource>,
  filters: ReturnType<typeof usePromptExplorerFilters<TSource>>,
  setSelectedPromptId: (id: string) => void,
) => {
  const handleAnalyze = useCallback(() => {
    const cleaned = filters.query.trim();
    filters.setActiveTopic(cleaned);
    props.onAnalyzePrompt?.({
      query: cleaned,
      region: filters.selectedRegion,
      model: filters.selectedModel,
    });
  }, [filters, props]);

  const handleFillSearch = useCallback(
    (item: PromptExplorerItem) => {
      filters.setQuery(item.prompt);
      filters.setActiveTopic(item.prompt);
      props.onAnalyzePrompt?.({
        query: item.prompt,
        region: filters.selectedRegion,
        model: filters.selectedModel,
      });
    },
    [filters, props],
  );

  const handleInspect = useCallback(
    (item: PromptExplorerItem) => {
      setSelectedPromptId(item.id);
      props.onInspectPrompt?.(item);
    },
    [props, setSelectedPromptId],
  );

  const handleResetFilters = useCallback(() => {
    filters.setQuery("");
    filters.setActiveTopic("");
    filters.setSelectedRegion(filters.regions[0]?.id ?? "all");
    filters.setSelectedModel(filters.models[0]?.id ?? "all");
  }, [filters]);

  return { handleAnalyze, handleFillSearch, handleInspect, handleResetFilters };
};

const usePromptExplorerLists = (
  model: PromptExplorerScreenData,
  region: string,
  modelId: string,
  activeTopic: string,
) => {
  const relatedItems = useMemo(
    () => filterPromptExplorerItems(model.relatedPrompts ?? [], region, modelId, activeTopic),
    [activeTopic, model.relatedPrompts, modelId, region],
  );
  const popularItems = useMemo(
    () => filterPromptExplorerItems(model.popularPrompts ?? [], region, modelId),
    [model.popularPrompts, modelId, region],
  );
  const risingItems = useMemo(
    () => filterPromptExplorerItems(model.risingPrompts ?? [], region, modelId),
    [model.risingPrompts, modelId, region],
  );
  return { relatedItems, popularItems, risingItems };
};

const usePromptExplorerState = <TSource,>(props: PromptExplorerScreenProps<TSource>) => {
  const adapted = useAdaptedData<PromptExplorerScreenData, TSource>(props);
  const model = useMemo<PromptExplorerScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<PromptExplorerScreenLabels>(
    () => ({ ...DEFAULT_PROMPT_EXPLORER_LABELS, ...props.labels }),
    [props.labels],
  );
  const filters = usePromptExplorerFilters(props, model);
  const [selectedPromptId, setSelectedPromptId] = usePromptExplorerControlledState(
    props.selectedPromptId,
    props.defaultSelectedPromptId ?? "",
  );
  const bookmarks = usePromptExplorerBookmarks(props, model);
  const actions = usePromptExplorerActions(props, filters, setSelectedPromptId);
  const lists = usePromptExplorerLists(
    model,
    filters.selectedRegion,
    filters.selectedModel,
    filters.activeTopic,
  );

  return {
    model,
    labels,
    ...filters,
    selectedPromptId,
    ...bookmarks,
    ...actions,
    ...lists,
    resolvedStatus: resolveDataStatus(props.status, isPromptExplorerDataEmpty(adapted)),
  };
};
interface PromptExplorerFilterSelectProps {
  id: string;
  label: string;
  value: string;
  options: readonly { id: string; label: string }[];
  icon: "region" | "model";
  onChange: (value: string) => void;
}

const PromptExplorerFilterSelect = ({
  id,
  label,
  value,
  options,
  icon,
  onChange,
}: PromptExplorerFilterSelectProps) => {
  if (options.length === 0) return null;
  return (
    <div className="flex items-center gap-1.5">
      <label
        htmlFor={id}
        className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground"
      >
        {icon === "region" ? (
          <Globe className="size-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <Cpu className="size-3.5 shrink-0" aria-hidden="true" />
        )}
        <span>{label}</span>
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={promptExplorerSelectClass}
      >
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

interface PromptExplorerSearchRowProps {
  query: string;
  labels: PromptExplorerScreenLabels;
  onQueryChange: (value: string) => void;
}

const PromptExplorerSearchRow = ({
  query,
  labels,
  onQueryChange,
}: PromptExplorerSearchRowProps) => {
  const inputId = useId();
  return (
    <div className="flex flex-col gap-2 @[560px]:flex-row">
      <div className="relative min-w-0 flex-1">
        <label htmlFor={inputId} className="sr-only">
          {labels.searchInputLabel}
        </label>
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          id={inputId}
          type="search"
          value={query}
          placeholder={labels.searchInputPlaceholder}
          onChange={(event) => onQueryChange(event.target.value)}
          className={promptExplorerInputClass}
        />
      </div>
      <button
        type="submit"
        data-slot="prompt-explorer-analyze"
        className={promptExplorerPrimaryBtnClass}
      >
        <Sparkles className="size-3.5" aria-hidden="true" />
        {labels.analyzeAction}
      </button>
    </div>
  );
};

interface PromptExplorerSearchFormProps {
  query: string;
  regions: readonly PromptExplorerRegionOption[];
  models: readonly PromptExplorerModelOption[];
  selectedRegion: string;
  selectedModel: string;
  labels: PromptExplorerScreenLabels;
  onQueryChange: (value: string) => void;
  onRegionChange: (regionId: string) => void;
  onModelChange: (modelId: string) => void;
  onAnalyze: () => void;
}

const PromptExplorerSearchForm = (props: PromptExplorerSearchFormProps) => {
  const regionId = useId();
  const modelId = useId();
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    props.onAnalyze();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <PromptExplorerSearchRow
        query={props.query}
        labels={props.labels}
        onQueryChange={props.onQueryChange}
      />
      <div className="flex flex-wrap items-center gap-3">
        <PromptExplorerFilterSelect
          id={regionId}
          label={props.labels.regionFilterLabel}
          value={props.selectedRegion}
          options={props.regions}
          icon="region"
          onChange={props.onRegionChange}
        />
        <PromptExplorerFilterSelect
          id={modelId}
          label={props.labels.modelFilterLabel}
          value={props.selectedModel}
          options={props.models}
          icon="model"
          onChange={props.onModelChange}
        />
      </div>
    </form>
  );
};

interface PromptExplorerHeroProps extends PromptExplorerSearchFormProps {
  title?: string;
  subtitle?: string;
  badge?: string;
}

const PromptExplorerHero = ({ title, subtitle, badge, ...formProps }: PromptExplorerHeroProps) => (
  <header data-slot="prompt-explorer-hero" className={promptExplorerHeroClass}>
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-0.5 text-[11px] font-medium text-info">
          <Sparkles className="size-3" aria-hidden="true" />
          {badge ?? formProps.labels.defaultBadge}
        </span>
        <h2 className="m-0 text-xl font-semibold text-foreground">
          {title ?? formProps.labels.defaultTitle}
        </h2>
        <p className="m-0 text-xs text-muted-foreground">
          {subtitle ?? formProps.labels.defaultSubtitle}
        </p>
      </div>
      <PromptExplorerSearchForm {...formProps} />
    </div>
  </header>
);
const PromptExplorerMiniBars = ({ points }: { points: readonly PromptExplorerTrendPoint[] }) => {
  const maxVal = Math.max(1, ...points.map((point) => point.volume));
  return (
    <div aria-hidden="true" className="flex h-6 items-end gap-1">
      {points.map((point, index) => {
        const heightPct = Math.max(18, Math.round((point.volume / maxVal) * 100));
        const isLatest = index === points.length - 1;
        return (
          <span
            key={point.month}
            title={`${point.month}: ${point.volume}`}
            style={{ height: `${heightPct}%` }}
            className={isLatest ? "w-1.5 rounded-t bg-primary" : "w-1.5 rounded-t bg-primary/30"}
          />
        );
      })}
    </div>
  );
};

interface PromptExplorerRelatedRowMetricsProps {
  item: PromptExplorerItem;
  formattedVolume: string;
  bookmarked: boolean;
  labels: PromptExplorerScreenLabels;
  onToggleBookmark: (item: PromptExplorerItem) => void;
}

const PromptExplorerRelatedRowMetrics = ({
  item,
  formattedVolume,
  bookmarked,
  labels,
  onToggleBookmark,
}: PromptExplorerRelatedRowMetricsProps) => {
  const direction = resolvePromptTrendDirection(item.growthPercent);
  return (
    <div className="flex shrink-0 items-center gap-2">
      <div className="flex flex-col items-end">
        <span className="font-mono text-xs font-semibold text-foreground">{formattedVolume}</span>
        <span className="text-[10px] text-muted-foreground">{labels.monthlyVolumeLabel}</span>
      </div>
      <span className={promptExplorerTrendBadgeVariants({ direction })}>
        {direction === "up" && <TrendingUp className="size-3" aria-hidden="true" />}
        {direction === "down" && <TrendingDown className="size-3" aria-hidden="true" />}
        {formatPromptExplorerGrowth(item.growthPercent)}
      </span>
      <button
        type="button"
        aria-pressed={bookmarked}
        aria-label={labels.bookmarkAriaLabel(item.prompt, bookmarked)}
        data-slot="prompt-explorer-bookmark"
        onClick={() => onToggleBookmark(item)}
        className={promptExplorerBookmarkBtnVariants({ bookmarked })}
      >
        <Bookmark
          className="size-3.5"
          fill={bookmarked ? "currentColor" : "none"}
          aria-hidden="true"
        />
      </button>
    </div>
  );
};

interface PromptExplorerRelatedRowBarProps {
  item: PromptExplorerItem;
  maxVolume: number;
  formattedVolume: string;
  labels: PromptExplorerScreenLabels;
  onInspect: (item: PromptExplorerItem) => void;
}

const PromptExplorerRelatedRowBar = ({
  item,
  maxVolume,
  formattedVolume,
  labels,
  onInspect,
}: PromptExplorerRelatedRowBarProps) => {
  const widthPct = Math.max(8, Math.round((item.monthlyVolume / maxVolume) * 100));
  return (
    <div className="flex items-center justify-between gap-3">
      <progress
        value={item.monthlyVolume}
        max={maxVolume}
        aria-label={labels.trendBarLabel(item.prompt, formattedVolume)}
        className="sr-only"
      />
      <div aria-hidden="true" className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-muted">
        <div style={{ width: `${widthPct}%` }} className="h-full rounded-full bg-primary" />
      </div>
      {item.monthlyTrend && item.monthlyTrend.length > 0 && (
        <PromptExplorerMiniBars points={item.monthlyTrend} />
      )}
      <button
        type="button"
        onClick={() => onInspect(item)}
        className={promptExplorerActionBtnClass}
      >
        {labels.inspectPromptAction}
        <ArrowUpRight className="size-3" aria-hidden="true" />
      </button>
    </div>
  );
};

interface PromptExplorerRelatedRowProps {
  item: PromptExplorerItem;
  maxVolume: number;
  selected: boolean;
  bookmarked: boolean;
  labels: PromptExplorerScreenLabels;
  formatValue?: (value: number) => string;
  onInspect: (item: PromptExplorerItem) => void;
  onToggleBookmark: (item: PromptExplorerItem) => void;
}

const PromptExplorerRelatedRow = (props: PromptExplorerRelatedRowProps) => {
  const { item, labels } = props;
  const formattedVolume = formatPromptExplorerNumber(item.monthlyVolume, props.formatValue);
  return (
    <li
      data-slot="prompt-explorer-related-item"
      className={promptExplorerRowVariants({ selected: props.selected })}
    >
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <button
          type="button"
          aria-label={labels.inspectPromptAriaLabel(item.prompt)}
          data-slot="prompt-explorer-inspect-btn"
          onClick={() => props.onInspect(item)}
          className="box-border flex min-w-0 flex-1 cursor-pointer appearance-none flex-col items-start gap-1 border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span className="text-xs font-semibold text-foreground">{item.prompt}</span>
          <span className="flex flex-wrap items-center gap-1.5">
            {item.intent && (
              <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-foreground">
                {item.intent}
              </span>
            )}
            {item.category && (
              <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                {item.category}
              </span>
            )}
          </span>
        </button>
        <PromptExplorerRelatedRowMetrics
          item={item}
          formattedVolume={formattedVolume}
          bookmarked={props.bookmarked}
          labels={labels}
          onToggleBookmark={props.onToggleBookmark}
        />
      </div>
      <PromptExplorerRelatedRowBar
        item={item}
        maxVolume={props.maxVolume}
        formattedVolume={formattedVolume}
        labels={labels}
        onInspect={props.onInspect}
      />
    </li>
  );
};

interface PromptExplorerRelatedSectionProps {
  activeTopic: string;
  items: readonly PromptExplorerItem[];
  selectedPromptId: string;
  bookmarkedSet: ReadonlySet<string>;
  labels: PromptExplorerScreenLabels;
  formatValue?: (value: number) => string;
  onInspectPrompt: (item: PromptExplorerItem) => void;
  onToggleBookmark: (item: PromptExplorerItem) => void;
  onResetFilters: () => void;
}

const PromptExplorerRelatedHeader = ({
  activeTopic,
  count,
  labels,
  formatValue,
}: {
  activeTopic: string;
  count: number;
  labels: PromptExplorerScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <div className="flex flex-wrap items-center gap-2">
      <h2 className="m-0 text-sm font-semibold text-foreground">{labels.relatedHeading}</h2>
      {activeTopic && (
        <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-foreground">
          {labels.relatedActiveTopic(activeTopic)}
        </span>
      )}
    </div>
    <span className="font-mono text-xs text-muted-foreground">
      {labels.relatedCountSummary(formatPromptExplorerNumber(count, formatValue))}
    </span>
  </div>
);

const PromptExplorerRelatedSection = (props: PromptExplorerRelatedSectionProps) => {
  const maxVolume = computeMaxPromptVolume(props.items);
  const { labels } = props;

  return (
    <section data-slot="prompt-explorer-related-section" className={promptExplorerCardClass}>
      <PromptExplorerRelatedHeader
        activeTopic={props.activeTopic}
        count={props.items.length}
        labels={labels}
        formatValue={props.formatValue}
      />
      {props.items.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-4">
          <p className="m-0 text-xs text-muted-foreground">{labels.relatedEmptyHint}</p>
          <button
            type="button"
            onClick={props.onResetFilters}
            className={promptExplorerActionBtnClass}
          >
            {labels.resetFiltersAction}
          </button>
        </div>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
          {props.items.map((item) => (
            <PromptExplorerRelatedRow
              key={item.id}
              item={item}
              maxVolume={maxVolume}
              selected={item.id === props.selectedPromptId}
              bookmarked={props.bookmarkedSet.has(item.id)}
              labels={labels}
              formatValue={props.formatValue}
              onInspect={props.onInspectPrompt}
              onToggleBookmark={props.onToggleBookmark}
            />
          ))}
        </ul>
      )}
    </section>
  );
};
interface PromptExplorerBoardActionsProps {
  item: PromptExplorerItem;
  bookmarked: boolean;
  labels: PromptExplorerScreenLabels;
  onFillSearch: (item: PromptExplorerItem) => void;
  onToggleBookmark: (item: PromptExplorerItem) => void;
}

const PromptExplorerBoardActions = ({
  item,
  bookmarked,
  labels,
  onFillSearch,
  onToggleBookmark,
}: PromptExplorerBoardActionsProps) => (
  <div className="flex shrink-0 items-center gap-1.5">
    <button
      type="button"
      aria-label={labels.fillSearchAriaLabel(item.prompt)}
      data-slot="prompt-explorer-fill-search"
      onClick={() => onFillSearch(item)}
      className={promptExplorerActionBtnClass}
    >
      <CornerDownLeft className="size-3" aria-hidden="true" />
      {labels.fillSearchAction}
    </button>
    <button
      type="button"
      aria-pressed={bookmarked}
      aria-label={labels.bookmarkAriaLabel(item.prompt, bookmarked)}
      data-slot="prompt-explorer-board-bookmark"
      onClick={() => onToggleBookmark(item)}
      className={promptExplorerBookmarkBtnVariants({ bookmarked })}
    >
      <Bookmark
        className="size-3.5"
        fill={bookmarked ? "currentColor" : "none"}
        aria-hidden="true"
      />
    </button>
  </div>
);

interface PromptExplorerBoardRowProps extends PromptExplorerBoardActionsProps {
  rank: number;
  formatValue?: (value: number) => string;
}

const PromptExplorerBoardRow = (props: PromptExplorerBoardRowProps) => {
  const { item } = props;
  const direction = resolvePromptTrendDirection(item.growthPercent);
  return (
    <li
      data-slot="prompt-explorer-board-item"
      className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-border bg-background px-3 py-2.5"
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-md bg-muted font-mono text-[11px] font-semibold text-muted-foreground">
          {props.rank}
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-xs font-medium text-foreground">{item.prompt}</span>
          <span className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
            {item.category && <span>{item.category}</span>}
            <span className="font-mono">
              {formatPromptExplorerNumber(item.monthlyVolume, props.formatValue)}
            </span>
            <span className={promptExplorerTrendBadgeVariants({ direction })}>
              {direction === "up" && <TrendingUp className="size-2.5" aria-hidden="true" />}
              {direction === "down" && <TrendingDown className="size-2.5" aria-hidden="true" />}
              {formatPromptExplorerGrowth(item.growthPercent)}
            </span>
          </span>
        </div>
      </div>
      <PromptExplorerBoardActions
        item={item}
        bookmarked={props.bookmarked}
        labels={props.labels}
        onFillSearch={props.onFillSearch}
        onToggleBookmark={props.onToggleBookmark}
      />
    </li>
  );
};

interface PromptExplorerBoardColumnProps {
  kind: "popular" | "rising";
  title: string;
  subtitle: string;
  items: readonly PromptExplorerItem[];
  bookmarkedSet: ReadonlySet<string>;
  labels: PromptExplorerScreenLabels;
  formatValue?: (value: number) => string;
  onFillSearch: (item: PromptExplorerItem) => void;
  onToggleBookmark: (item: PromptExplorerItem) => void;
}

const PromptExplorerBoardColumn = (props: PromptExplorerBoardColumnProps) => (
  <section data-slot={`prompt-explorer-${props.kind}-column`} className={promptExplorerCardClass}>
    <div className="flex items-start gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
        {props.kind === "popular" ? (
          <Flame className="size-4" aria-hidden="true" />
        ) : (
          <TrendingUp className="size-4" aria-hidden="true" />
        )}
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">{props.title}</h2>
        <p className="m-0 text-[11px] text-muted-foreground">{props.subtitle}</p>
      </div>
    </div>
    {props.items.length === 0 ? (
      <p className="m-0 text-xs text-muted-foreground">{props.labels.listEmptyHint}</p>
    ) : (
      <ol className="m-0 flex list-none flex-col gap-2 p-0">
        {props.items.map((item, index) => (
          <PromptExplorerBoardRow
            key={item.id}
            item={item}
            rank={index + 1}
            bookmarked={props.bookmarkedSet.has(item.id)}
            labels={props.labels}
            formatValue={props.formatValue}
            onFillSearch={props.onFillSearch}
            onToggleBookmark={props.onToggleBookmark}
          />
        ))}
      </ol>
    )}
  </section>
);

interface PromptExplorerViewBarProps {
  browseView: PromptExplorerBrowseView;
  bookmarkedCount: number;
  labels: PromptExplorerScreenLabels;
  formatValue?: (value: number) => string;
  onChangeBrowseView: (view: PromptExplorerBrowseView) => void;
}

const PromptExplorerViewBar = ({
  browseView,
  bookmarkedCount,
  labels,
  formatValue,
  onChangeBrowseView,
}: PromptExplorerViewBarProps) => {
  const tabs: { id: PromptExplorerBrowseView; label: string }[] = [
    { id: "split", label: labels.viewSplitTab },
    { id: "popular", label: labels.viewPopularTab },
    { id: "rising", label: labels.viewRisingTab },
  ];
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div
        role="tablist"
        aria-label={labels.browseTabsLabel}
        className="inline-flex items-center gap-1 rounded-xl border border-border bg-card p-1"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={browseView === tab.id}
            data-slot="prompt-explorer-view-tab"
            onClick={() => onChangeBrowseView(tab.id)}
            className={promptExplorerTabVariants({ active: browseView === tab.id })}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <span className="font-mono text-xs text-muted-foreground">
        {labels.bookmarkedCountSummary(formatPromptExplorerNumber(bookmarkedCount, formatValue))}
      </span>
    </div>
  );
};

interface PromptExplorerBoardsProps {
  browseView: PromptExplorerBrowseView;
  popularPrompts: readonly PromptExplorerItem[];
  risingPrompts: readonly PromptExplorerItem[];
  bookmarkedSet: ReadonlySet<string>;
  labels: PromptExplorerScreenLabels;
  formatValue?: (value: number) => string;
  onChangeBrowseView: (view: PromptExplorerBrowseView) => void;
  onFillSearch: (item: PromptExplorerItem) => void;
  onToggleBookmark: (item: PromptExplorerItem) => void;
}

const PromptExplorerBoards = (props: PromptExplorerBoardsProps) => {
  const showPopular = props.browseView === "split" || props.browseView === "popular";
  const showRising = props.browseView === "split" || props.browseView === "rising";
  const gridClass =
    props.browseView === "split"
      ? "grid grid-cols-1 gap-4 @[860px]:grid-cols-2"
      : "grid grid-cols-1 gap-4";

  return (
    <div data-slot="prompt-explorer-boards" className="flex flex-col gap-3">
      <PromptExplorerViewBar
        browseView={props.browseView}
        bookmarkedCount={props.bookmarkedSet.size}
        labels={props.labels}
        formatValue={props.formatValue}
        onChangeBrowseView={props.onChangeBrowseView}
      />
      <div className={gridClass}>
        {showPopular && (
          <PromptExplorerBoardColumn
            kind="popular"
            title={props.labels.popularHeading}
            subtitle={props.labels.popularSubtitle}
            items={props.popularPrompts}
            bookmarkedSet={props.bookmarkedSet}
            labels={props.labels}
            formatValue={props.formatValue}
            onFillSearch={props.onFillSearch}
            onToggleBookmark={props.onToggleBookmark}
          />
        )}
        {showRising && (
          <PromptExplorerBoardColumn
            kind="rising"
            title={props.labels.risingHeading}
            subtitle={props.labels.risingSubtitle}
            items={props.risingPrompts}
            bookmarkedSet={props.bookmarkedSet}
            labels={props.labels}
            formatValue={props.formatValue}
            onFillSearch={props.onFillSearch}
            onToggleBookmark={props.onToggleBookmark}
          />
        )}
      </div>
    </div>
  );
};
const PromptExplorerMainScroll = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof usePromptExplorerState<TSource>>;
  formatValue?: (value: number) => string;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={promptExplorerScrollClass}
  >
    <PromptExplorerRelatedSection
      activeTopic={state.activeTopic}
      items={state.relatedItems}
      selectedPromptId={state.selectedPromptId}
      bookmarkedSet={state.bookmarkedSet}
      labels={state.labels}
      formatValue={formatValue}
      onInspectPrompt={state.handleInspect}
      onToggleBookmark={state.handleToggleBookmark}
      onResetFilters={state.handleResetFilters}
    />
    <PromptExplorerBoards
      browseView={state.browseView}
      popularPrompts={state.popularItems}
      risingPrompts={state.risingItems}
      bookmarkedSet={state.bookmarkedSet}
      labels={state.labels}
      formatValue={formatValue}
      onChangeBrowseView={state.setBrowseView}
      onFillSearch={state.handleFillSearch}
      onToggleBookmark={state.handleToggleBookmark}
    />
  </div>
);

const PromptExplorerBody = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof usePromptExplorerState<TSource>>;
  formatValue?: (value: number) => string;
}) => (
  <div className="flex min-h-0 flex-1 flex-col">
    <PromptExplorerHero
      title={state.model.title}
      subtitle={state.model.subtitle}
      badge={state.model.badge}
      query={state.query}
      regions={state.regions}
      models={state.models}
      selectedRegion={state.selectedRegion}
      selectedModel={state.selectedModel}
      labels={state.labels}
      onQueryChange={state.setQuery}
      onRegionChange={state.setSelectedRegion}
      onModelChange={state.setSelectedModel}
      onAnalyze={state.handleAnalyze}
    />
    <PromptExplorerMainScroll state={state} formatValue={formatValue} />
  </div>
);

export const PromptExplorerScreen = <TSource = PromptExplorerScreenData,>(
  props: PromptExplorerScreenProps<TSource>,
) => {
  const state = usePromptExplorerState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripPromptExplorerProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="prompt-explorer-screen"
      className={cn(promptExplorerRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-full flex-1 flex-col"
      >
        <PromptExplorerBody state={state} formatValue={props.formatValue} />
      </DataState>
    </div>
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};
