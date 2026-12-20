"use client";

/**
 * 示例：仓库活动流，每个节点用不同的自定义图标，进行中步骤以旋转 spinner 呈现。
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
import { EVENTS } from "./data";

export default function TimelineGitActivityDemo() {
  return (
    <div className="w-full max-w-md">
      <Timeline value={4}>
        {EVENTS.map((event, index) => (
          <TimelineItem key={event.title} step={index + 1}>
            <TimelineIndicator>
              <event.icon
                aria-hidden="true"
                className={`size-3.5 ${event.tone} ${
                  event.spinning ? "animate-spin motion-reduce:animate-none" : ""
                }`}
              />
            </TimelineIndicator>
            <TimelineSeparator />
            <TimelineContent>
              <TimelineTitle>{event.title}</TimelineTitle>
              <TimelineDescription>
                {event.detail} · {event.time}
              </TimelineDescription>
            </TimelineContent>
          </TimelineItem>
        ))}
      </Timeline>
    </div>
  );
}
