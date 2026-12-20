"use client";

/**
 * CostWaterfall：智能体运行费用与 Token 瀑布分析面板。
 * 数据由使用者通过 data 提供（可经 adapter 转换），支持 loading / empty / error / success 状态。
 */
import { cn } from "@matt-ui/utils";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import { ChartRow, CostAxis } from "./cost-waterfall.chart.js";
import { CostDetails } from "./cost-waterfall.details.js";
import {
  resolveKindLabel,
  resolveRunStatusLabel,
  type WaterfallRow,
} from "./cost-waterfall.model.js";
import { CostHead, CostTotals } from "./cost-waterfall.parts.js";
import { navigate, useCostTree, type CostTreeState } from "./cost-waterfall.state.js";
import type { CostWaterfallData, CostWaterfallProps } from "./cost-waterfall.types.js";
import {
  waterfallFocus,
  waterfallGrid,
  waterfallMotion,
  waterfallShell,
} from "./cost-waterfall.variants.js";

function nativeDivProps<TSource>(props: CostWaterfallProps<TSource>) {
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
    task: _task,
    runStatus: _runStatus,
    mode: _mode,
    defaultMode: _defaultMode,
    onModeChange: _onModeChange,
    collapsed: _collapsed,
    defaultCollapsed: _defaultCollapsed,
    onCollapsedChange: _onCollapsedChange,
    openId: _openId,
    defaultOpenId: _defaultOpenId,
    onOpenChange: _onOpenChange,
    maxHeight: _maxHeight,
    formatValue: _formatValue,
    formatTokens: _formatTokens,
    formatDuration: _formatDuration,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const CostTreeItemBody = ({
  row,
  open,
  view,
}: {
  row: WaterfallRow;
  open: boolean;
  view: CostTreeState;
}) => (
  <>
    <ChartRow
      row={row}
      mode={view.mode}
      model={view.model}
      formatValue={view.formatValue}
      formatTokens={view.formatTokens}
      formatDuration={view.formatDuration}
      labels={view.labels}
      fold={() => view.fold(row)}
    />
    <span className="sr-only">
      {view.labels.rowSummary(
        resolveKindLabel(row.step.kind, view.labels),
        resolveRunStatusLabel(row.step.status, view.labels),
        view.formatValue(row.cost),
        view.formatTokens(row.input + row.output),
      )}
    </span>
    {open && (
      <div data-slot="cost-waterfall-details" className="cursor-auto">
        <CostDetails step={row.step} labels={view.labels} />
      </div>
    )}
  </>
);

function CostTreeItem({
  row,
  index,
  view,
}: {
  row: WaterfallRow;
  index: number;
  view: CostTreeState;
}) {
  const { step, depth, descendants, folded } = row;
  const open = step.id === view.openId;
  return (
    <div
      data-slot="cost-waterfall-row"
      data-step={step.id}
      role="treeitem"
      aria-level={depth}
      aria-expanded={descendants ? !folded : undefined}
      tabIndex={view.activeId === step.id ? 0 : -1}
      onFocus={() => view.setActive(step.id)}
      onKeyDown={(event) => navigate(event, row, index, view)}
      onClick={(event) => {
        if ((event.target as Element).closest('[data-slot="cost-waterfall-details"]')) return;
        event.currentTarget.focus({ preventScroll: true });
        view.show(open ? null : step);
      }}
      className={cn(
        waterfallFocus,
        "cursor-pointer transition-colors duration-(--ui-duration-fast) hover:bg-foreground/[0.035] animate-[matt-cost-row_var(--ui-duration-normal)_ease-out] motion-reduce:animate-none",
        open && "bg-foreground/[0.035]",
      )}
    >
      <CostTreeItemBody row={row} open={open} view={view} />
    </div>
  );
}

const CostTreeGridLines = ({ model }: { model: CostTreeState["model"] }) => (
  <div
    aria-hidden="true"
    className={cn(waterfallGrid, "pointer-events-none absolute inset-0 -z-10 @max-[520px]:block")}
  >
    <div className="relative col-start-2 h-full">
      {model.ticks.map((t) => (
        <span
          key={t}
          className="absolute inset-y-0 w-px bg-border"
          style={{ left: `${((t - model.min) / model.span) * 100}%` }}
        />
      ))}
    </div>
  </div>
);

function CostTree({
  treeLabel,
  maxHeight,
  view,
}: {
  treeLabel: string;
  maxHeight?: number;
  view: CostTreeState;
}) {
  const { model, mode, formatValue, formatTokens, formatDuration, labels, tree } = view;
  return (
    <div className="relative isolate">
      <CostTreeGridLines model={model} />
      <CostAxis
        mode={mode}
        model={model}
        formatValue={formatValue}
        formatTokens={formatTokens}
        formatDuration={formatDuration}
        labels={labels}
      />
      <div
        ref={tree}
        data-slot="cost-waterfall-tree"
        role="tree"
        aria-label={treeLabel}
        style={{ maxHeight }}
        className="overflow-auto"
      >
        {model.rows.map((row, index) => (
          <CostTreeItem key={row.step.id} row={row} index={index} view={view} />
        ))}
      </div>
    </div>
  );
}

function useCostWaterfallView<TSource>(props: CostWaterfallProps<TSource>) {
  const data = useAdaptedData(props);
  const dataStatus: DataStatus = resolveDataStatus(props.status, !data || data.steps.length === 0);
  const view = useCostTree({
    steps: data?.steps ?? [],
    runStatus: props.runStatus ?? data?.runStatus,
    mode: props.mode,
    defaultMode: props.defaultMode,
    onModeChange: props.onModeChange,
    collapsed: props.collapsed,
    defaultCollapsed: props.defaultCollapsed,
    onCollapsedChange: props.onCollapsedChange,
    openId: props.openId,
    defaultOpenId: props.defaultOpenId,
    onOpenChange: props.onOpenChange,
    formatValue: props.formatValue,
    formatTokens: props.formatTokens,
    formatDuration: props.formatDuration,
    labels: props.labels,
  });
  const titleNode = props.title ?? view.labels.title;
  const treeLabel = typeof titleNode === "string" ? titleNode : view.labels.title;
  return { data, dataStatus, view, titleNode, treeLabel };
}

export function CostWaterfall<TSource = CostWaterfallData>(props: CostWaterfallProps<TSource>) {
  const { data, dataStatus, view, titleNode, treeLabel } = useCostWaterfallView(props);

  return (
    <div
      {...nativeDivProps(props)}
      data-slot="cost-waterfall"
      data-status={dataStatus}
      aria-busy={dataStatus === "loading" || undefined}
      className={cn(waterfallShell, props.className)}
    >
      <style>{waterfallMotion}</style>
      <CostHead
        view={view}
        title={titleNode}
        task={props.task ?? data?.task}
        settled={dataStatus === "success"}
      />
      <DataState
        status={dataStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={view.labels}
        skeletonRows={4}
        className="px-4 py-6"
      >
        <CostTotals view={view} />
        <CostTree view={view} treeLabel={treeLabel} maxHeight={props.maxHeight} />
      </DataState>
    </div>
  );
}
