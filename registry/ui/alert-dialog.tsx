// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * AlertDialog：需要用户明确确认的决策对话框。
 *
 * 底层警告对话框原语 提供 alertdialog 语义、焦点陷阱、滚动锁定与关闭行为；
 * 这里只组合决策文案、取消/确认动作和视觉语义。
 */

import { cn } from "@/lib/utils";
import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import { cva } from "class-variance-authority";
import { type ReactElement, type ReactNode } from "react";

export const alertDialogPopupVariants = cva(
  "fixed top-1/2 left-1/2 z-50 flex w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-solid border-border/80 bg-popover text-popover-foreground shadow-[0_20px_54px_-12px_rgba(0,0,0,0.18)] outline-none backdrop-blur-xl transition-[opacity,transform] duration-(--ui-duration-normal) ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none dark:border-white/10 dark:shadow-[0_26px_68px_-14px_rgba(0,0,0,0.75)]",
  {
    variants: {
      tone: {
        default: "",
        destructive: "border-destructive/30 dark:border-destructive/40",
      },
    },
    defaultVariants: { tone: "default" },
  },
);

export const alertDialogActionVariants = cva(
  "inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-solid px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
  {
    variants: {
      tone: {
        cancel: "border-input bg-card text-foreground hover:bg-accent",
        confirm: "border-transparent bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/90",
      },
    },
  },
);
export type AlertDialogTone = "default" | "destructive";

/** 需要用户明确决策的确认对话框 Props。 */
export interface AlertDialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 触发元素；会直接渲染为触发器，不额外包裹按钮 */
  trigger?: ReactElement;
  /** 决策标题，也是 alertdialog 的可访问名称 */
  title: string;
  description?: ReactNode;
  cancelText?: string;
  confirmText?: string;
  onCancel?: () => void;
  onConfirm?: () => void;
  tone?: AlertDialogTone;
  className?: string;
}
interface AlertDialogSurfaceProps {
  title: string;
  description?: ReactNode;
  cancelText: string;
  confirmText: string;
  onCancel?: () => void;
  onConfirm?: () => void;
  tone: AlertDialogTone;
  className?: string;
}

const AlertDialogSurface = ({
  title,
  description,
  cancelText,
  confirmText,
  onCancel,
  onConfirm,
  tone,
  className,
}: AlertDialogSurfaceProps) => (
  <BaseAlertDialog.Popup
    data-slot="alert-dialog"
    className={cn(alertDialogPopupVariants({ tone }), className)}
  >
    <div className="flex flex-col gap-2 px-5 pt-5 pb-4">
      <BaseAlertDialog.Title className="m-0 text-base font-semibold tracking-tight text-foreground">
        {title}
      </BaseAlertDialog.Title>
      {description && (
        <BaseAlertDialog.Description className="m-0 text-sm leading-relaxed text-muted-foreground">
          {description}
        </BaseAlertDialog.Description>
      )}
    </div>
    <div className="flex items-center justify-end gap-2 border-t border-solid border-border/75 bg-secondary/30 px-5 py-3 dark:border-white/8">
      <BaseAlertDialog.Close
        onClick={onCancel}
        className={alertDialogActionVariants({ tone: "cancel" })}
      >
        {cancelText}
      </BaseAlertDialog.Close>
      <BaseAlertDialog.Close
        onClick={onConfirm}
        className={alertDialogActionVariants({
          tone: tone === "destructive" ? "destructive" : "confirm",
        })}
      >
        {confirmText}
      </BaseAlertDialog.Close>
    </div>
  </BaseAlertDialog.Popup>
);
const backdropClass =
  "fixed inset-0 z-50 bg-black/35 backdrop-blur-[4px] transition-opacity duration-(--ui-duration-normal) data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none dark:bg-black/70";

export const AlertDialog = ({
  trigger,
  title,
  description,
  cancelText = "取消",
  confirmText = "确认",
  onCancel,
  onConfirm,
  tone = "default",
  className,
  open,
  defaultOpen,
  onOpenChange,
}: AlertDialogProps) => (
  <BaseAlertDialog.Root
    open={open}
    defaultOpen={defaultOpen}
    onOpenChange={(next) => onOpenChange?.(next)}
  >
    {trigger && <BaseAlertDialog.Trigger render={trigger} />}
    <BaseAlertDialog.Portal>
      <BaseAlertDialog.Backdrop className={backdropClass} />
      <AlertDialogSurface
        title={title}
        description={description}
        cancelText={cancelText}
        confirmText={confirmText}
        onCancel={onCancel}
        onConfirm={onConfirm}
        tone={tone}
        className={className}
      />
    </BaseAlertDialog.Portal>
  </BaseAlertDialog.Root>
);
