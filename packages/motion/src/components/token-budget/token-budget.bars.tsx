"use client";

import { cn } from "@matt-ui/utils";
import { motion, useReducedMotion } from "motion/react";
import type { KeyboardEvent } from "react";
import type { BudgetModel, BudgetRun, TokenBudgetLabels } from "./token-budget.types.js";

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
  labels: TokenBudgetLabels;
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
  const name = p.run.label ?? p.labels.runFallback(p.idx);
  const aria = p.labels.barAriaLabel(name, p.modelLabel, p.format(safe), over);
  return { over, basePct, overPct, opacity, aria };
}

function BarColumn(p: BarColumnProps & { reduced: boolean }) {
  const m = computeBarMetrics(p);
  const delay = p.idx * 0.015;
  const trans = p.reduced ? { duration: 0 } : { duration: 0.28, delay };

  return (
    <button
      type="button"
      data-slot="token-budget-bar"
      data-tb-bar={p.idx}
      tabIndex={p.focusable ? 0 : -1}
      aria-label={m.aria}
      aria-pressed={p.selected}
      onClick={p.onToggle}
      onKeyDown={p.onKeyDown}
      style={{ opacity: m.opacity }}
      className="m-0 relative flex h-full min-w-0 flex-1 cursor-pointer appearance-none flex-col items-center justify-end border-0 bg-transparent p-0 transition-opacity duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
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
          "w-full max-w-[6px] transition-[height] duration-(--ui-duration-normal) motion-reduce:transition-none",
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
  labels: TokenBudgetLabels;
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

function BudgetYAxis({ limitLabel, limitPct }: { limitLabel: string; limitPct: number }) {
  return (
    <div
      aria-hidden="true"
      className="flex h-full w-8 shrink-0 flex-col justify-between text-[10.5px] tabular-nums"
    >
      <span
        style={{ transform: `translateY(${Math.max(0, 100 - limitPct) * 0.35}px)` }}
        className="font-medium text-commit-release"
      >
        {limitLabel}
      </span>
      <span className="text-muted-foreground">0</span>
    </div>
  );
}

export function BudgetBars(props: BudgetBarsProps) {
  const { runs, limit, maxScale, colorMap, modelNames, selectedIdx, onSelect, format, labels } =
    props;
  const reduced = Boolean(useReducedMotion());
  const limitPct = Math.min(88, (limit / maxScale) * 100);
  const focusIdx = selectedIdx ?? Math.max(0, runs.length - 1);

  return (
    <div data-slot="token-budget-bars" className="relative flex h-[4.5rem] items-end gap-2 pt-1">
      <BudgetYAxis limitLabel={format(limit)} limitPct={limitPct} />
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
            labels={labels}
            limit={limit}
            limitPct={limitPct}
            maxScale={maxScale}
            modelLabel={(run.model && modelNames.get(run.model)) ?? labels.unknownModel}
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
  labels,
}: {
  models: readonly BudgetModel[];
  colorMap: Map<string, string>;
  labels: TokenBudgetLabels;
}) {
  if (models.length === 0) return null;
  const maxVisible = models.length > 4 ? 3 : 4;
  const shown = models.slice(0, maxVisible);
  const overflow = models.length - shown.length;

  return (
    <div
      data-slot="token-budget-legend"
      className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11.5px] text-muted-foreground"
    >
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
      {overflow > 0 && <span className="tabular-nums">{labels.moreModels(overflow)}</span>}
    </div>
  );
}
