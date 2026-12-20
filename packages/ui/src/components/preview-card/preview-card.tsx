"use client";

/** PreviewCard：悬停或聚焦触发器时展示的富内容预览浮层。 */
import { PreviewCard as BasePreviewCard } from "@base-ui/react/preview-card";
import { cn } from "@matt-ui/utils";
import type { PreviewCardProps } from "./preview-card.types.js";
import {
  PREVIEW_CARD_POPUP_CLASS,
  PREVIEW_CARD_POSITIONER_CLASS,
} from "./preview-card.variants.js";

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
