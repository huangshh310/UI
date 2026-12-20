"use client";

import { ThinkingLoader } from "@matt-ui/motion";
import { useState } from "react";

const PHASES = [
  "正在拆解查询意图…",
  "正在检索知识库片段…",
  "正在校验引用一致性…",
  "正在整理结构化回答…",
] as const;

export function ThinkingLoaderBasic() {
  const [done, setDone] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-[30rem] flex-col items-center gap-3">
      <ThinkingLoader done={done} interval={1600} loop phases={PHASES} variant="pill" />
      <button
        className="cursor-pointer rounded-md border border-border bg-background px-3 py-1 text-xs font-medium text-foreground hover:bg-muted/60"
        onClick={() => setDone((prev) => !prev)}
        type="button"
      >
        {done ? "重新进入思考状态" : "切换为已完成"}
      </button>
    </div>
  );
}
