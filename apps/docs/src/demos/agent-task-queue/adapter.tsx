"use client";

import { AgentTaskQueue, type AgentTaskQueueData, type TaskQueueJobIcon } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";

interface ExternalQueuePayload {
  assignee: { code: string; name: string; color: string };
  finishedToday: number;
  tasks: readonly {
    taskId: string;
    subject: string;
    summary: string;
    category: TaskQueueJobIcon;
    ratio?: number;
    estSeconds: number;
    toolCalls: number;
  }[];
}

const EXTERNAL_QUEUE: ExternalQueuePayload = {
  assignee: { code: "audit-helper", name: "合规核验助手", color: "var(--ui-palette-purple)" },
  finishedToday: 14,
  tasks: [
    {
      taskId: "t1",
      subject: "导出年度合规审计报告",
      summary: "汇总近四个季度权限变更与操作日志，生成带签名的合规归档包。",
      category: "shield",
      ratio: 0.64,
      estSeconds: 31,
      toolCalls: 5,
    },
    {
      taskId: "t2",
      subject: "核对重复扣款账单 #4821",
      summary: "比对网关回调与财务流水，确认是否存在重复扣款并生成退款凭证。",
      category: "credit-card",
      estSeconds: 35,
      toolCalls: 4,
    },
    {
      taskId: "t3",
      subject: "处理企业席位扩容申请",
      summary: "为华东研发团队新增 25 个并发席位，同步刷新配额并通知管理员。",
      category: "package",
      estSeconds: 48,
      toolCalls: 2,
    },
  ],
};

const adaptQueuePayload = (raw: ExternalQueuePayload): AgentTaskQueueData => ({
  agent: { id: raw.assignee.code, name: raw.assignee.name, color: raw.assignee.color },
  completedToday: raw.finishedToday,
  jobs: raw.tasks.map((task) => ({
    id: task.taskId,
    title: task.subject,
    description: task.summary,
    icon: task.category,
    progress: task.ratio,
    durationSec: task.estSeconds,
    toolCount: task.toolCalls,
  })),
});

export default function AgentTaskQueueAdapterDemo() {
  const [open, setOpen] = useState(false);

  return (
    <div className="mx-auto flex min-h-[260px] w-full max-w-[420px] flex-col items-center gap-4 p-2">
      <div className="flex items-center justify-center gap-2">
        <Button size="sm" variant="outline" onClick={() => setOpen((prev) => !prev)}>
          {open ? "外部收起叠卡" : "外部展开列表"}
        </Button>
      </div>
      <AgentTaskQueue
        data={EXTERNAL_QUEUE}
        adapter={adaptQueuePayload}
        open={open}
        onOpenChange={setOpen}
      />
    </div>
  );
}
