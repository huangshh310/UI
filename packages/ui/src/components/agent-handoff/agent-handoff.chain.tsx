"use client";

import { Fragment, useMemo, useState, type CSSProperties } from "react";
import { AgentCard } from "./agent-handoff.agent.js";
import { HandoffConnector } from "./agent-handoff.connector.js";
import type { HandoffView } from "./agent-handoff.model.js";
import { HandoffCard } from "./agent-handoff.parts.js";
import type {
  AgentHandoffAgent,
  AgentHandoffBaseProps,
  AgentHandoffData,
  AgentHandoffGroup,
} from "./agent-handoff.types.js";

interface Transfer {
  group: AgentHandoffGroup;
  from: AgentHandoffAgent;
  to: AgentHandoffAgent;
}

const TransferDetails = ({
  transfer,
  index,
  count,
  active,
  view,
  onHighlight,
  onRestore,
}: {
  transfer: Transfer;
  index: number;
  count: number;
  active: boolean;
  view: HandoffView;
  onHighlight: (group: AgentHandoffGroup | null) => void;
  onRestore: AgentHandoffBaseProps["onRestore"];
}) => (
  <div
    data-handoff-leg={transfer.group.id}
    data-handoff-from={transfer.from.id}
    data-handoff-to={transfer.to.id}
    data-active={active || undefined}
    className="min-w-0"
    style={{ "--handoff-index": index } as CSSProperties}
    onMouseEnter={() => onHighlight(transfer.group)}
    onMouseLeave={() => onHighlight(null)}
    onFocus={() => onHighlight(transfer.group)}
    onBlur={() => onHighlight(null)}
  >
    <HandoffConnector index={index} count={count} />
    <HandoffCard
      group={transfer.group}
      fromAgent={transfer.from}
      toAgent={transfer.to}
      labels={view.labels}
      highlighted={active}
      onRestore={onRestore}
    />
  </div>
);

const groupTransfers = (agents: AgentHandoffAgent[], handoffs: AgentHandoffGroup[]) => {
  const byId = new Map(agents.map((agent) => [agent.id, agent]));
  const outgoing = new Map<string, Transfer[]>();
  for (const group of handoffs) {
    const from = byId.get(group.from);
    const to = byId.get(group.to);
    if (!from || !to) continue;
    const transfer = { group, from, to };
    const previous = outgoing.get(from.id);
    if (previous) previous.push(transfer);
    else outgoing.set(from.id, [transfer]);
  }
  return outgoing;
};

export const HandoffStage = ({
  agents,
  handoffs,
  view,
  onAssign,
  onRestore,
}: AgentHandoffData &
  Pick<AgentHandoffBaseProps, "onAssign" | "onRestore"> & { view: HandoffView }) => {
  const [highlight, setHighlight] = useState<AgentHandoffGroup | null>(null);
  const outgoing = useMemo(() => groupTransfers(agents, handoffs), [agents, handoffs]);
  const chain =
    handoffs.length === agents.length - 1 &&
    agents.every(
      (agent, i) => i === agents.length - 1 || outgoing.get(agent.id)?.[0]?.to === agents[i + 1],
    );
  return (
    <div data-slot="agent-handoff-stage" data-columns={chain ? agents.length : undefined}>
      {agents.map((agent, index) => (
        <Fragment key={agent.id}>
          <div data-handoff-agent={agent.id} className="min-w-0">
            <AgentCard
              agent={agent}
              view={view}
              highlighted={highlight?.from === agent.id || highlight?.to === agent.id}
              onAssign={onAssign}
            />
          </div>
          {outgoing.get(agent.id)?.map((transfer) => (
            <TransferDetails
              key={transfer.group.id}
              transfer={transfer}
              index={index}
              count={handoffs.length}
              active={highlight?.id === transfer.group.id}
              view={view}
              onHighlight={setHighlight}
              onRestore={onRestore}
            />
          ))}
        </Fragment>
      ))}
    </div>
  );
};
