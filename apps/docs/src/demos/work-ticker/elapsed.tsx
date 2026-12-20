"use client";

/**
 * 示例：WorkTickerElapsed 秒级走字计时微件。
 * 通过 ref 回调直写 DOM textContent、多个实例共享同一条秒级 tick，
 * 不走 React 重渲染（该行为由组件单元测试断言覆盖）；
 * live=false 时定格为挂载时刻的耗时。
 */
import { WorkTickerElapsed } from "@matt-ui/ui";
import { useState } from "react";
import { WORK_TICKER_FROZEN_OFFSET_MS } from "./data";

/** 一行计时展示：左侧说明、右侧走字 */
const ElapsedRow = ({ label, since, live }: { label: string; since: number; live: boolean }) => (
  <div className="flex items-center justify-between gap-3">
    <span className="font-sans text-[13px] text-muted-foreground">{label}</span>
    <WorkTickerElapsed since={since} live={live} />
  </div>
);

export default function WorkTickerElapsedDemo() {
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [hourAgo] = useState(() => Date.now() - WORK_TICKER_FROZEN_OFFSET_MS);

  return (
    <div className="flex w-full max-w-xl flex-col gap-3.5">
      <div className="flex flex-col gap-2.5 rounded-2xl border border-solid border-border/80 bg-card px-4 py-3.5 shadow-[0_8px_24px_-16px_rgba(15,23,42,0.14)] dark:border-white/10">
        <ElapsedRow label="运行中任务（共享 tick 走字）" since={startedAt} live />
        <ElapsedRow label="一小时前开始的任务（定格）" since={hourAgo} live={false} />
        <p className="border-t border-solid border-border/60 pt-2.5 font-sans text-xs text-muted-foreground/70 dark:border-white/8">
          走字直接写入 DOM，两个实例共用同一条秒级定时器，父组件全程零重渲染。
        </p>
      </div>
      <button
        type="button"
        onClick={() => setStartedAt(Date.now())}
        className="w-fit cursor-pointer rounded-full border border-solid border-border/85 bg-card px-3 py-1 font-sans text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-secondary/70 dark:border-white/12"
      >
        重新开始计时
      </button>
    </div>
  );
}
