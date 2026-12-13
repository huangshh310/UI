import type { FleetAgent } from "./agent-fleet.types.js";
export function fleetDuration(ms: number) {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  if (seconds < 60) return seconds + "s";
  return Math.floor(seconds / 60) + "m " + String(seconds % 60).padStart(2, "0") + "s";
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
export function fleetProgress(stats: FleetSummary) {
  if (stats.waiting) return stats.waiting + " 个待确认";
  if (stats.failed) return stats.failed + " 个失败";
  if (stats.done === stats.count) return stats.count + " 个全部完成";
  if (stats.running) return stats.running + "/" + stats.count + " 运行中";
  if (stats.queued) return stats.queued + " 个排队中";
  return stats.stopped + " 个已停止";
}
