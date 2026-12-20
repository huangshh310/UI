"use client";

/**
 * AgentTimeSplit：用分段刻度展示智能体的总耗时、各项时长与占比。
 * 数据由使用者提供（data，可经 adapter 转换），支持加载 / 空 / 错误状态、受控高亮与键盘聚焦。
 */
import { cn } from "@matt-ui/utils";
import { Timer } from "lucide-react";
import { useId, useMemo, useState, type ReactNode } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  DEFAULT_AGENT_TIME_SPLIT_LABELS,
  splitDuration,
  splitTime,
  type SplitPart,
} from "./agent-time-split.model.js";
import { SplitDetailItem, SplitHeader, SplitLegend, SplitTicks } from "./agent-time-split.parts.js";
import type {
  AgentTimeSplitBaseProps,
  AgentTimeSplitData,
  AgentTimeSplitLabels,
  AgentTimeSplitProps,
} from "./agent-time-split.types.js";
import { agentTimeSplitVariants, splitMotion } from "./agent-time-split.variants.js";

function nativeDivProps<TSource>(props: AgentTimeSplitProps<TSource>) {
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
    live: _live,
    ticks: _ticks,
    icon: _icon,
    palette: _palette,
    activeId: _activeId,
    defaultActiveId: _defaultActiveId,
    onActiveIdChange: _onActiveIdChange,
    onSliceSelect: _onSliceSelect,
    onAction: _onAction,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useActiveSlice(
  parts: SplitPart[],
  controlledId: string | undefined,
  defaultActiveId: string | undefined,
  onActiveIdChange?: (id: string | undefined) => void,
) {
  const [hover, setHover] = useState<string>();
  const [focus, setFocus] = useState<string | undefined>(defaultActiveId);

  const updateHover = (id?: string) => {
    if (controlledId === undefined) setHover(id);
    onActiveIdChange?.(id ?? (controlledId === undefined ? focus : undefined));
  };
  const updateFocus = (id?: string) => {
    if (controlledId === undefined) setFocus(id);
    onActiveIdChange?.(id);
  };

  const rawId = controlledId !== undefined ? controlledId : (hover ?? focus);
  const active = parts.some((part) => part.id === rawId) ? rawId : undefined;
  return { active, updateHover, updateFocus };
}

interface SplitPanelProps extends ReturnType<typeof splitTime> {
  live: boolean;
  listName: string;
  props: Pick<
    AgentTimeSplitBaseProps,
    "activeId" | "defaultActiveId" | "onActiveIdChange" | "onSliceSelect"
  >;
}

function SplitPanel({ parts, total, size, live, listName, props }: SplitPanelProps) {
  const { active, updateHover, updateFocus } = useActiveSlice(
    parts,
    props.activeId,
    props.defaultActiveId,
    props.onActiveIdChange,
  );
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <bdi
          data-slot="time-split-total"
          className="max-w-full shrink-0 text-lg leading-6 font-medium wrap-anywhere"
        >
          {total}
        </bdi>
        <SplitLegend parts={parts} active={active} />
      </div>
      <SplitTicks parts={parts} active={active} live={live} size={size} />
      <ul
        data-slot="time-split-details"
        className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,80px),1fr))] gap-3 p-0"
        aria-label={listName}
      >
        {parts.map((part) => (
          <SplitDetailItem
            key={part.id}
            part={part}
            active={active}
            onHover={updateHover}
            onFocus={updateFocus}
            onSelect={props.onSliceSelect}
          />
        ))}
      </ul>
    </>
  );
}

const resolveTitleText = (title: ReactNode, fallback: string): string =>
  typeof title === "string" ? title : fallback;

function useSplitState<TSource>(props: AgentTimeSplitProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.length === 0);
  const labels: AgentTimeSplitLabels = useMemo(
    () => ({ ...DEFAULT_AGENT_TIME_SPLIT_LABELS, ...props.labels }),
    [props.labels],
  );
  const format = props.formatValue ?? splitDuration;
  const ticks = props.ticks ?? 60;
  const model = useMemo(
    () => (data && data.length > 0 ? splitTime(data, ticks, format, props.palette) : null),
    [data, ticks, format, props.palette],
  );
  return { status, labels, settled: status === "success" ? model : null };
}

export function AgentTimeSplit<TSource = AgentTimeSplitData>(props: AgentTimeSplitProps<TSource>) {
  const { status, labels, settled } = useSplitState(props);
  const titleId = useId();
  const title = props.title ?? labels.title;

  return (
    <div
      data-slot="agent-time-split"
      data-status={status}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(agentTimeSplitVariants, props.className)}
      {...nativeDivProps(props)}
    >
      <style>{splitMotion}</style>
      <SplitHeader
        titleId={titleId}
        title={title}
        icon={props.icon === undefined ? <Timer /> : props.icon}
        actionLabel={labels.action}
        onAction={props.onAction}
      />
      <div
        data-slot="time-split-panel"
        className="flex flex-col gap-3 rounded-lg bg-card px-[18px] py-6 text-card-foreground tabular-nums shadow-sm ring-1 ring-border @max-[340px]:px-3"
      >
        <DataState
          status={status}
          error={props.error}
          onRetry={props.onRetry}
          loadingState={props.loadingState}
          emptyState={props.emptyState}
          errorState={props.errorState}
          labels={labels}
        >
          {settled && (
            <SplitPanel
              {...settled}
              live={props.live ?? false}
              listName={labels.listLabel(resolveTitleText(title, labels.title), settled.total)}
              props={props}
            />
          )}
        </DataState>
      </div>
    </div>
  );
}
