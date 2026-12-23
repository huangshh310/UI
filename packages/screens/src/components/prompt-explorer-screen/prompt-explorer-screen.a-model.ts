import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  PromptExplorerItem,
  PromptExplorerScreenBaseProps,
  PromptExplorerScreenData,
  PromptExplorerScreenLabels,
} from "./prompt-explorer-screen.types.js";

export const DEFAULT_PROMPT_EXPLORER_LABELS: PromptExplorerScreenLabels = {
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

export const isPromptExplorerDataEmpty = (data?: PromptExplorerScreenData): boolean => {
  if (!data) return true;
  const hasRelated = Boolean(data.relatedPrompts && data.relatedPrompts.length > 0);
  const hasPopular = Boolean(data.popularPrompts && data.popularPrompts.length > 0);
  const hasRising = Boolean(data.risingPrompts && data.risingPrompts.length > 0);
  return !hasRelated && !hasPopular && !hasRising && !data.initialQuery;
};

export const formatPromptExplorerNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

export const formatPromptExplorerGrowth = (growthPercent: number): string => {
  if (growthPercent > 0) return `+${growthPercent}%`;
  return `${growthPercent}%`;
};

export const resolvePromptTrendDirection = (growthPercent: number): "up" | "down" | "flat" => {
  if (growthPercent > 0) return "up";
  if (growthPercent < 0) return "down";
  return "flat";
};

export const collectInitialBookmarkedIds = (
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

export const filterPromptExplorerItems = (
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

export const computeMaxPromptVolume = (items: readonly PromptExplorerItem[]): number => {
  let max = 0;
  for (const item of items) {
    if (item.monthlyVolume > max) max = item.monthlyVolume;
  }
  return max > 0 ? max : 1;
};

export const usePromptExplorerControlledState = <T>(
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

export const stripPromptExplorerProps = (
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
