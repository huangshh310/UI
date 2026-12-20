"use client";

import { PetriNet, type PetriNetData } from "@matt-ui/ui";
import { RAW_WORKFLOW_GRAPH, type RawWorkflowGraph } from "./data";

const toPetriData = (graph: RawWorkflowGraph): PetriNetData => ({
  name: graph.pipelineName,
  places: graph.states.map((s) => ({
    id: s.key,
    label: s.title,
    col: s.x,
    row: s.y,
    tokens: s.initial,
    kind: s.terminal ? "end" : undefined,
  })),
  transitions: graph.jobs.map((j) => ({
    id: j.key,
    label: j.title,
    col: j.x,
    row: j.y,
    inputs: j.needs,
    outputs: j.produces,
    agent: { id: j.key, name: j.owner },
  })),
});

export default function PetriNetAdapter() {
  return (
    <PetriNet
      className="max-w-2xl"
      data={RAW_WORKFLOW_GRAPH}
      adapter={toPetriData}
      palette={["#6366f1", "#0ea5e9", "#10b981"]}
      labels={{ tokens: "枚令牌", fired: "步完成", trigger: "运行任务" }}
      onFire={() => {}}
    />
  );
}
