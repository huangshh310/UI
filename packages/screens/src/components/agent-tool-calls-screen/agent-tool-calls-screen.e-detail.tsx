"use client";

/**
 * AgentToolCallsScreen 右侧纯白细线调用详情停靠区：入参、出参、故障诊断与重试。
 */
import { RotateCw, X } from "lucide-react";
import {
  formatToolNumber,
  formatToolPayload,
  getToolCallStatusLabel,
} from "./agent-tool-calls-screen.a-model.js";
import type { AgentToolCallLog, AgentToolCallsLabels } from "./agent-tool-calls-screen.types.js";
import {
  agentToolCallStatusBadgeVariants,
  toolCallCodeBlockClass,
  toolCallsScrollAreaClass,
  toolResolveButtonClass,
  toolToggleButtonClass,
} from "./agent-tool-calls-screen.variants.js";

export interface ToolCallDetailDockProps {
  call: AgentToolCallLog;
  labels: AgentToolCallsLabels;
  formatValue?: (value: number) => string;
  onClose: () => void;
  onRetryTool?: (toolId: string) => void;
}

const ToolCallDetailHeader = ({
  call,
  labels,
  onClose,
  onRetryTool,
}: Pick<ToolCallDetailDockProps, "call" | "labels" | "onClose" | "onRetryTool">) => (
  <div className="flex min-h-10 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-card px-3.5 py-1.5">
    <div className="flex min-w-0 items-center gap-1.5">
      <span className="truncate font-mono text-xs font-semibold text-foreground">
        {call.method}
      </span>
      <span className={agentToolCallStatusBadgeVariants({ status: call.status })}>
        {getToolCallStatusLabel(call.status, labels)}
      </span>
    </div>
    <div className="flex shrink-0 items-center gap-1.5">
      {call.status === "failed" && onRetryTool && (
        <button
          type="button"
          data-slot="agent-tool-call-retry"
          onClick={() => onRetryTool(call.toolId)}
          className={toolResolveButtonClass}
        >
          <RotateCw className="size-3" aria-hidden="true" />
          <span>{labels.retry}</span>
        </button>
      )}
      <button
        type="button"
        aria-label="关闭调用详情"
        onClick={onClose}
        className={toolToggleButtonClass}
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  </div>
);

const ToolCallDetailBody = ({
  call,
  labels,
  formatValue,
}: Pick<ToolCallDetailDockProps, "call" | "labels" | "formatValue">) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={`${toolCallsScrollAreaClass} flex flex-col divide-y divide-border/50`}
  >
    <div className="flex flex-wrap items-center gap-1.5 px-3.5 py-2.5 text-[11px]">
      <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono font-medium text-foreground">
        {call.toolName}
      </span>
      <span className="rounded-[5px] bg-secondary/60 px-1.5 py-0.5 font-mono text-[10.5px] text-foreground tabular-nums">
        {labels.durationLabel(formatToolNumber(call.durationMs, formatValue))}
      </span>
      <span className="ml-auto font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {call.timestamp}
      </span>
    </div>
    <div className="flex flex-col gap-1.5 px-3.5 py-3">
      <span className="text-[11px] font-medium text-muted-foreground">{labels.inputHeading}</span>
      <pre className={toolCallCodeBlockClass}>{formatToolPayload(call.input)}</pre>
    </div>
    <div className="flex flex-col gap-1.5 px-3.5 py-3">
      <span className="text-[11px] font-medium text-muted-foreground">{labels.outputHeading}</span>
      <pre className={toolCallCodeBlockClass}>{formatToolPayload(call.output)}</pre>
    </div>
    {call.errorDetail && (
      <div className="px-3.5 py-3">
        <div className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive ring-1 ring-inset ring-destructive/25">
          <span className="font-semibold">{labels.errorDetailHeading}：</span>
          <span>{call.errorDetail}</span>
        </div>
      </div>
    )}
  </div>
);

export const ToolCallDetailDock = (props: ToolCallDetailDockProps) => (
  <aside
    data-slot="agent-tool-call-detail"
    data-call-id={props.call.id}
    className="flex min-h-0 flex-col border-t border-border/60 bg-card @[820px]:w-[348px] @[820px]:shrink-0 @[820px]:border-t-0 @[820px]:border-l @[1024px]:w-[388px]"
  >
    <ToolCallDetailHeader
      call={props.call}
      labels={props.labels}
      onClose={props.onClose}
      onRetryTool={props.onRetryTool}
    />
    <ToolCallDetailBody call={props.call} labels={props.labels} formatValue={props.formatValue} />
  </aside>
);
