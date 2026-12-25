"use client";

import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import {
  DEFAULT_APP_NAME,
  DEFAULT_INTEGRATION_PICKER_DATA,
  DEFAULT_INTEGRATION_PICKER_LABELS,
  filterIntegrations,
  partitionIntegrationGroups,
} from "./integration-picker.a-defaults.js";
import {
  handleSearchKeyDown,
  IntegrationListPane,
  IntegrationSearchBar,
  useSearchShortcut,
} from "./integration-picker.b-list.js";
import { IntegrationDetailPane, IntegrationFooterBar } from "./integration-picker.c-detail.js";
import type {
  IntegrationItem,
  IntegrationPickerBaseProps,
  IntegrationPickerData,
  IntegrationPickerLabels,
  IntegrationPickerProps,
} from "./integration-picker.types.js";
import { ipRoot, ipSplitBody, ipSurfaceCard } from "./integration-picker.variants.js";

const EMPTY_INTEGRATIONS: readonly IntegrationItem[] = [];

function stripPickerProps<TSource>(props: IntegrationPickerProps<TSource>) {
  const {
    data: _d,
    adapter: _ad,
    status: _st,
    error: _er,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    title: _t,
    selectedId: _si,
    defaultSelected: _ds,
    onSelectChange: _os,
    onToggle: _ot,
    onExplore: _oe,
    onBack: _ob,
    onClose: _oc,
    action: _ac,
    surface: _sf,
    labels: _lb,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function useIntegrationPickerState(
  props: IntegrationPickerBaseProps,
  integrations: readonly IntegrationItem[],
) {
  // 保持会话初始分组归属，切换连接开关时条目不跨组跳动
  const [initialGroups] = useState<ReadonlyMap<string, boolean>>(
    () => new Map(integrations.map((item) => [item.id, Boolean(item.connected)])),
  );
  const [overrides, setOverrides] = useState<ReadonlyMap<string, boolean>>(() => new Map());
  const [query, setQuery] = useState("");
  const [innerId, setInnerId] = useState(() => props.defaultSelected ?? integrations[0]?.id ?? "");

  const isConnected = (item: IntegrationItem) => overrides.get(item.id) ?? Boolean(item.connected);
  const filtered = useMemo(() => filterIntegrations(integrations, query), [integrations, query]);
  const groups = useMemo(
    () => partitionIntegrationGroups(filtered, initialGroups),
    [filtered, initialGroups],
  );
  const rawId = props.selectedId ?? innerId;
  const activeItem =
    groups.flatVisible.find((item) => item.id === rawId) ?? groups.flatVisible[0] ?? null;

  const selectItem = (id: string) => {
    if (props.selectedId === undefined) setInnerId(id);
    props.onSelectChange?.(id);
  };
  const toggleItem = (id: string) => {
    const target = integrations.find((item) => item.id === id);
    if (!target) return;
    const next = !isConnected(target);
    setOverrides((prev) => new Map(prev).set(id, next));
    props.onToggle?.(id, next);
  };
  const connectedCount = integrations.filter(isConnected).length;
  return {
    query,
    setQuery,
    ...groups,
    activeItem,
    isConnected,
    connectedCount,
    selectItem,
    toggleItem,
  };
}

function resolvePickerView<TSource>(
  props: IntegrationPickerProps<TSource>,
  adapted: IntegrationPickerData | undefined,
): { data: IntegrationPickerData | undefined; status: DataStatus } {
  const useDefaults =
    adapted === undefined &&
    props.data === undefined &&
    props.adapter === undefined &&
    props.status === undefined;
  const data = adapted ?? (useDefaults ? DEFAULT_INTEGRATION_PICKER_DATA : undefined);
  const items = data?.integrations ?? EMPTY_INTEGRATIONS;
  return { data, status: resolveDataStatus(props.status, items.length === 0) };
}

interface SettledProps {
  props: IntegrationPickerBaseProps;
  data: IntegrationPickerData;
  labels: IntegrationPickerLabels;
  reducedMotion: boolean;
}

function IntegrationPickerSettled({ props, data, labels, reducedMotion }: SettledProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const state = useIntegrationPickerState(props, data.integrations);
  useSearchShortcut(inputRef);

  return (
    <>
      <div className={ipSurfaceCard}>
        <IntegrationSearchBar
          query={state.query}
          labels={labels}
          inputRef={inputRef}
          onQueryChange={state.setQuery}
          onKeyDown={(event) => handleSearchKeyDown(event, state, props.onBack, props.onClose)}
          onBack={props.onBack}
        />
        <div className={ipSplitBody}>
          <IntegrationListPane
            connectedItems={state.connectedItems}
            availableItems={state.availableItems}
            activeId={state.activeItem?.id ?? null}
            query={state.query}
            labels={labels}
            onSelect={state.selectItem}
          />
          <IntegrationDetailPane
            item={state.activeItem}
            connected={state.activeItem ? state.isConnected(state.activeItem) : false}
            appName={data.appName ?? DEFAULT_APP_NAME}
            appIcon={data.appIcon}
            action={props.action ?? "explore"}
            labels={labels}
            reducedMotion={reducedMotion}
            onToggle={state.toggleItem}
            onExplore={props.onExplore}
          />
        </div>
      </div>
      <IntegrationFooterBar
        connectedCount={state.connectedCount}
        totalCount={data.integrations.length}
        labels={labels}
      />
    </>
  );
}

function StatusCard({
  titleId,
  headingText,
  status,
  props,
  labels,
}: {
  titleId: string;
  headingText: ReactNode;
  status: DataStatus;
  props: IntegrationPickerBaseProps;
  labels: IntegrationPickerLabels;
}) {
  return (
    <div className={cn(ipSurfaceCard, "p-4")}>
      <h2 id={titleId} className="m-0 mb-3 text-sm font-semibold text-foreground">
        {headingText}
      </h2>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
      />
    </div>
  );
}

export function IntegrationPicker<TSource = IntegrationPickerData>(
  props: IntegrationPickerProps<TSource>,
) {
  const { data, status } = resolvePickerView(props, useAdaptedData(props));
  const reducedMotion = Boolean(useReducedMotion());
  const titleId = useId();
  const labels = useMemo(
    () => ({ ...DEFAULT_INTEGRATION_PICKER_LABELS, ...props.labels }),
    [props.labels],
  );
  const headingText = props.title ?? labels.defaultTitle;

  return (
    <section
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="integration-picker"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      className={cn(ipRoot, props.className)}
      {...stripPickerProps(props)}
    >
      {status === "success" && data ? (
        <>
          <h2 id={titleId} className="sr-only">
            {headingText}
          </h2>
          <IntegrationPickerSettled
            props={props}
            data={data}
            labels={labels}
            reducedMotion={reducedMotion}
          />
        </>
      ) : (
        <StatusCard
          titleId={titleId}
          headingText={headingText}
          status={status}
          props={props}
          labels={labels}
        />
      )}
    </section>
  );
}
