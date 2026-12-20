/**
 * Pagination 的类型定义。
 */
import type { ComponentProps } from "react";

export type PaginationVariant = "default" | "minimal" | "pills";

export type PaginationSize = "sm" | "md" | "lg";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface PaginationLabels {
  /** 导航区域默认无障碍名称（未传 aria-label 时使用） */
  navigation: string;
  /** 上一页按钮文字 */
  previous: string;
  /** 下一页按钮文字 */
  next: string;
  /** 跳至首页按钮的无障碍名称 */
  first: string;
  /** 跳至末页按钮的无障碍名称 */
  last: string;
  /** 页码按钮的无障碍名称 */
  page: (page: number) => string;
}

export interface PaginationProps extends Omit<ComponentProps<"nav">, "children"> {
  /** 受控的当前页码（从 1 开始） */
  page?: number;
  /** 非受控的初始页码，默认 1 */
  defaultPage?: number;
  /** 总页数 */
  totalPages: number;
  /** 切换页码时触发 */
  onPageChange?: (page: number) => void;
  /** 外观变体：默认发丝页码 / 极简页码读数 / 胶囊实底 */
  variant?: PaginationVariant;
  /** 按钮尺寸规格 */
  size?: PaginationSize;
  /** 是否显示跳至首页 / 末页按钮 */
  showEdges?: boolean;
  /** 当前页两侧各展示几个页码 */
  siblingCount?: number;
  /** 覆盖组件内部文案 */
  labels?: Partial<PaginationLabels>;
}
