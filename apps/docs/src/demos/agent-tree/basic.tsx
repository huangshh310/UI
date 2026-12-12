"use client";

/**
 * 示例：AgentTree 展示一次定价页改版任务的实时编排。
 * 运行中节点的耗时与成本每秒递增，「+N 个子代理」可折叠整棵分支为一行汇总。
 */
import { AgentTree } from "@matt-ui/ui";
import type { AgentTreeNode } from "@matt-ui/ui";
import { useEffect, useState } from "react";

const buildResearcher = (startedAt: number): AgentTreeNode => ({
  id: "researcher",
  name: "Researcher",
  task: "对比五家竞品的定价方案。",
  model: "Sonnet 5.5",
  status: "done",
  cost: 0.29,
  started: startedAt + 2_000,
  ended: startedAt + 45_000,
  tools: 6,
  log: "researcher: 已输出 5 家竞品的分层对比表",
  children: [
    {
      id: "crawler",
      name: "Crawler",
      task: "抓取公开定价页面快照。",
      model: "GPT-5",
      status: "done",
      cost: 0.08,
      started: startedAt + 4_000,
      ended: startedAt + 30_000,
    },
    {
      id: "archiver",
      name: "Archiver",
      task: "归档证据截图到知识库。",
      model: "Sonnet 5.5",
      status: "queued",
      cost: 0,
    },
  ],
});

const buildWriter = (startedAt: number, costTick: number): AgentTreeNode => ({
  id: "writer",
  name: "Writer",
  task: "为三档方案撰写文案。",
  model: "Sonnet 5.5",
  status: "running",
  cost: 0.14 + costTick * 0.004,
  started: startedAt + 11_000,
  tools: 3,
  log: "writer: 正在改写专业版的功能列表",
});

const buildCoder = (startedAt: number, costTick: number): AgentTreeNode => ({
  id: "coder",
  name: "Coder",
  task: "实现结账页的升级核对清单。",
  model: "GPT-5",
  status: "running",
  cost: 0.35 + costTick * 0.006,
  started: startedAt + 18_000,
  tools: 5,
  log: "coder: checklist 组件单测通过，准备联调",
});

const buildTree = (startedAt: number, costTick: number): AgentTreeNode => ({
  id: "orchestrator",
  name: "Orchestrator",
  role: "orchestrator",
  task: "周五前上线新的定价页。",
  model: "Opus 5.5",
  status: "running",
  cost: 0.69 + costTick * 0.01,
  started: startedAt,
  tools: 4,
  log: "orchestrator: 已回收竞品对比数据，等待文案与结项清单",
  children: [
    buildResearcher(startedAt),
    buildWriter(startedAt, costTick),
    buildCoder(startedAt, costTick),
  ],
});

export default function AgentTreeBasicDemo() {
  const [startedAt] = useState(() => Date.now() - 32_000);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTick((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  return <AgentTree className="max-w-4xl" root={buildTree(startedAt, tick)} title="代理树" />;
}
