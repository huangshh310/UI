"use client";

/**
 * AgentHandoff：任务像接力一样在多个代理之间传递。
 * 代理卡片排成接力链，之间用平滑曲线连接；线上流动光点表示任务传递，
 * 每个交接点列出随交接传递（绿）与途中丢失（红）的上下文条目。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import { HandoffStage } from "./agent-handoff.chain.js";
import type { AgentHandoffProps } from "./agent-handoff.types.js";

const HANDOFF_KEYFRAMES =
  "@keyframes agent-handoff-flow{from{offset-distance:0%}to{offset-distance:100%}}@media (prefers-reduced-motion:reduce){.agent-handoff-flow-dot{animation:none;offset-distance:100%}}";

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
  const agentById = useMemo(() => new Map(agents.map((agent) => [agent.id, agent])), [agents]);

  return (
    <section
      data-slot="agent-handoff"
      aria-label={`${title} ${landmarkId}`}
      className={cn("flex w-full flex-col gap-2.5 font-sans text-foreground", className)}
      {...props}
    >
      <HandoffHeader title={title} agentCount={agents.length} handoffCount={handoffs.length} />
      <HandoffStage
        agents={agents}
        handoffs={handoffs}
        agentById={agentById}
        onAssign={onAssign}
        onRestore={onRestore}
      />
      <style>{HANDOFF_KEYFRAMES}</style>
    </section>
  );
};
