/**
 * AlertDialog 的类型定义。
 */
import type { ReactElement, ReactNode } from "react";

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
  /** 确认动作执行中状态：禁用确认按钮并保持弹层打开，供异步确认配合受控 open 使用 */
  confirmLoading?: boolean;
  onCancel?: () => void;
  onConfirm?: () => void;
  tone?: AlertDialogTone;
  className?: string;
}
