/**
 * TipsPanel 的类型定义：大卡片中的三列短提示网格，每条提示带一个可执行动作。
 */
import type { ComponentProps, ReactNode } from "react";

/** 动作按钮色调：secondary 为白底灰边，primary 为黑底白字 */
export type TipsPanelActionTone = "primary" | "secondary";

/** 单条提示 */
export interface TipsPanelItem {
  /** 稳定标识 */
  id: string;
  /** 提示标题 */
  title: string;
  /** 一两句说明 */
  description: ReactNode;
  /** 动作按钮文案，默认「试一下」 */
  actionLabel?: string;
  /** 动作按钮色调，默认 secondary */
  actionTone?: TipsPanelActionTone;
  /** 初始是否已完成 */
  done?: boolean;
}

export interface TipsPanelProps extends Omit<ComponentProps<"section">, "title"> {
  /** 提示项 */
  tips: TipsPanelItem[];
  /** 面板标题，默认「小提示」 */
  title?: string;
  /** 标题下方说明 */
  description?: string;
  /** 点击某条提示的动作时触发 */
  onAction?: (id: string) => void;
  /** 点击「不再显示」时触发；提供后显示底部关闭区 */
  onClose?: () => void;
}
