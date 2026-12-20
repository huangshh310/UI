/**
 * CommentsPanel 的类型定义：评论列表、作者、筛选与排序状态，以及可运行的 /edit 指令。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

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
  /** 是否已解决；由使用者在 onResolveChange 后更新 */
  resolved?: boolean;
  /** /edit 是否已应用；由使用者在 onRunEdit / onUndoEdit 完成后更新 */
  applied?: boolean;
}

/** 组件数据模型：面板中的全部评论，由使用者提供并维护 */
export type CommentsPanelData = CommentsPanelComment[];

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface CommentsPanelLabels extends DataStateLabels {
  /** 未传 title 时的默认标题 */
  title: string;
  /** 输入框默认占位 */
  placeholder: string;
  close: string;
  filterGroup: string;
  filterAll: string;
  filterQuestions: string;
  filterEdits: string;
  /** 编辑页签带计数时的无障碍名称 */
  editCount: (label: string, count: number) => string;
  /** 当前筛选下没有评论时的文案 */
  noMatches: string;
  sort: string;
  sortNewest: string;
  sortOldest: string;
  addComment: string;
  send: string;
  runEdit: string;
  running: string;
  retryEdit: string;
  editApplied: string;
  undo: string;
  resolve: string;
  reopen: string;
  resolveHint: string;
  reopenHint: string;
  resolvedAnnouncement: string;
  reopenedAnnouncement: string;
  editAppliedAnnouncement: string;
  editFailedAnnouncement: string;
  editUndoneAnnouncement: string;
  justNow: string;
  minutesAgo: (minutes: number) => string;
  hoursAgo: (hours: number) => string;
  daysAgo: (days: number) => string;
}

export interface CommentsPanelBaseProps
  extends Omit<ComponentProps<"article">, "title">, DataStatusProps {
  /** 输入框的当前用户头像；缺省时不显示头像 */
  currentUser?: CommentsPanelAuthor;
  /** 标题，默认 labels.title */
  title?: ReactNode;
  /** 输入框占位文案，默认 labels.placeholder */
  placeholder?: string;
  /** 受控筛选页签 */
  filter?: CommentsPanelFilter;
  /** 非受控初始筛选页签，默认 all */
  defaultFilter?: CommentsPanelFilter;
  onFilterChange?: (filter: CommentsPanelFilter) => void;
  /** 受控排序 */
  sort?: CommentsPanelSort;
  /** 非受控初始排序，默认 newest */
  defaultSort?: CommentsPanelSort;
  onSortChange?: (sort: CommentsPanelSort) => void;
  /** 提交新评论时回调正文；新评论由使用者追加到 data。未提供时不渲染输入区 */
  onAdd?: (text: string) => void;
  /** 运行 /edit 评论；Promise 完成前按钮显示运行中，拒绝时显示重试。未提供时不渲染运行按钮 */
  onRunEdit?: (comment: CommentsPanelComment) => Promise<void> | void;
  /** 撤销已应用的 /edit；未提供时不渲染撤销按钮 */
  onUndoEdit?: (comment: CommentsPanelComment) => Promise<void> | void;
  /** 切换解决状态时回调；未提供时不渲染解决按钮 */
  onResolveChange?: (comment: CommentsPanelComment, resolved: boolean) => void;
  /** 提供后显示关闭按钮 */
  onClose?: () => void;
  /** 覆盖超过 30 天的评论日期格式 */
  formatDate?: (date: Date) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<CommentsPanelLabels>;
}

export type CommentsPanelProps<TSource = CommentsPanelData> = CommentsPanelBaseProps &
  DataSourceProps<CommentsPanelData, TSource>;
