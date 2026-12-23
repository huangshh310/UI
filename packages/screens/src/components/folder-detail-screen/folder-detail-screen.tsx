"use client";

import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  filterAndSortDetailFiles,
  isFolderDetailDataEmpty,
  mergeFolderDetailLabels,
  stripFolderDetailProps,
  useFolderDetailControlledState,
} from "./folder-detail-screen.a-model.js";
import { FolderDetailFilterBar, FolderDetailHeader } from "./folder-detail-screen.b-header.js";
import { FolderDetailGrid } from "./folder-detail-screen.d-grid.js";
import type {
  FolderDetailScreenData,
  FolderDetailScreenProps,
} from "./folder-detail-screen.types.js";
import {
  folderDetailRootVariants,
  folderDetailScrollClass,
} from "./folder-detail-screen.variants.js";

const useFolderDetailState = <TSource,>(props: FolderDetailScreenProps<TSource>) => {
  const adapted = useAdaptedData<FolderDetailScreenData, TSource>(props);
  const model = useMemo<FolderDetailScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo(() => mergeFolderDetailLabels(props.labels), [props.labels]);
  const [searchQuery, setSearchQuery] = useFolderDetailControlledState(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchQueryChange,
  );
  const [kindFilter, setKindFilter] = useFolderDetailControlledState(
    props.kindFilter,
    props.defaultKindFilter ?? "all",
    props.onKindFilterChange,
  );
  const [sortBy, setSortBy] = useFolderDetailControlledState(
    props.sortBy,
    props.defaultSortBy ?? "updated",
    props.onSortByChange,
  );
  const files = useMemo(() => model.files ?? [], [model.files]);
  const visibleFiles = useMemo(
    () => filterAndSortDetailFiles(files, kindFilter, searchQuery, sortBy),
    [files, kindFilter, searchQuery, sortBy],
  );
  const resetFilters = () => {
    setKindFilter("all");
    setSearchQuery("");
  };
  return {
    model,
    labels,
    files,
    visibleFiles,
    searchQuery,
    setSearchQuery,
    kindFilter,
    setKindFilter,
    sortBy,
    setSortBy,
    resetFilters,
    resolvedStatus: resolveDataStatus(props.status, isFolderDetailDataEmpty(adapted)),
  };
};

type FolderDetailState<TSource> = ReturnType<typeof useFolderDetailState<TSource>>;

const FolderDetailBody = <TSource,>(p: {
  state: FolderDetailState<TSource>;
  props: FolderDetailScreenProps<TSource>;
  navAriaLabel: string;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={folderDetailScrollClass}
  >
    <FolderDetailHeader
      folderName={p.state.model.folderName}
      description={p.state.model.description}
      breadcrumbs={p.state.model.breadcrumbs ?? []}
      navAriaLabel={p.navAriaLabel}
      fileCount={p.state.visibleFiles.length}
      labels={p.state.labels}
      formatValue={p.props.formatValue}
      onNavigateBreadcrumb={p.props.onNavigateBreadcrumb}
      onUploadFile={p.props.onUploadFile}
      onCreateFile={p.props.onCreateFile}
    />
    {p.state.files.length > 0 && (
      <FolderDetailFilterBar
        files={p.state.files}
        searchQuery={p.state.searchQuery}
        kindFilter={p.state.kindFilter}
        sortBy={p.state.sortBy}
        labels={p.state.labels}
        formatValue={p.props.formatValue}
        onSearchChange={p.state.setSearchQuery}
        onKindFilterChange={p.state.setKindFilter}
        onSortChange={p.state.setSortBy}
      />
    )}
    <FolderDetailGrid
      totalCount={p.state.files.length}
      visibleFiles={p.state.visibleFiles}
      defaultActions={p.state.model.defaultFileActions}
      labels={p.state.labels}
      onOpenFile={p.props.onOpenFile}
      onFileAction={p.props.onFileAction}
      onUploadFile={p.props.onUploadFile}
      onCreateFile={p.props.onCreateFile}
      onResetFilters={p.state.resetFilters}
    />
  </div>
);

export const FolderDetailScreen = <TSource = FolderDetailScreenData,>(
  props: FolderDetailScreenProps<TSource>,
) => {
  const uid = useId();
  const s = useFolderDetailState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripFolderDetailProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="folder-detail-screen"
      className={cn(folderDetailRootVariants({ inShell }), !inShell && props.className)}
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
        <FolderDetailBody
          state={s}
          props={props}
          navAriaLabel={`${s.labels.breadcrumbNavLabel} (${uid})`}
        />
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
