"use client";

/**
 * Timeline 的组合子部件：步骤项、节点指标、连接线与内容区。
 */
import { cn } from "@matt-ui/utils";
import { Check } from "lucide-react";
import {
  resolveTimelineStatus,
  TimelineItemContext,
  useTimeline,
  useTimelineItem,
} from "./timeline-context.js";
import type {
  TimelineContentProps,
  TimelineDescriptionProps,
  TimelineIndicatorProps,
  TimelineItemProps,
  TimelineSeparatorProps,
  TimelineTitleProps,
} from "./timeline.types.js";
import {
  timelineContentVariants,
  timelineDescriptionVariants,
  timelineDotVariants,
  timelineIndicatorVariants,
  timelineItemVariants,
  timelineSeparatorVariants,
  timelineTitleVariants,
} from "./timeline.variants.js";

export const TimelineItem = ({ step, className, children, ...props }: TimelineItemProps) => {
  const { value, orientation } = useTimeline();
  const status = resolveTimelineStatus(step, value);

  return (
    <TimelineItemContext.Provider value={{ step, status }}>
      <li
        data-slot="timeline-item"
        data-orientation={orientation}
        data-status={status}
        data-completed={status === "completed" ? "" : undefined}
        data-current={status === "current" ? "" : undefined}
        data-pending={status === "pending" ? "" : undefined}
        className={cn(timelineItemVariants({ orientation }), className)}
        {...props}
      >
        {children}
      </li>
    </TimelineItemContext.Provider>
  );
};

export const TimelineIndicator = ({ className, children, ...props }: TimelineIndicatorProps) => {
  const { status } = useTimelineItem();

  return (
    <div
      data-slot="timeline-indicator"
      data-status={status}
      className={cn(timelineIndicatorVariants({ status }), className)}
      {...props}
    >
      {children ??
        (status === "completed" ? (
          <Check aria-hidden="true" className="size-3" strokeWidth={3} />
        ) : (
          <span aria-hidden="true" className={timelineDotVariants({ status })} />
        ))}
    </div>
  );
};

export const TimelineSeparator = ({ className, ...props }: TimelineSeparatorProps) => {
  const { orientation } = useTimeline();
  const { status } = useTimelineItem();

  return (
    <span
      aria-hidden="true"
      data-slot="timeline-separator"
      className={cn(timelineSeparatorVariants({ orientation, status }), className)}
      {...props}
    />
  );
};

export const TimelineContent = ({ className, ...props }: TimelineContentProps) => (
  <div
    data-slot="timeline-content"
    className={cn(timelineContentVariants(), className)}
    {...props}
  />
);

export const TimelineTitle = ({ className, ...props }: TimelineTitleProps) => (
  <div data-slot="timeline-title" className={cn(timelineTitleVariants(), className)} {...props} />
);

export const TimelineDescription = ({ className, ...props }: TimelineDescriptionProps) => (
  <div
    data-slot="timeline-description"
    className={cn(timelineDescriptionVariants(), className)}
    {...props}
  />
);
