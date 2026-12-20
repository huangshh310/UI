// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { ArrowRight, Coins } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type ComponentProps, type KeyboardEvent, type ReactNode, useMemo, useState } from "react";

export const tbRoot =
  "group/tb @container/tb mx-auto w-full max-w-[31.25rem] font-sans text-card-foreground";

export const tbFrame = [
  "overflow-hidden rounded-[20px] bg-muted/55 p-1.5 pt-0 ring-1 ring-border/75 shadow-[var(--ui-shadow-sm)]",
  "group-data-[surface=classic]/tb:bg-muted group-data-[surface=classic]/tb:shadow-[var(--ui-shadow-md)] dark:bg-card/85",
].join(" ");

export const tbHeader = ["flex items-center justify-between gap-3 px-2.5 py-2.5"].join(" ");

export const tbBody = [
  "flex flex-col gap-3 rounded-[14px] bg-card px-4 py-3.5 shadow-2xs ring-1 ring-border/75 dark:bg-card/95",
].join(" ");

export const tbIconBadge = [
  "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-card text-success ring-1 ring-border/80 shadow-2xs",
].join(" ");

export const tbActionBtn = [
  "m-0 inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-card px-2.5",
  "text-xs font-medium text-card-foreground ring-1 ring-border/85 shadow-2xs transition-colors hover:bg-muted",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/tb:rounded-full",
].join(" ");
export type TokenBudgetSurface = "clean" | "classic";

export interface BudgetRun {
  id: string;
  tokens: number;
  model?: string;
  label?: string;
}

export interface BudgetModel {
  id: string;
  name: string;
  color?: string;
}

export interface TokenBudgetProps extends Omit<ComponentProps<"div">, "children"> {
  runs: readonly BudgetRun[];
  limit: number;
  models: readonly BudgetModel[];
  title?: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  formatTokens?: (n: number) => string;
  surface?: TokenBudgetSurface;
}
const MODEL_PALETTE = [
  "var(--ui-kept)",
  "var(--ui-trail)",
  "var(--ui-context-file)",
  "var(--ui-context-tools)",
  "var(--ui-context-tool)",
] as const;

function defaultFormatTokens(n: number): string {
  const safe = Math.max(0, Number.isFinite(n) ? n : 0);
  if (safe >= 1_000_000) return `${(safe / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (safe >= 1_000) return `${Math.round(safe / 1_000)}k`;
  return String(Math.round(safe));
}

function buildModelColorMap(models: readonly BudgetModel[]): Map<string, string> {
  const map = new Map<string, string>();
  models.forEach((m, idx) => {
    map.set(
      m.id,
      m.color ?? MODEL_PALETTE[idx % MODEL_PALETTE.length] ?? "var(--ui-muted-foreground)",
    );
  });
  return map;
}

function computeChartScale(runs: readonly BudgetRun[], limit: number): number {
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

function BudgetBars(props: BudgetBarsProps) {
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

function BudgetLegend({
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
function SummaryStrip(props: {
  avg: number;
  limit: number;
  overCount: number;
  format: (n: number) => string;
}) {
  const { avg, limit, overCount, format } = props;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-baseline gap-1.5">
        <span className="text-[1.35rem] leading-none font-semibold tracking-tight text-card-foreground tabular-nums">
          {format(avg)}
        </span>
        <span className="text-xs text-muted-foreground">均值 / 次</span>
      </div>
      <div className="hidden flex-1 items-center gap-2 @min-[24rem]/tb:flex">
        <span aria-hidden="true" className="h-px flex-1 bg-border/80" />
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-card px-2 py-0.5 text-[10.5px] font-medium tracking-wide ring-1 ring-border">
          <span className="text-muted-foreground">上限</span>
          <span aria-hidden="true" className="text-muted-foreground">
            ·
          </span>
          <span className="text-commit-release tabular-nums">{format(limit).toUpperCase()}</span>
        </span>
        <span aria-hidden="true" className="h-px flex-1 bg-border/80" />
      </div>
      <span
        className={cn(
          "text-xs font-medium tabular-nums",
          overCount > 0 ? "text-commit-release" : "text-muted-foreground",
        )}
      >
        {overCount > 0 ? `${overCount} 次超限` : "全部在预算内"}
      </span>
    </div>
  );
}

function SelectedRunNotice(props: {
  run: BudgetRun;
  index: number;
  limit: number;
  modelName: string;
  format: (n: number) => string;
}) {
  const over = props.run.tokens > props.limit;
  return (
    <div
      aria-live="polite"
      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted/65 px-2.5 py-1.5 text-xs ring-1 ring-border/70"
    >
      <span className="font-medium text-card-foreground">
        {props.run.label ?? `运行 #${props.index + 1}`}
        <span className="ml-1.5 font-normal text-muted-foreground">· {props.modelName}</span>
      </span>
      <span
        className={cn(
          "font-semibold tabular-nums",
          over ? "text-commit-release" : "text-card-foreground",
        )}
      >
        {props.format(props.run.tokens)}
        {over ? `（超出 ${props.format(props.run.tokens - props.limit)}）` : ""}
      </span>
    </div>
  );
}

