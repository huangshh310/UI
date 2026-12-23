"use client";

import { AgentThreadScreen, type AgentThreadData } from "@matt-ui/screens";
import { RAW_THREAD_TRANSCRIPT, type RawThreadTranscript } from "./data";

const adaptThreadTranscript = (raw: RawThreadTranscript): AgentThreadData => ({
  title: raw.sessionName,
  subtitle: "通过 adapter 将自定义会话记录映射为单线程编排视图",
  agentName: raw.assistant,
  connectionStatus: raw.offline ? "disconnected" : "connected",
  entries: raw.timeline.map((item) => ({
    id: item.key,
    kind: "message",
    role: item.sender,
    author: item.speaker,
    timestamp: item.time,
    content: item.body,
  })),
});

export default function AgentThreadScreenAdapterDemo() {
  return (
    <AgentThreadScreen
      data={RAW_THREAD_TRANSCRIPT}
      adapter={adaptThreadTranscript}
      labels={{ sendAction: "提交追问" }}
    />
  );
}
