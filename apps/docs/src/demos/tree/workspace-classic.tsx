"use client";

import { Tree } from "@matt-ui/ui";
import { useState } from "react";
import { WORKSPACE_TREE_NODES } from "./workspace-data";

export default function TreeWorkspaceClassicDemo() {
  const [selected, setSelected] = useState<string | null>("prompts/system.md");

  return (
    <div className="mx-auto w-full max-w-[380px] overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_6px_20px_-8px_rgba(0,0,0,0.1)]">
      <div className="flex items-center justify-between border-b border-border/70 px-3.5 py-2.5 text-xs">
        <span className="font-semibold text-foreground">Workspace · research-agent</span>
        <span className="text-muted-foreground">Classic</span>
      </div>
      <div className="p-2">
        <Tree
          ariaLabel="research-agent 工作区文件树（Classic）"
          nodes={WORKSPACE_TREE_NODES}
          variant="ghost"
          surface="classic"
          value={selected}
          onValueChange={setSelected}
          defaultExpanded={["prompts", "runs"]}
          labels={{ empty: "空目录" }}
        />
      </div>
      <p className="m-0 truncate border-t border-border/70 bg-muted/45 px-3.5 py-2 font-mono text-[11px] text-muted-foreground">
        {selected ?? "请选择文件"}
      </p>
    </div>
  );
}
