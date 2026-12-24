"use client";

import { PlatformSidebar, type PlatformSidebarData } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";

interface ClusterControlPayload {
  org: string;
  alerts: number;
  modelCount: number;
  deployPending: number;
  gpuUtilization: number;
  namespaces: { id: string; title: string; state: "live" | "deploying" | "failed"; rev?: string }[];
  admin: { name: string; role: string };
}

const RAW_CLUSTER: ClusterControlPayload = {
  org: "天枢推理集群",
  alerts: 2,
  modelCount: 16,
  deployPending: 2,
  gpuUtilization: 0.74,
  namespaces: [
    { id: "ns-prod", title: "华东生产区", state: "live", rev: "v3.1" },
    { id: "ns-eval", title: "评测验证区", state: "deploying", rev: "同步中" },
    { id: "ns-dev", title: "研发沙箱", state: "live" },
  ],
  admin: { name: "沈知行", role: "算力架构师" },
};

const adaptCluster = (src: ClusterControlPayload): PlatformSidebarData => ({
  workspace: { name: src.org },
  modes: [
    { id: "home", label: "控制台" },
    { id: "ask", label: "智能问答", agent: true },
  ],
  notifications: { unread: src.alerts },
  nav: [
    { id: "models", label: "模型资产", icon: "models", meta: src.modelCount },
    { id: "deployments", label: "推理服务", icon: "deployments", badge: src.deployPending },
    { id: "billing", label: "配额账单", icon: "billing" },
  ],
  spaces: {
    label: "集群分区",
    items: src.namespaces.map((ns) => ({
      id: ns.id,
      label: ns.title,
      status: ns.state,
      meta: ns.rev,
    })),
  },
  usage: { label: "GPU 算力时", value: src.gpuUtilization, detail: "本月" },
  links: [{ id: "docs", label: "接入文档", icon: "docs" }],
  user: { name: src.admin.name, detail: src.admin.role },
});

export default function PlatformSidebarAdapterDemo() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => setCollapsed((v) => !v)}>
          {collapsed ? "外部控制：展开侧边栏" : "外部控制：收起为窄轨"}
        </Button>
      </div>
      <div className="flex h-[620px] justify-center rounded-2xl border border-border/70 bg-card p-3">
        <PlatformSidebar
          data={RAW_CLUSTER}
          adapter={adaptCluster}
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
          onSearch={() => {}}
          label="AI 平台侧边栏（Adapter 示例）"
        />
      </div>
    </div>
  );
}
