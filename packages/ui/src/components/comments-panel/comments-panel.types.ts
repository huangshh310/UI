/**
 * CommentsPanel 的类型定义：评论列表、作者、筛选与排序状态，以及可运行的 /edit 指令。
 */
import type { ComponentProps } from "react";

/** 评论作者 */
export interface CommentsPanelAuthor {
  /** 显示名称 */
  name: string;
  /** 头像图片地址；缺省时使用姓名首字母 */
  avatarUrl?: string;
}

/** 评论筛选页签 */
export type CommentsPanelFilter = "all" | "questions" | "edits";

/** 评论排序方式 */
export type CommentsPanelSort = "newest" | "oldest";

/** 一条评论；text 以 /edit 开头时渲染为可运行编辑 */
export interface CommentsPanelComment {
  /** 稳定标识 */
  id: string;
  /** 作者 */
  author: CommentsPanelAuthor;
  /** 创建时间；与 time 同时提供时 time 作为显示文案 */
  createdAt?: Date | number;
  /** 显式时间文案，例如「3 分钟前」 */
  time?: string;
  /** 评论文本；以 /edit 开头时识别为编辑指令 */
  text: string;
  /** 初始是否已解决 */
  resolved?: boolean;
}

export interface CommentsPanelProps extends Omit<ComponentProps<"article">, "title"> {
  /** 初始评论列表；组件内部维护新增、解决与已运行状态 */
  comments?: CommentsPanelComment[];
  /** 当前回复者，默认「你」 */
  currentUser?: CommentsPanelAuthor;
  /** 标题，默认「评论」 */
  title?: string;
  /** 输入框占位文案，默认「添加评论，或输入 /edit…」 */
  placeholder?: string;
  /** 初始筛选页签，默认 all */
  defaultFilter?: CommentsPanelFilter;
  /** 初始排序，默认 newest */
  defaultSort?: CommentsPanelSort;
  /** 新增评论后回调，携带新评论 */
  onAdd?: (comment: CommentsPanelComment) => void;
  /** 运行 /edit 评论；Promise 完成前按钮显示运行中 */
  onRunEdit?: (comment: CommentsPanelComment) => Promise<void> | void;
  /** 撤销已应用的 /edit；不提供时仅恢复组件内部状态 */
  onUndoEdit?: (comment: CommentsPanelComment) => Promise<void> | void;
  /** 解决状态切换时回调 */
  onResolveChange?: (comment: CommentsPanelComment, resolved: boolean) => void;
  /** 提供后显示关闭按钮 */
  onClose?: () => void;
}
