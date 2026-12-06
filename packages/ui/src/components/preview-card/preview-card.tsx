"use client";

/** PreviewCard：悬停或聚焦触发器时展示的富内容预览浮层。 */
import { PreviewCard as BasePreviewCard } from "@base-ui/react/preview-card";
import { cn } from "@matt-ui/utils";
import type { PreviewCardProps } from "./preview-card.types.js";

const popupClass =
  "z-(--ui-z-popover) w-72 rounded-xl border border-solid border-border/80 bg-popover p-3 text-popover-foreground shadow-[0_14px_36px_-12px_rgba(0,0,0,0.18)] outline-none backdrop-blur-xl transition-[opacity,transform] duration-(--ui-duration-fast) ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none dark:border-white/10 dark:shadow-[0_20px_44px_-14px_rgba(0,0,0,0.72)]";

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
  className,
  popupDataAttributes,
}: PreviewCardProps) => (
  <BasePreviewCard.Root
    open={open}
    defaultOpen={defaultOpen}
    onOpenChange={(next) => onOpenChange?.(next)}
  >
    <BasePreviewCard.Trigger delay={delay} render={trigger} />
    <BasePreviewCard.Portal>
      <BasePreviewCard.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        className="z-50"
      >
        <BasePreviewCard.Popup
          data-slot="preview-card"
          {...popupDataAttributes}
          className={cn(popupClass, className)}
        >
          {children}
        </BasePreviewCard.Popup>
      </BasePreviewCard.Positioner>
    </BasePreviewCard.Portal>
  </BasePreviewCard.Root>
);
