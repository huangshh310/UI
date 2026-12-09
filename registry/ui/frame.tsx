// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
/**
 * Frame：带外壳的节段容器，复刻自 reui Frame。
 *
 * 外壳是单一的边框与背景节点，内部承载 FrameHeader / FramePanel /
 * FrameFooter；panel 的底色、描边与同心圆角全部由 shell 持有的
 * CSS 变量驱动，因此 inverse/ghost/spacing 变体切换时整组面板
 * 从同一处同步。纯布局组件，无交互底座。
 */

import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { type ComponentProps } from "react";

export const frameVariants = cva(
  [
    "relative flex flex-col rounded-(--frame-radius) border border-solid border-border bg-muted/50",
    "gap-(--frame-gap) px-(--frame-px) py-(--frame-py)",
    "[--frame-radius:var(--ui-radius-2xl)]",
    "[--frame-gap:0.1875rem] [--frame-px:0.1875rem] [--frame-py:0.1875rem]",
    "[--frame-panel-header-gap:0rem] [--frame-panel-footer-gap:0.25rem]",
    "[--frame-panel-bg:var(--ui-card)] [--frame-panel-border-color:var(--ui-border)]",
    // 面板圆角同心嵌套：半径比外壳小一圈内边距加边框宽度，保持弧线平行
    "[--frame-panel-radius:calc(var(--frame-radius)-var(--frame-px)-1px)]",
  ],
  {
    variants: {
      variant: {
        default: "",
        inverse:
          "[--frame-panel-bg:color-mix(in_oklch,var(--ui-muted)_55%,transparent)] border-border bg-card",
        ghost:
          "border-transparent bg-transparent [--frame-panel-radius:calc(var(--frame-radius)-var(--frame-px))]",
      },
      spacing: {
        xs: "[--frame-panel-px:0.5rem] [--frame-panel-py:0.5rem] [--frame-panel-header-px:0.5rem] [--frame-panel-header-py:0.125rem] [--frame-panel-footer-px:0.5rem] [--frame-panel-footer-py:0.125rem]",
        sm: "[--frame-panel-px:0.75rem] [--frame-panel-py:0.875rem] [--frame-panel-header-px:0.75rem] [--frame-panel-header-py:0.375rem] [--frame-panel-footer-px:0.75rem] [--frame-panel-footer-py:0.375rem]",
        default:
          "[--frame-panel-px:1rem] [--frame-panel-py:1rem] [--frame-panel-header-px:1rem] [--frame-panel-header-py:0.5rem] [--frame-panel-footer-px:1rem] [--frame-panel-footer-py:0.5rem]",
        lg: "[--frame-panel-px:1.25rem] [--frame-panel-py:1.25rem] [--frame-panel-header-px:1.25rem] [--frame-panel-header-py:0.625rem] [--frame-panel-footer-px:1.25rem] [--frame-panel-footer-py:0.625rem]",
      },
      stacked: {
        // 相邻面板合并接缝：上面板去底角去伪阴影，下面板去顶角共享边框
        true: [
          "gap-0",
          "*:has-[+[data-slot=frame-panel]]:rounded-b-none",
          "*:has-[+[data-slot=frame-panel]]:before:hidden",
          "*:[[data-slot=frame-panel]+[data-slot=frame-panel]]:rounded-t-none",
          "*:[[data-slot=frame-panel]+[data-slot=frame-panel]]:border-t-0",
        ],
        false: "",
      },
      dense: {
        // 面板与外边框齐平：负外边距吞掉外壳 padding，圆角与外壳一致
        true: "p-0 gap-0 [--frame-panel-radius:var(--frame-radius)] [&_[data-slot=frame-panel]]:-mx-px [&_[data-slot=frame-panel]]:before:hidden [&_[data-slot=frame-panel]:last-child]:-mb-px [&:not(:has([data-slot=frame-panel-header]))_[data-slot=frame-panel]:first-child]:-mt-px",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      spacing: "default",
      stacked: false,
      dense: false,
    },
  },
);
export type FrameVariant = VariantProps<typeof frameVariants>["variant"];
export type FrameSpacing = VariantProps<typeof frameVariants>["spacing"];

export interface FrameProps extends ComponentProps<"div">, VariantProps<typeof frameVariants> {}

export type FramePanelProps = ComponentProps<"div"> & {
  /** 按内容尺寸收缩；默认拉伸铺满 frame 可用空间 */
  fit?: boolean;
};

export type FrameHeaderProps = ComponentProps<"header">;
export type FrameTitleProps = ComponentProps<"div">;
export type FrameDescriptionProps = ComponentProps<"div">;
export type FrameFooterProps = ComponentProps<"footer">;
const Frame = ({ className, variant, spacing, stacked, dense, ...props }: FrameProps) => (
  <div
    data-slot="frame"
    data-spacing={spacing}
    className={cn(frameVariants({ variant, spacing, stacked, dense }), className)}
    {...props}
  />
);

const FramePanel = ({ className, fit, ...props }: FramePanelProps) => (
  <div
    data-slot="frame-panel"
    className={cn(
      "relative overflow-hidden rounded-(--frame-panel-radius) border border-solid border-(--frame-panel-border-color) bg-(--frame-panel-bg) shadow-xs",
      !fit && "grow",
      "px-(--frame-panel-px) py-(--frame-panel-py)",
      className,
    )}
    {...props}
  />
);

const FrameHeader = ({ className, ...props }: FrameHeaderProps) => (
  <header
    data-slot="frame-panel-header"
    className={cn(
      "flex flex-col gap-(--frame-panel-header-gap) px-(--frame-panel-header-px) py-(--frame-panel-header-py)",
      className,
    )}
    {...props}
  />
);

const FrameTitle = ({ className, ...props }: FrameTitleProps) => (
  <div
    data-slot="frame-panel-title"
    className={cn("text-sm font-semibold", className)}
    {...props}
  />
);

const FrameDescription = ({ className, ...props }: FrameDescriptionProps) => (
  <div
    data-slot="frame-panel-description"
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
);

const FrameFooter = ({ className, ...props }: FrameFooterProps) => (
  <footer
    data-slot="frame-panel-footer"
    className={cn(
      "flex flex-col gap-(--frame-panel-footer-gap) px-(--frame-panel-footer-px) py-(--frame-panel-footer-py)",
      className,
    )}
    {...props}
  />
);

export { Frame, FrameDescription, FrameFooter, FrameHeader, FramePanel, FrameTitle };
