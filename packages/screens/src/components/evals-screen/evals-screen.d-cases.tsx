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
      className="inline-flex flex-wrap items-center gap-0.5 rounded-lg bg-secondary/60 p-0.5"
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

const EvalsCaseNameCell = ({
  item,
  labels,
}: {
  item: EvalTestCaseItem;
  labels: EvalsScreenLabels;
}) => (
  <td className="max-w-[260px] px-3 py-2.5 align-top">
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-xs font-semibold text-foreground">{item.name}</span>
      {item.category && (
        <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
          {item.category}
        </span>
      )}
    </div>
    <p className="m-0 mt-1 text-[11px] text-muted-foreground">
      <span className="font-medium text-foreground/80">{labels.inputSummaryLabel}：</span>
      {item.inputSummary}
    </p>
  </td>
);

const EvalsCaseMetricsCell = ({ item }: { item: EvalTestCaseItem }) => (
  <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">
    <div className="flex flex-col items-end gap-0.5">
      {item.score !== undefined && (
        <span className="font-semibold text-foreground">{item.score.toFixed(2)}</span>
      )}
      {item.latencyMs !== undefined && (
        <span className="text-[11px] text-muted-foreground">{item.latencyMs}ms</span>
      )}
      {item.score === undefined && item.latencyMs === undefined && (
        <span className="text-[11px] text-muted-foreground">—</span>
      )}
    </div>
  </td>
);

const EvalsCaseTableRow = ({
  item,
  labels,
  onRerunCase,
}: {
  item: EvalTestCaseItem;
  labels: EvalsScreenLabels;
  onRerunCase: (testCase: EvalTestCaseItem) => void;
}) => (
  <tr
    data-slot="evals-case-item"
    className="border-b border-border/50 transition-colors duration-(--ui-duration-fast) last:border-b-0 hover:bg-secondary/35 motion-reduce:transition-none"
  >
    <EvalsCaseNameCell item={item} labels={labels} />
    <td className="max-w-[220px] px-3 py-2.5 align-top font-mono text-[11px] text-foreground">
      {item.expectedOutput}
    </td>
    <td
      className={
        item.status === "failed"
          ? "max-w-[220px] px-3 py-2.5 align-top font-mono text-[11px] text-destructive"
          : "max-w-[220px] px-3 py-2.5 align-top font-mono text-[11px] text-foreground"
      }
    >
      {item.actualOutput}
    </td>
    <td className="px-3 py-2.5 align-top">
      <span className={evalsCaseStatusBadgeVariants({ status: item.status })}>
        {item.status === "passed" && <CheckCircle2 className="size-3" aria-hidden="true" />}
        {item.status === "failed" && <XCircle className="size-3" aria-hidden="true" />}
        {item.status === "pending" && <Clock className="size-3" aria-hidden="true" />}
        {resolveEvalStatusLabel(item.status, labels)}
      </span>
    </td>
    <EvalsCaseMetricsCell item={item} />
    <td className="px-3 py-2.5 text-right align-top">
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
    </td>
  </tr>
);

const EvalsCasesTable = ({
  visibleCases,
  labels,
  onRerunCase,
}: {
  visibleCases: readonly EvalTestCaseItem[];
  labels: EvalsScreenLabels;
  onRerunCase: (testCase: EvalTestCaseItem) => void;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className="overflow-x-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
  >
    <table className="w-full min-w-[680px] border-collapse text-left">
      <thead>
        <tr className="border-b border-border/60 bg-card text-[11px] font-medium text-muted-foreground">
          <th scope="col" className="px-3 py-2 font-medium">
            {labels.inputSummaryLabel}
          </th>
          <th scope="col" className="px-3 py-2 font-medium">
            {labels.expectedLabel}
          </th>
          <th scope="col" className="px-3 py-2 font-medium">
            {labels.actualLabel}
          </th>
          <th scope="col" className="px-3 py-2 font-medium">
            状态
          </th>
          <th scope="col" className="px-3 py-2 text-right font-medium">
            评分 / 耗时
          </th>
          <th scope="col" className="px-3 py-2 text-right font-medium">
            {labels.rerunCaseAction}
          </th>
        </tr>
      </thead>
      <tbody>
        {visibleCases.map((item) => (
          <EvalsCaseTableRow key={item.id} item={item} labels={labels} onRerunCase={onRerunCase} />
        ))}
      </tbody>
    </table>
  </div>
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
        <h2 className="m-0 text-[13px] font-semibold text-foreground">
          {props.labels.casesHeading}
        </h2>
        <EvalsCaseFilterTabs
          filter={props.filter}
          counts={counts}
          labels={props.labels}
          onChangeFilter={props.onChangeFilter}
        />
      </div>
      {props.visibleCases.length === 0 ? (
        <p className="m-0 rounded-lg bg-secondary/35 p-3.5 text-xs text-muted-foreground">
          {props.labels.casesEmptyHint}
        </p>
      ) : (
        <EvalsCasesTable
          visibleCases={props.visibleCases}
          labels={props.labels}
          onRerunCase={props.onRerunCase}
        />
      )}
    </section>
  );
};
