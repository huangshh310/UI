/**
 * Attachment 的样式定义：雕塑感圆角、顶边微光、液态进度与拍立得标本卡变体。
 * 严格使用 --ui-* 语义 Token 与静态 Tailwind 类名，显式声明盒模型与边框重置。
 */
import { cva } from "class-variance-authority";

export const attachmentRootVariants = cva(
  "group/attachment relative box-border flex min-w-0 overflow-hidden font-sans text-foreground transition-[transform,box-shadow,border-color,background-color] duration-(--ui-duration-normal) ease-(--ui-ease-out) motion-reduce:transition-none motion-reduce:transform-none",
  {
    variants: {
      variant: {
        artifact:
          "items-center border border-solid border-border bg-card shadow-[inset_0_1px_0_var(--ui-specular),0_2px_10px_-2px_color-mix(in_oklab,var(--ui-shadow-color)_7%,transparent)] hover:-translate-y-0.5 hover:shadow-[inset_0_1px_0_var(--ui-specular),0_12px_26px_-10px_color-mix(in_oklab,var(--ui-shadow-color)_14%,transparent)]",
        glass:
          "items-center border border-solid border-border/80 bg-card/75 backdrop-blur-xl shadow-[inset_0_1px_0_var(--ui-specular),0_4px_18px_-4px_color-mix(in_oklab,var(--ui-shadow-color)_9%,transparent)] hover:-translate-y-0.5 hover:bg-card/90",
        polaroid:
          "w-44 flex-col items-stretch gap-2.5 rounded-[22px] border border-solid border-border bg-card p-2 shadow-[inset_0_1px_0_var(--ui-specular),0_4px_16px_-4px_color-mix(in_oklab,var(--ui-shadow-color)_9%,transparent)] hover:-translate-y-1 hover:shadow-[inset_0_1px_0_var(--ui-specular),0_16px_30px_-12px_color-mix(in_oklab,var(--ui-shadow-color)_18%,transparent)] sm:w-48",
      },
      size: {
        default: "gap-3 rounded-[20px] p-2.5 pr-3",
        sm: "gap-2.5 rounded-2xl p-2 pr-2.5",
        xs: "gap-2 rounded-full py-1 pr-2 pl-1.5",
      },
      state: {
        idle: "border-dashed border-input/75 bg-card/60 shadow-none hover:border-signal/65 hover:bg-signal/[0.04]",
        uploading: "border-signal/35",
        processing: "border-signal/45 bg-signal/[0.04] dark:bg-signal/[0.09]",
        error: "border-destructive/50 bg-destructive/[0.05] dark:bg-destructive/[0.11]",
        done: "",
      },
    },
    compoundVariants: [
      {
        variant: "polaroid",
        size: ["default", "sm", "xs"],
        className: "gap-2.5 rounded-[22px] p-2",
      },
      {
        variant: "artifact",
        size: "xs",
        className: "hover:translate-y-0",
      },
      {
        variant: "glass",
        size: "xs",
        className: "hover:translate-y-0",
      },
    ],
    defaultVariants: {
      variant: "artifact",
      size: "default",
      state: "done",
    },
  },
);

export const attachmentMediaVariants = cva(
  "relative z-[1] box-border flex shrink-0 items-center justify-center overflow-hidden bg-secondary/75 text-foreground ring-1 ring-border/70 ring-inset transition-transform duration-(--ui-duration-normal) ease-(--ui-ease-out) motion-reduce:transition-none motion-reduce:transform-none",
  {
    variants: {
      variant: {
        artifact:
          "group-hover/attachment:-rotate-3 group-hover/attachment:scale-[1.06] [&_img]:size-full [&_img]:object-cover",
        glass:
          "bg-secondary/60 group-hover/attachment:-rotate-3 group-hover/attachment:scale-[1.06] [&_img]:size-full [&_img]:object-cover",
        polaroid:
          "aspect-[4/3] w-full rounded-[14px] bg-secondary/65 [&_img]:size-full [&_img]:object-cover [&_img]:transition-transform [&_img]:duration-(--ui-duration-slow) group-hover/attachment:[&_img]:scale-[1.05]",
      },
      size: {
        default: "size-12 rounded-[14px]",
        sm: "size-9 rounded-xl",
        xs: "size-6 rounded-full",
      },
      state: {
        idle: "bg-secondary/50 text-muted-foreground",
        uploading: "ring-signal/45",
        processing: "ring-signal/55",
        error: "bg-destructive/10 text-destructive ring-destructive/40",
        done: "",
      },
    },
    compoundVariants: [
      {
        variant: "polaroid",
        size: ["default", "sm", "xs"],
        className: "aspect-[4/3] h-auto w-full rounded-[14px]",
      },
    ],
    defaultVariants: {
      variant: "artifact",
      size: "default",
      state: "done",
    },
  },
);

export const attachmentRemoveVariants = cva(
  "box-border inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-muted-foreground transition-[color,background-color,transform] duration-(--ui-duration-fast) outline-none hover:rotate-90 hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-45 motion-reduce:transition-none motion-reduce:hover:rotate-0",
  {
    variants: {
      size: {
        default: "size-7",
        sm: "size-7",
        xs: "size-5",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);
