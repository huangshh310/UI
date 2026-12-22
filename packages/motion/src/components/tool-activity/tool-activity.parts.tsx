"use client";

import { cn } from "@matt-ui/utils";
import type { KeyboardEvent } from "react";
import type { ActivityDay, ActivityTool, ToolActivityLabels } from "./tool-activity.types.js";

/** 渲染所需的文案、格式化与单位 */
export interface ActivityView {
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

export interface DotMatrixProps {
  tools: readonly ActivityTool[];
  days: readonly ActivityDay[];
  toolMax: Map<string, number>;
  view: ActivityView;
  selected: { r: number; c: number } | null;
  onSelect: (pos: { r: number; c: number } | null) => void;
}

export function DotMatrix({ tools, days, toolMax, view, selected, onSelect }: DotMatrixProps) {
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

export function ActivityStatsCol(props: {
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
