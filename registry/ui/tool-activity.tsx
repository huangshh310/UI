// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ToolActivity：按天展示 AI Agent 各工具调用频次的点阵活跃度磁贴。
 * 数据由使用者提供（data，可经 adapter 转换），组件负责统计汇总、点阵下钻、选中受控与加载 / 空 / 错误状态。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { ArrowRight, Zap } from "lucide-react";
import { type ComponentProps, type KeyboardEvent, type ReactNode, useMemo, useState } from "react";

export const taRoot =
  "group/ta @container/ta mx-auto w-full max-w-[31.25rem] font-sans text-card-foreground";

export const taFrame = [
  "overflow-hidden rounded-[20px] bg-muted/55 p-1.5 pt-0 ring-1 ring-border/75 shadow-[var(--ui-shadow-sm)]",
  "group-data-[surface=classic]/ta:bg-muted group-data-[surface=classic]/ta:shadow-[var(--ui-shadow-md)] dark:bg-card/85",
].join(" ");

export const taHeader = ["flex items-center justify-between gap-2 px-2.5 py-2.5"].join(" ");

export const taBody = [
  "grid grid-cols-1 gap-4 rounded-[14px] bg-card px-4 py-3.5 shadow-2xs ring-1 ring-border/75 @min-[26rem]/ta:grid-cols-[9rem_minmax(0,1fr)] @min-[26rem]/ta:items-center dark:bg-card/95",
].join(" ");

export const taActionBtn = [
  "m-0 inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-card px-2.5",
  "text-xs font-medium text-card-foreground ring-1 ring-border/85 shadow-2xs transition-colors hover:bg-muted",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/ta:rounded-full",
].join(" ");
export type ToolActivitySurface = "clean" | "classic";

export interface ActivityTool {
  id: string;
  name: string;
  /** 点阵颜色；省略时按行依次取内置色板 */
  color?: string;
}

export interface ActivityDay {
  label: string;
  /** 以工具 id 为键的当日调用次数 */
  counts: Readonly<Record<string, number>>;
}

/** 组件数据模型：工具定义与按天的调用次数，最后一天视为「今日」 */
export interface ToolActivityData {
  tools: readonly ActivityTool[];
  days: readonly ActivityDay[];
}

/** 点阵中被选中的单元格：工具 id 与日期下标 */
export interface ToolActivitySelection {
  toolId: string;
  dayIndex: number;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ToolActivityLabels extends DataStateLabels {
  /** 未传 title 时的默认标题 */
  title: string;
  /** 右上角动作按钮文字 */
  action: string;
  /** 今日徽标 */
  today: string;
  /** 天数与工具数摘要 */
  summary: (dayCount: number, toolCount: number) => string;
  /** 单元格的无障碍名称 */
  cell: (toolName: string, dayLabel: string, count: string, unit: string) => string;
  /** 选中单元格后的读数 */
  picked: (toolName: string, dayLabel: string, count: string, unit: string) => string;
}

export interface ToolActivityBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 计数单位 */
  unit?: string;
  /** 卡片标题；省略时使用 labels.title */
  title?: ReactNode;
  icon?: ReactNode;
  /** 提供时标题栏渲染动作按钮 */
  onAction?: () => void;
  surface?: ToolActivitySurface;
  /** 受控的选中单元格；null 表示未选中 */
  selected?: ToolActivitySelection | null;
  /** 非受控的初始选中单元格 */
  defaultSelected?: ToolActivitySelection | null;
  /** 选中单元格变化时触发（点击、方向键或 Escape 取消） */
  onSelectedChange?: (selection: ToolActivitySelection | null) => void;
  /** 覆盖计数格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ToolActivityLabels>;
}

export type ToolActivityProps<TSource = ToolActivityData> = ToolActivityBaseProps &
  DataSourceProps<ToolActivityData, TSource>;
export const DEFAULT_TOOL_ACTIVITY_LABELS: ToolActivityLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无工具调用记录",
  title: "工具活跃度",
  action: "查看",
  today: "今日",
  summary: (dayCount, toolCount) => `${dayCount} 天 · ${toolCount} 个工具`,
  cell: (toolName, dayLabel, count, unit) => `${toolName}，${dayLabel}，${count} ${unit}`,
  picked: (toolName, dayLabel, count, unit) => `${toolName} · ${dayLabel} · ${count} ${unit}`,
};

/** 默认计数格式：百万以 M、十万以 k 缩写，其余千分位 */
export function formatActivityCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 100_000) return `${Math.round(n / 1_000)}k`;
  return n.toLocaleString("en-US");
}

