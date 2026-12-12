import type { Checkpoint } from "./agent-checkpoints.types.js";

export interface CheckpointNode {
  point: Checkpoint;
  parent: CheckpointNode | undefined;
  index: number;
  attempt: number;
  fork: boolean;
  continued: boolean;
  active: boolean;
}

const markPath = (current: CheckpointNode | undefined) => {
  for (let node = current; node; node = node.parent) node.active = true;
};

export const checkpointHistory = (points: readonly Checkpoint[], head: string | undefined) => {
  const nodes: CheckpointNode[] = [];
  const byId = new Map<string | undefined, CheckpointNode>();
  let attempts = 0;
  let cost: number | undefined;
  for (const point of points) {
    const parent = byId.get(point.parent);
    const fork = Boolean(parent?.continued);
    const attempt = parent && !fork ? parent.attempt : ++attempts;
    if (parent) parent.continued = true;
    const node = {
      point,
      parent,
      index: nodes.length,
      attempt,
      fork,
      continued: false,
      active: false,
    };
    nodes.push(node);
    byId.set(point.id, node);
    if (point.cost !== undefined) cost = (cost ?? 0) + point.cost;
  }
  const current = byId.get(head) ?? nodes.at(-1);
  markPath(current);
  return { nodes, current, attempts, cost };
};

export type CheckpointHistory = ReturnType<typeof checkpointHistory>;
