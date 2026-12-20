"use client";

import { cn } from "@matt-ui/utils";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import { RepoMapExtBar, RepoMapHeader } from "./repo-map.chrome.js";
import { defaultFormatRepoNumber, mergeRepoMapLabels } from "./repo-map.labels.js";
import { RepoMapStageRegion, useFolderProps } from "./repo-map.stage.js";
import { useRepoMapState, useRepoView } from "./repo-map.state.js";
import type {
  RepoMapBaseProps,
  RepoMapData,
  RepoMapLabels,
  RepoMapProps,
} from "./repo-map.types.js";
import { repoMapStyles } from "./repo-map.variants.js";

function extractSectionProps<TSource>(props: RepoMapProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _t,
    branch: _b,
    surface: _s,
    palette: _p,
    formatValue: _fv,
    labels: _l,
    selectedAgent: _sa,
    defaultSelectedAgent: _dsa,
    onSelectedAgentChange: _osac,
    onSelectFile: _osf,
    searchable: _sr,
    query: _q,
    defaultQuery: _dq,
    onQueryChange: _oqc,
    filterable: _fl,
    statusFilter: _sf,
    defaultStatusFilter: _dsf,
    onStatusFilterChange: _osfc,
    weightModes: _wm,
    weightMode: _wmo,
    defaultWeightMode: _dwm,
    onWeightModeChange: _owmc,
    depthOptions: _do,
    depth: _d,
    defaultDepth: _dd,
    onDepthChange: _odc,
    drillable: _dr,
    drilledFolder: _df,
    defaultDrilledFolder: _ddf,
    onDrilledFolderChange: _odfc,
    inspectable: _ins,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function useStageSize(ref: React.RefObject<HTMLDivElement | null>): { w: number; h: number } {
  const [size, setSize] = useState({ w: 680, h: 360 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sync = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0)
        setSize({ w: Math.round(rect.width), h: Math.round(rect.height) });
    };
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

interface TopBarsProps {
  props: RepoMapBaseProps;
  st: ReturnType<typeof useRepoMapState>;
  view: ReturnType<typeof useRepoView>;
  status: DataStatus;
  titleId: string;
  labels: RepoMapLabels;
  formatValue: (value: number) => string;
}

function RepoMapTopBars(p: TopBarsProps) {
  const isSuccess = p.status === "success";
  return (
    <>
      <RepoMapHeader
        titleId={p.titleId}
        title={p.props.title ?? p.labels.defaultTitle}
        branch={p.props.branch}
        showMetrics={isSuccess}
        changedCount={p.view.allEnriched.filter((f) => f.changed).length}
        totalCount={p.view.allEnriched.length}
        conflictCount={p.view.allEnriched.filter((f) => f.conflict).length}
        agents={p.view.agents}
        selectedAgentId={p.st.selectedAgentId}
        labels={p.labels}
        formatValue={p.formatValue}
        onToggleAgent={p.st.toggleAgent}
      />
      {isSuccess && (
        <RepoMapExtBar
          searchable={Boolean(p.props.searchable)}
          query={p.st.query}
          onQueryChange={p.st.setQuery}
          filterable={Boolean(p.props.filterable)}
          statusFilter={p.st.statusFilter}
          onStatusFilterChange={p.st.setStatusFilter}
          weightModes={p.props.weightModes}
          weightMode={p.st.weightMode}
          onWeightModeChange={p.st.setWeightMode}
          depthOptions={p.props.depthOptions}
          depth={p.st.depth}
          onDepthChange={(d) => {
            p.st.setDepth(d);
            p.st.setDrilledFolder(null);
          }}
          drilledFolder={p.st.drilledFolder}
          onClearDrill={() => p.st.setDrilledFolder(null)}
          labels={p.labels}
        />
      )}
    </>
  );
}

function RepoMapDataRegion({
  props,
  status,
  labels,
  stageProps,
}: {
  props: RepoMapBaseProps;
  status: DataStatus;
  labels: RepoMapLabels;
  stageProps: React.ComponentProps<typeof RepoMapStageRegion>;
}) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      skeletonRows={5}
      className="min-h-[260px]"
    >
      <RepoMapStageRegion {...stageProps} />
    </DataState>
  );
}

export function RepoMap<TSource = RepoMapData>(props: RepoMapProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.files.length === 0);
  const labels = useMemo(() => mergeRepoMapLabels(props.labels), [props.labels]);
  const formatValue = props.formatValue ?? defaultFormatRepoNumber;
  const titleId = useId();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const size = useStageSize(stageRef);
  const st = useRepoMapState(props);
  const view = useRepoView(data, props, st, size, labels);
  const folderProps = useFolderProps(props, st, view, labels, formatValue);

  return (
    <section
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="repo-map"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      className={cn("font-sans [&_*]:box-border", props.className)}
      {...extractSectionProps(props)}
    >
      <style>{repoMapStyles}</style>
      <RepoMapTopBars
        props={props}
        st={st}
        view={view}
        status={status}
        titleId={titleId}
        labels={labels}
        formatValue={formatValue}
      />
      <RepoMapDataRegion
        props={props}
        status={status}
        labels={labels}
        stageProps={{ ref: stageRef, titleId, st, view, size, folderProps, labels, formatValue }}
      />
    </section>
  );
}
