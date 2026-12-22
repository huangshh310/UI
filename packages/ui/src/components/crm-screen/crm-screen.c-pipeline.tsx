"use client";

import { ArrowDownWideNarrow, ArrowUpNarrowWide, RotateCcw, Search, X } from "lucide-react";
import { useId } from "react";
import { formatCrmAmount, formatCrmCount, type CrmStageMetric } from "./crm-screen.a-model.js";
import type { CrmScreenLabels, CrmSortDirection, CrmSortField } from "./crm-screen.types.js";
import {
  crmIconButtonClass,
  crmInputClass,
  crmPipelineCardVariants,
  crmSecondaryButtonClass,
  crmSelectClass,
  crmStageDotVariants,
} from "./crm-screen.variants.js";

export interface CrmPipelineStripProps {
  metrics: readonly CrmStageMetric[];
  selectedStageId: string;
  labels: CrmScreenLabels;
  formatValue?: (value: number) => string;
  onSelectStage: (stageId: string) => void;
}

interface CrmPipelineStageCardProps {
  metric: CrmStageMetric;
  selected: boolean;
  labels: CrmScreenLabels;
  formatValue?: (value: number) => string;
  onSelect: () => void;
}

const CrmPipelineStageCard = (p: CrmPipelineStageCardProps) => {
  const labelId = useId();
  const countText = p.labels.companiesCount(formatCrmCount(p.metric.count));
  const amountText = formatCrmAmount(p.metric.totalAmount, p.formatValue);

  return (
    <button
      type="button"
      aria-pressed={p.selected}
      aria-labelledby={labelId}
      data-slot="crm-stage-card"
      data-stage-id={p.metric.stage.id}
      onClick={p.onSelect}
      className={crmPipelineCardVariants({ selected: p.selected })}
    >
      <span id={labelId} className="inline-flex items-center gap-2">
        <span className={crmStageDotVariants({ tone: p.metric.stage.tone })} aria-hidden="true" />
        <span className="font-medium text-foreground">{p.metric.stage.label}</span>
        <span className="font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
          {amountText}
        </span>
        <span className="rounded-full bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground tabular-nums">
          {countText}
        </span>
      </span>
    </button>
  );
};

export const CrmPipelineStrip = ({
  metrics,
  selectedStageId,
  labels,
  formatValue,
  onSelectStage,
}: CrmPipelineStripProps) => {
  const regionId = useId();
  return (
    <section
      aria-label={`${labels.pipelineRegionLabel} (${regionId})`}
      data-slot="crm-pipeline-strip"
      className="flex shrink-0 items-center gap-2 overflow-x-auto border-b border-border bg-background px-4 py-2"
    >
      {metrics.map((metric) => {
        const selected = selectedStageId === metric.stage.id;
        return (
          <CrmPipelineStageCard
            key={metric.stage.id}
            metric={metric}
            selected={selected}
            labels={labels}
            formatValue={formatValue}
            onSelect={() => onSelectStage(selected ? "" : metric.stage.id)}
          />
        );
      })}
    </section>
  );
};

const CrmSearchInput = ({
  query,
  labels,
  onQueryChange,
}: {
  query: string;
  labels: CrmScreenLabels;
  onQueryChange: (query: string) => void;
}) => {
  const uid = useId();
  return (
    <div className="relative flex items-center">
      <Search
        className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        id={`${uid}-search`}
        type="search"
        aria-label={labels.searchLabel}
        placeholder={labels.searchPlaceholder}
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        className={`${crmInputClass} w-52 pl-8 pr-7`}
      />
      {query && (
        <button
          type="button"
          aria-label={labels.clearSearchLabel}
          onClick={() => onQueryChange("")}
          className={`${crmIconButtonClass} absolute right-1.5`}
        >
          <X className="size-3" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

const CrmSortControls = ({
  sortField,
  sortDirection,
  labels,
  onSortFieldChange,
  onToggleSortDirection,
}: {
  sortField: CrmSortField;
  sortDirection: CrmSortDirection;
  labels: CrmScreenLabels;
  onSortFieldChange: (field: CrmSortField) => void;
  onToggleSortDirection: () => void;
}) => {
  const SortIcon = sortDirection === "asc" ? ArrowUpNarrowWide : ArrowDownWideNarrow;
  return (
    <div className="flex items-center gap-1.5">
      <select
        aria-label={labels.sortLabel}
        value={sortField}
        onChange={(event) => onSortFieldChange(event.target.value as CrmSortField)}
        className={crmSelectClass}
      >
        <option value="amount">{labels.fieldAmount}</option>
        <option value="name">{labels.fieldCompanyName}</option>
        <option value="probability">{labels.fieldProbability}</option>
        <option value="nextFollowUp">{labels.fieldNextFollowUp}</option>
      </select>
      <button
        type="button"
        aria-label={labels.sortDirectionToggle}
        onClick={onToggleSortDirection}
        className={crmSecondaryButtonClass}
      >
        <SortIcon className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
};

export interface CrmToolbarProps {
  query: string;
  ownerFilter: string;
  owners: readonly string[];
  sortField: CrmSortField;
  sortDirection: CrmSortDirection;
  matchedCount: number;
  totalCount: number;
  hasActiveFilters: boolean;
  labels: CrmScreenLabels;
  onQueryChange: (query: string) => void;
  onOwnerFilterChange: (owner: string) => void;
  onSortFieldChange: (field: CrmSortField) => void;
  onToggleSortDirection: () => void;
  onResetFilters: () => void;
}

export const CrmToolbar = (props: CrmToolbarProps) => (
  <div
    data-slot="crm-toolbar"
    className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-background px-4 py-2"
  >
    <div className="flex flex-wrap items-center gap-2">
      <CrmSearchInput
        query={props.query}
        labels={props.labels}
        onQueryChange={props.onQueryChange}
      />
      <select
        aria-label={props.labels.ownerFilterLabel}
        value={props.ownerFilter}
        onChange={(event) => props.onOwnerFilterChange(event.target.value)}
        className={crmSelectClass}
      >
        <option value="">{props.labels.allOwnersOption}</option>
        {props.owners.map((owner) => (
          <option key={owner} value={owner}>
            {owner}
          </option>
        ))}
      </select>
      <CrmSortControls
        sortField={props.sortField}
        sortDirection={props.sortDirection}
        labels={props.labels}
        onSortFieldChange={props.onSortFieldChange}
        onToggleSortDirection={props.onToggleSortDirection}
      />
    </div>
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground tabular-nums">
        {props.labels.filteredSummary(
          formatCrmCount(props.matchedCount),
          formatCrmCount(props.totalCount),
        )}
      </span>
      {props.hasActiveFilters && (
        <button type="button" onClick={props.onResetFilters} className={crmSecondaryButtonClass}>
          <RotateCcw className="size-3" aria-hidden="true" />
          {props.labels.resetFilters}
        </button>
      )}
    </div>
  </div>
);
