import { createContext, useContext } from "react";
import type { AgentOrgChartLabels, OrgAgentStatus } from "./agent-org-chart.types.js";
import { DEFAULT_AGENT_ORG_CHART_LABELS } from "./agent-org-chart.variants.js";

/** 各部件共享的已合并文案 */
export const OrgLabelsContext = createContext<AgentOrgChartLabels>(DEFAULT_AGENT_ORG_CHART_LABELS);

export const useOrgLabels = () => useContext(OrgLabelsContext);

export function orgStatusLabel(
  status: OrgAgentStatus | undefined,
  labels: AgentOrgChartLabels,
): string {
  if (status === "waiting") return labels.statusWaiting;
  if (status === "idle") return labels.statusIdle;
  return labels.statusWorking;
}
