"use client";

import { AutonomyDial, type AgentAction } from "@matt-ui/motion";
import { Database, FileSearch, GitPullRequest, Rocket, Trash2 } from "lucide-react";

const OPS_ACTIONS: AgentAction[] = [
  {
    id: "logs",
    label: "读取运行日志与指标",
    detail: "只读 · 近 24 小时",
    risk: "safe",
    icon: <FileSearch className="size-4" />,
  },
  {
    id: "pr",
    label: "提交修复 Pull Request",
    detail: "仅推送至特性分支",
    risk: "safe",
    icon: <GitPullRequest className="size-4" />,
  },
  {
    id: "deploy",
    label: "发布预发环境",
    detail: "staging 集群 · 自动回滚",
    risk: "risky",
    icon: <Rocket className="size-4" />,
  },
  {
    id: "migrate",
    label: "执行数据库迁移",
    detail: "生产主库 · 需锁表",
    risk: "destructive",
    icon: <Database className="size-4" />,
  },
  {
    id: "purge",
    label: "清理过期缓存卷",
    detail: "释放 120 GB 存储",
    risk: "destructive",
    icon: <Trash2 className="size-4" />,
  },
];

export function AutonomyDialDetails() {
  return (
    <div className="flex w-full justify-center py-2">
      <AutonomyDial
        title="运维助手"
        subtitle="部署前按影响范围分层授权"
        actions={OPS_ACTIONS}
        defaultLevel={1}
        defaultPinned={["migrate"]}
      />
    </div>
  );
}
