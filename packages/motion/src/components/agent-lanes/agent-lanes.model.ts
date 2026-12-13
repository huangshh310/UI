import type { LaneAgent, LaneTask } from "./agent-lanes.types.js";
export interface LaneBlock {
  task: LaneTask;
  row: number;
  left: number;
  right: number;
  duration: number;
}
export interface LaneRow {
  agent: LaneAgent;
  blocks: LaneBlock[];
  running: boolean;
  waiting: boolean;
}
export interface LaneAnswer {
  start: number;
  approved: boolean;
  at: number;
}
export function laneDuration(ms: number) {
  if (ms < 60000) return Math.max(0, Math.floor(ms / 1000)) + " 秒";
  return Math.floor(ms / 60000) + " 分钟";
}
function resolvedTask(task: LaneTask, answer: LaneAnswer | undefined): LaneTask {
  if (!answer || task.status !== "waiting" || task.start !== answer.start) return task;
  return answer.approved
    ? { ...task, status: "running", end: undefined }
    : { ...task, status: "failed", end: answer.at };
}
function visibleBlock(task: LaneTask, row: number, now: number, span: number) {
  const cutoff = now - span;
  const end = Math.min(now, task.end ?? now);
  if (end <= cutoff || task.start > now || end < task.start) return;
  const left = Math.max(0, (task.start - cutoff) / span);
  return { task, row, left, right: (end - cutoff) / span, duration: end - task.start };
}
export function laneModel(
  agents: readonly LaneAgent[],
  tasks: readonly LaneTask[],
  answers: Map<string, LaneAnswer>,
  now: number,
  span: number,
) {
  const rows: LaneRow[] = agents.map((agent) => ({
    agent,
    blocks: [],
    waiting: false,
    running: false,
  }));
  const indices = new Map(agents.map((a, i) => [a.id, i]));
  const visible = new Map<string, LaneBlock>();
  let waiting = 0,
    running = 0;
  for (const source of tasks) {
    const index = indices.get(source.agentId);
    if (index === undefined) continue;
    const task = resolvedTask(source, answers.get(source.id));
    const block = visibleBlock(task, index, now, span);
    if (!block) continue;
    const row = rows[index]!;
    row.blocks.push(block);
    visible.set(task.id, block);
    if (task.status === "waiting") {
      waiting++;
      row.waiting = true;
    }
    if (task.status === "running") {
      running++;
      row.running = true;
    }
  }
  for (const row of rows) row.blocks.sort((a, b) => a.task.start - b.task.start);
  const links = laneLinks(visible, rows, indices);
  return { rows, links, running, waiting };
}
function laneLinks(visible: Map<string, LaneBlock>, rows: LaneRow[], indices: Map<string, number>) {
  const links = [];
  for (const source of visible.values()) {
    const { handoffTo, end } = source.task;
    if (!handoffTo || end === undefined) continue;
    const index = indices.get(handoffTo);
    const target =
      visible.get(handoffTo) ??
      (index === undefined ? undefined : rows[index]?.blocks.find((b) => b.task.start >= end));
    if (target && source.row !== target.row) links.push({ source, target });
  }
  return links;
}
export type LaneModel = ReturnType<typeof laneModel>;