/** 总调用、今日（最后一天）调用与每个工具的单日峰值 */
export function summarizeActivity(tools: readonly ActivityTool[], days: readonly ActivityDay[]) {
  const toolMax = new Map<string, number>();
  let total = 0;
  let today = 0;
  days.forEach((day, dIdx) => {
    for (const tool of tools) {
      const c = Math.max(0, day.counts[tool.id] ?? 0);
      total += c;
      if (dIdx === days.length - 1) today += c;
      toolMax.set(tool.id, Math.max(toolMax.get(tool.id) ?? 0, c));
    }
  });
  return { total, today, toolMax };
}

/** 把公开的选中值（工具 id + 日期下标）换算为点阵行列；越界时视为未选中 */
function selectionToPosition(
  tools: readonly ActivityTool[],
  days: readonly ActivityDay[],
  selection: ToolActivitySelection | null,
): { r: number; c: number } | null {
  if (!selection) return null;
  const r = tools.findIndex((tool) => tool.id === selection.toolId);
  if (r < 0 || selection.dayIndex < 0 || selection.dayIndex >= days.length) return null;
  return { r, c: selection.dayIndex };
}
/** 渲染所需的文案、格式化与单位 */
interface ActivityView {
  labels: ToolActivityLabels;
  format: (value: number) => string;
  unit: string;
}

const TOOL_COLORS = [
  "var(--ui-trail)",
  "var(--ui-context-user)",
  "var(--ui-context-file)",
  "var(--ui-context-tool)",
  "var(--ui-conflict)",
  "var(--ui-kept)",
  "var(--ui-context-tools)",
  "var(--ui-trail-strong)",
] as const;

function nextCellPosition(
  key: string,
  r: number,
  c: number,
  rows: number,
  cols: number,
): { r: number; c: number } | "escape" | null {
  if (key === "Escape") return "escape";
  if (key === "Home") return { r, c: 0 };
  if (key === "End") return { r, c: cols - 1 };
  if (key === "ArrowRight") return { r, c: Math.min(cols - 1, c + 1) };
  if (key === "ArrowLeft") return { r, c: Math.max(0, c - 1) };
  if (key === "ArrowDown") return { r: Math.min(rows - 1, r + 1), c };
  if (key === "ArrowUp") return { r: Math.max(0, r - 1), c };
  return null;
}

interface DotCellButtonProps {
  r: number;
  c: number;
  toolName: string;
  dayLabel: string;
  count: number;
  max: number;
  color: string;
  view: ActivityView;
  focusable: boolean;
  selected: boolean;
  dimmed: boolean;
  onToggle: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
}

function DotCellButton(props: DotCellButtonProps) {
  const intensity = props.count === 0 ? 0.14 : 0.35 + (props.count / props.max) * 0.65;
  return (
    <button
      type="button"
      data-slot="tool-activity-cell"
      data-ta-cell={`${props.r}-${props.c}`}
      tabIndex={props.focusable ? 0 : -1}
      aria-label={props.view.labels.cell(
        props.toolName,
        props.dayLabel,
        props.view.format(props.count),
        props.view.unit,
      )}
      aria-pressed={props.selected}
      onClick={props.onToggle}
      onKeyDown={props.onKeyDown}
      className="m-0 flex h-3.5 w-full cursor-pointer appearance-none items-center justify-center border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
    >
      <span
        aria-hidden="true"
        style={{
          backgroundColor: props.count > 0 ? props.color : "var(--ui-muted-foreground)",
          opacity: props.dimmed ? 0.2 : intensity,
        }}
        className={cn(
          "h-2 w-2 rounded-full transition-transform",
          props.selected && "scale-125 ring-2 ring-ring",
        )}
      />
    </button>
  );
}

function isCellMatch(a: { r: number; c: number } | null, r: number, c: number): boolean {
  return Boolean(a && a.r === r && a.c === c);
}

function isCellDimmed(a: { r: number; c: number } | null, r: number, c: number): boolean {
  return Boolean(a && a.r !== r && a.c !== c);
}

