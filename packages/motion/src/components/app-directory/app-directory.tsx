"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { type ComponentProps, useId, useMemo } from "react";
import {
  ALL_APPS_CATEGORY_ID,
  computeCategoryCounts,
  DEFAULT_APP_DIRECTORY_LABELS,
  ESSENTIALS_CATEGORY_ID,
  filterDirectoryApps,
  resolveDiscoverApps,
} from "./app-directory.a-model.js";
import { DirectoryIntroHeader, DirectoryToolbar } from "./app-directory.c-toolbar.js";
import {
  DirectoryAppCard,
  DirectoryCategoryNav,
  DirectoryEmptyMatch,
  DiscoverMoreCard,
} from "./app-directory.d-cards.js";
import { useAppDirectoryState, useDirectoryReducedMotion } from "./app-directory.e-hooks.js";
import type {
  AppDirectoryData,
  AppDirectoryItem,
  AppDirectoryLabels,
  AppDirectoryProps,
  AppDirectorySurface,
} from "./app-directory.types.js";
import {
  directoryCardShellClass,
  directoryLayoutClass,
  directoryRootClass,
} from "./app-directory.variants.js";

const pickSectionAttrs = (
  props: AppDirectoryProps<unknown>,
): Omit<ComponentProps<"section">, "title"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    surface: _sf,
    title: _t,
    subtitle: _sub,
    activeCategory: _ac,
    defaultCategory: _dc,
    onCategoryChange: _occ,
    searchQuery: _sq,
    defaultSearchQuery: _dsq,
    onSearchChange: _osc,
    statusFilter: _sf2,
    defaultStatusFilter: _dsf,
    onStatusFilterChange: _osfc,
    connectedIds: _ci,
    defaultConnectedIds: _dci,
    onConnectChange: _ocnc,
    connectDelayMs: _cdm,
    onLearnMore: _olm,
    label: _la,
    textLabels: _tl,
    className: _cn,
    ...rest
  } = props;
  return rest;
};

type DirectoryState = ReturnType<typeof useAppDirectoryState>;

interface DirectoryStageProps {
  data: AppDirectoryData;
  state: DirectoryState;
  surface: AppDirectorySurface;
  reducedMotion: boolean;
  labels: AppDirectoryLabels;
}

function DirectoryAppGrid({
  filtered,
  extraApps,
  showDiscover,
  state,
  surface,
  reducedMotion,
  labels,
}: {
  filtered: readonly AppDirectoryItem[];
  extraApps: readonly AppDirectoryItem[];
  showDiscover: boolean;
  state: DirectoryState;
  surface: AppDirectorySurface;
  reducedMotion: boolean;
  labels: AppDirectoryLabels;
}) {
  return (
    <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 @min-[560px]/adc:grid-cols-2 @min-[820px]/adc:grid-cols-3">
      {filtered.map((app, index) => (
        <DirectoryAppCard
          key={app.id}
          app={app}
          index={index}
          connected={state.connectedSet.has(app.id)}
          busy={state.busyIds.has(app.id)}
          surface={surface}
          reducedMotion={reducedMotion}
          labels={labels}
          onToggleConnect={() => state.toggleConnect(app)}
        />
      ))}
      {showDiscover ? (
        <DiscoverMoreCard
          extraApps={extraApps}
          surface={surface}
          labels={labels}
          onViewAll={() => state.setCategory(ALL_APPS_CATEGORY_ID)}
        />
      ) : null}
    </ul>
  );
}

