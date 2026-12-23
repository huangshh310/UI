"use client";

import { AgentChatRailScreen, type AgentChatRailData } from "@matt-ui/screens";
import { RAW_RESEARCH_DESK_PAYLOAD, type RawResearchDeskPayload } from "./data";

const adaptResearchDesk = (raw: RawResearchDeskPayload): AgentChatRailData => ({
  workspaceName: raw.deskTitle,
  railItems: [{ id: "desk", label: "研究台" }],
  projects: [{ id: "p-main", name: raw.topicName, sessionCount: 1 }],
  sessions: [
    { id: "s-main", projectId: "p-main", title: raw.threadTitle, citationCount: raw.refs.length },
  ],
  messages: [
    { id: "m-q", sessionId: "s-main", role: "user", content: raw.question },
    {
      id: "m-a",
      sessionId: "s-main",
      role: "assistant",
      content: raw.answer,
      citations: raw.refs.map((ref, idx) => ({
        sourceId: ref.key,
        index: idx + 1,
        label: ref.name,
        domain: ref.host,
      })),
    },
  ],
  sources: raw.refs.map((ref, idx) => ({
    id: ref.key,
    index: idx + 1,
    title: ref.name,
    domain: ref.host,
    excerpt: ref.quote,
    href: ref.url,
    relevanceScore: ref.score,
  })),
});

export default function AgentChatRailScreenAdapterDemo() {
  return (
    <AgentChatRailScreen
      data={RAW_RESEARCH_DESK_PAYLOAD}
      adapter={adaptResearchDesk}
      labels={{ findingsHeading: "外部接口检索发现" }}
    />
  );
}
