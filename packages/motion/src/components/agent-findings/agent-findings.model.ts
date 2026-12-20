import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { AgentFindingsLabels, Finding } from "./agent-findings.types.js";

export const DEFAULT_AGENT_FINDINGS_LABELS: AgentFindingsLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无检查任务",
  title: "并行检查",
  status: { running: "检查中", done: "已完成", paused: "已暂停", failed: "检查失败" },
  severity: { critical: "严重", warning: "警告", note: "提示" },
  checks: (done, total) => `${done}/${total} 项检查`,
  agentList: "智能体检查进度",
  latest: "最新发现",
  noFindings: "暂无发现",
  clearFilter: (agent) => `清除筛选，当前仅显示${agent}`,
  relativeTime: (seconds) => {
    if (seconds < 5) return "刚刚";
    if (seconds < 60) return `${seconds}秒`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}分钟`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}小时`;
    return `${Math.floor(seconds / 86400)}天`;
  },
};

export type Counts = { critical: number; warning: number };
export const emptyCounts: Counts = { critical: 0, warning: 0 };

export function summarize(findings: readonly Finding[]) {
  const total = { ...emptyCounts };
  const counts = new Map<string, Counts>();
  for (const { agentId, severity } of findings) {
    if (severity === "note") continue;
    const current = counts.get(agentId) ?? { ...emptyCounts };
    current[severity]++;
    total[severity]++;
    counts.set(agentId, current);
  }
  return { total, counts };
}

export function latestFindings(
  findings: readonly Finding[],
  filter: string | undefined,
  rows: number,
) {
  const recent: Finding[] = [];
  const limit = Math.max(1, Math.floor(rows));
  for (const item of findings) {
    if (filter !== undefined && item.agentId !== filter) continue;
    if (recent.length === limit && recent[limit - 1]!.at >= item.at) continue;
    const index = recent.findIndex((other) => other.at < item.at);
    if (index < 0) recent.push(item);
    else recent.splice(index, 0, item);
    if (recent.length > limit) recent.pop();
  }
  return recent;
}
