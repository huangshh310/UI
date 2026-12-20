import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { AgentFleetLabels, FleetAgent, FleetStatus } from "./agent-fleet.types.js";

export const DEFAULT_AGENT_FLEET_LABELS: AgentFleetLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无智能体数据",
  title: "智能体分组",
  statusRunning: "运行中",
  statusDone: "已完成",
  statusWaiting: "待确认",
  statusFailed: "失败",
  statusQueued: "排队中",
  statusStopped: "已停止",
  summaryCounts: (leads, subagents) => `${leads} 个主智能体 / ${subagents} 个子智能体`,
  summaryRunning: (count) => `${count} 个运行中`,
  summaryWaiting: (count) => `${count} 个待确认`,
  progressWaiting: (count) => `${count} 个待确认`,
  progressFailed: (count) => `${count} 个失败`,
  progressDone: (count) => `${count} 个全部完成`,
  progressRunning: (running, total) => `${running}/${total} 运行中`,
  progressQueued: (count) => `${count} 个排队中`,
  progressStopped: (count) => `${count} 个已停止`,
  stepCount: (count) => `${count} 项任务`,
  stepsHeading: "任务",
  stepsCompleted: (done, total) => `${done}/${total} 已完成`,
  shortcutWaiting: "答复",
  shortcutFailed: "处理",
  promptWaiting: "需要你确认",
  promptFailed: "执行失败",
  approve: "批准",
  reject: "拒绝",
  retryAction: "重试",
  dismiss: "忽略",
  subagentsLabel: (name) => `${name}的子智能体`,
  tasksDialogLabel: (name) => `${name}的任务`,
};

export function formatFleetValue(value: number): string {
  return `$${value.toFixed(2)}`;
}

export function fleetStateLabel(status: FleetStatus, labels: AgentFleetLabels): string {
  switch (status) {
    case "running":
      return labels.statusRunning;
    case "done":
      return labels.statusDone;
    case "waiting":
      return labels.statusWaiting;
    case "failed":
      return labels.statusFailed;
    case "queued":
      return labels.statusQueued;
    case "stopped":
      return labels.statusStopped;
  }
}

export function fleetDuration(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  if (seconds < 60) return `${seconds}s`;
  return `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s`;
}

export function summarizeFleet(agents: readonly FleetAgent[]) {
  const result = {
    count: 0,
    running: 0,
    waiting: 0,
    done: 0,
    failed: 0,
    queued: 0,
    stopped: 0,
    cost: 0,
    depth: 0,
  };
  function visit(nodes: readonly FleetAgent[], depth: number) {
    for (const node of nodes) {
      result.count++;
      result[node.status]++;
      result.cost += node.cost ?? 0;
      result.depth = Math.max(result.depth, depth);
      if (node.children) visit(node.children, depth + 1);
    }
  }
  visit(agents, 1);
  return result;
}

export type FleetSummary = ReturnType<typeof summarizeFleet>;

export function fleetOverview(agents: readonly FleetAgent[]) {
  const totals = { count: 0, running: 0, waiting: 0, cost: 0, depth: 1 };
  const branches = agents.map((agent) => {
    const stats = summarizeFleet(agent.children ?? []);
    totals.depth = Math.max(totals.depth, stats.depth);
    totals.count += stats.count;
    totals.running += stats.running + Number(agent.status === "running");
    totals.waiting += stats.waiting + Number(agent.status === "waiting");
    const cost = (agent.cost ?? 0) + stats.cost;
    totals.cost += cost;
    return { agent, stats, cost };
  });
  return { totals, branches };
}

export function fleetProgress(stats: FleetSummary, labels: AgentFleetLabels): string {
  if (stats.waiting) return labels.progressWaiting(stats.waiting);
  if (stats.failed) return labels.progressFailed(stats.failed);
  if (stats.done === stats.count) return labels.progressDone(stats.count);
  if (stats.running) return labels.progressRunning(stats.running, stats.count);
  if (stats.queued) return labels.progressQueued(stats.queued);
  return labels.progressStopped(stats.stopped);
}
