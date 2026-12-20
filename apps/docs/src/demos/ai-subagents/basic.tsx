"use client";

import { AiSubagents, type AiSubagentItem } from "@matt-ui/ui";
import { useState } from "react";
import { COMPLETED_SUBAGENTS, RUNNING_SUBAGENTS } from "./data";

const markStopped = (items: AiSubagentItem[], id: string): AiSubagentItem[] =>
  items.map((item) =>
    item.id === id ? { ...item, status: "stopped", activity: "已手动停止" } : item,
  );

const markAllStopped = (items: AiSubagentItem[]): AiSubagentItem[] =>
  items.map((item) =>
    item.status === "running" || item.status === "queued"
      ? { ...item, status: "stopped", activity: "已批量停止" }
      : item,
  );

function DemoActions({
  finished,
  onToggleMode,
  onReset,
}: {
  finished: boolean;
  onToggleMode: () => void;
  onReset: () => void;
}) {
  return (
    <div className="flex items-center justify-end gap-2">
      <button
        type="button"
        onClick={onToggleMode}
        className="cursor-pointer rounded-full border border-solid border-border/85 bg-card px-3 py-1 text-xs font-medium text-foreground transition-colors hover:bg-secondary/70 dark:border-white/12"
      >
        {finished ? "切回运行中" : "查看全部完成态"}
      </button>
      <button
        type="button"
        onClick={onReset}
        className="cursor-pointer rounded-full border border-solid border-border/85 bg-background px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground dark:border-white/12"
      >
        重置演示
      </button>
    </div>
  );
}

export default function AiSubagentsBasicDemo() {
  const [finished, setFinished] = useState(false);
  const [agents, setAgents] = useState<AiSubagentItem[]>(RUNNING_SUBAGENTS);

  const toggleMode = () => {
    const nextFinished = !finished;
    setFinished(nextFinished);
    setAgents(nextFinished ? COMPLETED_SUBAGENTS : RUNNING_SUBAGENTS);
  };

  return (
    <div className="w-full max-w-2xl space-y-4">
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-[20px] rounded-br-[6px] bg-secondary/85 px-4 py-2.5 text-[13.5px] text-foreground dark:bg-white/[0.09]">
          用户经常随机掉线退出登录，能帮忙排查一下原因吗？
        </div>
      </div>

      <p className="m-0 text-[14px] leading-relaxed text-foreground/90">
        我将排查拆成三个并行方向，分别追踪会话创建、令牌刷新竞态与近期鉴权变更。
      </p>

      <AiSubagents
        data={agents}
        elapsed={finished ? "3.2s" : "1.4s"}
        onStopAgent={(id) => setAgents((prev) => markStopped(prev, id))}
        onStopAll={() => setAgents(markAllStopped)}
      />

      <DemoActions
        finished={finished}
        onToggleMode={toggleMode}
        onReset={() => {
          setFinished(false);
          setAgents(RUNNING_SUBAGENTS);
        }}
      />
    </div>
  );
}
