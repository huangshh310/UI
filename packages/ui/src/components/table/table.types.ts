/**
 * Table 的类型定义：组合式语义表格的各个 part 全部透传原生属性与 ref。
 */
import type { ComponentProps } from "react";

export type TableDensity = "compact" | "comfortable";
export type TableVariant = "framed" | "plain";

export interface TableProps extends ComponentProps<"table"> {
  /** 行高与字号密度 */
  density?: TableDensity;
  /** 外框形态：framed 带圆角边框容器，plain 仅保留行分隔线 */
  variant?: TableVariant;
}

export type TableHeaderProps = ComponentProps<"thead">;

export type TableBodyProps = ComponentProps<"tbody">;

export type TableFooterProps = ComponentProps<"tfoot">;

export interface TableRowProps extends ComponentProps<"tr"> {
  /** 标记可交互行：指针光标与更明确的悬停反馈，点击行为由使用方 onClick 决定 */
  interactive?: boolean;
}

export type TableHeadProps = ComponentProps<"th">;

export type TableCellProps = ComponentProps<"td">;

export type TableCaptionProps = ComponentProps<"caption">;
