"use client";

import { HandoffRelay, type RelayAgent, type RelayEvent } from "@matt-ui/ui";
import { GitPullRequest, ShieldAlert, Terminal } from "lucide-react";
import { useState } from "react";

const RELEASE_AGENTS: RelayAgent[] = [
  { id: "planner", name: "规划", role: "拆解", model: "Mini 4", tone: "blue" },
  { id: "builder", name: "构建", role: "编译", model: "Code 5", tone: "orange" },
  { id: "guardian", name: "守卫", role: "门禁", model: "Verify 5", tone: "rose" },
];

const RELEASE_EVENTS: RelayEvent[] = [
  {
    at: 0,
    agent: "planner",
    text: "拉取发布分支变更清单",
    logo: <GitPullRequest className="size-3 text-trail-strong" />,
    cost: 0.006,
  },
  { at: 1600, agent: "planner", to: "builder", text: "移交 3 个待构建包", cost: 0.014 },
  {
    at: 3400,
    agent: "builder",
    text: "完成产物编译与类型检查",
    logo: <Terminal className="size-3 text-commit-fix" />,
    cost: 0.07,
  },
  { at: 4800, agent: "builder", to: "guardian", text: "附带构建产物哈希", cost: 0.02 },
  {
    at: 6200,
    agent: "guardian",
    end: "failed",
    text: "检测到未声明的破坏性导出变更，已中止发布",
    logo: <ShieldAlert className="size-3 text-destructive" />,
    cost: 0.03,
  },
];

export function HandoffRelayClassic() {
  const [timeMs, setTimeMs] = useState(4800);

  return (
    <div className="mx-auto flex w-full max-w-[460px] flex-col gap-3">
      <HandoffRelay
        title="发布接力"
        task="外部受控时钟与 Classic 双层内井风格"
        surface="classic"
        agents={RELEASE_AGENTS}
        events={RELEASE_EVENTS}
        time={timeMs}
      />
      <label className="flex items-center gap-3 rounded-xl bg-muted/60 px-3 py-2 text-[12px] text-muted-foreground ring-1 ring-border">
        <span className="shrink-0 font-medium text-foreground">外部时钟</span>
        <input
          type="range"
          min={0}
          max={6200}
          step={200}
          value={timeMs}
          aria-label="外部时钟进度"
          onChange={(e) => setTimeMs(Number(e.target.value))}
          className="h-1.5 flex-1 cursor-pointer accent-primary"
        />
        <span className="w-10 text-right font-mono text-foreground tabular-nums">
          {(timeMs / 1000).toFixed(1)}s
        </span>
      </label>
    </div>
  );
}
