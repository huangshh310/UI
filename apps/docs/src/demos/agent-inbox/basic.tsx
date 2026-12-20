"use client";

/**
 * 示例：AgentInbox 三列看板展示待确认、运行中与已完成的智能体任务。
 * 展开「迁移用户表」可看到模型名、最近步骤与批准 / 拒绝操作；回调里更新任务数据后，
 * 卡片显示确认对勾并以滑入动画落入对应分栏。
 */
import { AgentInbox, type AgentInboxStatus, type AgentInboxTask } from "@matt-ui/ui";
import { useState } from "react";
import { buildInboxTasks } from "./data";

export default function AgentInboxBasicDemo() {
  const [tasks, setTasks] = useState<AgentInboxTask[]>(() => buildInboxTasks(Date.now()));
  const [opened, setOpened] = useState<string>();

  const move = (id: string, status: AgentInboxStatus, patch?: Partial<AgentInboxTask>) =>
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, ...patch, status, failed: false } : task)),
    );

  return (
    <div className="grid w-full max-w-5xl gap-2">
      <AgentInbox
        data={tasks}
        defaultExpanded={["migrate"]}
        onApprove={(id) => move(id, "done", { elapsed: "刚刚" })}
        onReject={(id) => move(id, "done", { elapsed: "已拒绝" })}
        onRetryTask={(id) => move(id, "running", { startedAt: Date.now() })}
        onOpen={(id) => setOpened(tasks.find((task) => task.id === id)?.title)}
      />
      <p aria-live="polite" className="m-0 min-h-4 px-1 text-xs text-muted-foreground">
        {opened && `已打开「${opened}」的详情`}
      </p>
    </div>
  );
}
