/**
 * AgentChatRailScreen 公开类型定义。
 */
import type { ComponentProps, ReactNode } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

/** 最左侧图标导轨项 */
export interface AgentChatRailNavItem {
  id: string;
  label: string;
  icon?: ReactNode;
  badgeCount?: number;
}

/** 次级侧边栏可切换项目 */
export interface AgentChatRailProject {
  id: string;
  name: string;
  monogram?: string;
  summary?: string;
  sessionCount?: number;
}

/** 会话列表条目 */
export interface AgentChatRailSession {
  id: string;
  projectId: string;
  title: string;
  preview?: string;
  updatedAt?: string;
  pinned?: boolean;
  citationCount?: number;
}

/** 对话消息关联的联网引用徽章 */
export interface AgentChatRailCitation {
  sourceId: string;
  index: number;
  label: string;
  domain?: string;
}

/** 中央对话流单条消息 */
export interface AgentChatRailMessage {
  id: string;
  sessionId?: string;
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
  citations?: readonly AgentChatRailCitation[];
}

/** 右侧检索发现摘要条目 */
export interface AgentChatRailFinding {
  id: string;
  title: string;
  summary: string;
  tag?: string;
  tone?: "neutral" | "primary" | "success" | "warning" | "destructive";
  sourceId?: string;
}

/** 右侧检索来源与摘录条目 */
export interface AgentChatRailSource {
  id: string;
  index: number;
  title: string;
  domain: string;
  excerpt: string;
  publishedAt?: string;
  relevanceScore?: number;
  href?: string;
  highlights?: readonly string[];
}

/** AgentChatRailScreen 完整数据模型 */
export interface AgentChatRailData {
  workspaceName?: string;
  railItems?: readonly AgentChatRailNavItem[];
  projects?: readonly AgentChatRailProject[];
  sessions?: readonly AgentChatRailSession[];
  messages?: readonly AgentChatRailMessage[];
  findings?: readonly AgentChatRailFinding[];
  sources?: readonly AgentChatRailSource[];
  suggestedPrompts?: readonly string[];
}

/** 发送消息时的上下文负载 */
export interface AgentChatRailSendPayload {
  content: string;
  sessionId: string;
  projectId: string;
  webSearch: boolean;
}

/** 组件内部全部可见文案与无障碍标签 */
export interface AgentChatRailLabels extends DataStateLabels {
  railNavLabel: string;
  sessionsNavLabel: string;
  findingsPanelLabel: string;
  projectSwitcherLabel: string;
  searchSessionsPlaceholder: string;
  newSessionAction: string;
  pinnedHeading: string;
  recentHeading: string;
  emptySessions: string;
  pinSession: string;
  unpinSession: string;
  toggleSidebarLabel: string;
  openFindingsLabel: string;
  closeFindingsLabel: string;
  findingsHeading: string;
  sourcesHeading: string;
  excerptHeading: string;
  openExternalSource: string;
  blockedLinkNotice: string;
  webSearchToggle: string;
  composerPlaceholder: string;
  composerAriaLabel: string;
  sendAction: string;
  userRoleLabel: string;
  assistantRoleLabel: string;
  citationsCountLabel: (count: string) => string;
  relevanceLabel: (score: string) => string;
  allProjectsFallback: string;
}

export interface AgentChatRailBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态，传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时传递给 AppShell 的外壳数据 */
  shellData?: AppShellData;
  /** 受控最左侧图标导轨激活 ID */
  activeRailId?: string;
  /** 非受控初始导轨激活 ID */
  defaultActiveRailId?: string;
  /** 切换导轨项回调 */
  onRailChange?: (railId: string) => void;
  /** 受控当前项目 ID */
  activeProjectId?: string;
  /** 非受控初始项目 ID */
  defaultActiveProjectId?: string;
  /** 切换项目回调 */
  onProjectChange?: (projectId: string) => void;
  /** 受控当前会话 ID */
  activeSessionId?: string;
  /** 非受控初始会话 ID */
  defaultActiveSessionId?: string;
  /** 选择会话回调 */
  onSelectSession?: (sessionId: string) => void;
  /** 新建会话回调 */
  onNewSession?: (projectId: string) => void;
  /** 置顶或取消置顶会话回调 */
  onTogglePinSession?: (sessionId: string, pinned: boolean) => void;
  /** 受控当前选中的来源 ID */
  selectedSourceId?: string;
  /** 非受控初始选中来源 ID */
  defaultSelectedSourceId?: string;
  /** 选择来源或点击消息内引用徽章回调 */
  onSelectSource?: (sourceId: string) => void;
  /** 点击通过白名单校验的外链回调 */
  onOpenSourceLink?: (sourceId: string, href: string) => void;
  /** 受控右侧检索发现面板开关 */
  findingsOpen?: boolean;
  /** 非受控右侧检索发现面板初始状态 */
  defaultFindingsOpen?: boolean;
  /** 开关右侧检索发现面板回调 */
  onFindingsOpenChange?: (open: boolean) => void;
  /** 提交对话输入回调 */
  onSendMessage?: (payload: AgentChatRailSendPayload) => void;
  /** 切换联网检索模式回调 */
  onToggleWebSearch?: (enabled: boolean) => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentChatRailLabels>;
}

export type AgentChatRailScreenProps<TSource = AgentChatRailData> = AgentChatRailBaseProps &
  DataSourceProps<AgentChatRailData, TSource>;
