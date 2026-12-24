"use client";

import { AgentOpsSidebar, type AgentOpsSidebarData } from "@matt-ui/motion";
import { useState } from "react";

interface OpsApiPayload {
  tenantName: string;
  pendingApprovals: number;
  bots: readonly {
    code: string;
    title: string;
    active: boolean;
    executions: number;
    channels: readonly { id: string; name: string; kind: "code" | "db" | "webhook" | "docs" }[];
  }[];
  hourlyCounts: readonly number[];
  operator: { displayName: string; team: string };
}

const EXTERNAL_OPS_PAYLOAD: OpsApiPayload = {
  tenantName: "澄明调度中心",
  pendingApprovals: 4,
  bots: [
    {
      code: "sql-guard",
      title: "慢查询审计助手",
      active: true,
      executions: 148,
      channels: [
        { id: "db", name: "指标库", kind: "db" },
        { id: "code", name: "代码库", kind: "code" },
      ],
    },
    {
      code: "doc-sync",
      title: "变更日志汇总助手",
      active: true,
      executions: 63,
      channels: [
        { id: "webhook", name: "事件钩子", kind: "webhook" },
        { id: "docs", name: "文档库", kind: "docs" },
      ],
    },
  ],
  hourlyCounts: [3, 2, 1, 2, 4, 6, 8, 12, 16, 14, 18, 13, 10, 11, 15, 17, 14, 12, 9, 8, 7, 6, 5, 9],
  operator: { displayName: "沈知行", team: "基础设施 SRE" },
};

const adaptOpsPayload = (src: OpsApiPayload): AgentOpsSidebarData => ({
  workspace: { name: src.tenantName },
  navItems: [
    { id: "find", label: "查找智能体", icon: "search", shortcut: "/", selectable: false },
    { id: "agents", label: "智能体目录", icon: "agents", count: src.bots.length },
    {
      id: "approvals",
      label: "待审批工单",
      icon: "approvals",
      count: src.pendingApprovals,
      badge: true,
    },
  ],
  pinnedAgents: src.bots.map((bot, idx) => ({
    id: bot.code,
    name: bot.title,
    enabled: bot.active,
    busy: bot.active,
    runsCount: bot.executions,
    markTone: idx === 0 ? "blue" : "teal",
    tools: bot.channels.map((c) => ({ id: c.id, label: c.name, tone: c.kind })),
  })),
  activity: {
    healthLabel: "运行正常",
    healthTone: "ok",
    buckets: src.hourlyCounts.map((runs, hour) => ({
      hour,
      runs,
      hasRetry: hour === 10,
      isCurrent: hour === 23,
    })),
  },
  user: { name: src.operator.displayName, role: src.operator.team },
});

export default function AgentOpsSidebarAdapterDemo() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col gap-4">
      <button
        type="button"
        onClick={() => setCollapsed((prev) => !prev)}
        className="w-fit cursor-pointer rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground shadow-xs hover:bg-accent"
      >
        {collapsed ? "外部控制：展开侧边栏" : "外部控制：折叠为窄轨"}
      </button>
      <div className="h-[648px] w-fit">
        <AgentOpsSidebar
          data={EXTERNAL_OPS_PAYLOAD}
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
          label="智能体运维侧边栏（外部数据适配）"
          adapter={adaptOpsPayload}
        />
      </div>
    </div>
  );
}
