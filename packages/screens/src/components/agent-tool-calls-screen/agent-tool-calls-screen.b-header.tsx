"use client";

/**
 * AgentToolCallsScreen 顶部工作台标题与工具健康摘要条。
 */
import { Activity, AlertTriangle, Plug, Wrench } from "lucide-react";
import { formatToolNumber } from "./agent-tool-calls-screen.a-model.js";
import type { AgentToolCallsLabels } from "./agent-tool-calls-screen.types.js";

export interface ToolCallsHeaderProps {
  title: string;
  subtitle?: string;
  readyCount: number;
  totalTools: number;
  failedCount: number;
  totalCalls: number;
  labels: AgentToolCallsLabels;
  formatValue?: (value: number) => string;
}

export const ToolCallsHeaderBar = (props: ToolCallsHeaderProps) => (
  <header
    data-slot="agent-tool-calls-header"
    className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
  >
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <Wrench className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <h2 className="m-0 truncate text-[12.5px] font-semibold text-foreground">{props.title}</h2>
      </div>
      {props.subtitle && (
        <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[820px]:inline">
          {props.subtitle}
        </p>
      )}
    </div>
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="inline-flex h-7 items-center gap-1 rounded-[5px] bg-secondary/75 px-2 font-mono text-[11px] font-medium text-foreground tabular-nums">
        <Plug className="size-3 text-success" aria-hidden="true" />
        {props.labels.connectedSummary(
          formatToolNumber(props.readyCount, props.formatValue),
          formatToolNumber(props.totalTools, props.formatValue),
        )}
      </span>
      {props.failedCount > 0 && (
        <span className="inline-flex h-7 items-center gap-1 rounded-[5px] bg-destructive/12 px-2 font-mono text-[11px] font-medium text-destructive tabular-nums">
          <AlertTriangle className="size-3" aria-hidden="true" />
          {props.labels.failedSummary(formatToolNumber(props.failedCount, props.formatValue))}
        </span>
      )}
      <span className="inline-flex h-7 items-center gap-1 rounded-[5px] bg-secondary/75 px-2 font-mono text-[11px] font-medium text-foreground tabular-nums">
        <Activity className="size-3 text-muted-foreground" aria-hidden="true" />
        {props.labels.callsSummary(formatToolNumber(props.totalCalls, props.formatValue))}
      </span>
    </div>
  </header>
);
