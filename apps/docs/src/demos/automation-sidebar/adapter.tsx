"use client";

import { AutomationSidebar, type AutomationSidebarData } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";

interface EngineClusterPayload {
  tenantName: string;
  tier: string;
  activePipelines: number;
  runningJobs: number;
  quotaUsed: number;
  quotaCap: number;
  pinned: {
    key: string;
    title: string;
    isAi?: boolean;
    history: string[];
    disabled?: boolean;
  }[];
  owner: { displayName: string; title: string };
}

const RAW_ENGINE_DATA: EngineClusterPayload = {
  tenantName: "极光流水线",
  tier: "企业版",
  activePipelines: 18,
  runningJobs: 4,
  quotaUsed: 6240,
  quotaCap: 10000,
  pinned: [
    {
      key: "pipe-orders",
      title: "订单异常自动补偿",
      history: ["ok", "ok", "failed", "ok", "ok", "running"],
    },
    {
      key: "pipe-ai-audit",
      title: "合同风控智能审阅",
      isAi: true,
      history: ["ok", "ok", "ok", "ok", "running"],
    },
    {
      key: "pipe-nightly",
      title: "夜间仓库快照备份",
      history: [],
      disabled: true,
    },
  ],
  owner: { displayName: "林致远", title: "平台架构师" },
};

const adaptEnginePayload = (src: EngineClusterPayload): AutomationSidebarData => ({
  workspace: { name: src.tenantName, plan: src.tier },
  create: { label: "新建编排" },
  nav: [
    { id: "home", label: "总览", icon: "home" },
    { id: "workflows", label: "编排列表", icon: "workflows", meta: src.activePipelines },
    { id: "runs", label: "实时任务", icon: "runs", badge: src.runningJobs, live: true },
  ],
  flows: {
    label: "核心编排",
    items: src.pinned.map((p) => ({
      id: p.key,
      label: p.title,
      agent: p.isAi,
      apps: p.isAi
        ? undefined
        : [
            { id: `${p.key}-a`, label: "Webhook", tone: "webhook" },
            { id: `${p.key}-b`, label: "数据库", tone: "db" },
          ],
      runs: p.history,
      paused: p.disabled,
    })),
  },
  usage: {
    label: "月度执行额度",
    used: src.quotaUsed,
    limit: src.quotaCap,
    detail: "每月 1 日重置",
  },
  user: { name: src.owner.displayName, detail: src.owner.title },
});

export default function AutomationSidebarAdapterDemo() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col gap-3">
      <div className="flex items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => setCollapsed((v) => !v)}>
          {collapsed ? "外部控制：展开侧边栏" : "外部控制：收起为窄轨"}
        </Button>
      </div>
      <div className="flex h-[580px] justify-center rounded-2xl border border-border/70 bg-card p-3">
        <AutomationSidebar
          data={RAW_ENGINE_DATA}
          adapter={adaptEnginePayload}
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
          onSearch={() => {}}
          label="自动化工作流侧边栏（Adapter 示例）"
        />
      </div>
    </div>
  );
}
