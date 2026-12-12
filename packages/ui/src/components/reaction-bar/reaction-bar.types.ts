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
  /** 展示计数；缺省时只显示图标 */
  count?: number;
  /** 初始是否激活 */
  active?: boolean;
  /** 覆盖默认图标 */
  icon?: ReactNode;
}

export interface ReactionBarProps extends Omit<ComponentProps<"div">, "onChange"> {
  /** 反应项，默认提供点赞、评论、转发、分享四项 */
  reactions?: ReactionBarItem[];
  /** 受控的激活项 id 列表 */
  activeIds?: string[];
  /** 非受控的初始激活项 id 列表 */
  defaultActiveIds?: string[];
  /** 任一项切换时触发 */
  onReact?: (id: string, active: boolean) => void;
}
