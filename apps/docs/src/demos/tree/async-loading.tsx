"use client";

import { Tree, type TreeNode } from "@matt-ui/ui";
import { useRef, useState } from "react";

const REMOTE_ROOT: TreeNode[] = [
  { id: "packages", label: "packages", hasChildren: true },
  { id: "apps", label: "apps", hasChildren: true },
  { id: "infra", label: "infra", hasChildren: true },
  { id: "README.md", label: "README.md", badge: "MD" },
];

/** 模拟远端文件服务：600ms 延迟返回子目录清单，infra 分支首次请求失败以演示重试 */
function fakeFetchChildren(nodeId: string, failOnce: boolean): Promise<TreeNode[]> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (failOnce) {
        reject(new Error("远端目录服务超时"));
        return;
      }
      if (nodeId === "packages") {
        resolve([
          { id: "packages/ui", label: "ui", hasChildren: true },
          { id: "packages/tokens", label: "tokens", hasChildren: true },
          { id: "packages/utils.ts", label: "utils.ts", badge: "TS" },
        ]);
      } else if (nodeId === "apps") {
        resolve([
          { id: "apps/docs", label: "docs" },
          { id: "apps/playground", label: "playground" },
        ]);
      } else {
        resolve([
          { id: `${nodeId}/deploy.ts`, label: "deploy.ts" },
          { id: `${nodeId}/config.ts`, label: "config.ts", badge: "TS" },
        ]);
      }
    }, 600);
  });
}

export default function TreeAsyncLoadingDemo() {
  const [selected, setSelected] = useState<string | null>(null);
  const infraFailed = useRef(false);

  const loadChildren = (nodeId: string) => {
    const shouldFail = nodeId === "infra" && !infraFailed.current;
    if (shouldFail) {
      infraFailed.current = true;
    }
    return fakeFetchChildren(nodeId, shouldFail);
  };

  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Tree
        ariaLabel="远端仓库文件浏览"
        nodes={REMOTE_ROOT}
        value={selected}
        onValueChange={setSelected}
        loadChildren={loadChildren}
      />
      <span className="font-mono text-xs text-muted-foreground">
        已选文件：{selected ?? "无"}（infra 首次加载会失败，可点击行内提示重试）
      </span>
    </div>
  );
}
