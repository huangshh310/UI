"use client";

/**
 * 示例：RollingNumber 驱动一组实时计数。
 * 点击「+7 次调用」让计数逐位滚动进位，99 到 106 时高位自动补入新列。
 */
import { RollingNumber } from "@matt-ui/ui";
import { useState } from "react";

export default function RollingNumberBasicDemo() {
  const [calls, setCalls] = useState(99);
  return (
    <div className="flex w-full max-w-sm flex-col gap-4 rounded-2xl border border-solid border-border/70 bg-card p-4">
      <div className="flex items-baseline justify-between">
        <span className="text-sm text-muted-foreground">本月工具调用</span>
        <span className="flex items-baseline gap-1 text-2xl font-semibold text-foreground">
          <RollingNumber value={calls} />
          <span className="text-xs font-normal text-muted-foreground">次</span>
        </span>
      </div>
      <button
        type="button"
        onClick={() => setCalls((value) => value + 7)}
        className="h-9 cursor-pointer rounded-lg bg-primary text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        +7 次调用
      </button>
    </div>
  );
}
