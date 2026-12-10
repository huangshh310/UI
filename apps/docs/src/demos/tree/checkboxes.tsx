"use client";

import { Tree, type TreeNode } from "@matt-ui/ui";
import { useState } from "react";

const PERMISSIONS: TreeNode[] = [
  {
    id: "workspace",
    label: "工作区",
    children: [
      { id: "workspace/members-read", label: "查看成员" },
      { id: "workspace/members-write", label: "邀请与移除成员", badge: "敏感" },
      { id: "workspace/billing", label: "账单与套餐" },
    ],
  },
  {
    id: "registry",
    label: "Registry 分发",
    children: [
      { id: "registry/publish", label: "发布组件版本" },
      { id: "registry/deprecate", label: "废弃旧版本", badge: "敏感" },
      { id: "registry/audit", label: "导出审计报告" },
    ],
  },
  {
    id: "pipelines",
    label: "部署流水线",
    children: [
      { id: "pipelines/trigger", label: "手动触发部署" },
      { id: "pipelines/rollback", label: "生产回滚", badge: "高危" },
    ],
  },
];

export default function TreeCheckboxesDemo() {
  const [checked, setChecked] = useState<string[]>([
    "workspace/members-read",
    "registry/publish",
    "registry/audit",
  ]);
  const [expanded, setExpanded] = useState<string[]>(["workspace", "registry"]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Tree
        ariaLabel="角色权限配置树"
        nodes={PERMISSIONS}
        checkable
        checked={checked}
        onCheckedChange={setChecked}
        expanded={expanded}
        onExpandedChange={setExpanded}
      />
      <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
        <span>已授权限 {checked.length} 项</span>
        <span>部分勾选时父项呈半选态</span>
      </div>
    </div>
  );
}
