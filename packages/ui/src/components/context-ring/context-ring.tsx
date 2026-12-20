"use client";

/**
 * ContextRing：上下文窗口用量的微型环形表盘。
 * 数据由使用者通过 data 提供（可经 adapter 转换），支持 loading / empty / error / success 状态、
 * 配速刻度、受控浮层展开与压缩回调。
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
  computeRingMetrics,
  DEFAULT_CONTEXT_RING_LABELS,
  formatPaceHint,
  formatRingTokens,
  resolveTriggerAriaLabel,
  type ContextRingMetrics,
} from "./context-ring.model.js";
import { RingSvg } from "./context-ring.svg.js";
import type {
  ContextRingBaseProps,
  ContextRingData,
  ContextRingLabels,
  ContextRingProps,
} from "./context-ring.types.js";
import {
  CONTEXT_RING_COMPACT_CLASS,
  CONTEXT_RING_POPUP_CLASS,
  CONTEXT_RING_TRIGGER_CLASS,
} from "./context-ring.variants.js";

function nativeSpanProps<TSource>(props: ContextRingProps<TSource>) {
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
    details: _details,
    size: _size,
    warnAt: _warnAt,
    criticalAt: _criticalAt,
    open: _open,
    defaultOpen: _defaultOpen,
    onOpenChange: _onOpenChange,
    onCompact: _onCompact,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    "aria-label": _ariaLabel,
    ...rest
  } = props;
  return rest;
}

function useRingOpenState(
  props: Pick<ContextRingBaseProps, "open" | "defaultOpen" | "onOpenChange">,
) {
  const [innerOpen, setInnerOpen] = useState(props.defaultOpen ?? false);
  const open = props.open !== undefined ? props.open : innerOpen;
  const setOpen = (next: boolean) => {
    if (props.open === undefined) setInnerOpen(next);
    props.onOpenChange?.(next);
  };
  return { open, setOpen };
}

interface RingSuccessBodyProps {
  data: ContextRingData;
  metrics: ContextRingMetrics;
  labels: ContextRingLabels;
  details?: ReactNode;
  onCompact?: (data: ContextRingData) => void;
  onClose: () => void;
}

const RingSuccessBody = ({
  data,
  metrics,
  labels,
  details,
  onCompact,
  onClose,
}: RingSuccessBodyProps) => (
  <div data-slot="context-ring-metrics" className="flex flex-col gap-0.5">
    <div className="flex items-baseline gap-1.5">
      <span className="text-sm font-semibold text-foreground tabular-nums">{metrics.pct}%</span>
      <span className="font-mono text-xs text-muted-foreground tabular-nums">{metrics.usage}</span>
    </div>
    {metrics.paceAt !== undefined && (
      <span className="text-xs leading-snug text-muted-foreground">
        {formatPaceHint(metrics.ratio, metrics.paceAt, labels)}
      </span>
    )}
    {details}
    {onCompact && (
      <button
        type="button"
        data-slot="context-ring-compact"
        className={CONTEXT_RING_COMPACT_CLASS}
        onClick={() => {
          onClose();
          onCompact(data);
        }}
      >
        {labels.compact}
      </button>
    )}
  </div>
);

interface RingDetailPopupProps {
  props: ContextRingBaseProps;
  data: ContextRingData | undefined;
  status: DataStatus;
  metrics: ContextRingMetrics;
  labels: ContextRingLabels;
  onClose: () => void;
}

const RingDetailPopup = ({
  props,
  data,
  status,
  metrics,
  labels,
  onClose,
}: RingDetailPopupProps) => (
  <Popover.Portal>
    <Popover.Positioner
      side="top"
      align="end"
      sideOffset={6}
      className="z-(--ui-z-popover) outline-none"
    >
      <Popover.Popup data-slot="context-ring-popover" className={CONTEXT_RING_POPUP_CLASS}>
        <div className="flex flex-col gap-1.5">
          <span
            data-slot="context-ring-title"
            className="text-xs font-medium text-muted-foreground"
          >
            {props.title ?? labels.title}
          </span>
          <DataState
            status={status}
            error={props.error}
            onRetry={props.onRetry}
            loadingState={props.loadingState}
            emptyState={props.emptyState}
            errorState={props.errorState}
            labels={labels}
            skeletonRows={2}
            className="min-h-14 py-2 text-xs"
          >
            {data && (
              <RingSuccessBody
                data={data}
                metrics={metrics}
                labels={labels}
                details={props.details}
                onCompact={props.onCompact}
                onClose={onClose}
              />
            )}
          </DataState>
        </div>
      </Popover.Popup>
    </Popover.Positioner>
  </Popover.Portal>
);

function useContextRingModel<TSource>(props: ContextRingProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, data === undefined);
  const labels = useMemo(
    () => ({ ...DEFAULT_CONTEXT_RING_LABELS, ...props.labels }),
    [props.labels],
  );
  const format = props.formatValue ?? formatRingTokens;
  const metrics = useMemo(
    () => computeRingMetrics(data, format, props.warnAt ?? 0.75, props.criticalAt ?? 0.9),
    [data, format, props.warnAt, props.criticalAt],
  );
  const { open, setOpen } = useRingOpenState(props);
  const triggerAria = props["aria-label"] ?? resolveTriggerAriaLabel(status, metrics, labels);
  return { data, status, labels, metrics, open, setOpen, triggerAria };
}

export function ContextRing<TSource = ContextRingData>(props: ContextRingProps<TSource>) {
  const m = useContextRingModel(props);

  return (
    <span
      {...nativeSpanProps(props)}
      data-slot="context-ring"
      data-status={m.status}
      aria-busy={m.status === "loading" || undefined}
      className={cn("inline-flex shrink-0 align-middle", props.className)}
    >
      <Popover.Root open={m.open} onOpenChange={m.setOpen}>
        <Popover.Trigger
          data-slot="context-ring-trigger"
          aria-label={m.triggerAria}
          openOnHover
          delay={150}
          closeDelay={100}
          className={CONTEXT_RING_TRIGGER_CLASS}
        >
          <RingSvg
            ratio={m.metrics.ratio}
            size={props.size ?? 16}
            status={m.status}
            tone={m.metrics.tone}
            paceAt={m.metrics.paceAt}
          />
        </Popover.Trigger>
        <RingDetailPopup
          props={props}
          data={m.data}
          status={m.status}
          metrics={m.metrics}
          labels={m.labels}
          onClose={() => m.setOpen(false)}
        />
      </Popover.Root>
    </span>
  );
}
