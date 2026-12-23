"use client";

import { AgentTasksScreen, type AgentTasksScreenData } from "@matt-ui/screens";
import { RAW_CALM_TASK_FEED, type RawCalmTaskFeed } from "./data";

const adaptCalmTaskFeed = (raw: RawCalmTaskFeed): AgentTasksScreenData => ({
  title: raw.pageName,
  subtitle: "通过 adapter 将业务任务源数据转换为按项目分组的沉静任务清单",
  projects: raw.buckets.map((bucket) => ({ id: bucket.id, name: bucket.label })),
  tasks: raw.entries.map((entry) => ({
    id: entry.code,
    projectId: entry.bucketId,
    title: entry.subject,
    status: entry.state,
    statusSummary: entry.phrase,
    progressPercent: entry.ratio,
    updatedAtLabel: "刚刚",
    steps: [
      {
        id: `${entry.code}-step`,
        title: "已同步最新任务进展",
        detail: entry.phrase,
        timestampLabel: "10:15",
        status: entry.state === "completed" ? "done" : "active",
      },
    ],
    artifacts: entry.docTitle
      ? [
          {
            id: `${entry.code}-doc`,
            title: entry.docTitle,
            kindLabel: "交付文档",
            updatedAtLabel: "10:15",
          },
        ]
      : [],
  })),
});

export default function AgentTasksScreenAdapterDemo() {
  return (
    <AgentTasksScreen
      data={RAW_CALM_TASK_FEED}
      adapter={adaptCalmTaskFeed}
      labels={{ openArtifactAction: "查看文档" }}
    />
  );
}
