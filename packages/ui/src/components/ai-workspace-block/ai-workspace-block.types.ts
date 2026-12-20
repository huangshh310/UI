/**
 * AiWorkspaceBlock 的公开类型：会话数据模型、文案、状态与受控属性。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type AiWorkspaceVariant = "split" | "compact";

export interface AiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  /** 已格式化的时间戳文字 */
  timestamp: string;
}

export interface AiThread {
  id: string;
  title: string;
  /** 已格式化的最近更新时间文字 */
  updatedAt: string;
  messages: AiMessage[];
}

/** 组件数据模型：会话线程列表，由使用者提供或经 adapter 从自有接口转换 */
export type AiWorkspaceBlockData = AiThread[];

/** 输入框可切换的模型选项 */
export interface AiWorkspaceModel {
  id: string;
  label: string;
}

/** 发送消息事件载荷 */
export interface AiWorkspaceSendPayload {
  text: string;
  model: string;
  threadId: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiWorkspaceBlockLabels extends DataStateLabels {
  /** 未传 title 时的工作台标题 */
  title: string;
  /** 新建对话按钮的无障碍名称 */
  newThread: string;
  /** 会话列表的无障碍名称 */
  threadList: string;
  /** 会话头部消息计数 */
  messageCount: (count: number) => string;
  /** 时间戳前的角色名 */
  user: string;
  assistant: string;
  /** 当前会话还没有消息时的提示 */
  emptyThread: string;
  /** 输入框占位提示 */
  placeholder: string;
  /** 输入框的无障碍名称 */
  composer: string;
}

export interface AiWorkspaceBlockBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 工作台标题 */
  title?: ReactNode;
  /** 布局变体：分栏侧边栏或紧凑顶部会话条 */
  variant?: AiWorkspaceVariant;
  /** 受控当前激活线程 ID */
  activeThreadId?: string;
  /** 非受控的初始激活线程 ID，默认第一个线程 */
  defaultActiveThreadId?: string;
  /** 切换激活线程回调 */
  onActiveThreadChange?: (threadId: string) => void;
  /** 新建会话回调；未提供时不渲染新建按钮 */
  onNewThread?: () => void;
  /** 输入框可切换的模型；未提供时不渲染模型胶囊 */
  models?: AiWorkspaceModel[];
  /** 受控模型标识 */
  model?: string;
  /** 非受控的初始模型标识，默认 models[0].id */
  defaultModel?: string;
  /** 模型变更回调 */
  onModelChange?: (model: string) => void;
  /** 输入框下方的快捷提示词 */
  suggestions?: string[];
  /** 受控输入草稿 */
  draft?: string;
  /** 非受控的初始输入草稿 */
  defaultDraft?: string;
  /** 输入草稿变化回调 */
  onDraftChange?: (draft: string) => void;
  /** 发送消息回调；消息与助手回复由使用者写回 data。未提供时不渲染输入框 */
  onSend?: (payload: AiWorkspaceSendPayload) => void;
  /** 使用者正在处理发送（等待助手回复）时为 true，输入框进入提交中状态 */
  sending?: boolean;
  /** 是否显示消息时间戳 */
  showTimestamps?: boolean;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiWorkspaceBlockLabels>;
}

export type AiWorkspaceBlockProps<TSource = AiWorkspaceBlockData> = AiWorkspaceBlockBaseProps &
  DataSourceProps<AiWorkspaceBlockData, TSource>;
