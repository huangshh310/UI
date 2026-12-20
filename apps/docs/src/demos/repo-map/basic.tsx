"use client";

import { RepoMap } from "@matt-ui/ui";
import { RotateCcw, StepForward } from "lucide-react";
import { useMemo, useState } from "react";
import { REPO_MAP_AGENT_FRAMES, REPO_MAP_BASE_FILES } from "./data";

export default function RepoMapBasicDemo() {
  const [frame, setFrame] = useState(0);
  const data = useMemo(
    () => ({ files: REPO_MAP_BASE_FILES, agents: REPO_MAP_AGENT_FRAMES[frame] }),
    [frame],
  );

  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col gap-3">
      <RepoMap title="acme/web" branch="feat/token-refresh" data={data} />
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          点击顶栏 Agent 筛选涉及文件，悬停或方向键游走文件查看详情；可推进步骤观察冲突与化解
        </span>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setFrame((f) => (f + 1) % REPO_MAP_AGENT_FRAMES.length)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 text-xs text-foreground transition-colors hover:bg-muted"
          >
            <StepForward className="size-3" />
            <span>
              下一步 ({frame + 1}/{REPO_MAP_AGENT_FRAMES.length})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setFrame(0)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 text-xs text-foreground transition-colors hover:bg-muted"
          >
            <RotateCcw className="size-3" />
            <span>重置</span>
          </button>
        </div>
      </div>
    </div>
  );
}
