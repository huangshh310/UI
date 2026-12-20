"use client";

/**
 * Context：AI 上下文窗口环形微表盘与分段 Token 预算检查器。
 * 数据由使用者通过 data 提供（可经 adapter 转换），支持 loading / empty / error / success 状态。
 */
import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { useMemo, useState, type ReactNode } from "react";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import {
  ContextBreakdownBody,
  ContextBreakdownHeader,
  ContextPillTrigger,
  type ContextView,
} from "./context-parts.js";
import {
  computeContextMetrics,
  DEFAULT_CONTEXT_LABELS,
  formatContextTokens,
} from "./context.model.js";
import type {
  ContextBaseProps,
  ContextData,
  ContextProps,
  ContextSegment,
  ContextSize,
  ContextSurface,
} from "./context.types.js";
import { CONTEXT_POPOVER_SURFACE, contextInlineVariants } from "./context.variants.js";

function nativeDivProps<TSource>(props: ContextProps<TSource>) {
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
    variant: _variant,
    size: _size,
    surface: _surface,
    showCost: _showCost,
    warnAt: _warnAt,
    criticalAt: _criticalAt,
    compacting: _compacting,
    open: _open,
    defaultOpen: _defaultOpen,
    onOpenChange: _onOpenChange,
    focusedSegmentId: _focusedSegmentId,
    defaultFocusedSegmentId: _defaultFocusedSegmentId,
    onFocusedSegmentChange: _onFocusedSegmentChange,
    onSegmentSelect: _onSegmentSelect,
    onCompact: _onCompact,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useContextState(props: ContextBaseProps) {
  const [innerOpen, setInnerOpen] = useState(props.defaultOpen ?? false);
  const [innerFocus, setInnerFocus] = useState<string | null>(
    props.defaultFocusedSegmentId ?? null,
  );
  const open = props.open !== undefined ? props.open : innerOpen;
  const focusedId = props.focusedSegmentId !== undefined ? props.focusedSegmentId : innerFocus;

  const setOpen = (next: boolean) => {
    if (props.open === undefined) setInnerOpen(next);
    props.onOpenChange?.(next);
  };

  const selectSegment = (seg: ContextSegment) => {
    const next = focusedId === seg.id ? null : seg.id;
    if (props.focusedSegmentId === undefined) setInnerFocus(next);
    props.onFocusedSegmentChange?.(next);
    props.onSegmentSelect?.(seg);
  };

  return { open, setOpen, focusedId, selectSegment };
}

function useContextView(props: ContextBaseProps): ContextView {
  const labels = useMemo(() => ({ ...DEFAULT_CONTEXT_LABELS, ...props.labels }), [props.labels]);
  return {
    labels,
    formatValue: props.formatValue ?? formatContextTokens,
    warnAt: props.warnAt ?? 80,
    criticalAt: props.criticalAt ?? 90,
  };
}

interface ContextPanelProps {
  props: ContextBaseProps;
  data: ContextData | undefined;
  status: DataStatus;
  metrics: ReturnType<typeof computeContextMetrics>;
  focusedId: string | null;
  view: ContextView;
  compact: boolean;
  onSelect: (seg: ContextSegment) => void;
}

const ContextPanel = ({
  props,
  data,
  status,
  metrics,
  focusedId,
  view,
  compact,
  onSelect,
}: ContextPanelProps): ReactNode => {
  const settled = status === "success";
  const onCompact = props.onCompact && data ? () => props.onCompact?.(data) : undefined;
  return (
    <div className={cn("flex flex-col gap-3 font-sans", compact ? "p-3" : "p-3.5")}>
      <ContextBreakdownHeader
        title={props.title ?? view.labels.title}
        settled={settled}
        data={data}
        used={metrics.used}
        maxTokens={metrics.safeMax}
        pct={metrics.pct}
        showCost={props.showCost ?? true}
        compacting={Boolean(props.compacting)}
        view={view}
        onCompact={props.onCompact ? (onCompact ?? (() => {})) : undefined}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={view.labels}
        skeletonRows={3}
      >
        <ContextBreakdownBody
          segments={metrics.segments}
          maxTokens={metrics.safeMax}
          remaining={metrics.remaining}
          pct={metrics.pct}
          focusedId={focusedId}
          view={view}
          onSelect={onSelect}
        />
      </DataState>
    </div>
  );
};

const ContextPopoverView = ({
  status,
  metrics,
  size,
  surface,
  view,
  open,
  onOpenChange,
  ariaLabel,
  panel,
}: {
  status: DataStatus;
  metrics: ReturnType<typeof computeContextMetrics>;
  size: ContextSize;
  surface: ContextSurface;
  view: ContextView;
  open: boolean;
  onOpenChange: (next: boolean) => void;
  ariaLabel?: string;
  panel: ReactNode;
}) => (
  <Popover.Root open={open} onOpenChange={onOpenChange}>
    <ContextPillTrigger
      status={status}
      pct={metrics.pct}
      used={metrics.used}
      size={size}
      surface={surface}
      view={view}
      ariaLabel={ariaLabel}
    />
    <Popover.Portal>
      <Popover.Positioner sideOffset={8} align="end" className="z-(--ui-z-popover) outline-none">
        <Popover.Popup data-slot="context-popover" className={CONTEXT_POPOVER_SURFACE}>
          {panel}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>
);

function useContextModel<TSource>(props: ContextProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.segments.length === 0);
  const view = useContextView(props);
  const metrics = useMemo(() => computeContextMetrics(data), [data]);
  const state = useContextState(props);
  return {
    data,
    status,
    view,
    metrics,
    state,
    variant: props.variant ?? "pill",
    size: props.size ?? "md",
    surface: props.surface ?? "default",
  };
}

export function Context<TSource = ContextData>(props: ContextProps<TSource>) {
  const m = useContextModel(props);
  const panel = (
    <ContextPanel
      props={props}
      data={m.data}
      status={m.status}
      metrics={m.metrics}
      focusedId={m.state.focusedId}
      view={m.view}
      compact={m.size === "sm"}
      onSelect={m.state.selectSegment}
    />
  );

  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={m.status === "loading" || undefined}
      data-slot="context"
      data-variant={m.variant}
      data-status={m.status}
      className={cn(
        m.variant === "inline" ? contextInlineVariants({ surface: m.surface }) : "inline-flex",
        props.className,
      )}
    >
      {m.variant === "inline" ? (
        panel
      ) : (
        <ContextPopoverView
          status={m.status}
          metrics={m.metrics}
          size={m.size}
          surface={m.surface}
          view={m.view}
          open={m.state.open}
          onOpenChange={m.state.setOpen}
          ariaLabel={props["aria-label"]}
          panel={panel}
        />
      )}
    </div>
  );
}
