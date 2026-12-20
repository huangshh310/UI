"use client";

/**
 * AiSubagents 子代理行、状态微标与展开步骤轨部件。
 */
import { cn } from "@matt-ui/utils";
import { Check, ChevronDown, CircleSlash2, Square, X } from "lucide-react";
import type { AiSubagentItem, AiSubagentsLabels, AiSubagentStatus } from "./ai-subagents.types.js";
import { SUBAGENT_FOCUS_RING } from "./ai-subagents.variants.js";

function StatusOrb({ status }: { status: AiSubagentStatus }) {
  if (status === "running") {
    return (
      <span
        aria-hidden="true"
        className="relative mt-1 inline-flex size-4 shrink-0 items-center justify-center"
      >
        <span className="absolute size-3 animate-ping rounded-full bg-emerald-500/25 motion-reduce:hidden" />
        <span className="relative size-2 rounded-full bg-emerald-500" />
      </span>
    );
  }
  if (status === "queued") {
    return (
      <span
        aria-hidden="true"
        className="mt-1 inline-flex size-4 shrink-0 items-center justify-center"
      >
        <span className="size-3 rounded-full border border-dashed border-muted-foreground/60" />
      </span>
    );
  }
  const badge =
    status === "completed"
      ? {
          cls: "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/18 dark:text-emerald-400",
          icon: <Check className="size-2.5 stroke-[2.5]" />,
        }
      : status === "failed"
        ? {
            cls: "bg-destructive/12 text-destructive",
            icon: <X className="size-2.5 stroke-[2.5]" />,
          }
        : { cls: "text-muted-foreground", icon: <CircleSlash2 className="size-3.5" /> };
  return (
    <span
      aria-hidden="true"
      className={cn(
        "mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full",
        badge.cls,
      )}
    >
      {badge.icon}
    </span>
  );
}

function SubagentDetails({ agent, labels }: { agent: AiSubagentItem; labels: AiSubagentsLabels }) {
  if (!agent.steps?.length && !agent.summary) return null;
  return (
    <div
      data-slot="ai-subagents-details"
      className="mt-2.5 ml-[7.5px] space-y-2 border-l border-solid border-border/80 pl-4 text-xs dark:border-white/10"
    >
      {agent.steps?.map((step) => (
        <div key={step.id} className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={cn(
                  "inline-flex size-1.5 shrink-0 rounded-full",
                  step.status === "done"
                    ? "bg-emerald-500/80"
                    : "animate-pulse bg-foreground/60 motion-reduce:animate-none",
                )}
              />
              <p className="m-0 font-mono text-[11.5px] font-medium text-foreground/90">
                {step.label}
              </p>
            </div>
            {step.detail ? (
              <p className="m-0 mt-0.5 pl-3 text-[11.5px] leading-relaxed text-muted-foreground">
                {step.detail}
              </p>
            ) : null}
          </div>
          <span className="shrink-0 text-[10.5px] text-muted-foreground">
            {step.status === "done" ? labels.stepDone : labels.stepRunning}
          </span>
        </div>
      ))}
      {agent.summary ? (
        <p className="m-0 rounded-lg bg-muted/45 px-2.5 py-1.5 text-[11.5px] leading-relaxed text-muted-foreground dark:bg-white/[0.04]">
          {agent.summary}
        </p>
      ) : null}
    </div>
  );
}

interface SubagentRowButtonsProps {
  task: string;
  hasDetails: boolean;
  canStop: boolean;
  expanded: boolean;
  labels: AiSubagentsLabels;
  onToggle: () => void;
  onStop?: () => void;
}

function SubagentRowButtons({
  task,
  hasDetails,
  canStop,
  expanded,
  labels,
  onToggle,
  onStop,
}: SubagentRowButtonsProps) {
  return (
    <>
      {hasDetails ? (
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-label={expanded ? labels.collapseAgent(task) : labels.expandAgent(task)}
          className={cn(
            "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
            SUBAGENT_FOCUS_RING,
          )}
        >
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "size-3.5 transition-transform duration-(--ui-duration-normal)",
              expanded && "rotate-180",
            )}
          />
        </button>
      ) : null}
      {canStop && onStop ? (
        <button
          type="button"
          onClick={onStop}
          aria-label={labels.stopAgent(task)}
          className={cn(
            "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive",
            SUBAGENT_FOCUS_RING,
          )}
        >
          <Square className="size-2.5 fill-current" />
        </button>
      ) : null}
    </>
  );
}

function SubagentRowInfo({ agent }: { agent: AiSubagentItem }) {
  return (
    <div className="flex min-w-0 flex-1 items-start gap-2.5">
      <StatusOrb status={agent.status} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5 text-[13px] leading-snug">
          <span className="rounded bg-secondary/90 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-foreground/80 dark:bg-white/10">
            {agent.role}
          </span>
          <span className="font-medium text-foreground">{agent.task}</span>
        </div>
        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="truncate">{agent.activity}</span>
          {agent.duration ? (
            <span className="shrink-0 font-mono text-[10.5px] tabular-nums opacity-75">
              · {agent.duration}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

interface SubagentRowProps {
  agent: AiSubagentItem;
  expanded: boolean;
  labels: AiSubagentsLabels;
  formatValue: (value: number) => string;
  onToggle: () => void;
  onStop?: () => void;
}

export function SubagentRow({
  agent,
  expanded,
  labels,
  formatValue,
  onToggle,
  onStop,
}: SubagentRowProps) {
  const canStop = agent.status === "running" || agent.status === "queued";
  const hasDetails = Boolean(agent.steps?.length || agent.summary);

  return (
    <div
      data-slot="ai-subagents-row"
      data-agent-status={agent.status}
      className="rounded-xl px-2.5 py-2.5 transition-colors hover:bg-muted/35 dark:hover:bg-white/[0.03]"
    >
      <div className="flex items-start justify-between gap-3">
        <SubagentRowInfo agent={agent} />
        <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
          {agent.toolUses ? (
            <span className="hidden font-mono text-[10.5px] text-muted-foreground tabular-nums sm:inline">
              {labels.toolUses(formatValue(agent.toolUses))}
            </span>
          ) : null}
          <span className="rounded-md border border-solid border-border/80 bg-muted/50 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-foreground/85 dark:border-white/10 dark:bg-white/[0.06]">
            {agent.model}
          </span>
          <SubagentRowButtons
            task={agent.task}
            hasDetails={hasDetails}
            canStop={canStop}
            expanded={expanded}
            labels={labels}
            onToggle={onToggle}
            onStop={onStop}
          />
        </div>
      </div>
      {expanded ? <SubagentDetails agent={agent} labels={labels} /> : null}
    </div>
  );
}
