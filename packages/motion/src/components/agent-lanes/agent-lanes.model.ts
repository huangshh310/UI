import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { AgentLanesLabels, LaneAgent, LaneTask, LaneTaskStatus } from "./agent-lanes.types.js";

export const DEFAULT_AGENT_LANES_LABELS: AgentLanesLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无泳道任务数据",
  title: "智能体",
  statusDone: "已完成",
  statusRunning: "运行中",
  statusWaiting: "待确认",
  statusFailed: "失败",
  agentIdle: "空闲",
  runningCount: (count) => `${count} 个运行中`,
  waitingCount: (count) => `${count} 个待确认`,
  noWaiting: "没有待确认任务",
  windowSpan: (duration) => `近 ${duration}`,
  nowTick: "现在",
  durationSeconds: (seconds) => `${seconds} 秒`,
  durationMinutes: (minutes) => `${minutes} 分钟`,
  defaultAsk: "是否允许继续执行此任务？",
  approve: "批准",
  reject: "拒绝",
  openAction: "打开",
  approvalDialogLabel: (title) => `${title}审批`,
  detailDialogLabel: (title) => `${title}详情`,
  taskAriaLabel: (title, status, agent, duration) => `${title} ${status}，${agent}，${duration}`,
};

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

export function laneStateLabel(status: LaneTaskStatus, labels: AgentLanesLabels): string {
  switch (status) {
    case "done":
      return labels.statusDone;
    case "running":
      return labels.statusRunning;
    case "waiting":
      return labels.statusWaiting;
    case "failed":
      return labels.statusFailed;
  }
}

export function formatLaneDuration(
  ms: number,
  labels: Pick<
    AgentLanesLabels,
    "durationSeconds" | "durationMinutes"
  > = DEFAULT_AGENT_LANES_LABELS,
): string {
  if (ms < 60000) return labels.durationSeconds(Math.max(0, Math.floor(ms / 1000)));
  return labels.durationMinutes(Math.floor(ms / 60000));
}

function visibleBlock(task: LaneTask, row: number, now: number, span: number) {
  const cutoff = now - span;
  const end = Math.min(now, task.end ?? now);
  if (end <= cutoff || task.start > now || end < task.start) return;
  const left = Math.max(0, (task.start - cutoff) / span);
  return { task, row, left, right: (end - cutoff) / span, duration: end - task.start };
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

export function laneModel(
  agents: readonly LaneAgent[],
  tasks: readonly LaneTask[],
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
  let waiting = 0;
  let running = 0;
  for (const task of tasks) {
    const index = indices.get(task.agentId);
    if (index === undefined) continue;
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

export type LaneModel = ReturnType<typeof laneModel>;
