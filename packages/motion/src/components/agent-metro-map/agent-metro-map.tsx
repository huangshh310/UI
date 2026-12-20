"use client";

/**
 * AgentMetroMap：多智能体运行地铁线路图。站点与线路由使用者提供（data，可经 adapter 转换），
 * 组件负责渲染线路图、详情卡、审批回调与加载 / 空 / 错误状态；详情选择支持受控与非受控。
 */
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState } from "react";
import { MetroCanvas } from "./agent-metro-map.canvas.js";
import { MetroDetail } from "./agent-metro-map.detail.js";
import {
  DEFAULT_AGENT_METRO_MAP_LABELS,
  lineExtraText,
  metroLineColor,
  normalizeMetro,
  resolveSelection,
  selectionTriggerSelector,
  type NormalizedMetro,
} from "./agent-metro-map.model.js";
import { metroStates } from "./agent-metro-map.variants.js";
import type {
  AgentMetroMapBaseProps,
  AgentMetroMapData,
  AgentMetroMapLabels,
  AgentMetroMapProps,
  MetroLine,
  MetroSelection,
} from "./agent-metro-map.types.js";

type OpenSelection = Exclude<MetroSelection, null>;

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeArticleProps<TSource>(props: AgentMetroMapProps<TSource>) {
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
    selection: _selection,
    defaultSelection: _defaultSelection,
    onSelectionChange: _onSelectionChange,
    onApprove: _onApprove,
    onReject: _onReject,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function activeLineIds(
  opened: OpenSelection | null,
  hoveredLine: string | null,
  metro: NormalizedMetro,
): Set<string> | null {
  if (opened) {
    if ("line" in opened) return new Set([opened.line.id]);
    const list = metro.stationLines.get(opened.station.id) ?? [];
    return new Set(list.map((l) => l.id));
  }
  return hoveredLine ? new Set([hoveredLine]) : null;
}

function useMetroSelection(
  host: HTMLElement | null,
  metro: NormalizedMetro,
  props: Pick<AgentMetroMapBaseProps, "selection" | "defaultSelection" | "onSelectionChange">,
) {
  const [inner, setInner] = useState<MetroSelection>(props.defaultSelection ?? null);
  const controlled = props.selection !== undefined;
  const opened = resolveSelection(controlled ? props.selection : inner, metro);
  const triggerKey = opened ? selectionTriggerSelector(opened) : null;
  const change = (next: MetroSelection) => {
    if (!controlled) setInner(next);
    props.onSelectionChange?.(next);
  };
  const close = () => {
    if (triggerKey) host?.querySelector<HTMLElement>(triggerKey)?.focus();
    change(null);
  };
  return { opened, triggerKey, change, close };
}

function MetroLegend(props: {
  metro: NormalizedMetro;
  labels: AgentMetroMapLabels;
  focusLines: Set<string> | null;
  selectedLineId?: string;
  onHover: (id: string | null) => void;
  onSelect: (line: MetroLine) => void;
}) {
  return (
    <div data-slot="agent-metro-map-legend" className={metroStates.legend}>
      {props.metro.lines.map((line, index) => {
        const dimmed = props.focusLines !== null && !props.focusLines.has(line.id);
        const selected = props.selectedLineId === line.id;
        return (
          <button
            key={line.id}
            type="button"
            aria-expanded={selected}
            data-metro-line={line.id}
            className={cn(metroStates.chip, dimmed && "opacity-35", selected && "ring-2 ring-ring")}
            onMouseEnter={() => props.onHover(line.id)}
            onMouseLeave={() => props.onHover(null)}
            onClick={() => props.onSelect(line)}
          >
            <span
              aria-hidden="true"
              className="h-[3px] w-2.5 rounded-full"
              style={{ backgroundColor: metroLineColor(line, index) }}
            />
            <span>{line.name}</span>
            {line.logo ? (
              <span aria-hidden="true" className="inline-flex shrink-0 [&_svg]:size-3.5">
                {line.logo}
              </span>
            ) : null}
            <span className="sr-only">
              ，{lineExtraText(line, props.metro.stationMap, props.labels)}
            </span>
          </button>
        );
      })}
    </div>
  );
}

interface MetroBoardProps {
  props: AgentMetroMapBaseProps;
  metro: NormalizedMetro;
  labels: AgentMetroMapLabels;
  /** 根节点元素：挂载后才可用，用于定位详情卡与归还焦点 */
  host: HTMLElement | null;
}

function MetroBoard({ props, metro, labels, host }: MetroBoardProps) {
  const [hoveredLine, setHoveredLine] = useState<string | null>(null);
  const sel = useMetroSelection(host, metro, props);
  const focusLines = activeLineIds(sel.opened, hoveredLine, metro);
  const opened = sel.opened;
  return (
    <>
      <MetroLegend
        metro={metro}
        labels={labels}
        focusLines={focusLines}
        selectedLineId={opened && "line" in opened ? opened.line.id : undefined}
        onHover={setHoveredLine}
        onSelect={(line) => sel.change({ line })}
      />
      <MetroCanvas
        metro={metro}
        labels={labels}
        focusLines={focusLines}
        selectedStationId={opened && "station" in opened ? opened.station.id : undefined}
        onSelectStation={(station) => sel.change({ station })}
      />
      {opened && sel.triggerKey ? (
        <MetroDetail
          key={sel.triggerKey}
          selection={opened}
          host={host}
          triggerSelector={sel.triggerKey}
          metro={metro}
          labels={labels}
          onApprove={props.onApprove}
          onReject={props.onReject}
          onClose={sel.close}
        />
      ) : null}
    </>
  );
}

const EMPTY_METRO: AgentMetroMapData = { stations: [], lines: [] };

export function AgentMetroMap<TSource = AgentMetroMapData>(props: AgentMetroMapProps<TSource>) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const titleId = useId();
  const data = useAdaptedData(props) ?? EMPTY_METRO;
  const metro = useMemo(() => normalizeMetro(data.stations, data.lines), [data]);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_METRO_MAP_LABELS, ...props.labels }),
    [props.labels],
  );
  const status = resolveDataStatus(props.status, metro.stations.length === 0);
  return (
    <article
      ref={setHost}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="agent-metro-map"
      data-status={status}
      className={cn(metroStates.shell, props.className)}
      {...nativeArticleProps(props)}
    >
      <h2 id={titleId} data-slot="agent-metro-map-title" className={metroStates.title}>
        {props.title ?? "智能体运行线路图"}
      </h2>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        <MetroBoard props={props} metro={metro} labels={labels} host={host} />
      </DataState>
    </article>
  );
}
