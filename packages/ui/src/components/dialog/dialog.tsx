"use client";

/**
 * Dialog：标准模态对话框，提供焦点陷阱、滚动锁定、关闭按钮与焦点恢复。
 */
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { cn } from "@matt-ui/utils";
import { X } from "lucide-react";
import { useMemo, type ReactNode } from "react";
import type { DialogProps, DialogTone } from "./dialog.types.js";
import {
  DEFAULT_DIALOG_LABELS,
  dialogBackdropVariants,
  dialogIconVariants,
  dialogPopupVariants,
} from "./dialog.variants.js";

const CLOSE_BUTTON_CLASS = cn(
  "inline-flex size-7.5 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-solid border-transparent bg-transparent text-muted-foreground outline-none",
  "transition-[background-color,color,border-color,transform] duration-(--ui-duration-fast) hover:border-border/60 hover:bg-accent/80 hover:text-foreground active:scale-95",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring dark:hover:border-white/10 dark:hover:bg-white/10",
);

const ModalHeader = ({
  title,
  description,
  icon,
  tone,
  showCloseButton,
  closeLabel,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  tone: DialogTone;
  showCloseButton: boolean;
  closeLabel: string;
}) => (
  <div
    data-slot="dialog-header"
    className="flex items-start justify-between gap-3.5 px-6 pt-5 pb-3.5"
  >
    <div className="flex min-w-0 items-start gap-3">
      {icon && (
        <span aria-hidden="true" className={dialogIconVariants({ tone })}>
          {icon}
        </span>
      )}
      <div className="min-w-0">
        <BaseDialog.Title className="m-0 font-sans text-[15px] font-semibold leading-snug tracking-tight text-foreground">
          {title}
        </BaseDialog.Title>
        {description && (
          <BaseDialog.Description className="m-0 mt-1 text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
            {description}
          </BaseDialog.Description>
        )}
      </div>
    </div>
    {showCloseButton && (
      <BaseDialog.Close
        data-slot="dialog-close"
        aria-label={closeLabel}
        className={CLOSE_BUTTON_CLASS}
      >
        <X aria-hidden="true" className="size-4" />
      </BaseDialog.Close>
    )}
  </div>
);

const DialogPopup = (props: DialogProps) => {
  const { tone = "default", align = "center", size = "md", showCloseButton = true } = props;
  const motion = props.motion ?? "standard";
  const labels = useMemo(() => ({ ...DEFAULT_DIALOG_LABELS, ...props.labels }), [props.labels]);
  return (
    <BaseDialog.Popup
      data-slot={props.popupSlot ?? "dialog"}
      data-tone={tone}
      data-align={align}
      className={cn(dialogPopupVariants({ size, align, tone, motion }), props.className)}
      style={props.style}
    >
      <ModalHeader
        title={props.title}
        description={props.description}
        icon={props.icon}
        tone={tone}
        showCloseButton={showCloseButton}
        closeLabel={labels.close}
      />
      {props.children && (
        <div
          data-slot="dialog-body"
          className="max-h-[65dvh] overflow-y-auto px-6 py-2 text-sm text-foreground"
        >
          {props.children}
        </div>
      )}
      {props.footer && (
        <div
          data-slot="dialog-footer"
          className="mt-3 flex items-center justify-end gap-2 border-t border-solid border-border/75 bg-secondary/35 px-6 py-3.5 dark:border-white/8 dark:bg-white/[0.03]"
        >
          {props.footer}
        </div>
      )}
    </BaseDialog.Popup>
  );
};

export const Dialog = (props: DialogProps) => {
  const { open, defaultOpen, onOpenChange, trigger, backdrop = "blur" } = props;
  return (
    <BaseDialog.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(next) => onOpenChange?.(next)}
    >
      {trigger && <BaseDialog.Trigger render={trigger} />}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop
          data-slot="dialog-backdrop"
          className={dialogBackdropVariants({ backdrop })}
        />
        <DialogPopup {...props} />
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
};
