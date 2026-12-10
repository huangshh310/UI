// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Timeline：只读里程碑/活动流时间轴。
 *
 * 纯展示型进度轴——步骤推进完全由外部 value 控制，点击不改变状态。
 * 根为 ol 语义，step < value 标记 completed，step === value 标记 current，其余 pending。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Check } from "lucide-react";
import { createContext, type ComponentProps, useContext } from "react";

export const timelineRootVariants = cva("m-0 list-none p-0", {
  variants: {
    orientation: {
      vertical: "flex flex-col",
      horizontal: "flex flex-row",
    },
  },
  defaultVariants: {
    orientation: "vertical",
  },
});

export const timelineItemVariants = cva("group relative flex", {
  variants: {
    orientation: {
      vertical: "gap-3 pb-6 last:pb-0",
      horizontal: "flex-1 flex-col gap-2 pe-8 last:pe-0",
    },
  },
  defaultVariants: {
    orientation: "vertical",
  },
});

export const timelineIndicatorVariants = cva(
  "relative z-10 flex size-5 shrink-0 items-center justify-center rounded-full bg-card text-[10px]",
  {
    variants: {
      status: {
        // 实心主色圆点托举对勾
        completed: "bg-primary text-primary-foreground",
        // 环形高亮：主色描边加外圈光晕
        current: "ring-2 ring-primary/70 ring-offset-2 ring-offset-background",
        // 空心 muted 圆点
        pending: "ring-2 ring-border",
      },
    },
    defaultVariants: {
      status: "pending",
    },
  },
);

/** 默认圆点内芯：completed 时实心主色，current 时主色带脉冲，pending 时 muted 空心 */
export const timelineDotVariants = cva("block size-2 rounded-full", {
  variants: {
    status: {
      completed: "bg-primary",
      current: "bg-primary motion-safe:animate-pulse motion-reduce:animate-none",
      pending: "bg-muted-foreground/40",
    },
  },
  defaultVariants: {
    status: "pending",
  },
});

export const timelineSeparatorVariants = cva("absolute bg-border group-last:hidden", {
  variants: {
    orientation: {
      // 左轨垂直线：从本项圆点中心下方延伸至下一项圆点中心，两端藏于圆点之下
      vertical: "start-[9px] top-2.5 bottom-[-10px] w-0.5",
      // 上轨水平线：从本项圆点中心右方延伸至下一项圆点中心，两端藏于圆点之下
      horizontal: "start-2.5 end-[-10px] top-[9px] h-0.5",
    },
    status: {
      // 已完成步骤引出的连接线随主色加亮，表示进度已经流过这一段
      completed: "bg-primary/60",
      current: "",
      pending: "",
    },
  },
  defaultVariants: {
    orientation: "vertical",
    status: "pending",
  },
});

export const timelineContentVariants = cva("flex min-w-0 flex-col gap-0.5 pb-1 font-sans");

export const timelineTitleVariants = cva(
  "text-sm leading-snug font-medium group-data-[status=current]:text-foreground group-data-[status=pending]:text-muted-foreground",
);

export const timelineDescriptionVariants = cva("text-xs leading-relaxed text-muted-foreground");
/** 时间轴排布方向：竖向连接线在左，横向连接线在上 */
export type TimelineOrientation = "vertical" | "horizontal";

export interface TimelineProps extends ComponentProps<"ol"> {
  /**
   * 受控当前进度步（1 起计）。
   * step < value 标记 data-completed，step === value 标记 data-current，其余 data-pending。
   * 传 0 表示全部步骤尚未完成。
   */
  value?: number;
  /** 非受控初始进度步，默认 1 */
  defaultValue?: number;
  /** 排布方向，默认 vertical */
  orientation?: TimelineOrientation;
}

export interface TimelineItemProps extends ComponentProps<"li"> {
  /** 步骤序号（1 起计），与根的 value 比较决定完成状态 */
  step: number;
}

export interface TimelineIndicatorProps extends ComponentProps<"div"> {
  /** 自定义节点内容（图标/头像/spinner），优先于默认圆点与对勾 */
  children?: ComponentProps<"div">["children"];
}

export type TimelineSeparatorProps = ComponentProps<"span">;

export type TimelineContentProps = ComponentProps<"div">;

export type TimelineTitleProps = ComponentProps<"div">;

export type TimelineDescriptionProps = ComponentProps<"div">;
type TimelineStepStatus = "completed" | "current" | "pending";

interface TimelineContextValue {
  /** 当前进度步（1 起计） */
  value: number;
  orientation: TimelineOrientation;
}

interface TimelineItemContextValue {
  step: number;
  status: TimelineStepStatus;
}

const TimelineContext = createContext<TimelineContextValue>({
  value: 1,
  orientation: "vertical",
});

const TimelineItemContext = createContext<TimelineItemContextValue>({
  step: 1,
  status: "pending",
});

const useTimeline = () => useContext(TimelineContext);

const useTimelineItem = () => useContext(TimelineItemContext);

/** 由 step 与当前进度比较得到完成状态：step < value 完成，step === value 进行中，其余待定 */
const resolveTimelineStatus = (step: number, value: number): TimelineStepStatus => {
  if (step < value) return "completed";
  if (step === value) return "current";
  return "pending";
};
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
