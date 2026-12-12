import type { AgentBranchesProps, BranchAgent, BranchTask } from "./agent-branches.types.js";
import { branchPalette, branchTones } from "./agent-branches.variants.js";

export interface Lane {
  agent: BranchAgent;
  tasks: BranchTask[];
  children: Lane[];
  index: number;
  row: number;
  color: string;
  start: number;
  end: number;
  join: number;
}

export interface Fork {
  parent: Lane;
  start: number;
  join: number;
  lanes: Lane[];
}

const createLanes = (agents: readonly BranchAgent[]) => {
  const byId = new Map<string, Lane>();
  for (const [index, agent] of agents.entries()) {
    byId.set(agent.id, {
      agent,
      index,
      row: 0,
      color: branchTones[agent.tone ?? branchPalette[index % branchPalette.length]!],
      tasks: [],
      children: [],
      start: agent.start ?? Infinity,
      end: agent.end ?? 0,
      join: 0,
    });
  }
  return byId;
};
const buildTree = (agents: readonly BranchAgent[], tasks: readonly BranchTask[]) => {
  const byId = createLanes(agents);
  for (const task of tasks) {
    const lane = byId.get(task.agent);
    if (!lane || task.end <= task.start) continue;
    lane.tasks.push(task);
    lane.start = Math.min(lane.start, task.start);
    lane.end = Math.max(lane.end, task.end);
  }
  let root: Lane | undefined;
  for (const lane of byId.values()) {
    if (lane.agent.parent == null) root ??= lane;
    else byId.get(lane.agent.parent)?.children.push(lane);
  }
  return root;
};

// 同时派出的分支在最后一个返回时汇合，提前完成的轨道保留到汇合点。
const collect = (lane: Lane, lanes: Lane[], forks: Fork[]) => {
  lanes.push(lane);
  const groups = new Map<number, Fork>();
  for (const child of lane.children) {
    collect(child, lanes, forks);
    lane.start = Math.min(lane.start, child.start);
    lane.end = Math.max(lane.end, child.end);
    let fork = groups.get(child.start);
    if (!fork) {
      fork = { parent: lane, start: child.start, join: child.end, lanes: [] };
      groups.set(child.start, fork);
      forks.push(fork);
    }
    fork.join = Math.max(fork.join, child.end);
    fork.lanes.push(child);
  }
  if (!Number.isFinite(lane.start)) lane.start = 0;
  lane.end = Math.max(lane.end, lane.start);
};

const assignRows = (forks: Fork[]) => {
  const freeAt: number[] = [Infinity];
  for (const fork of forks) {
    for (const child of fork.lanes) {
      let row = fork.parent.row + 1;
      while (row < freeAt.length && freeAt[row]! > fork.start) row++;
      freeAt[row] = fork.join;
      child.row = row;
      child.join = fork.join;
    }
  }
  return freeAt.length;
};

export const arrangeBranches = ({
  agents,
  tasks,
  duration,
  window: width,
}: Pick<AgentBranchesProps, "agents" | "tasks" | "duration" | "window">) => {
  const root = buildTree(agents, tasks);
  const lanes: Lane[] = [];
  const forks: Fork[] = [];
  if (root) {
    root.start = 0;
    collect(root, lanes, forks);
  }
  const length = Math.max(duration ?? 0, root?.end ?? 0) || 1;
  if (root) root.end = root.join = length;
  forks.sort((a, b) => a.start - b.start || lanes.indexOf(a.parent) - lanes.indexOf(b.parent));
  const rows = assignRows(forks);
  const first = forks[0];
  const span = width && width > 0 ? Math.min(length, width) : length * 0.75;
  return {
    lanes,
    forks,
    rows,
    length,
    span,
    initial: first ? (first.start + first.join) / 2 : length / 2,
  };
};
export type BranchRun = ReturnType<typeof arrangeBranches>;

export const usageAt = (lane: Lane, now: number) => {
  let total = lane.agent.base ?? 0;
  for (const task of lane.tasks) {
    if (now > task.start)
      total += (task.tokens ?? 0) * Math.min(1, (now - task.start) / (task.end - task.start));
  }
  for (const child of lane.children) if (now >= child.end) total += child.agent.summary ?? 0;
  return Math.round(total);
};

export const compactTokens = (n: number) => {
  if (n < 1000) return String(n);
  if (n < 999500) return `${Math.round(n / 1000)}k`;
  return `${Math.round(n / 100000) / 10}M`;
};
