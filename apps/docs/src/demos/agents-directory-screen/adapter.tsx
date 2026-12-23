"use client";

import { AgentsDirectoryScreen, type AgentsDirectoryData } from "@matt-ui/screens";
import { RAW_TEAM_ROSTER_SNAPSHOT, type RawTeamRosterSnapshot } from "./data";

const adaptTeamRoster = (raw: RawTeamRosterSnapshot): AgentsDirectoryData => ({
  title: raw.workspaceTitle,
  subtitle: "通过 adapter 将团队花名册快照映射为带确定性像素徽标的目录卡片网格",
  teamName: raw.squad,
  agents: raw.entries.map((entry) => ({
    id: entry.code,
    name: entry.displayName,
    role: entry.specialty,
    description: entry.summary,
    status: entry.state,
    model: entry.modelName,
    totalRuns: entry.executions,
    lastActiveAt: entry.recentAt,
    config: {
      temperature: 0.1,
      maxTokens: 16384,
      timeoutSec: 45,
      tools: entry.tools,
    },
    recentRuns: [],
  })),
});

export default function AgentsDirectoryScreenAdapterDemo() {
  return (
    <AgentsDirectoryScreen
      data={RAW_TEAM_ROSTER_SNAPSHOT}
      adapter={adaptTeamRoster}
      labels={{ createButtonLabel: "注册团队智能体" }}
    />
  );
}
