"use client";

/**
 * Timeline：只读里程碑/活动流时间轴。
 *
 * 纯展示型进度轴——步骤推进完全由外部 value 控制，点击不改变状态。
 * 根为 ol 语义，step < value 标记 completed，step === value 标记 current，其余 pending。
 */
import { cn } from "@matt-ui/utils";
import { TimelineContext } from "./timeline-context.js";
import type { TimelineProps } from "./timeline.types.js";
import { timelineRootVariants } from "./timeline.variants.js";

export const Timeline = ({
  value,
  defaultValue = 1,
  orientation = "vertical",
  className,
  children,
  ...props
}: TimelineProps) => {
  const activeValue = value ?? defaultValue;

  return (
    <TimelineContext.Provider value={{ value: activeValue, orientation }}>
      <ol
        data-slot="timeline"
        data-orientation={orientation}
        className={cn(timelineRootVariants({ orientation }), className)}
        {...props}
      >
        {children}
      </ol>
    </TimelineContext.Provider>
  );
};
