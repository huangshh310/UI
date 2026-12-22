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
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-2.5">
        <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-info">
          <CalendarClock className="size-4" aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="m-0 text-lg font-semibold text-foreground">
              {props.title ?? props.labels.defaultTitle}
            </h2>
            {props.workspaceName && (
              <span className="rounded-full bg-secondary px-2.5 py-0.5 font-mono text-[11px] font-medium text-foreground">
                {props.workspaceName}
              </span>
            )}
          </div>
          <p className="m-0 text-xs text-muted-foreground">
            {props.subtitle ?? props.labels.defaultSubtitle}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-foreground tabular-nums">
          {props.labels.enabledCountBadge(
            formatAgentSchedulesNumber(props.enabledCount, props.formatValue),
            formatAgentSchedulesNumber(props.totalCount, props.formatValue),
          )}
        </span>
        {props.runningCount > 0 && (
          <span className="inline-flex items-center rounded-full bg-info/12 px-2.5 py-1 text-[11px] font-medium text-info tabular-nums">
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
    </div>
  </header>
);
