/**
 * AgentChatRailScreen 纯函数模型、默认文案、链接协议校验与状态辅助工具。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AgentChatRailBaseProps,
  AgentChatRailData,
  AgentChatRailLabels,
  AgentChatRailMessage,
  AgentChatRailSession,
} from "./agent-chat-rail-screen.types.js";

export const DEFAULT_AGENT_CHAT_RAIL_LABELS: AgentChatRailLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  railNavLabel: "功能导轨",
  sessionsNavLabel: "项目与会话列表",
  findingsPanelLabel: "检索发现与来源摘录",
  projectSwitcherLabel: "切换当前项目",
  searchSessionsPlaceholder: "检索会话标题或摘要…",
  newSessionAction: "新建会话",
  pinnedHeading: "已置顶",
  recentHeading: "近期会话",
  emptySessions: "未找到匹配的会话记录",
  pinSession: "置顶会话",
  unpinSession: "取消置顶",
  toggleSidebarLabel: "切换会话侧栏",
  openFindingsLabel: "打开检索发现面板",
  closeFindingsLabel: "收起检索发现面板",
  findingsHeading: "关键发现",
  sourcesHeading: "联网来源",
  excerptHeading: "来源摘录",
  openExternalSource: "访问原始来源",
  blockedLinkNotice: "链接协议受限，已阻止跳转",
  webSearchToggle: "联网检索",
  composerPlaceholder: "输入研究问题或代码分析指令，Enter 发送…",
  composerAriaLabel: "对话输入框",
  sendAction: "发送",
  userRoleLabel: "我",
  assistantRoleLabel: "研究助手",
  citationsCountLabel: (count) => `${count} 条引用`,
  relevanceLabel: (score) => `相关度 ${score}%`,
  allProjectsFallback: "默认项目",
};

export const isSafeRailHref = (href?: string): boolean => {
  if (!href) return false;
  const trimmed = href.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const railListLen = (items?: readonly unknown[]): number => items?.length ?? 0;

export const firstRailItemId = <T extends { id: string }>(items?: readonly T[]): string =>
  items?.[0]?.id ?? "";

export const isAgentChatRailDataEmpty = (data?: AgentChatRailData): boolean => {
  if (!data) return true;
  const total =
    railListLen(data.projects) +
    railListLen(data.sessions) +
    railListLen(data.messages) +
    railListLen(data.sources);
  return total === 0;
};

export const formatRailNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

export const getRailMonogram = (text: string): string => {
  const cleaned = text.trim();
  return cleaned ? cleaned.slice(0, 2).toUpperCase() : "PR";
};

export const filterRailSessions = (
  sessions: readonly AgentChatRailSession[],
  projectId: string,
  query: string,
): readonly AgentChatRailSession[] => {
  const normalized = query.trim().toLowerCase();
  return sessions.filter((session) => {
    if (projectId && session.projectId !== projectId) return false;
    if (!normalized) return true;
    const inTitle = session.title.toLowerCase().includes(normalized);
    const inPreview = session.preview?.toLowerCase().includes(normalized) ?? false;
    return inTitle || inPreview;
  });
};

export const partitionRailSessions = (
  sessions: readonly AgentChatRailSession[],
  pinnedOverrides: Readonly<Record<string, boolean>>,
): {
  pinned: readonly AgentChatRailSession[];
  recent: readonly AgentChatRailSession[];
} => {
  const pinned: AgentChatRailSession[] = [];
  const recent: AgentChatRailSession[] = [];
  for (const item of sessions) {
    const isPinned = Object.hasOwn(pinnedOverrides, item.id)
      ? Boolean(pinnedOverrides[item.id])
      : Boolean(item.pinned);
    if (isPinned) pinned.push({ ...item, pinned: true });
    else recent.push({ ...item, pinned: false });
  }
  return { pinned, recent };
};

export const filterRailSessionMessages = (
  messages: readonly AgentChatRailMessage[],
  localMessages: readonly AgentChatRailMessage[],
  activeSessionId: string,
): readonly AgentChatRailMessage[] => {
  const combined = [...messages, ...localMessages];
  if (!activeSessionId) return combined;
  const matched = combined.filter((msg) => !msg.sessionId || msg.sessionId === activeSessionId);
  return matched.length > 0 ? matched : combined;
};

export const useRailControlledState = <T>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

export const stripRailScreenProps = (
  props: AgentChatRailBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    activeRailId: _ari,
    defaultActiveRailId: _dari,
    onRailChange: _orc,
    activeProjectId: _api,
    defaultActiveProjectId: _dapi,
    onProjectChange: _opc,
    activeSessionId: _asi,
    defaultActiveSessionId: _dasi,
    onSelectSession: _oss,
    onNewSession: _ons,
    onTogglePinSession: _otps,
    selectedSourceId: _ssi,
    defaultSelectedSourceId: _dssi,
    onSelectSource: _osrc,
    onOpenSourceLink: _oosl,
    findingsOpen: _fo,
    defaultFindingsOpen: _dfo,
    onFindingsOpenChange: _ofoc,
    onSendMessage: _osm,
    onToggleWebSearch: _otws,
    ...domProps
  } = props;
  return domProps;
};
