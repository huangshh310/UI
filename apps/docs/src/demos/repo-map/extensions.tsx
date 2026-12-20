"use client";

import { RepoMap } from "@matt-ui/ui";
import { REPO_MAP_EXTENSIONS_DATA } from "./data";

export default function RepoMapExtensionsDemo() {
  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col gap-2">
      <RepoMap
        title="acme/web"
        branch="feat/multi-agent-refactor"
        data={REPO_MAP_EXTENSIONS_DATA}
        searchable
        filterable
        weightModes={["lines", "churn", "tokens"]}
        depthOptions={[1, 2, 3]}
        drillable
        inspectable
      />
      <p className="m-0 text-xs text-muted-foreground">
        支持路径实时检索、状态筛选（已变更/活动中/冲突）、面积权重切换（行数/改动量/Tokens）、目录层级切换与点击目录名下钻，点击文件展开底部检视条
      </p>
    </div>
  );
}
