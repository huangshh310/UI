"use client";

import { AgentChatProgressScreen, type AgentChatProgressData } from "@matt-ui/screens";
import { RAW_PIPELINE_STATUS, type RawPipelineStatus } from "./data";

const adaptPipeline = (raw: RawPipelineStatus): AgentChatProgressData => ({
  title: raw.taskTitle,
  runStatus: raw.state,
  elapsedLabel: raw.elapsed,
  messages: [
    {
      id: "m-1",
      role: "assistant",
      content: "已完成全部阶段汇总，可点击右侧产物卡片审阅周报摘要。",
    },
  ],
  steps: raw.stages.map((stage) => ({
    id: stage.key,
    title: stage.name,
    status: stage.done ? "completed" : "running",
    durationMs: stage.ms,
  })),
  artifacts: raw.outputs.map((out) => ({
    id: out.key,
    title: out.fileName,
    kind: out.format,
    previewText: out.snippet,
    ready: true,
  })),
  contextSources: raw.inputs.map((item) => ({
    id: item.key,
    category: item.kind,
    label: item.title,
  })),
});

export default function AgentChatProgressScreenAdapterDemo() {
  return (
    <AgentChatProgressScreen
      data={RAW_PIPELINE_STATUS}
      adapter={adaptPipeline}
      labels={{ progressHeading: "流水线实时进度" }}
    />
  );
}
