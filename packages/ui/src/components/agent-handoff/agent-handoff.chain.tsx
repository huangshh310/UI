"use client";

/**
 * AgentHandoff 的接力链与交接腿网格：代理卡行在上，交接卡行在下，
 * hover 交接腿时两端代理与连接曲线同步高亮。
 */
import { cn } from "@matt-ui/utils";
import { useMemo, useRef, useState } from "react";
import { AgentCard } from "./agent-handoff.agent.js";
import { HandoffConnectorLayer, useConnectorLayout } from "./agent-handoff.connector.js";
import { HandoffCard } from "./agent-handoff.parts.js";
import type { AgentHandoffAgent, AgentHandoffGroup } from "./agent-handoff.types.js";

export const HandoffAgentChain = ({
  agents,
  highlightedAgents,
  onAssign,
}: {
  agents: AgentHandoffAgent[];
  highlightedAgents: Set<string> | null;
  onAssign?: (id: string) => void;
}) => (
  <div className="relative z-10 grid grid-cols-1 gap-3 @2xl:grid-flow-col @2xl:auto-cols-fr">
    {agents.map((agent) => (
      <div key={agent.id} data-handoff-agent={agent.id} className="min-w-0">
        <AgentCard
          agent={agent}
          highlighted={highlightedAgents?.has(agent.id)}
          onAssign={onAssign}
        />
      </div>
    ))}
  </div>
);

const LegGridItem = ({
  group,
  fromAgent,
  toAgent,
  hovered,
  onHover,
  onRestore,
}: {
  group: AgentHandoffGroup;
  fromAgent: AgentHandoffAgent;
  toAgent: AgentHandoffAgent;
  hovered: boolean;
  onHover: (legId: string | null) => void;
  onRestore?: (id: string) => void;
}) => (
  <div
    data-handoff-leg={group.id}
    data-handoff-from={group.from}
    data-handoff-to={group.to}
    className="min-w-0"
    onMouseEnter={() => onHover(group.id)}
    onMouseLeave={() => onHover(null)}
  >
    <HandoffCard
      group={group}
      fromAgent={fromAgent}
      toAgent={toAgent}
      highlighted={hovered}
      onRestore={onRestore}
    />
  </div>
);

export const HandoffLegGrid = ({
  handoffs,
  agentById,
  hoveredLeg,
  onHover,
  onRestore,
}: {
  handoffs: AgentHandoffGroup[];
  agentById: Map<string, AgentHandoffAgent>;
  hoveredLeg: string | null;
  onHover: (legId: string | null) => void;
  onRestore?: (id: string) => void;
}) => {
  const columns = handoffs.length <= 1 ? "grid-cols-1" : "grid-cols-1 @3xl:grid-cols-2";
  return (
    <div className={cn("relative z-10 grid gap-3", columns)}>
      {handoffs.map((group) => {
        const fromAgent = agentById.get(group.from);
        const toAgent = agentById.get(group.to);
        if (!fromAgent || !toAgent) return null;
        return (
          <LegGridItem
            key={group.id}
            group={group}
            fromAgent={fromAgent}
            toAgent={toAgent}
            hovered={hoveredLeg === group.id}
            onHover={onHover}
            onRestore={onRestore}
          />
        );
      })}
    </div>
  );
};

/**
 * 接力舞台：容器测量、hover 高亮与连接线布局集中在这里，
 * 让外层 section 只负责语义包裹。
 */
export const HandoffStage = ({
  agents,
  handoffs,
  agentById,
  onAssign,
  onRestore,
}: {
  agents: AgentHandoffAgent[];
  handoffs: AgentHandoffGroup[];
  agentById: Map<string, AgentHandoffAgent>;
  onAssign?: (id: string) => void;
  onRestore?: (id: string) => void;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredLeg, setHoveredLeg] = useState<string | null>(null);
  const legIds = useMemo(() => handoffs.map((group) => group.id), [handoffs]);
  const layout = useConnectorLayout(
    containerRef,
    agents.map((agent) => agent.id).join(","),
    legIds,
  );

  // 被 hover 的交接腿两端对应的代理
  const highlightedAgents = useMemo(() => {
    if (!hoveredLeg) return null;
    const group = handoffs.find((item) => item.id === hoveredLeg);
    return group ? new Set([group.from, group.to]) : null;
  }, [hoveredLeg, handoffs]);

  return (
    <div ref={containerRef} className="relative flex flex-col gap-8">
      <HandoffConnectorLayer layout={layout} hoveredLeg={hoveredLeg} />
      <HandoffAgentChain
        agents={agents}
        highlightedAgents={highlightedAgents}
        onAssign={onAssign}
      />
      <HandoffLegGrid
        handoffs={handoffs}
        agentById={agentById}
        hoveredLeg={hoveredLeg}
        onHover={setHoveredLeg}
        onRestore={onRestore}
      />
    </div>
  );
};
