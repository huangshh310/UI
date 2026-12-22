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
    className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-4 py-3"
  >
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-info">
        <Wrench className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h2 className="m-0 truncate text-sm font-semibold text-foreground">{props.title}</h2>
        {props.subtitle && (
          <p className="m-0 truncate text-xs text-muted-foreground">{props.subtitle}</p>
        )}
      </div>
    </div>
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1 rounded-lg bg-secondary px-2 py-1 font-mono text-[11px] font-medium text-foreground">
        <Plug className="size-3 text-success" aria-hidden="true" />
        {props.labels.connectedSummary(
          formatToolNumber(props.readyCount, props.formatValue),
          formatToolNumber(props.totalTools, props.formatValue),
        )}
      </span>
      {props.failedCount > 0 && (
        <span className="inline-flex items-center gap-1 rounded-lg bg-destructive/12 px-2 py-1 font-mono text-[11px] font-medium text-destructive">
          <AlertTriangle className="size-3" aria-hidden="true" />
          {props.labels.failedSummary(formatToolNumber(props.failedCount, props.formatValue))}
        </span>
      )}
      <span className="inline-flex items-center gap-1 rounded-lg bg-secondary px-2 py-1 font-mono text-[11px] font-medium text-foreground">
        <Activity className="size-3 text-muted-foreground" aria-hidden="true" />
        {props.labels.callsSummary(formatToolNumber(props.totalCalls, props.formatValue))}
      </span>
    </div>
  </header>
);
