"use client";

import {
  formatAgentUsageCount,
  formatAgentUsageCurrency,
  resolveAgentUsageTone,
} from "./agent-usage-screen.a-model.js";
import type {
  AgentUsageAllocationItem,
  AgentUsageBreakdownTab,
  AgentUsageScreenLabels,
  AgentUsageTone,
} from "./agent-usage-screen.types.js";
import {
  agentUsageBarFillVariants,
  agentUsageCardClass,
  agentUsageRowVariants,
  agentUsageTabBtnVariants,
  agentUsageToneDotVariants,
} from "./agent-usage-screen.variants.js";

const AgentUsageNameCell = ({
  item,
  tone,
  selected,
  ariaLabel,
  onSelect,
}: {
  item: AgentUsageAllocationItem;
  tone: AgentUsageTone;
  selected: boolean;
  ariaLabel: string;
  onSelect: (item: AgentUsageAllocationItem) => void;
}) => (
  <td className="px-3 py-2.5">
    <button
      type="button"
      aria-pressed={selected}
      aria-label={ariaLabel}
      onClick={() => onSelect(item)}
      className="box-border flex w-full cursor-pointer appearance-none items-center gap-2 rounded border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span aria-hidden="true" className={agentUsageToneDotVariants({ tone })} />
      <span className="flex min-w-0 flex-wrap items-center gap-1.5">
        <span className="truncate font-mono text-xs font-semibold text-foreground">
          {item.name}
        </span>
        {item.meta && (
          <span className="truncate rounded-[5px] bg-secondary/75 px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">
            {item.meta}
          </span>
        )}
      </span>
    </button>
  </td>
);

const AgentUsageShareCell = ({
  sharePercent,
  tone,
}: {
  sharePercent: number;
  tone: AgentUsageTone;
}) => (
  <td className="px-3 py-2.5">
    <span className="block font-mono text-[11px] font-semibold text-foreground tabular-nums">
      {sharePercent.toFixed(1)}%
    </span>
    <span className="mt-1 block h-1.5 w-36 overflow-hidden rounded-full bg-secondary/80">
      <span
        className={`block ${agentUsageBarFillVariants({ tone })}`}
        style={{ width: `${sharePercent}%` }}
      />
    </span>
  </td>
);

const AgentUsageAllocationRow = ({
  item,
  index,
  selected,
  currencySymbol,
  labels,
  formatValue,
  onSelect,
}: {
  item: AgentUsageAllocationItem;
  index: number;
  selected: boolean;
  currencySymbol: string;
  labels: AgentUsageScreenLabels;
  formatValue?: (val: number) => string;
  onSelect: (item: AgentUsageAllocationItem) => void;
}) => {
  const tone = resolveAgentUsageTone(item.tone, index);
  const clampedShare = Math.min(100, Math.max(0, item.sharePercent));

  return (
    <tr
      data-slot="agent-usage-allocation-row"
      data-selected={selected ? "true" : undefined}
      className={agentUsageRowVariants({ selected })}
    >
      <AgentUsageNameCell
        item={item}
        tone={tone}
        selected={selected}
        ariaLabel={labels.selectAllocationAriaLabel(item.name)}
        onSelect={onSelect}
      />
      <AgentUsageShareCell sharePercent={clampedShare} tone={tone} />
      <td className="px-3 py-2.5 text-right font-mono text-xs text-foreground tabular-nums">
        {labels.runsUnitLabel(formatAgentUsageCount(item.runs, formatValue))}
      </td>
      <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold text-foreground tabular-nums">
        {formatAgentUsageCurrency(item.spend, currencySymbol, formatValue)}
      </td>
    </tr>
  );
};

