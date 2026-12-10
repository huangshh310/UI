"use client";

import { Spinner } from "@matt-ui/ui";

export default function SpinnerInlineDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <div className="inline-flex items-center gap-2 rounded-lg border border-solid border-border bg-card px-3 py-2 text-xs text-foreground shadow-xs">
        <Spinner size="xs" label="校验中" />
        <span>正在同步 Registry 索引…</span>
      </div>
      <span className="inline-flex items-center gap-1.5 rounded-full border border-solid border-border bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground dark:border-white/12 dark:bg-white/[0.06]">
        <Spinner size="xs" label="构建中" />
        <span>构建中</span>
      </span>
    </div>
  );
}
