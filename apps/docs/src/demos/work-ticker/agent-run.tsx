"use client";

/**
 * 示例：模拟一次真实的 agent 运行——状态自动连续到达，
 * 其中穿插一组突发更新演示合并行为，右侧计时微件同步走字。
 * 重新播放通过 key 重挂载子树实现，避免在 effect 中手动复位状态。
 */
import { WorkTicker, WorkTickerElapsed } from "@matt-ui/ui";
import { useEffect, useRef, useState } from "react";
import { WORK_TICKER_TIMELINE } from "./data";

/** 播放中的运行条：按脚本调度状态到达，结束后计时定格 */
const TickerRunner = () => {
  const [index, setIndex] = useState(0);
  const [startedAt] = useState(() => Date.now());
  const timers = useRef<number[]>([]);

  useEffect(() => {
    timers.current = WORK_TICKER_TIMELINE.map(({ at }, i) =>
      window.setTimeout(() => setIndex(i), at),
    );
    return () => timers.current.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const entry = WORK_TICKER_TIMELINE[index] ?? WORK_TICKER_TIMELINE[0]!;
  const finished = entry.item.id === "done";

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-solid border-border/80 bg-card px-4 py-3 shadow-[0_8px_24px_-16px_rgba(15,23,42,0.14)] dark:border-white/10">
      <div className="min-w-0 flex-1">
        <WorkTicker item={entry.item} />
      </div>
      <WorkTickerElapsed since={startedAt} live={!finished} className="shrink-0" />
    </div>
  );
};

export default function WorkTickerAgentRunDemo() {
  const [round, setRound] = useState(0);

  return (
    <div className="flex w-full max-w-xl flex-col gap-3.5">
      {/* key 变化即整体重挂载：状态索引与计时起点自动复位 */}
      <TickerRunner key={round} />
      <button
        type="button"
        onClick={() => setRound((prev) => prev + 1)}
        className="w-fit cursor-pointer rounded-full border border-solid border-border/85 bg-card px-3 py-1 font-sans text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-secondary/70 dark:border-white/12"
      >
        重新播放
      </button>
    </div>
  );
}
