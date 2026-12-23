"use client";

import { AgentMemoryScreen, type AgentMemoryScreenData } from "@matt-ui/screens";
import { RAW_MEMORY_STORE_PAYLOAD, type RawMemoryStorePayload } from "./data";

const adaptMemoryStore = (raw: RawMemoryStorePayload): AgentMemoryScreenData => ({
  title: raw.title,
  subtitle: "通过 adapter 将内部记忆存储载荷转换为待确认审阅与分组管理视图",
  pendingMemories: raw.candidates.map((item) => ({
    id: item.uid,
    content: item.body,
    scope: item.bucket,
    kind: "preference",
    sourceConversation: item.thread,
    extractedAt: item.capturedAt,
  })),
  memories: raw.entries.map((item) => ({
    id: item.uid,
    content: item.body,
    scope: item.bucket,
    kind: "rule",
    source: item.origin,
    lastUsedAt: item.recentUse,
    usageCount: item.hits,
  })),
});

export default function AgentMemoryScreenAdapterDemo() {
  return (
    <AgentMemoryScreen
      data={RAW_MEMORY_STORE_PAYLOAD}
      adapter={adaptMemoryStore}
      labels={{ pendingHeading: "待审核归纳建议" }}
    />
  );
}
