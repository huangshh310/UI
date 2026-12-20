/**
 * AlertDialog 的内部视觉部件：弹层正文与确认动作区。
 */
import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import { cn } from "@matt-ui/utils";
import type { ReactNode } from "react";
import type { AlertDialogTone } from "./alert-dialog.types.js";
import { alertDialogActionVariants, alertDialogPopupVariants } from "./alert-dialog.variants.js";

interface AlertDialogSurfaceProps {
  title: ReactNode;
  description?: ReactNode;
  cancelText: string;
  confirmText: string;
  confirmLoading?: boolean;
  onCancel?: () => void;
  onConfirm?: () => void;
  tone: AlertDialogTone;
  className?: string;
}

export const AlertDialogSurface = ({
  title,
  description,
  cancelText,
  confirmText,
  confirmLoading = false,
  onCancel,
  onConfirm,
  tone,
  className,
}: AlertDialogSurfaceProps) => (
  <BaseAlertDialog.Popup
    data-slot="alert-dialog"
    className={cn(alertDialogPopupVariants({ tone }), className)}
  >
    <div data-slot="alert-dialog-header" className="flex flex-col gap-2 px-5 pt-5 pb-4">
      <BaseAlertDialog.Title className="m-0 text-base font-semibold tracking-tight text-foreground">
        {title}
      </BaseAlertDialog.Title>
      {description && (
        <BaseAlertDialog.Description className="m-0 text-sm leading-relaxed text-muted-foreground">
          {description}
        </BaseAlertDialog.Description>
      )}
    </div>
    <div
      data-slot="alert-dialog-actions"
      className="flex items-center justify-end gap-2 border-t border-solid border-border/75 bg-secondary/30 px-5 py-3 dark:border-white/8"
    >
      <BaseAlertDialog.Close
        disabled={confirmLoading}
        onClick={onCancel}
        className={alertDialogActionVariants({ tone: "cancel" })}
      >
        {cancelText}
      </BaseAlertDialog.Close>
      <BaseAlertDialog.Close
        disabled={confirmLoading}
        aria-busy={confirmLoading || undefined}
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
