"use client";

/**
 * AlertDialog：需要用户明确确认的决策对话框。
 *
 * 底层警告对话框原语 提供 alertdialog 语义、焦点陷阱、滚动锁定与关闭行为；
 * 这里只组合决策文案、取消/确认动作和视觉语义。
 */
import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import { useMemo } from "react";
import { AlertDialogSurface } from "./alert-dialog-parts.js";
import type { AlertDialogProps } from "./alert-dialog.types.js";
import { DEFAULT_ALERT_DIALOG_LABELS } from "./alert-dialog.variants.js";

const backdropClass =
  "fixed inset-0 z-(--ui-z-overlay) bg-black/35 backdrop-blur-[4px] transition-opacity duration-(--ui-duration-normal) data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none dark:bg-black/70";

export const AlertDialog = ({
  trigger,
  title,
  description,
  labels,
  confirmLoading = false,
  onCancel,
  onConfirm,
  tone = "default",
  className,
  open,
  defaultOpen,
  onOpenChange,
}: AlertDialogProps) => {
  const text = useMemo(() => ({ ...DEFAULT_ALERT_DIALOG_LABELS, ...labels }), [labels]);
  return (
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
          cancelText={text.cancel}
          confirmText={text.confirm}
          confirmLoading={confirmLoading}
          onCancel={onCancel}
          onConfirm={onConfirm}
          tone={tone}
          className={className}
        />
      </BaseAlertDialog.Portal>
    </BaseAlertDialog.Root>
  );
};
