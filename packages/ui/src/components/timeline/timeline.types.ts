/**
 * Timeline 的类型定义。
 */
import type { ComponentProps } from "react";

/** 时间轴排布方向：竖向连接线在左，横向连接线在上 */
export type TimelineOrientation = "vertical" | "horizontal";

export interface TimelineProps extends ComponentProps<"ol"> {
  /**
   * 受控当前进度步（1 起计）。
   * step < value 标记 data-completed，step === value 标记 data-current，其余 data-pending。
   * 传 0 表示全部步骤尚未完成。
   */
  value?: number;
  /** 非受控初始进度步，默认 1 */
  defaultValue?: number;
  /** 排布方向，默认 vertical */
  orientation?: TimelineOrientation;
}

export interface TimelineItemProps extends ComponentProps<"li"> {
  /** 步骤序号（1 起计），与根的 value 比较决定完成状态 */
  step: number;
}

export interface TimelineIndicatorProps extends ComponentProps<"div"> {
  /** 自定义节点内容（图标/头像/spinner），优先于默认圆点与对勾 */
  children?: ComponentProps<"div">["children"];
}

export type TimelineSeparatorProps = ComponentProps<"span">;

export type TimelineContentProps = ComponentProps<"div">;

export type TimelineTitleProps = ComponentProps<"div">;

export type TimelineDescriptionProps = ComponentProps<"div">;
