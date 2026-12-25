"use client";

import { HandoffRequest } from "@matt-ui/motion";
import { HANDOFF_OVERFLOW_SAMPLE, HANDOFF_STATIC_SAMPLE } from "./data";

export default function HandoffRequestClassicDemo() {
  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-wrap items-start justify-center gap-8 p-4">
      <div className="flex w-full max-w-[360px] flex-col items-center gap-2.5">
        <span className="text-xs font-medium text-muted-foreground">
          Classic 等待接手态（6 个智能体自动折叠为 +2）
        </span>
        <HandoffRequest data={HANDOFF_OVERFLOW_SAMPLE} surface="classic" />
      </div>
      <div className="flex w-full max-w-[360px] flex-col items-center gap-2.5">
        <span className="text-xs font-medium text-muted-foreground">
          Classic 已接手态（人工像素圆片置顶并淡化智能体）
        </span>
        <HandoffRequest data={HANDOFF_STATIC_SAMPLE} surface="classic" defaultTaken />
      </div>
    </div>
  );
}
