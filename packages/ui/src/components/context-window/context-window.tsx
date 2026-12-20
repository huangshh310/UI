"use client";

/**
 * ContextWindow：上下文窗口占用分布、文件明细移除与对话压缩面板。
 * 数据由使用者通过 data 提供（可经 adapter 转换），支持 loading / empty / error / success 状态。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import { windowTokens } from "./context-window.field.js";
import { WindowHeaderBar, WindowSuccessContent } from "./context-window.parts.js";
import {
  DEFAULT_CONTEXT_WINDOW_LABELS,
  useWindowRows,
  windowUsage,
  type WindowState,
} from "./context-window.state.js";
import type { ContextWindowData, ContextWindowProps } from "./context-window.types.js";
import { windowMotion, windowShell } from "./context-window.variants.js";

function nativeDivProps<TSource>(props: ContextWindowProps<TSource>) {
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
    model: _model,
    modelIcon: _modelIcon,
    expanded: _expanded,
    defaultExpanded: _defaultExpanded,
    onExpandedChange: _onExpandedChange,
    compacting: _compacting,
    onRemoveItem: _onRemoveItem,
    onCompact: _onCompact,
    actionLabel: _actionLabel,
    onAction: _onAction,
    warnAt: _warnAt,
    cells: _cells,
    columns: _columns,
    palette: _palette,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useContextWindowModel<TSource>(props: ContextWindowProps<TSource>) {
  const data = useAdaptedData(props);
  const status: DataStatus = resolveDataStatus(props.status, !data || data.parts.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_CONTEXT_WINDOW_LABELS, ...props.labels }),
    [props.labels],
  );
  const format = props.formatValue ?? windowTokens;
  const rowState = useWindowRows({
    parts: data?.parts ?? [],
    expanded: props.expanded,
    defaultExpanded: props.defaultExpanded,
    onExpandedChange: props.onExpandedChange,
    compacting: props.compacting,
    onRemoveItem: props.onRemoveItem,
    onCompact: props.onCompact,
  });
  const usage = windowUsage(rowState.rows, data?.limit ?? 1, props.warnAt ?? 0.8, format);
  return { data, status, labels, format, view: { ...rowState, ...usage } as WindowState };
}

export function ContextWindow<TSource = ContextWindowData>(props: ContextWindowProps<TSource>) {
  const heading = useId();
  const { data, status, labels, format, view } = useContextWindowModel(props);

  return (
    <div
      {...nativeDivProps(props)}
      data-slot="context-window"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(windowShell, props.className)}
    >
      <style>{windowMotion}</style>
      <fieldset className="m-0 min-w-0 border-0 p-0" aria-labelledby={heading}>
        <div className="px-4 pt-3.5">
          <WindowHeaderBar
            heading={heading}
            title={props.title ?? labels.title}
            model={props.model ?? data?.model}
            modelIcon={props.modelIcon}
          />
        </div>
        <DataState
          status={status}
          error={props.error}
          onRetry={props.onRetry}
          loadingState={props.loadingState}
          emptyState={props.emptyState}
          errorState={props.errorState}
          labels={labels}
          skeletonRows={4}
          className="px-4 py-5"
        >
          {data && (
            <WindowSuccessContent
              props={props}
              data={data}
              state={view}
              format={format}
              labels={labels}
            />
          )}
        </DataState>
      </fieldset>
    </div>
  );
}
