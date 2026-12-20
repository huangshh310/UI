/** Drawer 的类型定义。 */
import type { ReactElement, ReactNode } from "react";

/** 抽屉内部生成的文案 */
export interface DrawerLabels {
  /** 右上角关闭按钮的可访问名称 */
  close: string;
}

export interface DrawerProps {
  /** 打开抽屉的触发元素；完全受控时可省略 */
  trigger?: ReactElement;
  /** 抽屉标题，同时作为对话框的可访问名称 */
  title: ReactNode;
  /** 标题下方的补充说明 */
  description?: ReactNode;
  /** 抽屉主体内容 */
  children?: ReactNode;
  /** 底部操作区 */
  footer?: ReactNode;
  /** 受控打开状态 */
  open?: boolean;
  /** 非受控模式下的初始打开状态 */
  defaultOpen?: boolean;
  /** 打开状态变化时触发 */
  onOpenChange?: (open: boolean) => void;
  /** 覆盖内部文案 */
  labels?: Partial<DrawerLabels>;
  /** 追加到抽屉面板的类名 */
  className?: string;
}
