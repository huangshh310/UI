"use client";

/**
 * AiToolCall：紧凑工具调用轨迹卡片，支持执行状态流转、入参与返回 JSON 载荷抽屉及失败重试。
 */
import { cn } from "@matt-ui/utils";
import { AlertCircle, CheckCircle2, ChevronDown, Clock, Loader2 } from "lucide-react";
import { useMemo, useState } from "react";
import { PayloadDrawer } from "./ai-tool-call.parts.js";
import type {
  AiToolCallLabels,
  AiToolCallProps,
  AiToolCallStatus,
  AiToolCallVariant,
} from "./ai-tool-call.types.js";
import { DEFAULT_AI_TOOL_CALL_LABELS, toolCallShellVariants } from "./ai-tool-call.variants.js";

const FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

const StatusIcon = ({ status, obsidian }: { status: AiToolCallStatus; obsidian: boolean }) => {
  if (status === "running") {
    return (
      <Loader2
        aria-hidden="true"
        className={cn(
          "size-3.5 shrink-0 animate-spin motion-reduce:animate-none",
          obsidian ? "text-zinc-200" : "text-foreground/75",
        )}
      />
    );
  }
  if (status === "error") {
    return (
      <AlertCircle
        aria-hidden="true"
        className={cn("size-3.5 shrink-0", obsidian ? "text-rose-400" : "text-destructive")}
      />
    );
  }
  if (status === "pending") {
    return (
      <Clock
        aria-hidden="true"
        className={cn("size-3.5 shrink-0", obsidian ? "text-amber-400" : "text-warning")}
      />
    );
  }
  return (
    <CheckCircle2
      aria-hidden="true"
      className={cn("size-3.5 shrink-0", obsidian ? "text-emerald-400" : "text-success")}
    />
  );
};

interface MetaProps {
  status: AiToolCallStatus;
  durationLabel?: string;
  tokensLabel?: string;
  obsidian: boolean;
  expanded: boolean;
  labels: AiToolCallLabels;
}

const ToolHeaderMeta = ({
  status,
  durationLabel,
  tokensLabel,
  obsidian,
  expanded,
  labels,
}: MetaProps) => {
  const muted = obsidian ? "text-zinc-400" : "text-muted-foreground";
  return (
    <div className="flex shrink-0 items-center gap-2">
      <span className="sr-only">{labels[status]}</span>
      {durationLabel && (
        <span className={cn("font-mono text-[11px] tabular-nums", muted)}>{durationLabel}</span>
      )}
      {tokensLabel && (
        <span className={cn("hidden font-mono text-[11px] tabular-nums sm:inline", muted)}>
          {tokensLabel}
        </span>
      )}
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3.5 transition-transform duration-(--ui-duration-fast)",
          muted,
          expanded && "rotate-180",
        )}
      />
    </div>
  );
};

const ToolIdentity = ({
  toolName,
  provider,
  status,
  obsidian,
}: {
  toolName: string;
  provider?: string;
  status: AiToolCallStatus;
  obsidian: boolean;
}) => (
  <div className="flex min-w-0 items-center gap-2">
    <StatusIcon status={status} obsidian={obsidian} />
    <span
      className={cn(
        "truncate font-mono text-xs font-medium",
        obsidian ? "text-zinc-100" : "text-foreground",
      )}
    >
      {toolName}
    </span>
    {provider && (
      <span
        className={cn(
          "shrink-0 font-mono text-[11px] tabular-nums",
          obsidian ? "text-zinc-400" : "text-muted-foreground",
        )}
      >
        {provider}
      </span>
    )}
  </div>
);

interface HeaderBtnProps {
  toolName: string;
  provider?: string;
  status: AiToolCallStatus;
  variant: AiToolCallVariant;
  summary?: string;
  durationLabel?: string;
  tokensLabel?: string;
  expanded: boolean;
  labels: AiToolCallLabels;
  onToggle: () => void;
}

const ToolHeaderButton = (p: HeaderBtnProps) => {
  const obsidian = p.variant === "obsidian";
  const compact = p.variant === "compact";
  return (
    <button
      type="button"
      aria-expanded={p.expanded}
      onClick={p.onToggle}
      className={cn(
        "flex w-full cursor-pointer flex-col border border-solid border-transparent bg-transparent text-left transition-colors",
        FOCUS_RING,
        compact ? "gap-1 px-3.5 py-2.5" : "gap-1 px-4 py-3",
        obsidian ? "hover:bg-zinc-900/60" : "hover:bg-muted/40",
      )}
    >
      <div className="flex w-full items-center justify-between gap-2">
        <ToolIdentity
          toolName={p.toolName}
          provider={p.provider}
          status={p.status}
          obsidian={obsidian}
        />
        <ToolHeaderMeta
          status={p.status}
          durationLabel={p.durationLabel}
          tokensLabel={p.tokensLabel}
          obsidian={obsidian}
          expanded={p.expanded}
          labels={p.labels}
        />
      </div>
      {!compact && p.summary && (
        <span
          className={cn(
            "pl-5.5 text-xs leading-relaxed",
            obsidian ? "text-zinc-300" : "text-muted-foreground",
          )}
        >
          {p.summary}
        </span>
      )}
    </button>
  );
};

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
const nativeDivProps = ({
  toolName: _toolName,
  status: _status,
  variant: _variant,
  provider: _provider,
  durationLabel: _durationLabel,
  tokensLabel: _tokensLabel,
  summary: _summary,
  inputJson: _inputJson,
  outputJson: _outputJson,
  expanded: _expanded,
  defaultExpanded: _defaultExpanded,
  onExpandedChange: _onExpandedChange,
  onRetry: _onRetry,
  labels: _labels,
  className: _className,
  ...rest
}: AiToolCallProps) => rest;

export const AiToolCall = (props: AiToolCallProps) => {
  const status = props.status ?? "completed";
  const variant = props.variant ?? "card";
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_TOOL_CALL_LABELS, ...props.labels }),
    [props.labels],
  );
  const [internalExpanded, setInternalExpanded] = useState(props.defaultExpanded ?? false);
  const expanded = props.expanded ?? internalExpanded;

  const toggle = () => {
    const next = !expanded;
    if (props.expanded === undefined) setInternalExpanded(next);
    props.onExpandedChange?.(next);
  };

  return (
    <div
      data-slot="ai-tool-call"
      data-status={status}
      data-variant={variant}
      className={cn(toolCallShellVariants({ variant }), props.className)}
      {...nativeDivProps(props)}
    >
      <ToolHeaderButton
        toolName={props.toolName}
        provider={props.provider}
        status={status}
        variant={variant}
        summary={props.summary}
        durationLabel={props.durationLabel}
        tokensLabel={props.tokensLabel}
        expanded={expanded}
        labels={labels}
        onToggle={toggle}
      />
      {expanded && (
        <PayloadDrawer
          inputJson={props.inputJson}
          outputJson={props.outputJson}
          status={status}
          obsidian={variant === "obsidian"}
          labels={labels}
          onRetry={props.onRetry}
        />
      )}
    </div>
  );
};
