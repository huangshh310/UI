"use client";

/**
 * ConflictRadar：每个智能体一列、每个文件一行的并行编辑雷达。
 * 数据由使用者通过 data 提供（可经 adapter 转换），组件负责渲染矩阵、冲突连线、方案对比与状态视图。
 */
import { cn } from "@matt-ui/utils";
import { useMemo, type CSSProperties } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { ConflictRadarBar } from "./conflict-radar.bar.js";
import { ConflictRadarGrid } from "./conflict-radar.grid.js";
import { RadarLegend } from "./conflict-radar.parts.js";
import { ConflictRadarPick } from "./conflict-radar.pick.js";
import { useConflictRadar } from "./conflict-radar.state.js";
import type { ConflictRadarData, ConflictRadarProps } from "./conflict-radar.types.js";
import { DEFAULT_CONFLICT_RADAR_LABELS } from "./conflict-radar.utils.js";
import { conflictRadarVariants } from "./conflict-radar.variants.js";

const EMPTY_DATA: ConflictRadarData = { agents: [], files: [] };

function nativeSectionProps<TSource>(props: ConflictRadarProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    resolved: _resolved,
    defaultResolved: _defaultResolved,
    onResolvedChange: _onResolvedChange,
    onResolve: _onResolve,
    focusedPath: _focusedPath,
    defaultFocusedPath: _defaultFocusedPath,
    onFocusedPathChange: _onFocusedPathChange,
    merged: _merged,
    onMerge: _onMerge,
    labels: _labels,
    className: _className,
    style: _style,
    ...rest
  } = props;
  return rest;
}

interface RadarBodyProps {
  current: ConflictRadarData;
  radar: ReturnType<typeof useConflictRadar>;
  labels: ReturnType<typeof useMergedLabels>;
}

const useMergedLabels = (labels?: ConflictRadarProps["labels"]) =>
  useMemo(() => ({ ...DEFAULT_CONFLICT_RADAR_LABELS, ...labels }), [labels]);

const RadarBody = ({ current, radar, labels }: RadarBodyProps) => (
  <>
    <ConflictRadarGrid
      agents={current.agents}
      files={current.files}
      picks={radar.picks}
      focusedPath={radar.focusFile?.path ?? null}
      labels={labels}
      onFocus={radar.setFocused}
    />
    <RadarLegend place="foot" labels={labels} />
    {!radar.merged && (
      <ConflictRadarPick
        file={radar.focusFile}
        agents={current.agents}
        picks={radar.picks}
        watching={radar.running || current.agents.length}
        labels={labels}
        onResolve={radar.resolve}
      />
    )}
  </>
);

function useRadarFromProps<TSource>(
  props: ConflictRadarProps<TSource>,
  current: ConflictRadarData,
  settled: boolean,
) {
  return useConflictRadar({
    agents: current.agents,
    files: current.files,
    resolved: props.resolved,
    defaultResolved: props.defaultResolved,
    onResolvedChange: props.onResolvedChange,
    onResolve: props.onResolve,
    focusedPath: props.focusedPath,
    defaultFocusedPath: props.defaultFocusedPath,
    onFocusedPathChange: props.onFocusedPathChange,
    merged: Boolean(props.merged),
    settled,
    onMerge: props.onMerge,
  });
}

export function ConflictRadar<TSource = ConflictRadarData>(props: ConflictRadarProps<TSource>) {
  const adapted = useAdaptedData(props);
  const isEmpty = !adapted || (adapted.agents.length === 0 && adapted.files.length === 0);
  const status = resolveDataStatus(props.status, isEmpty);
  const settled = status === "success";
  const current = adapted ?? EMPTY_DATA;
  const labels = useMergedLabels(props.labels);
  const radar = useRadarFromProps(props, current, settled);

  return (
    <section
      {...nativeSectionProps(props)}
      aria-busy={status === "loading" || undefined}
      data-slot="conflict-radar"
      data-status={status}
      className={cn(conflictRadarVariants(), props.className)}
      style={{ "--cr-n": current.agents.length, ...props.style } as CSSProperties}
    >
      <style>{`@keyframes cr-sheen{from{transform:translateX(-100%)}to{transform:translateX(200%)}}`}</style>
      <ConflictRadarBar
        title={props.title ?? labels.title}
        unresolved={radar.unresolved}
        running={radar.running}
        branches={current.agents.length}
        merged={radar.merged}
        ready={radar.ready}
        settled={settled}
        labels={labels}
        onMerge={radar.merge}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
        className="border-t border-border/60"
      >
        <RadarBody current={current} radar={radar} labels={labels} />
      </DataState>
    </section>
  );
}
