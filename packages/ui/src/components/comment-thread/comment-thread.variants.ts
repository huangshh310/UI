/**
 * CommentThread 的白卡表面、已解决态描边与统一焦点环。
 */
import { cva } from "class-variance-authority";

export const commentThreadCardVariants = cva(
  "flex h-[min(381px,85dvh)] min-h-64 w-full min-w-0 max-w-[420px] flex-col overflow-hidden rounded-xl bg-card font-sans text-[13px] leading-5 text-card-foreground shadow-xs ring-1 transition-shadow duration-(--ui-duration-normal) motion-reduce:transition-none",
  {
    variants: {
      resolved: {
        true: "ring-success/35",
        false: "ring-border",
      },
    },
    defaultVariants: {
      resolved: false,
    },
  },
);

/** 组件内所有可交互元素共用的一层焦点环，随环形卡片的底色偏移 */
export const COMMENT_THREAD_FOCUS =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
