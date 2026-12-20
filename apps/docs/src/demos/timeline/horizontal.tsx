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
import { MILESTONES } from "./data";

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
