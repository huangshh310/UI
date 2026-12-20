"use client";

/**
 * AgentHandoff 的代理卡：身份、成本耗时与任务分配条。
 */
import { cn } from "@matt-ui/utils";
import { UserPlus } from "lucide-react";
import type { HandoffView } from "./agent-handoff.model.js";
import { AgentToneBadge, StatusPill } from "./agent-handoff.parts.js";
import type { AgentHandoffAgent } from "./agent-handoff.types.js";
import { AGENT_HANDOFF_FOCUS_RING } from "./agent-handoff.variants.js";

const AgentIdentity = ({ agent, view }: { agent: AgentHandoffAgent; view: HandoffView }) => (
  <div className="flex items-start gap-2.5">
    <AgentToneBadge agent={agent} />
    <div className="min-w-0 flex-1">
      <p className="m-0 min-w-0 truncate text-xs font-semibold text-foreground">{agent.name}</p>
      {agent.model && (
        <p className="m-0 mt-0.5 truncate font-mono text-[10px] text-muted-foreground">
          {agent.model}
        </p>
      )}
    </div>
    <div className="flex shrink-0 flex-col items-end gap-1">
      <div className="flex items-center gap-1.5">
        {agent.cost !== undefined && (
          <span className="font-mono text-[11px] font-medium text-foreground/80 tabular-nums">
            {view.formatCost(agent.cost)}
          </span>
        )}
        <StatusPill status={agent.status} label={view.labels.status[agent.status]} />
      </div>
      {agent.duration !== undefined && (
        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
          {view.formatDuration(agent.duration)}
        </span>
      )}
    </div>
  </div>
);

const AgentTaskFooter = ({
  agent,
  view,
  onAssign,
}: {
  agent: AgentHandoffAgent;
  view: HandoffView;
  onAssign?: (id: string) => void;
}) => (
  <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg bg-muted/55 px-2.5 py-1.5 dark:bg-white/[0.04]">
    <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px]">
      {agent.task ? (
        <>
          <span className="truncate font-medium text-foreground">{agent.task}</span>
          {agent.status === "working" && (
            <span className="shrink-0 text-muted-foreground">{view.labels.inProgress}</span>
          )}
        </>
      ) : (
        <span className="truncate text-muted-foreground">{view.labels.waitingTask}</span>
      )}
    </span>
    {agent.status === "idle" && !agent.task && onAssign && (
      <button
        type="button"
        onClick={() => onAssign(agent.id)}
        className={cn(
          "inline-flex h-5 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-solid border-border/80 bg-card px-1.5 text-[10px] font-medium text-foreground transition-colors hover:bg-accent dark:border-white/12",
          AGENT_HANDOFF_FOCUS_RING,
        )}
      >
        <UserPlus aria-hidden="true" className="size-3" />
        {view.labels.assign}
      </button>
    )}
  </div>
);

export const AgentCard = ({
  agent,
  view,
  highlighted,
  onAssign,
}: {
  agent: AgentHandoffAgent;
  view: HandoffView;
  highlighted?: boolean;
  onAssign?: (id: string) => void;
}) => (
  <article
    data-slot="agent-handoff-agent"
    data-agent={agent.id}
    data-status={agent.status}
    data-highlighted={highlighted || undefined}
    className={cn(
      "flex h-full min-w-0 flex-col rounded-xl border border-solid bg-card p-3 shadow-sm transition-[border-color,box-shadow] duration-(--ui-duration-fast) motion-reduce:transition-none",
      highlighted ? "border-info/50 ring-2 ring-info/10" : "border-border",
    )}
  >
    <AgentIdentity agent={agent} view={view} />
    <p className="m-0 mt-2 flex-1 text-[11px] leading-relaxed text-muted-foreground">
      {agent.description}
    </p>
    <AgentTaskFooter agent={agent} view={view} onAssign={onAssign} />
  </article>
);