function DotMatrixRow({
  tool,
  rowIdx,
  days,
  max,
  view,
  focusPos,
  selected,
  onSelect,
  onKey,
}: {
  tool: ActivityTool;
  rowIdx: number;
  days: readonly ActivityDay[];
  max: number;
  view: ActivityView;
  focusPos: { r: number; c: number };
  selected: { r: number; c: number } | null;
  onSelect: (pos: { r: number; c: number } | null) => void;
  onKey: (e: KeyboardEvent<HTMLButtonElement>, r: number, c: number) => void;
}) {
  const color = tool.color ?? TOOL_COLORS[rowIdx % TOOL_COLORS.length] ?? "var(--ui-trail)";
  return (
    <div
      className="grid gap-1"
      style={{ gridTemplateColumns: `repeat(${Math.max(1, days.length)}, minmax(0, 1fr))` }}
    >
      {days.map((day, c) => (
        <DotCellButton
          key={`${tool.id}-${day.label}`}
          c={c}
          color={color}
          count={Math.max(0, day.counts[tool.id] ?? 0)}
          dayLabel={day.label}
          dimmed={isCellDimmed(selected, rowIdx, c)}
          focusable={isCellMatch(focusPos, rowIdx, c)}
          max={max}
          onKeyDown={(e) => onKey(e, rowIdx, c)}
          onToggle={() => onSelect(isCellMatch(selected, rowIdx, c) ? null : { r: rowIdx, c })}
          r={rowIdx}
          selected={isCellMatch(selected, rowIdx, c)}
          toolName={tool.name}
          view={view}
        />
      ))}
    </div>
  );
}

function DotMatrixDayLabels({
  days,
  selectedCol,
}: {
  days: readonly ActivityDay[];
  selectedCol?: number;
}) {
  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-between text-[10.5px] text-muted-foreground tabular-nums"
    >
      {days.map((day, idx) => (
        <span
          key={`${idx}-${day.label}`}
          className={cn(
            selectedCol === idx
              ? "font-semibold text-card-foreground"
              : idx % 4 === 0 || idx === days.length - 1
                ? "opacity-100"
                : "opacity-0",
          )}
        >
          {day.label}
        </span>
      ))}
    </div>
  );
}

interface DotMatrixProps {
  tools: readonly ActivityTool[];
  days: readonly ActivityDay[];
  toolMax: Map<string, number>;
  view: ActivityView;
  selected: { r: number; c: number } | null;
  onSelect: (pos: { r: number; c: number } | null) => void;
}

function DotMatrix({ tools, days, toolMax, view, selected, onSelect }: DotMatrixProps) {
  const focusPos = selected ?? { r: 0, c: Math.max(0, days.length - 1) };
  const handleKey = (e: KeyboardEvent<HTMLButtonElement>, r: number, c: number) => {
    const next = nextCellPosition(e.key, r, c, tools.length, days.length);
    if (!next) return;
    e.preventDefault();
    if (next === "escape") {
      onSelect(null);
      return;
    }
    onSelect(next);
    e.currentTarget
      .closest("[data-ta-grid]")
      ?.querySelector<HTMLButtonElement>(`[data-ta-cell="${next.r}-${next.c}"]`)
      ?.focus();
  };

  return (
    <div data-slot="tool-activity-matrix" data-ta-grid="true" className="flex flex-col gap-2">
      <div className="flex flex-col gap-2">
        {tools.map((tool, r) => (
          <DotMatrixRow
            key={tool.id}
            days={days}
            focusPos={focusPos}
            max={Math.max(1, toolMax.get(tool.id) ?? 1)}
            onKey={handleKey}
            onSelect={onSelect}
            rowIdx={r}
            selected={selected}
            tool={tool}
            view={view}
          />
        ))}
      </div>
      <DotMatrixDayLabels days={days} selectedCol={selected?.c} />
    </div>
  );
}

function ActivityStatsCol(props: {
  today: number;
  total: number;
  dayCount: number;
  toolCount: number;
  view: ActivityView;
  pickedText: string | null;
}) {
  const { labels, format, unit } = props.view;
  return (
    <div
      data-slot="tool-activity-stats"
      className="flex flex-col gap-1 @min-[26rem]/ta:border-r @min-[26rem]/ta:border-border/60 @min-[26rem]/ta:pr-3"
    >
      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-card px-2 py-0.5 text-[10.5px] font-medium shadow-2xs ring-1 ring-border/80">
        <span className="text-muted-foreground">{labels.today}</span>
        <span className="font-semibold text-commit-release tabular-nums">
          {format(props.today)}
        </span>
      </span>
      <p className="m-0 mt-1 text-xl leading-6 font-semibold tracking-tight text-card-foreground tabular-nums">
        {format(props.total)}
        <span className="ml-1 text-xs font-normal text-muted-foreground">{unit}</span>
      </p>
      <p className="m-0 text-xs text-muted-foreground tabular-nums">
        {labels.summary(props.dayCount, props.toolCount)}
      </p>
      <p
        aria-live="polite"
        data-slot="tool-activity-picked"
        className="m-0 mt-1 text-[11px] font-medium text-trail-strong tabular-nums empty:hidden"
      >
        {props.pickedText}
      </p>
    </div>
  );
}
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
