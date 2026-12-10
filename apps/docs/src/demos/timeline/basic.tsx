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
import { useState } from "react";

const STAGES = [
  { title: "已下单", time: "12-08 09:41", note: "订单 #47218 · 微信支付成功" },
  { title: "仓库拣货", time: "12-08 14:02", note: "华东 2 号仓 · 3 件商品" },
  { title: "干线运输", time: "12-09 06:15", note: "沪杭干线 · 预计 4 小时" },
  { title: "派送中", time: "", note: "骑手已接单" },
  { title: "已签收", time: "", note: "" },
];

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
