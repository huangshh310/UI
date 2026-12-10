/**
 * Timeline 的样式定义。
 *
 * 布局约定：指标圆点直径固定为 20px（size-5），连接线以指标中心（10px）为轴心，
 * 竖向时连接线沿左轨向下一项延伸，横向时沿上轨向右一项延伸，
 * 线条两端各缩入 10px 并藏于相邻圆点之下，保证节点间距均匀、连线连续。
 */
import { cva } from "class-variance-authority";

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
