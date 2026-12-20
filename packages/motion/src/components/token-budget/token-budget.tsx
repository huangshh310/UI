"use client";

import { cn } from "@matt-ui/utils";
import { ArrowRight, Coins } from "lucide-react";
import { type ReactNode, useMemo, useState } from "react";
import {
  BudgetBars,
  BudgetLegend,
  buildModelColorMap,
  computeChartScale,
  defaultFormatTokens,
} from "./token-budget.bars.js";
import type { BudgetRun, TokenBudgetProps } from "./token-budget.types.js";
import {
  tbActionBtn,
  tbBody,
  tbFrame,
  tbHeader,
  tbIconBadge,
  tbRoot,
} from "./token-budget.variants.js";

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
