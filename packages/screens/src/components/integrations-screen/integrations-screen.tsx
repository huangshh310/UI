"use client";

import { cn } from "@matt-ui/utils";
import { useCallback, useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  buildInitialStatusOverrides,
  DEFAULT_INTEGRATIONS_LABELS,
  deriveIntegrationCategories,
  filterIntegrations,
  INTEGRATIONS_ALL_CATEGORY,
  isIntegrationsDataEmpty,
  resolveIntegrationItems,
  stripIntegrationsProps,
  useIntegrationsControlledState,
  type ResolvedIntegrationItem,
} from "./integrations-screen.a-model.js";
import { IntegrationsToolbar } from "./integrations-screen.b-toolbar.js";
import { IntegrationsGrid } from "./integrations-screen.c-card.js";
import type {
  IntegrationAppItem,
  IntegrationConnectionStatus,
  IntegrationsScreenData,
  IntegrationsScreenLabels,
  IntegrationsScreenProps,
} from "./integrations-screen.types.js";
import {
  integrationsRootVariants,
  integrationsScrollClass,
} from "./integrations-screen.variants.js";

const computeNextConnectedIds = (
  items: readonly ResolvedIntegrationItem[],
  targetId: string,
  connected: boolean,
): string[] => {
  const next = new Set(
    items.filter((item) => item.effectiveStatus !== "disconnected").map((item) => item.id),
  );
  if (connected) next.add(targetId);
  else next.delete(targetId);
  return [...next];
};

const useIntegrationsConnectionActions = <TSource,>(
  props: IntegrationsScreenProps<TSource>,
  resolvedItems: readonly ResolvedIntegrationItem[],
  setOverrides: (
    updater: (
      prev: Readonly<Record<string, IntegrationConnectionStatus>>,
    ) => Readonly<Record<string, IntegrationConnectionStatus>>,
  ) => void,
) => {
  const handleConnect = useCallback(
    (item: IntegrationAppItem) => {
      if (props.connectedIds === undefined) {
        setOverrides((prev) =>
          Object.assign(Object.create(null), prev, { [item.id]: "connected" }),
        );
      }
      props.onConnectedIdsChange?.(computeNextConnectedIds(resolvedItems, item.id, true));
      props.onConnect?.(item);
    },
    [props, resolvedItems, setOverrides],
  );
  const handleDisconnect = useCallback(
    (item: IntegrationAppItem) => {
      if (props.connectedIds === undefined) {
        setOverrides((prev) =>
          Object.assign(Object.create(null), prev, { [item.id]: "disconnected" }),
        );
      }
      props.onConnectedIdsChange?.(computeNextConnectedIds(resolvedItems, item.id, false));
      props.onDisconnect?.(item);
    },
    [props, resolvedItems, setOverrides],
  );
  const handleConfigure = useCallback(
    (item: IntegrationAppItem) => {
      props.onConfigure?.(item);
    },
    [props],
  );
  return { handleConnect, handleDisconnect, handleConfigure };
};

const useIntegrationsDerivedLists = (
  model: IntegrationsScreenData,
  labels: IntegrationsScreenLabels,
  connectedIds: readonly string[] | undefined,
  overrides: Readonly<Record<string, IntegrationConnectionStatus>>,
  activeCategory: string,
  searchQuery: string,
) => {
  const allItems = useMemo(() => model.integrations ?? [], [model.integrations]);
  const resolvedItems = useMemo(
    () => resolveIntegrationItems(allItems, connectedIds, overrides),
    [allItems, connectedIds, overrides],
  );
  const visibleItems = useMemo(
    () => filterIntegrations(resolvedItems, activeCategory, searchQuery),
    [resolvedItems, activeCategory, searchQuery],
  );
  const categories = useMemo(
    () => deriveIntegrationCategories(allItems, model.categories, labels.categoryAllLabel),
    [allItems, model.categories, labels.categoryAllLabel],
  );
  const connectedCount = useMemo(
    () => resolvedItems.filter((item) => item.effectiveStatus !== "disconnected").length,
    [resolvedItems],
  );
  return { allItems, resolvedItems, visibleItems, categories, connectedCount };
};

const useIntegrationsState = <TSource,>(props: IntegrationsScreenProps<TSource>) => {
  const adapted = useAdaptedData<IntegrationsScreenData, TSource>(props);
  const model = useMemo<IntegrationsScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<IntegrationsScreenLabels>(
    () => ({ ...DEFAULT_INTEGRATIONS_LABELS, ...props.labels }),
    [props.labels],
  );
  const [overrides, setOverrides] = useState<Readonly<Record<string, IntegrationConnectionStatus>>>(
    () => buildInitialStatusOverrides(model.integrations ?? [], props.defaultConnectedIds),
  );
  const [activeCategory, setActiveCategory] = useIntegrationsControlledState(
    props.activeCategory,
    props.defaultActiveCategory ?? INTEGRATIONS_ALL_CATEGORY,
    props.onCategoryChange,
  );
  const [searchQuery, setSearchQuery] = useIntegrationsControlledState(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchQueryChange,
  );
  const lists = useIntegrationsDerivedLists(
    model,
    labels,
    props.connectedIds,
    overrides,
    activeCategory,
    searchQuery,
  );
  const actions = useIntegrationsConnectionActions(props, lists.resolvedItems, setOverrides);
  return {
    model,
    labels,
    ...lists,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    ...actions,
    resolvedStatus: resolveDataStatus(props.status, isIntegrationsDataEmpty(adapted)),
  };
};

const IntegrationsBody = <TSource,>({
  state,
  props,
}: {
  state: ReturnType<typeof useIntegrationsState<TSource>>;
  props: IntegrationsScreenProps<TSource>;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={integrationsScrollClass}
  >
    <IntegrationsToolbar
      title={state.model.title}
      subtitle={state.model.subtitle}
      connectedCount={state.connectedCount}
      totalCount={state.allItems.length}
      searchQuery={state.searchQuery}
      categories={state.categories}
      activeCategory={state.activeCategory}
      allItems={state.allItems}
      labels={state.labels}
      formatValue={props.formatValue}
      onSearchChange={state.setSearchQuery}
      onCategoryChange={state.setActiveCategory}
    />
    <IntegrationsGrid
      items={state.visibleItems}
      grouped={state.activeCategory === INTEGRATIONS_ALL_CATEGORY && !state.searchQuery.trim()}
      labels={state.labels}
      onConnect={state.handleConnect}
      onConfigure={state.handleConfigure}
      onDisconnect={state.handleDisconnect}
      onOpenDocs={props.onOpenDocs}
      onResetFilters={() => {
        state.setActiveCategory(INTEGRATIONS_ALL_CATEGORY);
        state.setSearchQuery("");
      }}
    />
  </div>
);

export const IntegrationsScreen = <TSource = IntegrationsScreenData,>(
  props: IntegrationsScreenProps<TSource>,
) => {
  const s = useIntegrationsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripIntegrationsProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="integrations-screen"
      className={cn(integrationsRootVariants({ inShell }), !inShell && props.className)}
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
        <IntegrationsBody state={s} props={props} />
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
