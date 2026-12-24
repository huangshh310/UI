"use client";

import { ResearchSidebar, type ResearchSidebarData } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";

interface LabWorkspacePayload {
  title: string;
  sourceTotal: number;
  topicName: string;
  docs: { key: string; name: string; count: number }[];
  researcher: string;
  dept: string;
}

const RAW_LAB: LabWorkspacePayload = {
  title: "气候数据智库",
  sourceTotal: 214,
  topicName: "沿海热岛监测",
  docs: [
    { key: "doc-a", name: "气象站采样记录", count: 19 },
    { key: "doc-b", name: "卫星遥感对比", count: 8 },
  ],
  researcher: "顾南溪",
  dept: "环境分析组",
};

const adaptLab = (src: LabWorkspacePayload): ResearchSidebarData => ({
  brand: { name: src.title },
  primary: { label: "新建分析简报", shortcut: "⌘N" },
  nav: [{ id: "sources", label: "数据源", icon: "sources", meta: src.sourceTotal }],
  notebook: {
    title: src.topicName,
    items: [
      ...src.docs.map((d) => ({
        id: d.key,
        label: d.name,
        icon: "notes" as const,
        meta: d.count,
      })),
      { id: "ask-lab", label: "智能问答检索", agent: true, shortcut: "⌘J" },
    ],
  },
  sources: {
    count: src.sourceTotal,
    apps: [
      { id: "s1", label: "数据集", tone: "dataset" },
      { id: "s2", label: "论文库", tone: "papers" },
    ],
  },
  model: { name: "Scout 2 Pro" },
  user: { name: src.researcher, detail: src.dept },
});

export default function ResearchSidebarAdapterDemo() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => setCollapsed((v) => !v)}>
          {collapsed ? "外部控制：展开侧边栏" : "外部控制：收起为窄轨"}
        </Button>
      </div>
      <div className="flex h-[620px] justify-center rounded-2xl border border-border/70 bg-card p-3">
        <ResearchSidebar
          data={RAW_LAB}
          adapter={adaptLab}
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
          defaultDeepResearch
          onSearch={() => {}}
          label="研究知识库侧边栏（Adapter 示例）"
        />
      </div>
    </div>
  );
}
