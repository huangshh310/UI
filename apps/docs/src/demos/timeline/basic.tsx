"use client";

/**
 * 示例：订单履约状态轴，当前步骤高亮，可受控切换进度。
 */
import {
  Timeline,
  TimelineContent,
  TimelineDescription,
  TimelineIndicator,
  TimelineItem,
  TimelineSeparator,
  TimelineTitle,
} from "@matt-ui/ui";
import { STAGES } from "./data";
import { useState } from "react";

export default function TimelineBasicDemo() {
  const [value, setValue] = useState(3);

  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">推进进度：</span>
        {[0, 3, 6].map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setValue(v)}
            className="box-border appearance-none rounded-full border-0 bg-secondary px-3 py-1 text-xs text-secondary-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-[active]:bg-primary data-[active]:text-primary-foreground"
            data-active={value === v ? "" : undefined}
          >
            {v === 0 ? "重置" : v === 6 ? "全部完成" : `推进到第 ${v} 步`}
          </button>
        ))}
      </div>

      <Timeline value={value}>
        {STAGES.map((stage, index) => (
          <TimelineItem key={stage.title} step={index + 1}>
            <TimelineIndicator />
            <TimelineSeparator />
            <TimelineContent>
              <TimelineTitle>{stage.title}</TimelineTitle>
              <TimelineDescription>
                {[stage.time, stage.note].filter(Boolean).join(" · ") || "待开始"}
              </TimelineDescription>
            </TimelineContent>
          </TimelineItem>
        ))}
      </Timeline>
    </div>
  );
}