function BudgetHeader(props: {
  title: string;
  icon?: ReactNode;
  actionLabel: string;
  onAction?: () => void;
}) {
  return (
    <div className={tbHeader}>
      <div className="flex min-w-0 items-center gap-2">
        <span aria-hidden="true" className={tbIconBadge}>
          {props.icon ?? <Coins size={13} />}
        </span>
        <span className="truncate text-[13.5px] leading-5 font-semibold text-card-foreground">
          {props.title}
        </span>
      </div>
      {props.onAction && (
        <button type="button" onClick={props.onAction} className={tbActionBtn}>
          <span>{props.actionLabel}</span>
          <ArrowRight size={12} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function stripBudgetProps(raw: TokenBudgetProps) {
  const {
    runs: _r,
    limit: _l,
    models: _m,
    title: _t,
    icon: _i,
    actionLabel: _al,
    onAction: _oa,
    formatTokens: _ft,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function computeAvg(runs: readonly BudgetRun[]): number {
  if (runs.length === 0) return 0;
  return runs.reduce((acc, item) => acc + Math.max(0, item.tokens), 0) / runs.length;
}

function BudgetBodyPanel({
  raw,
  selectedIdx,
  onSelect,
}: {
  raw: TokenBudgetProps;
  selectedIdx: number | null;
  onSelect: (idx: number | null) => void;
}) {
  const format = raw.formatTokens ?? defaultFormatTokens;
  const colorMap = useMemo(() => buildModelColorMap(raw.models), [raw.models]);
  const modelNames = useMemo(() => new Map(raw.models.map((m) => [m.id, m.name])), [raw.models]);
  const activeRun = selectedIdx !== null ? raw.runs[selectedIdx] : undefined;
  const overCount = raw.runs.filter((r) => r.tokens > raw.limit).length;
  const maxScale = computeChartScale(raw.runs, raw.limit);

  return (
    <div className={tbBody}>
      <SummaryStrip
        avg={computeAvg(raw.runs)}
        format={format}
        limit={raw.limit}
        overCount={overCount}
      />
      <BudgetBars
        colorMap={colorMap}
        format={format}
        limit={raw.limit}
        maxScale={maxScale}
        modelNames={modelNames}
        onSelect={onSelect}
        runs={raw.runs}
        selectedIdx={selectedIdx}
      />
      {activeRun && selectedIdx !== null && (
        <SelectedRunNotice
          format={format}
          index={selectedIdx}
          limit={raw.limit}
          modelName={(activeRun.model && modelNames.get(activeRun.model)) ?? "未知模型"}
          run={activeRun}
        />
      )}
      <BudgetLegend colorMap={colorMap} models={raw.models} />
    </div>
  );
}

export function TokenBudget(raw: TokenBudgetProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  return (
    <div
      {...stripBudgetProps(raw)}
      data-slot="token-budget"
      data-surface={raw.surface ?? "clean"}
      className={cn(tbRoot, raw.className)}
    >
      <div className={tbFrame}>
        <BudgetHeader
          actionLabel={raw.actionLabel ?? "查看"}
          icon={raw.icon}
          onAction={raw.onAction}
          title={raw.title ?? "Token 预算"}
        />
        <BudgetBodyPanel onSelect={setSelectedIdx} raw={raw} selectedIdx={selectedIdx} />
      </div>
    </div>
  );
}
