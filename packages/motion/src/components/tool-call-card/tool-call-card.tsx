"use client";

/**
 * ToolCallCard：紧凑单行的工具调用状态卡。调用记录由使用者提供（data，可经 adapter 转换），
 * 组件负责实时计时、入参 / 结果展开复制、失败重试回调与加载 / 空 / 错误状态。
 */
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { ChevronDown, Wrench } from "lucide-react";
import { type ReactNode, useEffect, useId, useMemo, useState } from "react";
import { DEFAULT_TOOL_CALL_CARD_LABELS, formatToolCallDuration } from "./tool-call-card.model.js";
import { ErrorBanner, PayloadSection, StatusIndicator } from "./tool-call-card.parts.js";
import type {
  ToolCallCardBaseProps,
  ToolCallCardData,
  ToolCallCardLabels,
  ToolCallCardProps,
  ToolCallCardStatus,
  ToolCallCardSurface,
} from "./tool-call-card.types.js";
import { tccHeaderBtn, tccRoot } from "./tool-call-card.variants.js";

function useLiveElapsed(
  state: ToolCallCardStatus | undefined,
  startedAt?: number,
  duration?: number,
) {
  const [elapsed, setElapsed] = useState(duration ?? 0);
  useEffect(() => {
    if (state !== "running") return;
    const base = startedAt ?? Date.now();
    const tick = window.setInterval(() => setElapsed(Date.now() - base), 200);
    return () => window.clearInterval(tick);
  }, [state, startedAt]);
  return state === "running" ? elapsed : duration;
}

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: ToolCallCardProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    icon: _icon,
    defaultOpen: _defaultOpen,
    open: _open,
    onOpenChange: _onOpenChange,
    openOnError: _openOnError,
    onRetryCall: _onRetryCall,
    maxCodeHeight: _maxCodeHeight,
    surface: _surface,
    formatDuration: _formatDuration,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useOpenState(props: ToolCallCardBaseProps, call: ToolCallCardData | undefined) {
  const [inner, setInner] = useState(
    () => props.defaultOpen ?? ((props.openOnError ?? true) && call?.state === "error"),
  );
  const isOpen = props.open ?? inner;
  const toggle = () => {
    if (props.open === undefined) setInner(!isOpen);
    props.onOpenChange?.(!isOpen);
  };
  return { isOpen, toggle };
}

interface CardView {
  labels: ToolCallCardLabels;
  surface: ToolCallCardSurface;
  maxCodeHeight: number;
}

function CardBodyPanel({
  call,
  bodyId,
  view,
  onRetryCall,
}: {
  call: ToolCallCardData;
  bodyId: string;
  view: CardView;
  onRetryCall?: (call: ToolCallCardData) => void;
}) {
  const classic = view.surface === "classic";
  const payload = (label: string, value: unknown) => (
    <PayloadSection
      label={label}
      payload={value}
      maxCodeHeight={view.maxCodeHeight}
      classic={classic}
      labels={view.labels}
    />
  );
  return (
    <div
      id={bodyId}
      data-slot="tool-call-card-body"
      className="flex flex-col gap-3 border-t border-border/65 px-3 py-3"
    >
      {call.state === "error" && call.failure && (
        <ErrorBanner
          failure={call.failure}
          retryLabel={view.labels.retryCall}
          onRetry={onRetryCall && (() => onRetryCall(call))}
        />
      )}
      {call.args !== undefined &&
        payload(classic ? view.labels.arguments : view.labels.arguments.toUpperCase(), call.args)}
      {call.result !== undefined &&
        payload(classic ? view.labels.result : view.labels.result.toUpperCase(), call.result)}
      {call.result === undefined && call.state === "running" && (
        <p className="m-0 text-xs text-muted-foreground">{view.labels.waiting}</p>
      )}
    </div>
  );
}

interface CardHeaderButtonProps {
  call: ToolCallCardData;
  icon?: ReactNode;
  bodyId: string;
  isOpen: boolean;
  view: CardView;
  durationText: string;
  onToggle: () => void;
}

function CardHeaderButton(props: CardHeaderButtonProps) {
  const { call, view } = props;
  return (
    <button
      type="button"
      data-slot="tool-call-card-trigger"
      aria-expanded={props.isOpen}
      aria-controls={props.bodyId}
      onClick={props.onToggle}
      className={tccHeaderBtn}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2">
        <span
          aria-hidden="true"
          className={cn(
            "inline-flex shrink-0 items-center justify-center text-muted-foreground",
            view.surface === "classic" && "h-6 w-6 rounded-md bg-muted",
          )}
        >
          {props.icon ?? <Wrench size={14} />}
        </span>
        <span className="shrink-0 font-mono text-xs font-semibold text-card-foreground">
          {call.name}
        </span>
        {call.summary && <span className="truncate text-muted-foreground">{call.summary}</span>}
      </span>
      <span className="flex shrink-0 items-center gap-2">
        <StatusIndicator
          durationText={props.durationText}
          status={call.state}
          surface={view.surface}
          labels={view.labels}
        />
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "text-muted-foreground transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
            props.isOpen && "rotate-180",
          )}
          size={13}
        />
      </span>
    </button>
  );
}

function CardContent({
  call,
  view,
  props,
}: {
  call: ToolCallCardData;
  view: CardView;
  props: ToolCallCardBaseProps;
}) {
  const { isOpen, toggle } = useOpenState(props, call);
  const bodyId = useId();
  const ms = useLiveElapsed(call.state, call.startedAt, call.duration);
  const format = props.formatDuration ?? formatToolCallDuration;
  return (
    <>
      <CardHeaderButton
        call={call}
        icon={props.icon}
        bodyId={bodyId}
        isOpen={isOpen}
        view={view}
        durationText={ms === undefined || !Number.isFinite(ms) ? "" : format(ms)}
        onToggle={toggle}
      />
      {isOpen && (
        <CardBodyPanel call={call} bodyId={bodyId} view={view} onRetryCall={props.onRetryCall} />
      )}
    </>
  );
}

export function ToolCallCard<TSource = ToolCallCardData>(props: ToolCallCardProps<TSource>) {
  const call = useAdaptedData(props);
  const status = resolveDataStatus(props.status, call === undefined);
  const labels = useMemo(
    () => ({ ...DEFAULT_TOOL_CALL_CARD_LABELS, ...props.labels }),
    [props.labels],
  );
  const view: CardView = {
    labels,
    surface: props.surface ?? "clean",
    maxCodeHeight: props.maxCodeHeight ?? 220,
  };

  return (
    <div
      {...nativeDivProps(props)}
      data-slot="tool-call-card"
      data-surface={view.surface}
      data-status={status}
      data-state={status === "success" ? call?.state : undefined}
      aria-busy={status === "loading" || undefined}
      className={cn(tccRoot, props.className)}
    >
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={1}
        className="py-4"
      >
        {call && <CardContent call={call} view={view} props={props} />}
      </DataState>
    </div>
  );
}
