"use client";

import { CheckCircle2, Clock, RotateCw, XCircle } from "lucide-react";
import { countEvalCasesByStatus, resolveEvalStatusLabel } from "./evals-screen.a-model.js";
import type { EvalCaseFilter, EvalsScreenLabels, EvalTestCaseItem } from "./evals-screen.types.js";
import {
  evalsActionBtnClass,
  evalsCardClass,
  evalsCaseStatusBadgeVariants,
  evalsFilterTabVariants,
} from "./evals-screen.variants.js";

const EvalsCaseFilterTabs = ({
  filter,
  counts,
  labels,
  onChangeFilter,
}: {
  filter: EvalCaseFilter;
  counts: { all: number; passed: number; failed: number; pending: number };
  labels: EvalsScreenLabels;
  onChangeFilter: (next: EvalCaseFilter) => void;
}) => {
  const tabs: { id: EvalCaseFilter; label: string; count: number }[] = [
    { id: "all", label: labels.filterAllTab, count: counts.all },
    { id: "passed", label: labels.filterPassedTab, count: counts.passed },
    { id: "failed", label: labels.filterFailedTab, count: counts.failed },
    { id: "pending", label: labels.filterPendingTab, count: counts.pending },
  ];

  return (
    <div
      role="tablist"
      aria-label={labels.caseFilterGroupLabel}
      className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-background p-1"
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={filter === tab.id}
          data-slot="evals-case-filter-tab"
          onClick={() => onChangeFilter(tab.id)}
          className={evalsFilterTabVariants({ active: filter === tab.id })}
        >
          <span>{tab.label}</span>
          <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
            {tab.count}
          </span>
        </button>
      ))}
    </div>
  );
};

const EvalsCaseComparison = ({
  item,
  labels,
}: {
  item: EvalTestCaseItem;
  labels: EvalsScreenLabels;
}) => (
  <div className="grid grid-cols-1 gap-2 @[640px]:grid-cols-2">
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs">
      <div className="mb-1 text-[10px] font-medium text-muted-foreground">
        {labels.expectedLabel}
      </div>
      <div className="font-mono text-[11px] text-foreground">{item.expectedOutput}</div>
    </div>
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs">
      <div className="mb-1 text-[10px] font-medium text-muted-foreground">{labels.actualLabel}</div>
      <div
        className={
          item.status === "failed"
            ? "font-mono text-[11px] text-destructive"
            : "font-mono text-[11px] text-foreground"
        }
      >
        {item.actualOutput}
      </div>
    </div>
  </div>
);

const EvalsCaseRowHeader = ({
  item,
  labels,
  onRerunCase,
}: {
  item: EvalTestCaseItem;
  labels: EvalsScreenLabels;
  onRerunCase: (testCase: EvalTestCaseItem) => void;
}) => (
  <div className="flex flex-wrap items-start justify-between gap-2">
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <span className="text-xs font-semibold text-foreground">{item.name}</span>
      {item.category && (
        <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-foreground">
          {item.category}
        </span>
      )}
      <span className={evalsCaseStatusBadgeVariants({ status: item.status })}>
        {item.status === "passed" && <CheckCircle2 className="size-3" aria-hidden="true" />}
        {item.status === "failed" && <XCircle className="size-3" aria-hidden="true" />}
        {item.status === "pending" && <Clock className="size-3" aria-hidden="true" />}
        {resolveEvalStatusLabel(item.status, labels)}
      </span>
    </div>
    <div className="flex shrink-0 items-center gap-2">
      {item.latencyMs !== undefined && (
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {item.latencyMs}ms
        </span>
      )}
      <button
        type="button"
        aria-label={labels.rerunCaseAriaLabel(item.name)}
        data-slot="evals-rerun-case-btn"
        onClick={() => onRerunCase(item)}
        className={evalsActionBtnClass}
      >
        <RotateCw className="size-3" aria-hidden="true" />
        {labels.rerunCaseAction}
      </button>
    </div>
  </div>
);

const EvalsCaseRow = ({
  item,
  labels,
  onRerunCase,
}: {
  item: EvalTestCaseItem;
  labels: EvalsScreenLabels;
  onRerunCase: (testCase: EvalTestCaseItem) => void;
}) => (
  <li
    data-slot="evals-case-item"
    className="flex flex-col gap-2.5 rounded-xl border border-border bg-background p-3.5"
  >
    <EvalsCaseRowHeader item={item} labels={labels} onRerunCase={onRerunCase} />
    <p className="m-0 text-xs text-muted-foreground">
      <strong className="font-medium text-foreground">{labels.inputSummaryLabel}：</strong>
      {item.inputSummary}
    </p>
    <EvalsCaseComparison item={item} labels={labels} />
  </li>
);

export interface EvalsCasesSectionProps {
  allCases: readonly EvalTestCaseItem[];
  visibleCases: readonly EvalTestCaseItem[];
  filter: EvalCaseFilter;
  labels: EvalsScreenLabels;
  onChangeFilter: (next: EvalCaseFilter) => void;
  onRerunCase: (testCase: EvalTestCaseItem) => void;
}

export const EvalsCasesSection = (props: EvalsCasesSectionProps) => {
  const counts = countEvalCasesByStatus(props.allCases);
  return (
    <section data-slot="evals-cases-section" className={evalsCardClass}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="m-0 text-sm font-semibold text-foreground">{props.labels.casesHeading}</h2>
        <EvalsCaseFilterTabs
          filter={props.filter}
          counts={counts}
          labels={props.labels}
          onChangeFilter={props.onChangeFilter}
        />
      </div>
      {props.visibleCases.length === 0 ? (
        <p className="m-0 rounded-xl border border-border bg-background p-4 text-xs text-muted-foreground">
          {props.labels.casesEmptyHint}
        </p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
          {props.visibleCases.map((item) => (
            <EvalsCaseRow
              key={item.id}
              item={item}
              labels={props.labels}
              onRerunCase={props.onRerunCase}
            />
          ))}
        </ul>
      )}
    </section>
  );
};
