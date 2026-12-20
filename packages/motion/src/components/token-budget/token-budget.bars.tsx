"use client";

import { cn } from "@matt-ui/utils";
import type { KeyboardEvent } from "react";
import type { BudgetModel, BudgetRun } from "./token-budget.types.js";

const MODEL_PALETTE = [
  "var(--ui-kept)",
  "var(--ui-trail)",
  "var(--ui-context-file)",
  "var(--ui-context-tools)",
  "var(--ui-context-tool)",
] as const;

export function defaultFormatTokens(n: number): string {
  const safe = Math.max(0, Number.isFinite(n) ? n : 0);
  if (safe >= 1_000_000) return `${(safe / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (safe >= 1_000) return `${Math.round(safe / 1_000)}k`;
  return String(Math.round(safe));
}

export function buildModelColorMap(models: readonly BudgetModel[]): Map<string, string> {
  const map = new Map<string, string>();
  models.forEach((m, idx) => {
    map.set(
      m.id,
      m.color ?? MODEL_PALETTE[idx % MODEL_PALETTE.length] ?? "var(--ui-muted-foreground)",
    );
  });
  return map;
}

export function computeChartScale(runs: readonly BudgetRun[], limit: number): number {
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig 编译目标为 ES2022，不含 toSorted 类型声明
  const sorted = runs.map((r) => Math.max(0, r.tokens)).sort((a, b) => a - b);
  const p90 = sorted[Math.floor(sorted.length * 0.9)] ?? 0;
  return Math.max(limit * 1.25, p90 * 1.15, 1);
}

function resolveNextBar(key: string, idx: number, total: number): number | "escape" | null {
  if (key === "Escape") return "escape";
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  if (key === "ArrowRight") return Math.min(total - 1, idx + 1);
  if (key === "ArrowLeft") return Math.max(0, idx - 1);
  return null;
}

interface BarColumnProps {
  run: BudgetRun;
  idx: number;
  totalRuns: number;
  limit: number;
  limitPct: number;
  maxScale: number;
  color: string;
  modelLabel: string;
  selected: boolean;
  dimmed: boolean;
  focusable: boolean;
  format: (n: number) => string;
  onToggle: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
}

function BarColumn(p: BarColumnProps) {
  const safe = Math.max(0, p.run.tokens);
  const over = safe > p.limit;
  const basePct = Math.min(p.limitPct, (Math.min(safe, p.limit) / p.maxScale) * 100);
  const overPct = over ? Math.min(100 - p.limitPct, ((safe - p.limit) / p.maxScale) * 100) : 0;
  const opacity = p.dimmed ? 0.28 : p.idx === 0 && p.totalRuns > 10 ? 0.5 : 1;
  const name = p.run.label ?? `运行 #${p.idx + 1}`;
  const aria = `${name}，${p.modelLabel}，${p.format(safe)}${over ? "，超出预算上限" : ""}`;

  return (
    <button
      type="button"
      data-tb-bar={p.idx}
      tabIndex={p.focusable ? 0 : -1}
      aria-label={aria}
      aria-pressed={p.selected}
      onClick={p.onToggle}
      onKeyDown={p.onKeyDown}
      style={{ opacity }}
      className="m-0 relative flex h-full min-w-0 flex-1 cursor-pointer appearance-none flex-col justify-end border-0 bg-transparent p-0 transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
    >
      {over && (
        <span
          aria-hidden="true"
          style={{ height: `${Math.max(4, overPct)}%` }}
          className="mb-[2px] w-full rounded-t-[3px] bg-commit-release"
        />
      )}
      <span
        aria-hidden="true"
        style={{ height: `${Math.max(4, basePct)}%`, backgroundColor: p.color }}
        className={cn(
          "w-full transition-[height] duration-200 motion-reduce:transition-none",
          over ? "rounded-b-[2px]" : "rounded-t-[3px] rounded-b-[2px]",
        )}
      />
    </button>
  );
}

interface BudgetBarsProps {
  runs: readonly BudgetRun[];
  limit: number;
  maxScale: number;
  colorMap: Map<string, string>;
  modelNames: Map<string, string>;
  selectedIdx: number | null;
  onSelect: (idx: number | null) => void;
  format: (n: number) => string;
}

function handleBarNav(
  e: KeyboardEvent<HTMLButtonElement>,
  idx: number,
  total: number,
  onSelect: (next: number | null) => void,
) {
  const next = resolveNextBar(e.key, idx, total);
  if (next === null) return;
  e.preventDefault();
  if (next === "escape") {
    onSelect(null);
    return;
  }
  onSelect(next);
  const target = e.currentTarget.parentElement?.querySelector<HTMLButtonElement>(
    `[data-tb-bar="${next}"]`,
  );
  target?.focus();
}

export function BudgetBars(props: BudgetBarsProps) {
  const { runs, limit, maxScale, colorMap, modelNames, selectedIdx, onSelect, format } = props;
  const limitPct = Math.min(92, (limit / maxScale) * 100);
  const focusIdx = selectedIdx ?? Math.max(0, runs.length - 1);

  return (
    <div className="relative flex h-[7.25rem] items-end gap-2 pt-2">
      <div
        aria-hidden="true"
        className="flex h-full w-9 shrink-0 flex-col justify-between text-[11px] tabular-nums"
      >
        <span
          style={{ transform: `translateY(${Math.max(0, 100 - limitPct) * 0.45}px)` }}
          className="font-medium text-commit-release"
        >
          {format(limit)}
        </span>
        <span className="text-muted-foreground">0</span>
      </div>
      <div className="relative flex h-full min-w-0 flex-1 items-end gap-[4px]">
        <span
          aria-hidden="true"
          style={{ bottom: `${limitPct}%` }}
          className="pointer-events-none absolute inset-x-0 z-[1] h-px bg-commit-release/55"
        />
        {runs.map((run, idx) => (
          <BarColumn
            key={run.id}
            run={run}
            idx={idx}
            totalRuns={runs.length}
            limit={limit}
            limitPct={limitPct}
            maxScale={maxScale}
            color={(run.model && colorMap.get(run.model)) ?? "var(--ui-muted-foreground)"}
            modelLabel={(run.model && modelNames.get(run.model)) ?? "未知模型"}
            selected={selectedIdx === idx}
            dimmed={selectedIdx !== null && selectedIdx !== idx}
            focusable={idx === focusIdx}
            format={format}
            onToggle={() => onSelect(selectedIdx === idx ? null : idx)}
            onKeyDown={(e) => handleBarNav(e, idx, runs.length, onSelect)}
          />
        ))}
      </div>
    </div>
  );
}

export function BudgetLegend({
  models,
  colorMap,
}: {
  models: readonly BudgetModel[];
  colorMap: Map<string, string>;
}) {
  const maxVisible = models.length > 4 ? 3 : 4;
  const shown = models.slice(0, maxVisible);
  const overflow = models.length - shown.length;

  return (
    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11.5px] text-muted-foreground">
      {shown.map((m) => (
        <span key={m.id} className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            style={{ backgroundColor: colorMap.get(m.id) }}
            className="inline-block h-2 w-2 rounded-[2px]"
          />
          <span>{m.name}</span>
        </span>
      ))}
      {overflow > 0 && <span className="tabular-nums">+{overflow} 更多</span>}
    </div>
  );
}
