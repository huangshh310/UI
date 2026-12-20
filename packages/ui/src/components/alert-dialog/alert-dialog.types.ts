/**
 * AlertDialog 的类型定义。
 */
import type { ReactElement, ReactNode } from "react";

export type AlertDialogTone = "default" | "destructive";

/** 组件内部生成的文案 */
export interface AlertDialogLabels {
  /** 取消按钮文字 */
  cancel: string;
  /** 确认按钮文字 */
  confirm: string;
}

/** 需要用户明确决策的确认对话框 Props。 */
export interface AlertDialogProps {
  /** 受控打开状态 */
  open?: boolean;
  /** 非受控的初始打开状态 */
  defaultOpen?: boolean;
  /** 打开状态变化回调 */
  onOpenChange?: (open: boolean) => void;
  /** 触发元素；会直接渲染为触发器，不额外包裹按钮 */
  trigger?: ReactElement;
  /** 决策标题，也是 alertdialog 的可访问名称 */
  title: ReactNode;
  /** 后果说明 */
  description?: ReactNode;
  /** 覆盖取消 / 确认按钮文字 */
  labels?: Partial<AlertDialogLabels>;
  /** 确认动作执行中状态：禁用确认按钮并保持弹层打开，供异步确认配合受控 open 使用 */
  confirmLoading?: boolean;
  /** 点击取消按钮回调 */
  onCancel?: () => void;
  /** 点击确认按钮回调 */
  onConfirm?: () => void;
  /** 视觉语义色调 */
  tone?: AlertDialogTone;
  /** 弹层面板类名 */
  className?: string;
}