const AgentUsageBreakdownHeader = ({
  breakdownTab,
  count,
  labels,
  formatValue,
  onTabChange,
}: {
  breakdownTab: AgentUsageBreakdownTab;
  count: number;
  labels: AgentUsageScreenLabels;
  formatValue?: (val: number) => string;
  onTabChange: (tab: AgentUsageBreakdownTab) => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2.5">
    <div className="flex flex-wrap items-center gap-2">
      <h2 className="m-0 text-sm font-semibold text-foreground">{labels.breakdownHeading}</h2>
      <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-muted-foreground tabular-nums">
        {labels.breakdownCountSummary(formatAgentUsageCount(count, formatValue))}
      </span>
    </div>
    <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
      <legend className="sr-only">{labels.breakdownLegend}</legend>
      <button
        type="button"
        aria-pressed={breakdownTab === "project"}
        onClick={() => onTabChange("project")}
        className={agentUsageTabBtnVariants({ active: breakdownTab === "project" })}
      >
        {labels.tabByProject}
      </button>
      <button
        type="button"
        aria-pressed={breakdownTab === "model"}
        onClick={() => onTabChange("model")}
        className={agentUsageTabBtnVariants({ active: breakdownTab === "model" })}
      >
        {labels.tabByModel}
      </button>
    </fieldset>
  </div>
);

interface AgentUsageBreakdownTableProps {
  nameColLabel: string;
  items: readonly AgentUsageAllocationItem[];
  selectedItemId: string;
  currencySymbol: string;
  labels: AgentUsageScreenLabels;
  formatValue?: (val: number) => string;
  onSelectAllocation: (item: AgentUsageAllocationItem) => void;
}

const AgentUsageBreakdownTable = (props: AgentUsageBreakdownTableProps) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className="overflow-x-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
  >
    <table className="w-full min-w-[540px] border-collapse text-left">
      <thead>
        <tr className="border-b border-border/50 bg-card text-[11px] font-medium text-muted-foreground">
          <th scope="col" className="px-3 py-2">
            {props.nameColLabel}
          </th>
          <th scope="col" className="px-3 py-2">
            {props.labels.colShare}
          </th>
          <th scope="col" className="px-3 py-2 text-right">
            {props.labels.colRuns}
          </th>
          <th scope="col" className="px-3 py-2 text-right">
            {props.labels.colSpend}
          </th>
        </tr>
      </thead>
      <tbody>
        {props.items.map((item, index) => (
          <AgentUsageAllocationRow
            key={item.id}
            item={item}
            index={index}
            selected={item.id === props.selectedItemId}
            currencySymbol={props.currencySymbol}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelect={props.onSelectAllocation}
          />
        ))}
      </tbody>
    </table>
  </div>
);

export interface AgentUsageBreakdownSectionProps {
  breakdownTab: AgentUsageBreakdownTab;
  items: readonly AgentUsageAllocationItem[];
  selectedItemId: string;
  currencySymbol: string;
  labels: AgentUsageScreenLabels;
  formatValue?: (val: number) => string;
  onTabChange: (tab: AgentUsageBreakdownTab) => void;
  onSelectAllocation: (item: AgentUsageAllocationItem) => void;
}

export const AgentUsageBreakdownSection = (props: AgentUsageBreakdownSectionProps) => (
  <section data-slot="agent-usage-breakdown" className={agentUsageCardClass}>
    <AgentUsageBreakdownHeader
      breakdownTab={props.breakdownTab}
      count={props.items.length}
      labels={props.labels}
      formatValue={props.formatValue}
      onTabChange={props.onTabChange}
    />
    {props.items.length === 0 ? (
      <p className="m-0 rounded-lg bg-secondary/40 p-3.5 text-xs text-muted-foreground">
        {props.labels.breakdownEmptyHint}
      </p>
    ) : (
      <AgentUsageBreakdownTable
        nameColLabel={
          props.breakdownTab === "project" ? props.labels.colNameProject : props.labels.colNameModel
        }
        items={props.items}
        selectedItemId={props.selectedItemId}
        currencySymbol={props.currencySymbol}
        labels={props.labels}
        formatValue={props.formatValue}
        onSelectAllocation={props.onSelectAllocation}
      />
    )}
  </section>
);
