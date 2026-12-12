"use client";

import { cn } from "@matt-ui/utils";
import { useId } from "react";
import { HandoffStage } from "./agent-handoff.chain.js";
import type { AgentHandoffProps } from "./agent-handoff.types.js";
import { handoffStyle } from "./agent-handoff.variants.js";

const HandoffHeader = ({
  title,
  agentCount,
  handoffCount,
}: {
  title: string;
  agentCount: number;
  handoffCount: number;
}) => (
  <header className="flex flex-wrap items-center justify-between gap-2">
    <h2 className="m-0 truncate text-[13px] font-semibold tracking-tight text-foreground">
      {title}
    </h2>
    <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
      {agentCount} 位代理 · {handoffCount} 次交接
    </span>
  </header>
);

export const AgentHandoff = ({
  agents,
  handoffs,
  onAssign,
  onRestore,
  title = "代理接力",
  className,
  ...props
}: AgentHandoffProps) => {
  const landmarkId = useId();

  return (
    <section
      data-slot="agent-handoff"
      data-agent-count={Math.max(2, agents.length)}
      aria-label={`${title} ${landmarkId}`}
      className={cn("flex w-full min-w-0 flex-col gap-4 font-sans text-foreground", className)}
      {...props}
    >
      <HandoffHeader title={title} agentCount={agents.length} handoffCount={handoffs.length} />
      <HandoffStage agents={agents} handoffs={handoffs} onAssign={onAssign} onRestore={onRestore} />
      <style>{handoffStyle(Math.max(2, agents.length))}</style>
    </section>
  );
};
