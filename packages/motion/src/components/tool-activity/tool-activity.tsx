"use client";

/**
 * ToolActivity：按天展示 AI Agent 各工具调用频次的点阵活跃度磁贴。
 * 数据由使用者提供（data，可经 adapter 转换），组件负责统计汇总、点阵下钻、选中受控与加载 / 空 / 错误状态。
 */
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { ArrowRight, Zap } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import {
  DEFAULT_TOOL_ACTIVITY_LABELS,
  formatActivityCount,
  selectionToPosition,
  summarizeActivity,
} from "./tool-activity.model.js";
import { ActivityStatsCol, DotMatrix, type ActivityView } from "./tool-activity.parts.js";
import type {
  ToolActivityBaseProps,
  ToolActivityData,
  ToolActivityProps,
  ToolActivitySelection,
} from "./tool-activity.types.js";
import { taActionBtn, taBody, taFrame, taHeader, taRoot } from "./tool-activity.variants.js";

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: ToolActivityProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    unit: _unit,
    title: _title,
    icon: _icon,
    onAction: _onAction,
    surface: _surface,
    selected: _selected,
    defaultSelected: _defaultSelected,
    onSelectedChange: _onSelectedChange,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useSelection({
  selected,
  defaultSelected,
  onSelectedChange,
}: Pick<ToolActivityBaseProps, "selected" | "defaultSelected" | "onSelectedChange">) {
  const [inner, setInner] = useState<ToolActivitySelection | null>(defaultSelected ?? null);
  const select = (next: ToolActivitySelection | null) => {
    if (selected === undefined) setInner(next);
    onSelectedChange?.(next);
  };
  return { current: selected === undefined ? inner : selected, select };
}

function ActivityHeader({
  title,
  icon,
  view,
  onAction,
}: {
  title: ReactNode;
  icon?: ReactNode;
  view: ActivityView;
  onAction?: () => void;
}) {
  return (
    <div data-slot="tool-activity-header" className={taHeader}>
      <div className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-conflict/15 text-warning"
        >
          {icon ?? <Zap size={13} />}
        </span>
        <span className="truncate text-[13.5px] font-semibold text-card-foreground">{title}</span>
      </div>
      {onAction && (
        <button type="button" onClick={onAction} className={taActionBtn}>
          <span>{view.labels.action}</span>
          <ArrowRight size={12} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function ActivityContent({
  data,
  view,
  props,
}: {
  data: ToolActivityData;
  view: ActivityView;
  props: ToolActivityBaseProps;
}) {
  const { tools, days } = data;
  const { current, select } = useSelection(props);
  const stats = useMemo(() => summarizeActivity(tools, days), [tools, days]);
  const position = selectionToPosition(tools, days, current);
  const tool = position && tools[position.r];
  const day = position && days[position.c];
  const pickedText =
    tool && day
      ? view.labels.picked(tool.name, day.label, view.format(day.counts[tool.id] ?? 0), view.unit)
      : null;
  const onSelect = (pos: { r: number; c: number } | null) => {
    const picked = pos && tools[pos.r];
    select(picked && pos ? { toolId: picked.id, dayIndex: pos.c } : null);
  };

  return (
    <div data-slot="tool-activity-body" className={taBody}>
      <ActivityStatsCol
        dayCount={days.length}
        pickedText={pickedText}
        today={stats.today}
        toolCount={tools.length}
        total={stats.total}
        view={view}
      />
      <DotMatrix
        days={days}
        onSelect={onSelect}
        selected={position}
        toolMax={stats.toolMax}
        tools={tools}
        view={view}
      />
    </div>
  );
}

export function ToolActivity<TSource = ToolActivityData>(props: ToolActivityProps<TSource>) {
  const data = useAdaptedData(props);
  const isEmpty = !data || data.tools.length === 0 || data.days.length === 0;
  const status = resolveDataStatus(props.status, isEmpty);
  const labels = useMemo(
    () => ({ ...DEFAULT_TOOL_ACTIVITY_LABELS, ...props.labels }),
    [props.labels],
  );
  const view: ActivityView = {
    labels,
    format: props.formatValue ?? formatActivityCount,
    unit: props.unit ?? "次调用",
  };

  return (
    <div
      {...nativeDivProps(props)}
      data-slot="tool-activity"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(taRoot, props.className)}
    >
      <div className={taFrame}>
        <ActivityHeader
          icon={props.icon}
          onAction={props.onAction}
          title={props.title ?? labels.title}
          view={view}
        />
        <DataState
          status={status}
          error={props.error}
          onRetry={props.onRetry}
          loadingState={props.loadingState}
          emptyState={props.emptyState}
          errorState={props.errorState}
          labels={labels}
          className="rounded-[14px] bg-card ring-1 ring-border/75"
        >
          {data && <ActivityContent data={data} view={view} props={props} />}
        </DataState>
      </div>
    </div>
  );
}
