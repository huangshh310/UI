"use client";

/**
 * 示例：AgentHandoff 展示一篇发布文章在三位代理之间的接力——
 * 曲线连接 + 流动光点，交接卡区分「随交接传递」与「途中丢失」；分配与恢复由使用者处理。
 */
import { AgentHandoff, type AgentHandoffData } from "@matt-ui/ui";
import { useState } from "react";
import { HANDOFF_DATA } from "./data";

export default function AgentHandoffBasicDemo() {
  const [data, setData] = useState<AgentHandoffData>(HANDOFF_DATA);

  // 业务方收到回调后更新自己的数据：恢复把条目标回已传递，分配给空闲代理写入任务
  const restore = (id: string) =>
    setData((prev) => ({
      ...prev,
      handoffs: prev.handoffs.map((group) => ({
        ...group,
        items: group.items.map((item) => (item.id === id ? { ...item, lost: false } : item)),
      })),
    }));
  const assign = (id: string) =>
    setData((prev) => ({
      ...prev,
      agents: prev.agents.map((agent) =>
        agent.id === id ? { ...agent, status: "working", task: "终审发布文章" } : agent,
      ),
    }));

  return (
    <AgentHandoff
      className="max-w-5xl"
      title="发布文章接力"
      data={data}
      onAssign={assign}
      onRestore={restore}
    />
  );
}
