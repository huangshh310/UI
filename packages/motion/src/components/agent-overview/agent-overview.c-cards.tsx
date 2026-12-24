import { AgentTimeSplit } from "@matt-ui/ui/agent-time-split";
import { LatencyRange } from "@matt-ui/ui/latency-range";
import { Timer } from "lucide-react";
import { RunTransit } from "../run-transit/index.js";
import { RunWindow } from "../run-window/index.js";
import { TokenBudget } from "../token-budget/index.js";
import { ToolActivity } from "../tool-activity/index.js";
import type {
  AgentOverviewBaseProps,
  AgentOverviewCardKey,
  AgentOverviewData,
  AgentOverviewLabels,
  AgentOverviewSurface,
} from "./agent-overview.types.js";
import {
  latencyRangeCardClass,
  runTransitCardClass,
  runWindowCardClass,
  timeSplitCardClass,
  tokenBudgetCardClass,
  toolCallsCardClass,
} from "./agent-overview.variants.js";

export interface OverviewCardsProps {
  data: AgentOverviewData;
  surface: AgentOverviewSurface;
  labels: AgentOverviewLabels;
  showCardActions: boolean;
  callbacks: Pick<
    AgentOverviewBaseProps,
    | "onOpenCard"
    | "selectedToolCell"
    | "onSelectedToolCellChange"
    | "activeTimeSliceId"
    | "onActiveTimeSliceChange"
    | "onTimeSliceSelect"
    | "selectedBudgetRunId"
    | "onSelectedBudgetRunChange"
    | "windowValue"
    | "onWindowChange"
  >;
}

const makeAction = (
  show: boolean,
  onOpen: ((card: AgentOverviewCardKey) => void) | undefined,
  card: AgentOverviewCardKey,
): (() => void) | undefined => (show ? () => onOpen?.(card) : undefined);

function OverviewTopRow({ data, surface, labels, showCardActions, callbacks }: OverviewCardsProps) {
  return (
    <>
      <ToolActivity
        data={data.toolCalls.data}
        title={data.toolCalls.title ?? labels.toolCallsTitle}
        unit={data.toolCalls.unit}
        surface={surface}
        selected={callbacks.selectedToolCell}
        onSelectedChange={callbacks.onSelectedToolCellChange}
        onAction={makeAction(showCardActions, callbacks.onOpenCard, "toolCalls")}
        labels={{ action: labels.cardAction }}
        className={toolCallsCardClass(surface)}
      />
      <AgentTimeSplit
        data={data.timeSplit.slices}
        title={data.timeSplit.title ?? labels.timeSplitTitle}
        live={data.timeSplit.live ?? true}
        icon={<Timer className="size-4 text-palette-purple" aria-hidden="true" />}
        activeId={callbacks.activeTimeSliceId}
        onActiveIdChange={callbacks.onActiveTimeSliceChange}
        onSliceSelect={callbacks.onTimeSliceSelect}
        onAction={makeAction(showCardActions, callbacks.onOpenCard, "timeSplit")}
        labels={{ action: labels.cardAction }}
        className={timeSplitCardClass(surface)}
      />
    </>
  );
}

function OverviewMiddleRow({
  data,
  surface,
  labels,
  showCardActions,
  callbacks,
}: OverviewCardsProps) {
  return (
    <>
      <TokenBudget
        data={data.tokenBudget.data}
        title={data.tokenBudget.title ?? labels.tokenBudgetTitle}
        surface={surface}
        selectedRunId={callbacks.selectedBudgetRunId}
        onSelectedRunIdChange={callbacks.onSelectedBudgetRunChange}
        onAction={makeAction(showCardActions, callbacks.onOpenCard, "tokenBudget")}
        labels={{ action: labels.cardAction }}
        className={tokenBudgetCardClass(surface)}
      />
      <LatencyRange
        data={[...data.latencyRange.points]}
        target={data.latencyRange.target}
        title={data.latencyRange.title ?? labels.latencyRangeTitle}
        onAction={makeAction(showCardActions, callbacks.onOpenCard, "latencyRange")}
        labels={{ action: labels.cardAction }}
        className={latencyRangeCardClass(surface)}
      />
    </>
  );
}

function OverviewBottomRow({
  data,
  surface,
  labels,
  showCardActions,
  callbacks,
}: OverviewCardsProps) {
  const transit = data.runTransit;
  const win = data.runWindow;

  return (
    <>
      <RunTransit
        title={transit.title ?? labels.runTransitTitle}
        agent={transit.agent}
        from={transit.from}
        to={transit.to}
        progress={transit.progress}
        eta={transit.eta}
        took={transit.took}
        status={transit.status}
        surface={surface}
        onAction={makeAction(showCardActions, callbacks.onOpenCard, "runTransit")}
        labels={{ action: labels.cardAction }}
        className={runTransitCardClass(surface)}
      />
      <RunWindow
        title={win.title ?? labels.runWindowTitle}
        label={win.taskLabel}
        agent={win.agent}
        range={win.range}
        value={callbacks.windowValue}
        defaultValue={win.window}
        now={win.now}
        step={win.step}
        surface={surface}
        onValueChange={callbacks.onWindowChange}
        onAction={makeAction(showCardActions, callbacks.onOpenCard, "runWindow")}
        labels={{ action: labels.cardAction }}
        className={runWindowCardClass(surface)}
      />
    </>
  );
}

export function AgentOverviewCardsGrid(props: OverviewCardsProps) {
  return (
    <div
      data-slot="agent-overview-grid"
      className="grid w-full min-w-0 grid-cols-1 items-stretch gap-3 @min-[720px]/aov:grid-cols-2"
    >
      <OverviewTopRow {...props} />
      <OverviewMiddleRow {...props} />
      <OverviewBottomRow {...props} />
    </div>
  );
}
