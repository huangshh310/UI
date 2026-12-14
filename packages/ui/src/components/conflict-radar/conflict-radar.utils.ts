/**
 * ConflictRadar 的纯函数：重叠判定、行状态、计数与文案。
 */
import type { RadarAgent, RadarEdit, RadarFile, RadarFileState } from "./conflict-radar.types.js";

const overlaps = (a: RadarEdit, b: RadarEdit): boolean =>
  a.agentId !== b.agentId && a.lines[0] <= b.lines[1] && b.lines[0] <= a.lines[1];

/** 与该文件上其他编辑重叠的 agentId 集合 */
export const conflictAgents = (file: RadarFile): Set<string> => {
  const hit = new Set<string>();
  for (const a of file.edits) {
    for (const b of file.edits) {
      if (overlaps(a, b)) {
        hit.add(a.agentId);
        hit.add(b.agentId);
      }
    }
  }
  return hit;
};

export const fileState = (file: RadarFile, resolved: Record<string, string>): RadarFileState => {
  if (conflictAgents(file).size === 0) return "clean";
  return resolved[file.path] ? "settled" : "conflict";
};

/** 与指定智能体编辑重叠的其他智能体名字 */
export const overlapNames = (file: RadarFile, agentId: string, agents: RadarAgent[]): string[] => {
  const mine = file.edits.filter((e) => e.agentId === agentId);
  const names = new Set<string>();
  for (const edit of file.edits) {
    if (edit.agentId === agentId) continue;
    if (mine.some((m) => overlaps(m, edit))) {
      names.add(agents.find((a) => a.id === edit.agentId)?.name ?? edit.agentId);
    }
  }
  return [...names];
};

export const linesLabel = ([from, to]: [number, number]): string =>
  from === to ? `Line ${from}` : `lines ${from}–${to}`;

/** 冲突行所有重叠编辑的并集区间，用于 pick 头部的 where */
export const conflictSpan = (file: RadarFile): [number, number] => {
  const hit = conflictAgents(file);
  const ranges = file.edits.filter((e) => hit.has(e.agentId));
  return [Math.min(...ranges.map((e) => e.lines[0])), Math.max(...ranges.map((e) => e.lines[1]))];
};

export const splitPath = (path: string): { dir: string; name: string } => {
  const idx = path.lastIndexOf("/");
  return idx < 0
    ? { dir: "", name: path }
    : { dir: path.slice(0, idx + 1), name: path.slice(idx + 1) };
};

export interface AgentCounts {
  files: number;
  conflicts: number;
  kept: number;
}

export const agentCounts = (
  agent: RadarAgent,
  files: RadarFile[],
  resolved: Record<string, string>,
): AgentCounts => {
  let filesTouched = 0;
  let conflicts = 0;
  let kept = 0;
  for (const file of files) {
    const mine = file.edits.some((e) => e.agentId === agent.id);
    if (!mine) continue;
    filesTouched += 1;
    if (conflictAgents(file).has(agent.id)) conflicts += 1;
    if (resolved[file.path] === agent.id) kept += 1;
  }
  return { files: filesTouched, conflicts, kept };
};

export const mergeLabel = (
  unresolved: number,
  running: number,
  branches: number,
  merged: boolean,
): string => {
  if (merged) return "Merged";
  if (unresolved > 0) return `${unresolved} conflict${unresolved > 1 ? "s" : ""} to settle`;
  if (running > 0) return `Waiting for ${running} agent${running > 1 ? "s" : ""}`;
  return `Merge ${branches} branches`;
};
