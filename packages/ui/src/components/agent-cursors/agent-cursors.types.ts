/**
 * AgentCursors 的类型定义：协作文档块、光标、建议、评论、数据模型、文案与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export interface CursorAgent {
  id: string;
  name: string;
  color?: string;
  avatar?: ReactNode;
  tint?: string;
  cost?: number;
}

export interface DocBlock {
  id: string;
  kind?: "title" | "heading" | "paragraph" | "item" | "code" | "image" | "table";
  text?: string;
  rows?: readonly (readonly DocBlock[])[];
  tone?: "success" | "warning" | "info" | "neutral" | "destructive";
  src?: string;
  loading?: boolean;
  alt?: string;
  width?: number;
  ratio?: number;
  float?: "left" | "right";
}

export interface AgentCursor {
  block: string;
  at?: number;
  in?: string;
  select?: number;
  point?: "center" | "top-left" | "top-right" | "bottom-left" | "bottom-right";
  doing?: string;
  typing?: boolean;
}

export interface DocSuggestion {
  id: string;
  agent: string;
  block: string;
  at: number;
  remove?: number;
  insert?: string;
  note?: string;
}

export interface DocComment {
  id: string;
  agent: string;
  block: string;
  at?: number;
  x?: number;
  y?: number;
  text: string;
  open?: boolean;
}

export interface CursorTab {
  id: string;
  label: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface AgentCursorsData {
  agents: readonly CursorAgent[];
  blocks: readonly DocBlock[];
  cursors: Readonly<Record<string, AgentCursor | null>>;
  suggestions?: readonly DocSuggestion[];
  comments?: readonly DocComment[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentCursorsLabels extends DataStateLabels {
  untitled: string;
  online: string;
  away: string;
  follow: (label: string) => string;
  unfollow: (label: string) => string;
  suggestionsCount: (count: number) => string;
  presentCount: (count: number) => string;
  acceptAll: string;
  accept: string;
  reject: string;
  suggestionTrigger: (name: string, removed: string, inserted: string) => string;
  suggestionTitle: (name: string) => string;
  changeReplace: (removed: string, inserted: string) => string;
  changeDelete: (removed: string) => string;
  changeInsert: (inserted: string) => string;
  pendingSuggestionsSr: (count: number, note?: string) => string;
  commentTrigger: (name: string) => string;
  commentSuffixSr: string;
  resolveComment: string;
  replyLabel: string;
  replyPlaceholder: string;
  sendReply: string;
}

export interface AgentCursorsBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onSelect" | "title">, DataStatusProps {
  /** 工具栏中展示的文档标题 */
  title?: ReactNode;
  /** 以像素指定协作区域高度 */
  height?: number;
  /** 顶部页签列表 */
  tabs?: readonly CursorTab[];
  /** 受控的当前页签 id */
  tab?: string;
  /** 非受控的初始页签 id */
  defaultTab?: string;
  /** 切换页签时触发 */
  onTabChange?: (id: string) => void;
  /** 受控的跟随智能体 id；null 表示不跟随 */
  following?: string | null;
  /** 非受控的初始跟随智能体 id */
  defaultFollowing?: string | null;
  /** 切换跟随状态时触发 */
  onFollowingChange?: (id: string | null) => void;
  /** 覆盖费用格式化 */
  formatCost?: (amount: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentCursorsLabels>;
  /** 接受单条修改建议 */
  onAccept?: (suggestion: DocSuggestion) => void;
  /** 拒绝单条修改建议 */
  onReject?: (suggestion: DocSuggestion) => void;
  /** 接受全部修改建议；未提供时不渲染按钮 */
  onAcceptAll?: () => void;
  /** 回复评论；未提供时不渲染回复框 */
  onReply?: (comment: DocComment, text: string) => void;
  /** 解决评论；未提供时不渲染解决按钮 */
  onResolveComment?: (comment: DocComment) => void;
}

export type AgentCursorsProps<TSource = AgentCursorsData> = AgentCursorsBaseProps &
  DataSourceProps<AgentCursorsData, TSource>;
