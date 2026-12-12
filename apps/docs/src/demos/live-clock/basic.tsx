"use client";

/**
 * 示例：LiveClock 驱动一条运行中任务的实时时长。
 * 计时从五分钟前开始，每秒递增；多个实例共享同一个模块级秒表。
 */
import { LiveClock } from "@matt-ui/ui";
import { useState } from "react";

export default function LiveClockBasicDemo() {
  const [startedAt] = useState(() => Date.now() - 5 * 60_000);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-2xl border border-solid border-border/70 bg-card p-4">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">索引重建</span>
        <span className="flex items-center gap-1.5 text-foreground">
          <span className="size-1.5 animate-pulse rounded-full bg-sky-500" aria-hidden="true" />
          已运行 <LiveClock startedAt={startedAt} className="font-medium" />
        </span>
      </div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">向量回填</span>
        <span className="flex items-center gap-1.5 text-foreground">
          <span className="size-1.5 animate-pulse rounded-full bg-sky-500" aria-hidden="true" />
          已运行 <LiveClock startedAt={startedAt} className="font-medium" />
        </span>
      </div>
    </div>
  );
}
