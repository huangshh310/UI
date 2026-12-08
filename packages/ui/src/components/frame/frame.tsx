/**
 * Frame：带外壳的节段容器，复刻自 reui Frame。
 *
 * 外壳是单一的边框与背景节点，内部承载 FrameHeader / FramePanel /
 * FrameFooter；panel 的底色、描边与同心圆角全部由 shell 持有的
 * CSS 变量驱动，因此 inverse/ghost/spacing 变体切换时整组面板
 * 从同一处同步。纯布局组件，无交互底座。
 */
import { cn } from "@matt-ui/utils";
import type {
  FrameDescriptionProps,
  FrameFooterProps,
  FrameHeaderProps,
  FramePanelProps,
  FrameProps,
  FrameTitleProps,
} from "./frame.types.js";
import { frameVariants } from "./frame.variants.js";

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
