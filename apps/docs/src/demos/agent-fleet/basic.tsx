"use client";

import { AgentFleet, type FleetAction, type FleetAgent } from "@matt-ui/motion";
import { useEffect, useState } from "react";
import { INITIAL_FLEET } from "./data";

function finish(agent: FleetAgent, now: number): FleetAgent {
  return {
    ...agent,
    status: "done",
    ended: now,
    steps: agent.steps?.map((step) => ({ ...step, status: "done" })),
  };
}

function finishRelease(
  agent: FleetAgent,
  children: readonly FleetAgent[],
  now: number,
): FleetAgent {
  return {
    ...finish(agent, now),
    children: children.map((child) =>
      child.status === "queued" ? finish({ ...child, started: now - 1000 }, now) : child,
    ),
  };
}

function advance(agents: readonly FleetAgent[], now: number): FleetAgent[] {
  return agents.map((agent) => {
    if (agent.status !== "running") return agent;
    const children = agent.children && advance(agent.children, now);
    const cost = (agent.cost ?? 0) + 0.004;
    if (agent.name === "iOS 构建" && now - (agent.started ?? now) >= 4000)
      return finish({ ...agent, cost }, now);
    if (
      agent.name === "发布负责人" &&
      children?.some((a) => a.name === "iOS 构建" && a.status === "done")
    )
      return finishRelease({ ...agent, cost }, children, now);
    return { ...agent, children, cost };
  });
}

export default function AgentFleetBasic() {
  const [state, setState] = useState({ agents: INITIAL_FLEET, now: 0 });
  useEffect(() => {
    const timer = window.setInterval(
      () =>
        setState(({ agents, now }) => ({ now: now + 1000, agents: advance(agents, now + 1000) })),
      1000,
    );
    return () => window.clearInterval(timer);
  }, []);

  function resolve(target: FleetAgent, action: FleetAction) {
    setState(({ agents, now }) => {
      const status = action === "approve" ? "done" : action === "retry" ? "running" : "stopped";
      return {
        now,
        agents: agents.map((main) => ({
          ...main,
          children: main.children?.map((child) => {
            if (child.id !== target.id) return child;
            return {
              ...child,
              status,
              started: action === "retry" ? now : child.started,
              ended: action === "retry" ? undefined : now,
              steps: child.steps?.map((step) =>
                step.status === "failed" || step.status === "waiting" ? { ...step, status } : step,
              ),
            };
          }),
        })),
      };
    });
  }

  return <AgentFleet title="智能体分组" data={state.agents} now={state.now} onResolve={resolve} />;
}
