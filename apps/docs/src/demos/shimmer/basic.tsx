"use client";

/**
 * 示例：Shimmer 与 ThinkingOrb 联动呈现的 C 端流式思考状态条。
 */
import { Shimmer, ThinkingOrb } from "@matt-ui/ui";
import { useState } from "react";

const PHASES = [
  "正在规划京都东山 11 月末错峰步行路线…",
  "正在比对永观堂与清水寺夜间点灯入场时段…",
  "正在整理沿途咖啡馆与顺路晚餐推荐…",
];

export default function ShimmerBasicDemo() {
  const [idx, setIdx] = useState(0);
  const [active, setActive] = useState(true);

  return (
    <div className="flex w-full max-w-xl flex-col gap-3.5">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-solid border-border/80 bg-card px-4 py-3.5 shadow-[0_8px_24px_-16px_rgba(15,23,42,0.14)] dark:border-white/10">
        <div className="flex min-w-0 items-center gap-2.5">
          <ThinkingOrb
            size={18}
            variant="minimal"
            state={active ? "working" : "breathing"}
            speed={active ? 1.15 : 0.35}
          />
          <Shimmer active={active} size="sm" tone="muted">
            {PHASES[idx % PHASES.length]}
          </Shimmer>
        </div>
        <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
          {active ? "1.8s" : "已暂停"}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIdx((prev) => prev + 1)}
          className="cursor-pointer rounded-full border border-solid border-border/85 bg-card px-3 py-1 font-sans text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-secondary/70 dark:border-white/12"
        >
          切换思考阶段
        </button>
        <button
          type="button"
          onClick={() => setActive((prev) => !prev)}
          className="cursor-pointer rounded-full border border-solid border-border/85 bg-transparent px-3 py-1 font-sans text-xs text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground dark:border-white/12"
        >
          {active ? "暂停扫光" : "恢复扫光"}
        </button>
      </div>
    </div>
  );
}
