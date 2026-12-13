"use client";

import { AgentRoadmap, type RoadmapLane } from "@matt-ui/ui";
import { ChartColumn, FileText, GitBranch, Globe, Layers, ShieldCheck } from "lucide-react";
import { useState } from "react";

const writer = { id: "writer", name: "文档助手", color: "var(--ui-primary)" };
const lanes: RoadmapLane[] = [
  {
    id: "node",
    name: "将 1,284 个仓库迁移到 Node 22",
    icon: <GitBranch />,
    agent: { id: "migrator", name: "迁移助手", color: "oklch(from var(--ui-primary) l c 240)" },
    start: "2026-03-02",
    target: "2026-05-15",
    projected: "2026-06-26",
    progress: 0.78,
    progressLabel: "1,002 / 1,284 个仓库",
    status: "仓库 1,003 · 修复 2 项失败测试",
    working: true,
    history: [0.03, 0.09, 0.17, 0.26, 0.34, 0.41, 0.49, 0.54, 0.59, 0.62, 0.65, 0.68, 0.71, 0.75],
    milestones: [{ date: "2026-04-10", label: "核心仓库迁移完成" }],
  },
  {
    id: "embed",
    name: "回填商品嵌入向量",
    icon: <Layers />,
    agent: { id: "indexer", name: "索引助手", color: "oklch(from var(--ui-primary) l c 178)" },
    start: "2026-06-01",
    target: "2026-07-31",
    projected: "2026-08-07",
    progress: 0.12,
    progressLabel: "140 万 / 1,180 万条",
    status: "3 个服务等待 Node 22 迁移",
    working: true,
    after: "node",
  },
  {
    id: "docs",
    name: "把文档翻译成 6 种语言",
    agent: writer,
    icon: <Globe />,
    start: "2026-04-06",
    target: "2026-07-03",
    progress: 0.64,
    progressLabel: "已完成 4 种语言",
    status: "日语 · 212 / 340 页",
    working: true,
    history: [0.04, 0.09, 0.18, 0.24, 0.29, 0.4, 0.49, 0.55, 0.62],
    milestones: [
      { date: "2026-05-08", label: "首批译文发布" },
      { date: "2026-06-19", label: "术语校对" },
    ],
  },
  {
    id: "review",
    name: "对 340 个合并请求进行安全审查",
    icon: <ShieldCheck />,
    agent: { id: "reviewer", name: "审查助手", color: "oklch(from var(--ui-primary) l c 355)" },
    start: "2026-05-04",
    target: "2026-07-03",
    progress: 0.55,
    progressLabel: "187 / 340 个合并请求",
    status: "等待批准 3 项依赖升级",
    needs: { text: "3 项依赖升级需要你确认", action: "批准升级" },
  },
  {
    id: "notes",
    name: "撰写 v4 发布说明",
    icon: <FileText />,
    agent: writer,
    start: "2026-07-13",
    target: "2026-08-07",
    progress: 0,
    progressLabel: "文档与审查完成后开始",
    status: "排队中",
    after: ["docs", "review"],
  },
  {
    id: "churn",
    name: "第二季度客户流失分析",
    icon: <ChartColumn />,
    agent: { id: "analyst", name: "分析助手", color: "var(--ui-warning)" },
    start: "2026-03-16",
    target: "2026-06-05",
    projected: "2026-06-03",
    progress: 1,
    progressLabel: "报告已发送给 4 人",
    status: "已标记 3 个高风险账户",
  },
];

export function AgentRoadmapBasic() {
  const [tasks, setTasks] = useState(lanes);
  return (
    <AgentRoadmap
      className="mx-auto max-w-[804px]"
      title=""
      lanes={tasks}
      from="2025-12-01"
      to="2026-11-09"
      today="2026-06-09"
      onAction={(lane) =>
        setTasks((current) =>
          current.map((item) =>
            item.id === lane.id
              ? { ...item, needs: undefined, status: "依赖升级已批准，继续审查", working: true }
              : item,
          ),
        )
      }
    />
  );
}
