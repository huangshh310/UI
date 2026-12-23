"use client";

import { useCallback, useMemo, useState } from "react";
import { resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  collectInitialBookmarkedIds,
  DEFAULT_PROMPT_EXPLORER_LABELS,
  filterPromptExplorerItems,
  isPromptExplorerDataEmpty,
  usePromptExplorerControlledState,
} from "./prompt-explorer-screen.a-model.js";
import type {
  PromptExplorerBrowseView,
  PromptExplorerItem,
  PromptExplorerScreenData,
  PromptExplorerScreenLabels,
  PromptExplorerScreenProps,
} from "./prompt-explorer-screen.types.js";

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

export const usePromptExplorerState = <TSource,>(props: PromptExplorerScreenProps<TSource>) => {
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
