/**
 * ReactionBar 的类型定义：点赞、评论、转发与分享共用的一体化胶囊操作条。
 */
import type { ComponentProps, ReactNode } from "react";

/** 内置反应类型，决定默认图标与激活色 */
export type ReactionBarKind = "like" | "comment" | "repost" | "share";

/** 单个反应项 */
export interface ReactionBarItem {
  /** 稳定标识，随 onReact 回传 */
  id: string;
  /** 内置类型，默认 like */
  kind?: ReactionBarKind;
  /** 无障碍名称与悬停说明，例如「点赞」 */
  label: string;
  /** 展示计数；缺省时只显示图标。受控模式下计数由使用者随 activeIds 一并更新 */
  count?: number;
  /** 非受控模式下的初始激活状态（未提供 defaultActiveIds 时生效） */
  active?: boolean;
  /** 覆盖默认图标 */
  icon?: ReactNode;
}

/** 组件内部生成的文案；含变量的文案为函数 */
export interface ReactionBarLabels {
  /** 按钮组的无障碍名称 */
  group: string;
  /** 带计数项的按钮无障碍名称 */
  itemWithCount: (label: string, count: number) => string;
}

export interface ReactionBarProps extends Omit<ComponentProps<"div">, "onChange"> {
  /** 反应项，由使用者提供（含计数） */
  reactions: ReactionBarItem[];
  /** 受控的激活项 id 列表 */
  activeIds?: string[];
  /** 非受控的初始激活项 id 列表 */
  defaultActiveIds?: string[];
  /** 任一项切换时触发；受控模式下使用者据此更新 activeIds 与计数 */
  onReact?: (id: string, active: boolean) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<ReactionBarLabels>;
}
