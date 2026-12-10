"use client";

import { Spinner } from "@matt-ui/ui";
import { useState } from "react";

const STATS = [
  { label: "本月构建", value: "1,284", trend: "+12.4%" },
  { label: "平均耗时", value: "46s", trend: "-8.1%" },
  { label: "成功率", value: "99.2%", trend: "+0.3%" },
];

/** 覆盖层刷新：数据卡片保持原位，毛玻璃遮罩居中 spinner 与说明。 */
export default function SpinnerOverlayDemo() {
  const [refreshing, setRefreshing] = useState(false);

  const refresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 2000);
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div
        aria-busy={refreshing}
        className="relative overflow-hidden rounded-2xl border border-solid border-border bg-card p-4"
      >
        <div className="grid grid-cols-3 gap-3">
          {STATS.map((stat) => (
            <div key={stat.label} className="flex flex-col gap-1">
              <span className="text-[11px] text-muted-foreground">{stat.label}</span>
              <span className="font-mono text-lg font-semibold text-foreground tabular-nums">
                {stat.value}
              </span>
              <span className="font-mono text-[10px] text-success tabular-nums">{stat.trend}</span>
            </div>
          ))}
        </div>
        {refreshing && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-card/70 backdrop-blur-xs">
            <Spinner size="md" label="正在刷新数据" />
            <span className="text-xs text-muted-foreground">正在刷新数据…</span>
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={refresh}
        disabled={refreshing}
        className="inline-flex h-8 w-fit cursor-pointer items-center rounded-lg border border-solid border-border bg-card px-3 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/12"
      >
        刷新数据
      </button>
    </div>
  );
}
