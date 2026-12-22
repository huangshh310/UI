"use client";

import { cn } from "@matt-ui/utils";
import { useMemo } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  DEFAULT_FOLDERS_OVERVIEW_LABELS,
  filterAndSortOverviewFolders,
  isFoldersOverviewDataEmpty,
  stripFoldersOverviewProps,
  useFoldersOverviewControlledState,
} from "./folders-overview-screen.a-model.js";
import {
  FoldersOverviewControls,
  FoldersOverviewHeader,
} from "./folders-overview-screen.b-toolbar.js";
import { FoldersOverviewCollection } from "./folders-overview-screen.c-folders.js";
import { FoldersOverviewTemplatesSection } from "./folders-overview-screen.d-templates.js";
import type {
  FoldersOverviewScreenData,
  FoldersOverviewScreenLabels,
  FoldersOverviewScreenProps,
} from "./folders-overview-screen.types.js";
import {
  foldersOverviewRootVariants,
  foldersOverviewScrollClass,
} from "./folders-overview-screen.variants.js";

const useFoldersOverviewControls = <TSource,>(props: FoldersOverviewScreenProps<TSource>) => {
  const [activeTab, setActiveTab] = useFoldersOverviewControlledState(
    props.activeTab,
    props.defaultActiveTab ?? "all",
    props.onTabChange,
  );
  const [searchQuery, setSearchQuery] = useFoldersOverviewControlledState(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchQueryChange,
  );
  const [sortBy, setSortBy] = useFoldersOverviewControlledState(
    props.sortBy,
    props.defaultSortBy ?? "updated",
    props.onSortByChange,
  );
  const [viewMode, setViewMode] = useFoldersOverviewControlledState(
    props.viewMode,
    props.defaultViewMode ?? "grid",
    props.onViewModeChange,
  );
  const resetFilters = () => {
    setActiveTab("all");
    setSearchQuery("");
  };
  return {
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    viewMode,
    setViewMode,
    resetFilters,
  };
};

const useFoldersOverviewState = <TSource,>(props: FoldersOverviewScreenProps<TSource>) => {
  const adapted = useAdaptedData<FoldersOverviewScreenData, TSource>(props);
  const model = useMemo<FoldersOverviewScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<FoldersOverviewScreenLabels>(
    () => ({ ...DEFAULT_FOLDERS_OVERVIEW_LABELS, ...props.labels }),
    [props.labels],
  );
  const controls = useFoldersOverviewControls(props);
  const folders = useMemo(() => model.folders ?? [], [model.folders]);
  const visibleFolders = useMemo(
    () =>
      filterAndSortOverviewFolders(
        folders,
        controls.activeTab,
        controls.searchQuery,
        controls.sortBy,
      ),
    [folders, controls.activeTab, controls.searchQuery, controls.sortBy],
  );
  return {
    model,
    labels,
    folders,
    visibleFolders,
    ...controls,
    resolvedStatus: resolveDataStatus(props.status, isFoldersOverviewDataEmpty(adapted)),
  };
};

type FoldersOverviewState<TSource> = ReturnType<typeof useFoldersOverviewState<TSource>>;

const FoldersOverviewBody = <TSource,>(p: {
  state: FoldersOverviewState<TSource>;
  props: FoldersOverviewScreenProps<TSource>;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={foldersOverviewScrollClass}
  >
    <FoldersOverviewHeader
      title={p.state.model.title}
      subtitle={p.state.model.subtitle}
      visibleCount={p.state.visibleFolders.length}
      labels={p.state.labels}
      formatValue={p.props.formatValue}
      onCreateFolder={p.props.onCreateFolder}
    />
    <FoldersOverviewControls
      folders={p.state.folders}
      activeTab={p.state.activeTab}
      searchQuery={p.state.searchQuery}
      sortBy={p.state.sortBy}
      viewMode={p.state.viewMode}
      labels={p.state.labels}
      formatValue={p.props.formatValue}
      onTabChange={p.state.setActiveTab}
      onSearchChange={p.state.setSearchQuery}
      onSortChange={p.state.setSortBy}
      onViewModeChange={p.state.setViewMode}
    />
    <FoldersOverviewCollection
      folders={p.state.visibleFolders}
      viewMode={p.state.viewMode}
      labels={p.state.labels}
      formatValue={p.props.formatValue}
      onSelectFolder={p.props.onSelectFolder}
      onResetFilters={p.state.resetFilters}
    />
    <FoldersOverviewTemplatesSection
      templates={p.state.model.templates ?? []}
      labels={p.state.labels}
      formatValue={p.props.formatValue}
      onUseTemplate={p.props.onUseTemplate}
    />
  </div>
);

export const FoldersOverviewScreen = <TSource = FoldersOverviewScreenData,>(
  props: FoldersOverviewScreenProps<TSource>,
) => {
  const s = useFoldersOverviewState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripFoldersOverviewProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="folders-overview-screen"
      className={cn(foldersOverviewRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={s.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={s.labels}
        className="flex min-h-full flex-1 flex-col"
      >
        <FoldersOverviewBody state={s} props={props} />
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
