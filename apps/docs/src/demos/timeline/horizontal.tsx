"use client";

/**
 * 示例：产品版本里程碑横轴，连接线在上方、里程碑横向排布。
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

const MILESTONES = [
  { version: "v1.0", title: "首个公开版本", date: "2025-03" },
  { version: "v1.5", title: "深色模式", date: "2025-07" },
  { version: "v2.0", title: "全新设计令牌", date: "2025-11" },
  { version: "v2.4", title: "无障碍审计", date: "2026-12" },
  { version: "v3.0", title: "跨框架内核", date: "规划中" },
];

export default function TimelineHorizontalDemo() {
  return (
    <div className="w-full max-w-3xl">
      <Timeline value={4} orientation="horizontal">
        {MILESTONES.map((milestone, index) => (
          <TimelineItem key={milestone.version} step={index + 1}>
            <TimelineIndicator />
            <TimelineSeparator />
            <TimelineContent>
              <TimelineTitle>
                <span className="font-mono text-xs">{milestone.version}</span> {milestone.title}
              </TimelineTitle>
              <TimelineDescription>{milestone.date}</TimelineDescription>
            </TimelineContent>
          </TimelineItem>
        ))}
      </Timeline>
    </div>
  );
}
