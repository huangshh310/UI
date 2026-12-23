"use client";

import { CalendarClock, Plus } from "lucide-react";
import { formatAgentSchedulesNumber } from "./agent-schedules-screen.a-model.js";
import type { AgentSchedulesScreenLabels } from "./agent-schedules-screen.types.js";
import {
  agentSchedulesHeaderClass,
  agentSchedulesPrimaryBtnClass,
} from "./agent-schedules-screen.variants.js";

export interface AgentSchedulesHeaderProps {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  enabledCount: number;
  totalCount: number;
  runningCount: number;
  labels: AgentSchedulesScreenLabels;
  formatValue?: (val: number) => string;
  onOpenCreateDialog: () => void;
}

export const AgentSchedulesHeader = (props: AgentSchedulesHeaderProps) => (
  <header data-slot="agent-schedules-header" className={agentSchedulesHeaderClass}>
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <CalendarClock className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <h2 className="m-0 truncate text-[12px] font-semibold text-foreground">
          {props.title ?? props.labels.defaultTitle}
        </h2>
      </div>
      {props.workspaceName && (
        <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
          {props.workspaceName}
        </span>
      )}
      <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[820px]:inline">
        {props.subtitle ?? props.labels.defaultSubtitle}
      </p>
    </div>
    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
      <span className="inline-flex h-7 items-center rounded-[5px] bg-secondary/75 px-2 font-mono text-[11px] font-medium text-foreground tabular-nums">
        {props.labels.enabledCountBadge(
          formatAgentSchedulesNumber(props.enabledCount, props.formatValue),
          formatAgentSchedulesNumber(props.totalCount, props.formatValue),
        )}
      </span>
      {props.runningCount > 0 && (
        <span className="inline-flex h-7 items-center rounded-[5px] bg-info/12 px-2 font-mono text-[11px] font-medium text-info tabular-nums">
          {props.labels.runningCountBadge(
            formatAgentSchedulesNumber(props.runningCount, props.formatValue),
          )}
        </span>
      )}
      <button
        type="button"
        onClick={props.onOpenCreateDialog}
        className={agentSchedulesPrimaryBtnClass}
      >
        <Plus className="size-3.5" aria-hidden="true" />
        <span>{props.labels.createScheduleAction}</span>
      </button>
    </div>
  </header>
);
