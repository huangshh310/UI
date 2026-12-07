export type AiWorkspaceVariant = "split" | "compact";

export interface AiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface AiThread {
  id: string;
  title: string;
  updatedAt: string;
  messages: AiMessage[];
}

export interface AiWorkspaceBlockProps {
  /** 受控会话列表（传入时由外部管理消息与线程，不插入演示假回复） */
  threads?: AiThread[];
  /** 初始会话列表（非受控模式） */
  initialThreads?: AiThread[];
  /** 受控当前激活线程 ID */
  activeThreadId?: string;
  /** 切换激活线程回调 */
  onActiveThreadChange?: (threadId: string) => void;
  /** 新建会话回调 */
  onNewThread?: () => void;
  /** 助手名称 */
  title?: string;
  /** 布局变体：分栏侧边栏或紧凑顶部会话条 */
  variant?: AiWorkspaceVariant;
  /** 受控模型标识 */
  model?: string;
  /** 默认选中的模型标识 */
  defaultModel?: string;
  /** 模型变更回调 */
  onModelChange?: (model: string) => void;
  /** 是否显示消息时间戳 */
  showTimestamps?: boolean;
  /** 发送消息回调 */
  onSend?: (text: string, model: string) => void;
  /** 自定义类名 */
  className?: string;
}
