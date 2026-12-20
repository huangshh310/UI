"use client";

/**
 * AiStackTrace：错误堆栈与源码上下文排查面板。
 * 数据由使用者经 data 提供（可经 adapter 从自有日志或异常结构转换），
 * 支持终端退出码条、可选一键请求修复、源码高亮、框架帧折叠与加载 / 空 / 错误状态。
 */
import { cn } from "@matt-ui/utils";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import {
  DEFAULT_AI_STACK_TRACE_LABELS,
  defaultFormatStackNumber,
  formatRawTrace,
} from "./ai-stack-trace.model.js";
import { CommandHeader, FrameRow, TraceCardHeader } from "./ai-stack-trace.parts.js";
import { FrameworkFramesToggle, StackCauseFooter } from "./ai-stack-trace.snippet.js";
import type {
  AiStackFrame,
  AiStackTraceBaseProps,
  AiStackTraceData,
  AiStackTraceLabels,
  AiStackTraceProps,
} from "./ai-stack-trace.types.js";
import { aiStackTraceContainerVariants } from "./ai-stack-trace.variants.js";

function nativeDivProps<TSource>(props: AiStackTraceProps<TSource>) {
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
    open: _open,
    defaultOpen: _defaultOpen,
    onOpenChange: _onOpenChange,
    frameworkFramesOpen: _fwOpen,
    defaultFrameworkFramesOpen: _defaultFwOpen,
    onFrameworkFramesOpenChange: _onFwOpenChange,
    variant: _variant,
    formatValue: _formatValue,
    labels: _labels,
    onAskFix: _onAskFix,
    onCopy: _onCopy,
    onCopySnippet: _onCopySnippet,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useControlledBoolean(
  value: boolean | undefined,
  defaultValue: boolean,
  onChange?: (next: boolean) => void,
) {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const set = (next: boolean) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [current, set] as const;
}

const useCopyStatus = () => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );
  const trigger = () => {
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setCopied(false);
    }, 1600);
  };
  return { copied, trigger };
};

interface TraceCardProps {
  props: AiStackTraceBaseProps;
  data: AiStackTraceData;
  appFrames: readonly AiStackFrame[];
  fwFrames: readonly AiStackFrame[];
  copied: boolean;
  fwOpen: boolean;
  labels: AiStackTraceLabels;
  formatValue: (value: number) => string;
  onCopyTrace: () => void;
  onToggleFw: () => void;
}

function TraceCard(p: TraceCardProps) {
  const { props, data, appFrames, fwFrames, copied, fwOpen, labels, formatValue } = p;
  const fwCount = data.frameworkFrameCount ?? fwFrames.length;
  const fwGroupLabel =
    data.frameworkGroupLabel ?? fwFrames[0]?.frameworkLabel ?? labels.frameworkDefault;
  const onAskFix = props.onAskFix
    ? () => props.onAskFix?.({ name: data.errorName, message: data.errorMessage })
    : undefined;

  return (
    <div
      data-slot="ai-stack-trace-card"
      className="overflow-hidden rounded-2xl border border-solid border-border/85 bg-card shadow-xs dark:border-white/10"
    >
      <TraceCardHeader
        errorName={data.errorName}
        errorMessage={data.errorMessage}
        copied={copied}
        labels={labels}
        onAskFix={onAskFix}
        onCopy={p.onCopyTrace}
      />
      <div data-slot="ai-stack-trace-frames" className="space-y-2.5 px-4 py-3.5">
        {appFrames.map((frame) => (
          <FrameRow
            key={frame.id}
            frame={frame}
            labels={labels}
            formatValue={formatValue}
            onCopySnippet={props.onCopySnippet}
          />
        ))}
        <FrameworkFramesToggle
          frames={fwFrames}
          count={fwCount}
          groupLabel={fwGroupLabel}
          open={fwOpen}
          labels={labels}
          formatValue={formatValue}
          onToggle={p.onToggleFw}
        />
      </div>
      {data.cause ? <StackCauseFooter cause={data.cause} labels={labels} /> : null}
    </div>
  );
}

interface TraceContentProps {
  props: AiStackTraceBaseProps;
  data: AiStackTraceData;
  labels: AiStackTraceLabels;
  formatValue: (value: number) => string;
}

function StackTraceContent({ props, data, labels, formatValue }: TraceContentProps) {
  const [open, setOpen] = useControlledBoolean(
    props.open,
    props.defaultOpen ?? true,
    props.onOpenChange,
  );
  const [fwOpen, setFwOpen] = useControlledBoolean(
    props.frameworkFramesOpen,
    props.defaultFrameworkFramesOpen ?? false,
    props.onFrameworkFramesOpenChange,
  );
  const { copied, trigger } = useCopyStatus();
  const appFrames = useMemo(() => data.frames.filter((frame) => !frame.framework), [data.frames]);
  const fwFrames = useMemo(() => data.frames.filter((frame) => frame.framework), [data.frames]);

  const handleCopyTrace = () => {
    const text = formatRawTrace(data.errorName, data.errorMessage, data.frames, data.cause);
    props.onCopy?.(text);
    navigator.clipboard?.writeText(text).catch(() => undefined);
    trigger();
  };

  return (
    <>
      {data.command ? (
        <CommandHeader
          command={data.command}
          open={open}
          labels={labels}
          formatValue={formatValue}
          onToggle={() => setOpen(!open)}
        />
      ) : null}
      {open ? (
        <TraceCard
          props={props}
          data={data}
          appFrames={appFrames}
          fwFrames={fwFrames}
          copied={copied}
          fwOpen={fwOpen}
          labels={labels}
          formatValue={formatValue}
          onCopyTrace={handleCopyTrace}
          onToggleFw={() => setFwOpen(!fwOpen)}
        />
      ) : null}
    </>
  );
}

export function AiStackTrace<TSource = AiStackTraceData>(props: AiStackTraceProps<TSource>) {
  const data = useAdaptedData(props);
  const status: DataStatus = resolveDataStatus(props.status, data === undefined);
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_STACK_TRACE_LABELS, ...props.labels }),
    [props.labels],
  );
  const variant = props.variant ?? "card";
  const formatValue = props.formatValue ?? defaultFormatStackNumber;

  return (
    <div
      data-slot="ai-stack-trace"
      data-variant={variant}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(aiStackTraceContainerVariants({ variant }), props.className)}
      {...nativeDivProps(props)}
    >
      {props.title ? (
        <div
          data-slot="ai-stack-trace-header"
          className="mb-3 flex items-center justify-between gap-2 text-xs font-semibold text-foreground"
        >
          {props.title}
        </div>
      ) : null}
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        {data ? (
          <StackTraceContent props={props} data={data} labels={labels} formatValue={formatValue} />
        ) : null}
      </DataState>
    </div>
  );
}
