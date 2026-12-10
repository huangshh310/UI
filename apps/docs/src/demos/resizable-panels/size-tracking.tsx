"use client";

import { ResizablePanels } from "@matt-ui/ui";
import { useState } from "react";

const PaneShell = ({ title, ratio, tone }: { title: string; ratio: string; tone?: boolean }) => (
  <div
    className={
      tone
        ? "flex h-full flex-col justify-between bg-secondary/45 p-3.5 dark:bg-white/[0.03]"
        : "flex h-full flex-col justify-between bg-card p-3.5"
    }
  >
    <span className="text-xs font-semibold text-foreground">{title}</span>
    <span className="font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">
      {ratio}
    </span>
    <span className="text-[11px] text-muted-foreground">拖拽手柄实时回读布局百分比</span>
  </div>
);

/** 尺寸追踪：onLayoutChange 将实时百分比读入 React 状态。 */
export default function ResizablePanelsSizeTrackingDemo() {
  const [layout, setLayout] = useState<number[]>([35, 65]);
  const format = (index: number) => `${Math.round(layout[index] ?? 0)}%`;

  return (
    <div className="flex w-full flex-col gap-2">
      <ResizablePanels
        className="h-44 shadow-md"
        onLayoutChange={setLayout}
        panels={[
          {
            id: "tracking-nav",
            defaultSize: 35,
            minSize: 20,
            content: <PaneShell title="导航" ratio={format(0)} tone />,
          },
          {
            id: "tracking-canvas",
            defaultSize: 65,
            minSize: 30,
            content: <PaneShell title="画布" ratio={format(1)} />,
          },
        ]}
      />
      <span className="font-mono text-xs text-muted-foreground tabular-nums">
        layout = [{layout.map((size) => size.toFixed(1)).join(", ")}]
      </span>
    </div>
  );
}
