import type { AgentTimeSplitData, TimeSlice } from "@matt-ui/ui/agent-time-split";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { LatencyRangeItem } from "@matt-ui/ui/latency-range";
import type { ComponentProps, ReactNode } from "react";
import type {
  RunTransitAgent,
  RunTransitEndpoint,
  RunTransitStatus,
} from "../run-transit/index.js";
import type { RunWindowAgent, RunWindowValue } from "../run-window/index.js";
import type { BudgetRun, TokenBudgetData } from "../token-budget/index.js";
import type { ToolActivityData, ToolActivitySelection } from "../tool-activity/index.js";

export type AgentOverviewSurface = "clean" | "classic";

export type AgentOverviewCardKey =
  "toolCalls" | "timeSplit" | "tokenBudget" | "latencyRange" | "runTransit" | "runWindow";

export interface AgentOverviewToolCallsCard {
  title?: ReactNode;
  unit?: string;
  data: ToolActivityData;
}

export interface AgentOverviewTimeSplitCard {
  title?: ReactNode;
  live?: boolean;
  slices: AgentTimeSplitData;
}

export interface AgentOverviewTokenBudgetCard {
  title?: ReactNode;
  data: TokenBudgetData;
}

export interface AgentOverviewLatencyCard {
  title?: string;
  target: number;
  points: readonly LatencyRangeItem[];
}

export interface AgentOverviewTransitCard {
  title?: ReactNode;
  agent: RunTransitAgent;
  from: RunTransitEndpoint;
  to: RunTransitEndpoint;
  progress: number;
  eta?: number;
  took?: number;
  status?: RunTransitStatus;
}

export interface AgentOverviewWindowCard {
  title?: ReactNode;
  taskLabel?: ReactNode;
  agent: RunWindowAgent;
  range: RunWindowValue;
  window: RunWindowValue;
  now: number;
  step?: number;
}

export interface AgentOverviewData {
  title?: ReactNode;
  subtitle?: ReactNode;
  toolCalls: AgentOverviewToolCallsCard;
  timeSplit: AgentOverviewTimeSplitCard;
  tokenBudget: AgentOverviewTokenBudgetCard;
  latencyRange: AgentOverviewLatencyCard;
  runTransit: AgentOverviewTransitCard;
  runWindow: AgentOverviewWindowCard;
}

export interface AgentOverviewLabels extends DataStateLabels {
  regionLabel: string;
  cardAction: string;
  toolCallsTitle: string;
  timeSplitTitle: string;
  tokenBudgetTitle: string;
  latencyRangeTitle: string;
  runTransitTitle: string;
  runWindowTitle: string;
}

export interface AgentOverviewBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  surface?: AgentOverviewSurface;
  title?: ReactNode;
  subtitle?: ReactNode;
  showCardActions?: boolean;
  onOpenCard?: (card: AgentOverviewCardKey) => void;
  selectedToolCell?: ToolActivitySelection | null;
  onSelectedToolCellChange?: (selection: ToolActivitySelection | null) => void;
  activeTimeSliceId?: string;
  onActiveTimeSliceChange?: (id: string | undefined) => void;
  onTimeSliceSelect?: (slice: TimeSlice) => void;
  selectedBudgetRunId?: string | null;
  onSelectedBudgetRunChange?: (runId: string | null, run: BudgetRun | null) => void;
  windowValue?: RunWindowValue;
  onWindowChange?: (value: [number, number]) => void;
  liveSimulation?: boolean;
  liveIntervalMs?: number;
  label?: string;
  textLabels?: Partial<AgentOverviewLabels>;
}

export type AgentOverviewProps<TSource = AgentOverviewData> = AgentOverviewBaseProps &
  DataSourceProps<AgentOverviewData, TSource>;
