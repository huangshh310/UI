"use client";

import { AgentChatScreen, type AgentChatScreenData } from "@matt-ui/screens";
import { RAW_ORCHESTRATION_SESSION, type RawOrchestrationSession } from "./data";

const adaptSession = (raw: RawOrchestrationSession): AgentChatScreenData => ({
  sessionTitle: raw.roomTitle,
  orchestratorName: raw.leadName,
  orchestratorStatus: "running",
  messages: raw.logs.map((item) => ({
    id: item.key,
    role: item.kind,
    sender: item.author,
    content: item.body,
    timestamp: item.at,
  })),
  subagents: raw.workers.map((worker) => ({
    id: worker.key,
    name: worker.title,
    role: worker.specialty,
    status: worker.state,
    currentStep: worker.task,
    progress: worker.pct,
  })),
  brief: {
    title: raw.specTitle,
    fields: [
      { id: "goal", label: "核心目标", type: "text", value: raw.specGoal, required: true },
      { id: "notes", label: "验收约束", type: "textarea", value: raw.specNotes },
    ],
  },
});

export default function AgentChatScreenAdapterDemo() {
  return (
    <AgentChatScreen
      data={RAW_ORCHESTRATION_SESSION}
      adapter={adaptSession}
      labels={{
        subagentsTitle: "执行节点队列",
        briefSubmitAction: "下发至执行节点",
      }}
    />
  );
}
