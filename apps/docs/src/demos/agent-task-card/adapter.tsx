"use client";

import { AgentTaskCard, type AgentTaskCardData, type AgentTaskPriority } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";

interface ExternalJobPayload {
  jobName: string;
  level: AgentTaskPriority;
  statusLabel: string;
  completion: number;
  members: readonly { uid: string; title: string; tint?: string }[];
  steps: readonly {
    key: string;
    summary: string;
    phase: "todo" | "live" | "done";
    owner: string;
    liveHint?: string;
    attempts?: number;
    retryNote?: string;
  }[];
}

const EXTERNAL_JOB: ExternalJobPayload = {
  jobName: "设计系统无障碍回归",
  level: "high",
  statusLabel: "回归验证中",
  completion: 58,
  members: [
    { uid: "planner", title: "规划助手", tint: "#0190fe" },
    { uid: "engineer", title: "研发助手", tint: "#13b3a0" },
    { uid: "auditor", title: "巡检助手", tint: "#8b5cf6" },
  ],
  steps: [
    { key: "t1", summary: "整理全量交互组件清单", phase: "done", owner: "planner" },
    {
      key: "t2",
      summary: "修复焦点环与键盘导航",
      phase: "done",
      owner: "engineer",
      attempts: 2,
      retryNote: "菜单 Esc 焦点补修",
    },
    {
      key: "t3",
      summary: "核对双主题对比度阈值",
      phase: "live",
      owner: "auditor",
      liveHint: "正在校验深色模式下 14 组语义令牌",
    },
  ],
};

const PRIORITIES: readonly { id: AgentTaskPriority; label: string }[] = [
  { id: "urgent", label: "紧急" },
  { id: "high", label: "高" },
  { id: "medium", label: "中" },
  { id: "low", label: "低" },
];

const adaptExternalJob = (raw: ExternalJobPayload): AgentTaskCardData => ({
  title: raw.jobName,
  priority: raw.level,
  status: raw.statusLabel,
  progress: raw.completion,
  agents: raw.members.map((m) => ({ id: m.uid, name: m.title, color: m.tint })),
  subtasks: raw.steps.map((step) => ({
    id: step.key,
    label: step.summary,
    state: step.phase,
    agentId: step.owner,
    activity: step.liveHint,
    retries: step.attempts,
    retry: step.retryNote ? { count: step.attempts, reason: step.retryNote } : undefined,
  })),
});

export default function AgentTaskCardAdapterDemo() {
  const [priority, setPriority] = useState<AgentTaskPriority>("high");

  return (
    <div className="mx-auto flex w-full max-w-[420px] flex-col items-center gap-4 p-2">
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {PRIORITIES.map((item) => (
          <Button
            key={item.id}
            size="sm"
            variant={priority === item.id ? "primary" : "outline"}
            onClick={() => setPriority(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>
      <AgentTaskCard
        data={EXTERNAL_JOB}
        adapter={adaptExternalJob}
        priority={priority}
        defaultOpen
      />
    </div>
  );
}
