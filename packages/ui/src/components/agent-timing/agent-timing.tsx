"use client";

/**
 * AgentTiming：多智能体运行时序图。
 * 数据由使用者提供（data，可经 adapter 转换），支持加载 / 空 / 错误状态、受控选中与键盘导航。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, type ReactNode } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { TimingDetail, TimingHeader, TimingNames } from "./agent-timing.details.js";
import {
  DEFAULT_AGENT_TIMING_LABELS,
  timingClock,
  timingPlan,
  timingRowHeight,
  type TimingItem,
  type TimingPlan,
} from "./agent-timing.model.js";
import { signalColor, timingLevel, TimingAxis, TimingSignals } from "./agent-timing.signal.js";
import { useTimingNavigation, useTimingWidth } from "./agent-timing.state.js";
import type {
  AgentTimingData,
  AgentTimingEvent,
  AgentTimingLabels,
  AgentTimingProps,
} from "./agent-timing.types.js";
import {
  agentTimingVariants,
  timingInk,
  timingMotion,
  timingStepButton,
} from "./agent-timing.variants.js";

function nativeDivProps<TSource>(props: AgentTimingProps<TSource>) {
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
    now: _now,
    duration: _duration,
    palette: _palette,
    selectedKey: _selectedKey,
    defaultSelectedKey: _defaultSelectedKey,
    onSelectedKeyChange: _onSelectedKeyChange,
    onEventSelect: _onEventSelect,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function timingBox(item: TimingItem, scale: number) {
  const left = item.at * scale;
  if ("target" in item) {
    const start = item.row.baseline;
    const end = item.target.baseline;
    return {
      left: left - 5,
      top: Math.min(start, end) - 4,
      width: 10,
      height: Math.abs(end - start) + 8,
    };
  }
  const h = timingLevel(item);
  return {
    left,
    top: item.row.baseline - h - 3,
    width: Math.max(5, (item.end - item.at) * scale),
    height: h + 3,
  };
}

type TimingControls = ReturnType<typeof useTimingNavigation>;

function TimingHit({
  item,
  scale,
  nav,
  tipId,
}: {
  item: TimingItem;
  scale: number;
  nav: TimingControls;
  tipId: string;
}) {
  const box = timingBox(item, scale);
  const show = "state" in item && box.width >= 40;
  const color = "state" in item ? signalColor(item) : item.row.color;
  return (
    <li>
      <button
        type="button"
        aria-label={item.name}
        aria-describedby={nav.selected === item ? tipId : undefined}
        {...nav.bind(item)}
        className={cn(
          timingStepButton,
          nav.selected && nav.selected !== item && "text-muted-foreground",
        )}
        style={{ ...box, color }}
      >
        {show && (
          <span
            style={{
              color:
                nav.selected && nav.selected !== item
                  ? "var(--ui-muted-foreground,var(--muted-foreground))"
                  : timingInk,
            }}
            className="absolute inset-x-1.5 top-1.5 block truncate"
          >
            {item.label}
          </span>
        )}
      </button>
    </li>
  );
}

interface TimingPlotProps {
  plan: TimingPlan;
  listLabel: string;
  labels: AgentTimingLabels;
  format: (seconds: number) => string;
  selectedKey?: string;
  defaultSelectedKey?: string;
  onSelectedKeyChange?: (key: string | undefined) => void;
  onEventSelect?: (event: AgentTimingEvent) => void;
}

function TimingPlot({
  plan,
  listLabel,
  labels,
  format,
  selectedKey,
  defaultSelectedKey,
  onSelectedKeyChange,
  onEventSelect,
}: TimingPlotProps) {
  const { ref, width } = useTimingWidth();
  const scale = width / plan.span;
  const nav = useTimingNavigation({
    events: plan.events,
    selectedKey,
    defaultSelectedKey,
    onSelectedKeyChange,
    onEventSelect,
  });
  const tipId = useId();
  return (
    <div
      ref={ref}
      className="relative min-w-0 flex-1"
      data-slot="timing-plot"
      style={{ height: timingRowHeight * plan.rows.length }}
    >
      <TimingAxis plan={plan} width={width} format={format} />
      <TimingSignals plan={plan} scale={scale} selected={nav.selected} />
      <ul className="m-0 list-none p-0" aria-label={listLabel}>
        {plan.events.map((item) => (
          <TimingHit key={item.key} item={item} scale={scale} nav={nav} tipId={tipId} />
        ))}
      </ul>
      {nav.selected && (
        <TimingDetail
          item={nav.selected}
          scale={scale}
          id={tipId}
          rows={plan.rows.length}
          labels={labels}
          format={format}
        />
      )}
    </div>
  );
}

const resolveTitleText = (title: ReactNode, fallback: string): string =>
  typeof title === "string" ? title : fallback;

function useTimingState<TSource>(props: AgentTimingProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.participants.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_TIMING_LABELS, ...props.labels }),
    [props.labels],
  );
  const format = props.formatValue ?? timingClock;
  const plan = useMemo(
    () =>
      data && data.participants.length > 0
        ? timingPlan({
            data,
            now: props.now,
            duration: props.duration,
            palette: props.palette,
            labels,
            format,
          })
        : null,
    [data, props.now, props.duration, props.palette, labels, format],
  );
  const settled = status === "success" ? plan : null;
  const waiting = settled ? settled.rows.some((row) => row.active?.state === "waiting") : false;
  return { status, labels, format, settled, waiting };
}

function TimingBody({
  settled,
  waiting,
  listLabel,
  labels,
  format,
  props,
}: {
  settled: TimingPlan;
  waiting: boolean;
  listLabel: string;
  labels: AgentTimingLabels;
  format: (seconds: number) => string;
  props: Pick<
    AgentTimingProps,
    "selectedKey" | "defaultSelectedKey" | "onSelectedKeyChange" | "onEventSelect"
  >;
}) {
  return (
    <div dir="ltr" className="flex pb-[26px]">
      <div className="w-7 shrink-0 @min-[500px]:w-[var(--ui-atg-gutter,120px)]">
        <TimingNames plan={settled} waiting={waiting} labels={labels} />
      </div>
      <TimingPlot
        plan={settled}
        listLabel={listLabel}
        labels={labels}
        format={format}
        selectedKey={props.selectedKey}
        defaultSelectedKey={props.defaultSelectedKey}
        onSelectedKeyChange={props.onSelectedKeyChange}
        onEventSelect={props.onEventSelect}
      />
    </div>
  );
}

export function AgentTiming<TSource = AgentTimingData>(props: AgentTimingProps<TSource>) {
  const { status, labels, format, settled, waiting } = useTimingState(props);
  const titleId = useId();
  const title = props.title ?? labels.title;

  return (
    <div
      data-slot="agent-timing"
      data-status={status}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(agentTimingVariants, props.className)}
      {...nativeDivProps(props)}
    >
      <style>{timingMotion}</style>
      <TimingHeader
        titleId={titleId}
        title={title}
        plan={settled}
        waiting={waiting}
        labels={labels}
        format={format}
      />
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
          <TimingBody
            settled={settled}
            waiting={waiting}
            listLabel={resolveTitleText(title, labels.title)}
            labels={labels}
            format={format}
            props={props}
          />
        )}
      </DataState>
    </div>
  );
}
