"use client";

import { cn } from "@matt-ui/utils";
import { motion, useReducedMotion } from "motion/react";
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

function computeBarMetrics(p: BarColumnProps) {
  const safe = Math.max(0, p.run.tokens);
  const over = safe > p.limit;
  const basePct = Math.min(p.limitPct, (Math.min(safe, p.limit) / p.maxScale) * 100);
  const overPct = over ? Math.min(100 - p.limitPct, ((safe - p.limit) / p.maxScale) * 100) : 0;
  const edgeFade = p.totalRuns > 12 && p.idx < 3 ? 0.35 + p.idx * 0.2 : 1;
  const opacity = p.dimmed ? 0.24 : edgeFade;
  const name = p.run.label ?? `运行 #${p.idx + 1}`;
  const aria = `${name}，${p.modelLabel}，${p.format(safe)}${over ? "，超出预算上限" : ""}`;
  return { over, basePct, overPct, opacity, aria };
}

function BarColumn(p: BarColumnProps & { reduced: boolean }) {
  const m = computeBarMetrics(p);
  const delay = p.idx * 0.015;
  const trans = p.reduced ? { duration: 0 } : { duration: 0.28, delay };

  return (
    <button
      type="button"
      data-tb-bar={p.idx}
      tabIndex={p.focusable ? 0 : -1}
      aria-label={m.aria}
      aria-pressed={p.selected}
      onClick={p.onToggle}
      onKeyDown={p.onKeyDown}
      style={{ opacity: m.opacity }}
      className="m-0 relative flex h-full min-w-0 flex-1 cursor-pointer appearance-none flex-col items-center justify-end border-0 bg-transparent p-0 transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
    >
      {m.over && (
        <motion.span
          aria-hidden="true"
          initial={p.reduced ? false : { scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={trans}
          style={{ height: `${Math.max(7, m.overPct)}%`, transformOrigin: "bottom" }}
          className="mb-[2px] w-full max-w-[6px] rounded-t-full rounded-b-[1px] bg-commit-release"
        />
      )}
      <motion.span
        aria-hidden="true"
        initial={p.reduced ? false : { scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={trans}
        style={{
          height: `${Math.max(5, m.basePct)}%`,
          backgroundColor: p.color,
          transformOrigin: "bottom",
        }}
        className={cn(
          "w-full max-w-[6px] transition-[height] duration-200 motion-reduce:transition-none",
          m.over ? "rounded-b-full" : "rounded-full",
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
  const reduced = Boolean(useReducedMotion());
  const limitPct = Math.min(88, (limit / maxScale) * 100);
  const focusIdx = selectedIdx ?? Math.max(0, runs.length - 1);

  return (
    <div className="relative flex h-[4.5rem] items-end gap-2 pt-1">
      <div
        aria-hidden="true"
        className="flex h-full w-8 shrink-0 flex-col justify-between text-[10.5px] tabular-nums"
      >
        <span
          style={{ transform: `translateY(${Math.max(0, 100 - limitPct) * 0.35}px)` }}
          className="font-medium text-commit-release"
        >
          {format(limit)}
        </span>
        <span className="text-muted-foreground">0</span>
      </div>
      <div className="relative flex h-full min-w-0 flex-1 items-end gap-[3px]">
        <span
          aria-hidden="true"
          style={{ bottom: `${limitPct}%` }}
          className="pointer-events-none absolute inset-x-0 z-[1] h-px bg-commit-release/50"
        />
        {runs.map((run, idx) => (
          <BarColumn
            key={run.id}
            color={(run.model && colorMap.get(run.model)) ?? "var(--ui-muted-foreground)"}
            dimmed={selectedIdx !== null && selectedIdx !== idx}
            focusable={idx === focusIdx}
            format={format}
            idx={idx}
            limit={limit}
            limitPct={limitPct}
            maxScale={maxScale}
            modelLabel={(run.model && modelNames.get(run.model)) ?? "未知模型"}
            onKeyDown={(e) => handleBarNav(e, idx, runs.length, onSelect)}
            onToggle={() => onSelect(selectedIdx === idx ? null : idx)}
            reduced={reduced}
            run={run}
            selected={selectedIdx === idx}
            totalRuns={runs.length}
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