function DirectoryMainStage({ data, state, surface, reducedMotion, labels }: DirectoryStageProps) {
  const filtered = useMemo(
    () =>
      filterDirectoryApps(
        data.apps,
        state.connectedSet,
        state.category,
        state.query,
        state.statusFilter,
      ),
    [data.apps, state.category, state.connectedSet, state.query, state.statusFilter],
  );
  const extraApps = useMemo(() => resolveDiscoverApps(data.apps), [data.apps]);
  const showDiscover =
    state.category === ESSENTIALS_CATEGORY_ID &&
    !state.query.trim() &&
    state.statusFilter === "all" &&
    extraApps.length > 0;
  const catLabel =
    data.categories.find((cat) => cat.id === state.category)?.label ?? state.category;
  const heading = state.query.trim() ? labels.searchResultsHeading(state.query.trim()) : catLabel;

  return (
    <div className="min-w-0 flex-1">
      <h3
        aria-live="polite"
        className="m-0 mb-3 flex items-baseline gap-2 text-[13px] leading-5 font-medium text-foreground"
      >
        <span>{heading}</span>
        <span className="text-xs leading-4 font-normal text-muted-foreground tabular-nums">
          {filtered.length}
        </span>
      </h3>
      {filtered.length === 0 ? (
        <DirectoryEmptyMatch surface={surface} labels={labels} onClear={state.clearFilters} />
      ) : (
        <DirectoryAppGrid
          filtered={filtered}
          extraApps={extraApps}
          showDiscover={showDiscover}
          state={state}
          surface={surface}
          reducedMotion={reducedMotion}
          labels={labels}
        />
      )}
    </div>
  );
}

function ClassicWindowBar({
  labels,
  connectedCount,
}: {
  labels: AppDirectoryLabels;
  connectedCount: number;
}) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5 text-sm font-medium text-foreground">
      <span>{labels.windowBarTitle}</span>
      <span
        data-connected-counter=""
        className="text-[13px] font-normal text-muted-foreground tabular-nums"
      >
        {labels.connectedCount(connectedCount)}
      </span>
    </div>
  );
}

interface DirectoryBodyProps extends DirectoryStageProps {
  props: AppDirectoryProps<unknown>;
}

function DirectoryBody({ data, props, state, surface, reducedMotion, labels }: DirectoryBodyProps) {
  const categoryCounts = useMemo(
    () => computeCategoryCounts(data.categories, data.apps),
    [data.apps, data.categories],
  );

  return (
    <>
      {surface === "classic" ? (
        <ClassicWindowBar labels={labels} connectedCount={state.connectedSet.size} />
      ) : null}
      <div className={directoryCardShellClass(surface)}>
        <DirectoryIntroHeader
          title={props.title ?? data.title ?? labels.defaultTitle}
          subtitle={props.subtitle ?? data.subtitle ?? labels.defaultSubtitle}
          learnMoreLabel={data.learnMoreLabel}
          learnMoreHref={data.learnMoreHref}
          connectedCount={state.connectedSet.size}
          surface={surface}
          labels={labels}
          onLearnMore={props.onLearnMore}
        />
        <DirectoryToolbar
          query={state.query}
          statusFilter={state.statusFilter}
          surface={surface}
          labels={labels}
          onQueryChange={state.setQuery}
          onStatusFilterChange={state.setStatusFilter}
        />
        <div className={directoryLayoutClass(surface)}>
          <DirectoryCategoryNav
            categories={data.categories}
            counts={categoryCounts}
            activeCategory={state.category}
            surface={surface}
            labels={labels}
            onSelectCategory={state.setCategory}
          />
          <DirectoryMainStage
            data={data}
            state={state}
            surface={surface}
            reducedMotion={reducedMotion}
            labels={labels}
          />
        </div>
      </div>
    </>
  );
}

export function AppDirectory<TSource = AppDirectoryData>(props: AppDirectoryProps<TSource>) {
  const regionId = useId();
  const adapted = useAdaptedData<AppDirectoryData, TSource>(props);
  const surface = props.surface ?? "clean";
  const reducedMotion = useDirectoryReducedMotion();
  const labels = useMemo(
    () => ({ ...DEFAULT_APP_DIRECTORY_LABELS, ...props.textLabels }),
    [props.textLabels],
  );
  const state = useAppDirectoryState(props, adapted);
  const isEmpty = !adapted || adapted.apps.length === 0;
  const status = resolveDataStatus(props.status, isEmpty);

  return (
    <section
      aria-label={props.label ?? `${labels.regionLabel} ${regionId}`}
      data-slot="app-directory"
      data-surface={surface}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={directoryRootClass(surface, props.className)}
      {...pickSectionAttrs(props as AppDirectoryProps<unknown>)}
    >
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={6}
      >
        {adapted ? (
          <DirectoryBody
            data={adapted}
            props={props as AppDirectoryProps<unknown>}
            state={state}
            surface={surface}
            reducedMotion={reducedMotion}
            labels={labels}
          />
        ) : null}
      </DataState>
    </section>
  );
}
