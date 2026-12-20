"use client";

import { Tree } from "@matt-ui/ui";
import { useState } from "react";
import { WORKSPACE_TREE_NODES } from "./workspace-data";

export default function TreeWorkspaceCleanDemo() {
  const [selected, setSelected] = useState<string | null>("runs/run-418/report.md");

  return (
    <div className="mx-auto w-full max-w-[380px] overflow-hidden rounded-xl border border-border/80 bg-card shadow-2xs">
      <div className="flex items-center justify-between border-b border-border/70 px-3 py-2 text-xs">
        <span className="font-medium text-foreground">Workspace · research-agent</span>
        <span className="text-muted-foreground">Clean</span>
      </div>
      <div className="p-1.5">
        <Tree
          ariaLabel="research-agent 工作区文件树（Clean）"
          nodes={WORKSPACE_TREE_NODES}
          variant="ghost"
          surface="clean"
          value={selected}
          onValueChange={setSelected}
          defaultExpanded={["prompts", "runs", "runs/run-418"]}
          labels={{ empty: "该目录下暂无记忆快照" }}
        />
      </div>
      <p className="m-0 truncate border-t border-border/70 bg-muted/35 px-3 py-1.5 font-mono text-[11px] text-muted-foreground">
        {selected ?? "请选择文件"}
      </p>
    </div>
  );
}
