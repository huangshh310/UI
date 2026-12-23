"use client";

import { cn } from "@matt-ui/utils";
import { useCallback, useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  computeAgentUsageForecast,
  DEFAULT_AGENT_USAGE_LABELS,
  isAgentUsageDataEmpty,
  sortAgentUsageAllocations,
  stripAgentUsageProps,
  useAgentUsageControlledState,
} from "./agent-usage-screen.a-model.js";
import {
  AgentUsageForecastHeader,
  AgentUsageOverviewStrip,
} from "./agent-usage-screen.b-forecast.js";
import { AgentUsageChartSection } from "./agent-usage-screen.c-chart.js";
import { AgentUsageBreakdownSection } from "./agent-usage-screen.d-breakdown.js";
import { AgentUsageBudgetDialog } from "./agent-usage-screen.e-dialog.js";
import type {
  AgentUsageAllocationItem,
  AgentUsageBreakdownTab,
  AgentUsageScreenData,
  AgentUsageScreenLabels,
  AgentUsageScreenProps,
} from "./agent-usage-screen.types.js";
import { agentUsageRootVariants, agentUsageScrollClass } from "./agent-usage-screen.variants.js";

const EMPTY_AGENT_USAGE_DATA: AgentUsageScreenData = {
  budget: {
    monthlyLimit: 1000,
    currentSpend: 0,
    projectedSpend: 0,
    elapsedDays: 0,
    totalDays: 30,
  },
  dailySeries: [],
  byProject: [],
  byModel: [],
};

const useAgentUsageControls = <TSource,>(
  props: AgentUsageScreenProps<TSource>,
  defaultLimit: number,
) => {
  const [breakdownTab, setBreakdownTab] = useAgentUsageControlledState<AgentUsageBreakdownTab>(
    props.breakdownTab,
    props.defaultBreakdownTab ?? "project",
    props.onBreakdownTabChange,
  );
  const [selectedItemId, setSelectedItemId] = useAgentUsageControlledState<string>(
    props.selectedItemId,
    props.defaultSelectedItemId ?? "",
  );
  const [localBudgetLimit, setLocalBudgetLimit] = useState<number | undefined>(undefined);
  const [budgetDialogOpen, setBudgetDialogOpen] = useState(false);

  const handleUpdateBudget = useCallback(
    (nextLimit: number) => {
      if (props.budgetLimit === undefined) setLocalBudgetLimit(nextLimit);
      props.onUpdateBudget?.(nextLimit);
    },
    [props],
  );
  const handleSelectAllocation = useCallback(
    (item: AgentUsageAllocationItem) => {
      setSelectedItemId(item.id);
      props.onSelectAllocation?.(item, breakdownTab);
    },
    [breakdownTab, props, setSelectedItemId],
  );

  return {
    breakdownTab,
    setBreakdownTab,
    selectedItemId,
    effectiveLimit: props.budgetLimit ?? localBudgetLimit ?? defaultLimit,
    budgetDialogOpen,
    setBudgetDialogOpen,
    handleUpdateBudget,
    handleSelectAllocation,
  };
};

const useAgentUsageState = <TSource,>(props: AgentUsageScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentUsageScreenData, TSource>(props);
  const model = useMemo<AgentUsageScreenData>(() => adapted ?? EMPTY_AGENT_USAGE_DATA, [adapted]);
  const labels = useMemo<AgentUsageScreenLabels>(
    () => ({ ...DEFAULT_AGENT_USAGE_LABELS, ...props.labels }),
    [props.labels],
  );
  const controls = useAgentUsageControls(props, model.budget.monthlyLimit);
  const currencySymbol = model.currencySymbol ?? "$";

  const forecast = useMemo(
    () =>
      computeAgentUsageForecast(
        model.budget,
        controls.effectiveLimit,
        currencySymbol,
        labels,
        props.formatValue,
      ),
    [controls.effectiveLimit, currencySymbol, labels, model.budget, props.formatValue],
  );
  const activeAllocations = useMemo(
    () =>
      sortAgentUsageAllocations(
        controls.breakdownTab === "project" ? model.byProject : model.byModel,
      ),
    [controls.breakdownTab, model.byModel, model.byProject],
  );

  return {
    model,
    labels,
    currencySymbol,
    forecast,
    activeAllocations,
    ...controls,
    resolvedStatus: resolveDataStatus(props.status, isAgentUsageDataEmpty(adapted)),
  };
};

const AgentUsageScrollContent = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useAgentUsageState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={agentUsageScrollClass}
  >
    <AgentUsageOverviewStrip
      currencySymbol={state.currencySymbol}
      budget={state.model.budget}
      effectiveLimit={state.effectiveLimit}
      forecast={state.forecast}
      labels={state.labels}
      formatValue={formatValue}
    />
    {state.model.dailySeries.length > 0 && (
      <AgentUsageChartSection
        dailySeries={state.model.dailySeries}
        budgetLimit={state.effectiveLimit}
        currencySymbol={state.currencySymbol}
        forecastHealth={state.forecast.health}
        labels={state.labels}
        formatValue={formatValue}
      />
    )}
    <AgentUsageBreakdownSection
      breakdownTab={state.breakdownTab}
      items={state.activeAllocations}
      selectedItemId={state.selectedItemId}
      currencySymbol={state.currencySymbol}
      labels={state.labels}
      formatValue={formatValue}
      onTabChange={state.setBreakdownTab}
      onSelectAllocation={state.handleSelectAllocation}
    />
  </div>
);

const AgentUsageBody = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useAgentUsageState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div className="relative flex min-h-0 flex-1 flex-col">
    <AgentUsageForecastHeader
      title={state.model.title}
      subtitle={state.model.subtitle}
      billingCycleLabel={state.model.billingCycleLabel}
      labels={state.labels}
      onOpenBudgetDialog={() => state.setBudgetDialogOpen(true)}
    />
    <AgentUsageScrollContent state={state} formatValue={formatValue} />
    <AgentUsageBudgetDialog
      key={state.effectiveLimit}
      open={state.budgetDialogOpen}
      currentLimit={state.effectiveLimit}
      currencySymbol={state.currencySymbol}
      labels={state.labels}
      formatValue={formatValue}
      onClose={() => state.setBudgetDialogOpen(false)}
      onConfirm={state.handleUpdateBudget}
    />
  </div>
);

export const AgentUsageScreen = <TSource = AgentUsageScreenData,>(
  props: AgentUsageScreenProps<TSource>,
) => {
  const state = useAgentUsageState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentUsageProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-usage-screen"
      className={cn(agentUsageRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <AgentUsageBody state={state} formatValue={props.formatValue} />
      </DataState>
    </div>
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};
