/**
 * TipsPanel 的类型定义：大卡片中的三列短提示网格，每条提示带一个可执行动作。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 动作按钮色调：secondary 为白底灰边，primary 为黑底白字 */
export type TipsPanelActionTone = "primary" | "secondary";

/** 单条提示：组件数据模型的列表条目 */
export interface TipsPanelItem {
  /** 稳定标识 */
  id: string;
  /** 提示标题 */
  title: string;
  /** 一两句说明 */
  description: ReactNode;
  /** 动作按钮文案，缺省时取 labels.defaultAction */
  actionLabel?: string;
  /** 动作按钮色调，默认 secondary */
  actionTone?: TipsPanelActionTone;
  /** 非受控模式下初始是否已完成 */
  done?: boolean;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface TipsPanelLabels extends DataStateLabels {
  /** 未传 title 时的默认标题 */
  title: string;
  /** 条目未提供 actionLabel 时的默认动作文案 */
  defaultAction: string;
  /** 条目完成态按钮与计数后缀文案 */
  done: string;
  /** 全部完成时的标题旁徽章文案 */
  allDone: string;
  /** 读屏播报的完成进度文案 */
  progress: (done: number, total: number) => string;
  /** 提示网格容器的无障碍名称 */
  list: string;
  /** 底部关闭按钮文案 */
  dismiss: string;
}

export interface TipsPanelBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  /** 面板标题，默认取 labels.title */
  title?: ReactNode;
  /** 标题下方说明 */
  description?: ReactNode;
  /** 受控的已完成提示 id 列表 */
  doneIds?: readonly string[];
  /** 非受控的初始已完成提示 id 列表 */
  defaultDoneIds?: readonly string[];
  /** 已完成提示 id 列表变化时触发 */
  onDoneIdsChange?: (doneIds: string[]) => void;
  /** 点击某条提示的动作时触发 */
  onAction?: (id: string, item: TipsPanelItem) => void;
  /** 点击「不再显示」时触发；提供后显示底部关闭区 */
  onClose?: () => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<TipsPanelLabels>;
}

export type TipsPanelProps<TSource = TipsPanelItem[]> = TipsPanelBaseProps &
  DataSourceProps<TipsPanelItem[], TSource>;
