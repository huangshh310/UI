// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { ArrowRight, Zap } from "lucide-react";
import { type ComponentProps, type KeyboardEvent, type ReactNode, useMemo, useState } from "react";

export const taRoot = "group/ta @container/ta w-full font-sans text-card-foreground";

export const taFrame = [
  "overflow-hidden rounded-2xl bg-card ring-1 ring-border shadow-xs",
  "group-data-[surface=classic]/ta:rounded-[18px] group-data-[surface=classic]/ta:bg-muted/80 group-data-[surface=classic]/ta:p-1.5",
].join(" ");

export const taHeader = [
  "flex items-center justify-between gap-2 border-b border-border/70 px-4 py-3",
  "group-data-[surface=classic]/ta:border-b-0 group-data-[surface=classic]/ta:px-2.5 group-data-[surface=classic]/ta:pt-1.5 group-data-[surface=classic]/ta:pb-2.5",
].join(" ");

export const taBody = [
  "grid grid-cols-1 gap-4 px-4 py-3.5 @min-[26rem]/ta:grid-cols-[9.5rem_minmax(0,1fr)] @min-[26rem]/ta:items-center",
  "group-data-[surface=classic]/ta:rounded-xl group-data-[surface=classic]/ta:bg-card group-data-[surface=classic]/ta:ring-1 group-data-[surface=classic]/ta:ring-border/80",
].join(" ");

export const taActionBtn = [
  "m-0 inline-flex shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-card px-2.5 py-1",
  "text-xs font-medium text-card-foreground ring-1 ring-border shadow-2xs transition-colors hover:bg-muted",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/ta:rounded-full",
].join(" ");
export type ToolActivitySurface = "clean" | "classic";

export interface ActivityTool {
  id: string;
  name: string;
  color?: string;
}

export interface ActivityDay {
  label: string;
  counts: Readonly<Record<string, number>>;
}

export interface ToolActivityProps extends Omit<ComponentProps<"div">, "children"> {
  tools: readonly ActivityTool[];
  days: readonly ActivityDay[];
  unit?: string;
  title?: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  surface?: ToolActivitySurface;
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

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 100_000) return `${Math.round(n / 1_000)}k`;
  return n.toLocaleString("en-US");
}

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
  unit: string;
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
      data-ta-cell={`${props.r}-${props.c}`}
      tabIndex={props.focusable ? 0 : -1}
      aria-label={`${props.toolName}，${props.dayLabel}，${props.count} ${props.unit}`}
      aria-pressed={props.selected}
      onClick={props.onToggle}
      onKeyDown={props.onKeyDown}
      className="m-0 flex h-3.5 w-full cursor-pointer appearance-none items-center justify-center border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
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
  unit,
  focusPos,
  selected,
  onSelect,
  onKey,
}: {
  tool: ActivityTool;
  rowIdx: number;
  days: readonly ActivityDay[];
  max: number;
  unit: string;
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
          unit={unit}
        />
      ))}
    </div>
  );
}

function DotMatrixDayLabels({
  days,
  selectedCol,
}: {
  days: ToolActivityProps["days"];
  selectedCol?: number;
}) {
  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-between text-[10.5px] text-muted-foreground tabular-nums"
    >
      {days.map((day, idx) => (
        <span
          key={day.label}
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
  unit: string;
  selected: { r: number; c: number } | null;
  onSelect: (pos: { r: number; c: number } | null) => void;
}

function DotMatrix({ tools, days, toolMax, unit, selected, onSelect }: DotMatrixProps) {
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
    <div data-ta-grid="true" className="flex flex-col gap-2">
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
            unit={unit}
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
  unit: string;
  pickedText: string | null;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="inline-flex w-fit items-center gap-1 rounded-full bg-muted/70 px-2 py-0.5 text-[10.5px] font-medium ring-1 ring-border">
        <span className="text-muted-foreground">今日</span>
        <span className="text-commit-release tabular-nums">{formatCount(props.today)}</span>
      </span>
      <p className="m-0 mt-1 text-xl leading-6 font-semibold tracking-tight text-card-foreground tabular-nums">
        {formatCount(props.total)}
        <span className="ml-1 text-xs font-normal text-muted-foreground">{props.unit}</span>
      </p>
      <p className="m-0 text-xs text-muted-foreground tabular-nums">
        {props.dayCount} 天 · {props.toolCount} 个工具
      </p>
      {props.pickedText && (
        <p
          aria-live="polite"
          className="m-0 mt-1 text-[11px] font-medium text-trail-strong tabular-nums"
        >
          {props.pickedText}
        </p>
      )}
    </div>
  );
}
function summarizeActivity(tools: readonly ActivityTool[], days: readonly ActivityDay[]) {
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

function formatPickedCell(
  tools: readonly ActivityTool[],
  days: readonly ActivityDay[],
  pos: { r: number; c: number } | null,
  unit: string,
): string | null {
  if (!pos) return null;
  const tool = tools[pos.r];
  const day = days[pos.c];
  if (!tool || !day) return null;
  return `${tool.name} · ${day.label} · ${day.counts[tool.id] ?? 0} ${unit}`;
}

function stripActivityProps(raw: ToolActivityProps) {
  const {
    tools: _t,
    days: _d,
    unit: _u,
    title: _ti,
    icon: _i,
    actionLabel: _al,
    onAction: _oa,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function ActivityHeader({
  title,
  icon,
  actionLabel,
  onAction,
}: {
  title?: string;
  icon?: ToolActivityProps["icon"];
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className={taHeader}>
      <div className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-conflict/15 text-warning"
        >
          {icon ?? <Zap size={13} />}
        </span>
        <span className="truncate text-[13.5px] font-semibold text-card-foreground">
          {title ?? "工具活跃度"}
        </span>
      </div>
      {onAction && (
        <button type="button" onClick={onAction} className={taActionBtn}>
          <span>{actionLabel ?? "查看"}</span>
          <ArrowRight size={12} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function ToolActivity(raw: ToolActivityProps) {
  const [selected, setSelected] = useState<{ r: number; c: number } | null>(null);
  const unit = raw.unit ?? "次调用";
  const stats = useMemo(() => summarizeActivity(raw.tools, raw.days), [raw.tools, raw.days]);
  const pickedText = formatPickedCell(raw.tools, raw.days, selected, unit);

  return (
    <div
      {...stripActivityProps(raw)}
      data-slot="tool-activity"
      data-surface={raw.surface ?? "clean"}
      className={cn(taRoot, raw.className)}
    >
      <div className={taFrame}>
        <ActivityHeader
          actionLabel={raw.actionLabel}
          icon={raw.icon}
          onAction={raw.onAction}
          title={raw.title}
        />
        <div className={taBody}>
          <ActivityStatsCol
            dayCount={raw.days.length}
            pickedText={pickedText}
            today={stats.today}
            toolCount={raw.tools.length}
            total={stats.total}
            unit={unit}
          />
          <DotMatrix
            days={raw.days}
            onSelect={setSelected}
            selected={selected}
            toolMax={stats.toolMax}
            tools={raw.tools}
            unit={unit}
          />
        </div>
      </div>
    </div>
  );
}
