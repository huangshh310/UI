// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** PreviewCard：悬停或聚焦触发器时展示的富内容预览浮层。 */

import { cn } from "@/lib/utils";
import { PreviewCard as BasePreviewCard } from "@base-ui/react/preview-card";
import { type CSSProperties, type ReactElement, type ReactNode } from "react";

export const PREVIEW_CARD_POSITIONER_CLASS = "z-(--ui-z-popover)";
export const PREVIEW_CARD_POPUP_CLASS =
  "w-72 rounded-xl border border-solid border-border/80 bg-popover p-3 text-popover-foreground shadow-[0_14px_36px_-12px_rgba(0,0,0,0.18)] outline-none backdrop-blur-xl transition-[opacity,transform] duration-(--ui-duration-fast) ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none dark:border-white/10 dark:shadow-[0_20px_44px_-14px_rgba(0,0,0,0.72)]";
export interface PreviewCardProps {
  /** 触发元素；会直接渲染为触发器（受控模式下可省略） */
  trigger?: ReactElement;
  children: ReactNode;
  /** 受控的打开状态 */
  open?: boolean;
  /** 非受控的初始打开状态 */
  defaultOpen?: boolean;
  /** 打开状态变化时触发 */
  onOpenChange?: (open: boolean) => void;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  sideOffset?: number;
  /** 悬停打开前的延迟毫秒数 */
  delay?: number;
  /** 指针移出后的关闭宽限毫秒数，便于移入浮层内部阅读 */
  closeDelay?: number;
  /** 合并到浮层表面的类名 */
  className?: string;
  /** 透传到浮层表面的内联样式 */
  style?: CSSProperties;
  /** 追加到弹层的 data 属性，供视觉变体包装保留自身公开标记 */
  popupDataAttributes?: Record<string, string | undefined>;
}
export const PreviewCard = ({
  trigger,
  children,
  open,
  defaultOpen,
  onOpenChange,
  side = "top",
  align = "center",
  sideOffset = 8,
  delay = 200,
  closeDelay,
  className,
  style,
  popupDataAttributes,
}: PreviewCardProps) => (
  <BasePreviewCard.Root
    open={open}
    defaultOpen={defaultOpen}
    onOpenChange={(next) => onOpenChange?.(next)}
  >
    {trigger && (
      <BasePreviewCard.Trigger
        delay={delay}
        {...(closeDelay === undefined ? {} : { closeDelay })}
        render={trigger}
      />
    )}
    <BasePreviewCard.Portal>
      <BasePreviewCard.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        className={PREVIEW_CARD_POSITIONER_CLASS}
      >
        <BasePreviewCard.Popup
          data-slot="preview-card"
          {...popupDataAttributes}
          className={cn(PREVIEW_CARD_POPUP_CLASS, className)}
          style={style}
        >
          {children}
        </BasePreviewCard.Popup>
      </BasePreviewCard.Positioner>
    </BasePreviewCard.Portal>
  </BasePreviewCard.Root>
);
