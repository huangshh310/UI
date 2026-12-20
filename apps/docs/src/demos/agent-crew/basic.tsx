"use client";

import { AgentCrew, type CrewAction, type CrewAgent } from "@matt-ui/ui";
import { useEffect, useRef, useState } from "react";
import { CREW_STEER_PATCHES, CREW_STEPS, createCrewRuns, type CrewRun } from "./data";

const members = (agent: CrewAgent): CrewAgent[] => [
  agent,
  ...(agent.children?.flatMap(members) ?? []),
];

function updateAgent(agent: CrewAgent, id: string, patch: Partial<CrewAgent>): CrewAgent {
  if (agent.id === id) return { ...agent, ...patch };
  if (!agent.children) return agent;
  const children = agent.children.map((child) => updateAgent(child, id, patch));
  return children.some((child, i) => child !== agent.children?.[i])
    ? { ...agent, children }
    : agent;
}

function advanceRun(run: CrewRun, step: number): CrewRun {
  const { from, to, label, activity } = CREW_STEPS[step % CREW_STEPS.length]!;
  const agents = members(run.root);
  const sender = agents.find((agent) => agent.id === from)!;
  const receiver = agents.find((agent) => agent.id === to)!;
  // 交接双方都在工作时才推进，不用预设快照覆盖用户操作。
  if (sender.status !== "active" || receiver.status !== "active") return run;
  const context = receiver.context ?? 0;
  return {
    ...run,
    root: updateAgent(run.root, to, {
      activity,
      context: context >= 0.96 ? 0.25 : context + 0.03,
      last: { from: sender.name, text: label },
    }),
    handoffs: [{ id: `checkout-${step}`, from, to, label }],
  };
}

const useRuns = (project: string) => {
  const [runs, setRuns] = useState(() => createCrewRuns(Date.now()));
  const step = useRef(0);
  useEffect(() => {
    if (project !== "checkout") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    const sync = () => {
      window.clearInterval(timer);
      if (media.matches) return;
      timer = window.setInterval(() => {
        const next = step.current++;
        setRuns((all) => all.map((run) => (run.id === project ? advanceRun(run, next) : run)));
      }, 3200);
    };
    sync();
    media.addEventListener("change", sync);
    return () => {
      window.clearInterval(timer);
      media.removeEventListener("change", sync);
    };
  }, [project]);
  return [runs, setRuns] as const;
};

export default function AgentCrewBasicDemo() {
  const [project, setProject] = useState("checkout");
  const [runs, setRuns] = useRuns(project);
  const current = runs.find((run) => run.id === project)!;

  const steer = (agent: CrewAgent, action: CrewAction, message?: string) => {
    let patch: Partial<CrewAgent>;
    if (action === "message") {
      if (!message) return;
      patch = { task: message, last: { from: "你", text: message } };
    } else {
      const next = CREW_STEER_PATCHES[action];
      patch = {
        ...next,
        started: agent.started ?? Date.now(),
        ended: next.status === "active" ? undefined : Date.now(),
      };
    }
    setRuns((all) =>
      all.map((run) =>
        run.id === project ? { ...run, root: updateAgent(run.root, agent.id, patch) } : run,
      ),
    );
  };

  const projects = runs.map(({ id, name, root }) => {
    const agents = members(root);
    const working = agents.filter((agent) => agent.status === "active").length;
    const needsYou = agents.filter(
      ({ status }) => status === "waiting" || status === "failed",
    ).length;
    return { id, name, working, needsYou };
  });

  return (
    <AgentCrew
      className="w-full min-w-0 max-w-[760px]"
      projects={projects}
      project={project}
      onProjectChange={setProject}
      data={{ root: current.root, handoffs: current.handoffs }}
      onSteer={steer}
    />
  );
}
