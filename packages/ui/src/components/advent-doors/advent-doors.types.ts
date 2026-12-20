/**
 * AdventDoors 的类型定义。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 尺寸：控制格子间距、门上编号与内容字号 */
export type AdventDoorsSize = "sm" | "md" | "lg";

/** 门的状态 */
export type AdventDoorState = "locked" | "closed" | "open";

/** 门面配色：背景与文字成对给出，保证编号对比度 */
export interface AdventDoorColor {
  background: string;
  foreground: string;
}

/** 一扇小门 */
export interface AdventDoorItem {
  /** 门上的编号，不大于 today 时可以开启 */
  day: number;
  /** 打开后露出的惊喜内容 */
  label: string;
  /** 门内插图 */
  icon?: ReactNode;
  /** 门面颜色；省略时依次取 palette */
  color?: AdventDoorColor;
}

/** 组件内部生成的全部文案 */
export interface AdventDoorsLabels extends DataStateLabels {
  /** 标题栏右侧的剩余计数 */
  remaining: (count: number) => string;
  /** 点击未到日期的门时的提示 */
  locked: (daysLeft: number) => string;
  /** 门按钮的无障碍名称 */
  door: (day: number, state: AdventDoorState) => string;
}

export interface AdventDoorsBaseProps
  extends Omit<ComponentProps<"section">, "title" | "children">, DataStatusProps {
  /** 卡片标题 */
  title?: ReactNode;
  /** 当前日期编号：编号大于它的门保持上锁；省略时全部可开启 */
  today?: number;
  /** 受控的已开启编号 */
  opened?: number[];
  /** 非受控的初始已开启编号 */
  defaultOpened?: number[];
  onOpenedChange?: (opened: number[]) => void;
  /** 开启一扇门时触发 */
  onOpen?: (door: AdventDoorItem) => void;
  /** 点击上锁的门时触发 */
  onLockedClick?: (door: AdventDoorItem, daysLeft: number) => void;
  /** 每行门数 */
  columns?: 3 | 4 | 6;
  /** 门未指定 color 时依次使用的颜色 */
  palette?: readonly AdventDoorColor[];
  size?: AdventDoorsSize;
  /** 覆盖组件内部文案 */
  labels?: Partial<AdventDoorsLabels>;
}

export type AdventDoorsProps<TSource = AdventDoorItem[]> = AdventDoorsBaseProps &
  DataSourceProps<AdventDoorItem[], TSource>;
