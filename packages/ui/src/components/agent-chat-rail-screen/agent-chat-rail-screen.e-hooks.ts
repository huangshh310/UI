"use client";

/**
 * AgentChatRailScreen 状态管理与交互回调绑定 Hooks。
 */
import { useMemo, useState } from "react";
import { resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  DEFAULT_AGENT_CHAT_RAIL_LABELS,
  filterRailSessionMessages,
  filterRailSessions,
  firstRailItemId,
  isAgentChatRailDataEmpty,
  useRailControlledState,
} from "./agent-chat-rail-screen.a-model.js";
import type {
  AgentChatRailData,
  AgentChatRailMessage,
  AgentChatRailScreenProps,
} from "./agent-chat-rail-screen.types.js";

const useRailNavState = <TSource>(
  props: AgentChatRailScreenProps<TSource>,
  model: AgentChatRailData,
) => {
  const [activeRailId, setActiveRailId] = useRailControlledState(
    props.activeRailId,
    props.defaultActiveRailId ?? firstRailItemId(model.railItems),
    props.onRailChange,
  );
  const [activeProjectId, setActiveProjectId] = useRailControlledState(
    props.activeProjectId,
    props.defaultActiveProjectId ?? firstRailItemId(model.projects),
    props.onProjectChange,
  );
  const [activeSessionId, setActiveSessionId] = useRailControlledState(
    props.activeSessionId,
    props.defaultActiveSessionId ?? firstRailItemId(model.sessions),
    props.onSelectSession,
  );
  return {
    activeRailId,
    setActiveRailId,
    activeProjectId,
    setActiveProjectId,
    activeSessionId,
    setActiveSessionId,
  };
};

const useRailInspectorState = <TSource>(
  props: AgentChatRailScreenProps<TSource>,
  model: AgentChatRailData,
) => {
  const [selectedSourceId, setSelectedSourceId] = useRailControlledState(
    props.selectedSourceId,
    props.defaultSelectedSourceId ?? firstRailItemId(model.sources),
    props.onSelectSource,
  );
  const [findingsOpen, setFindingsOpen] = useRailControlledState(
    props.findingsOpen,
    props.defaultFindingsOpen ?? true,
    props.onFindingsOpenChange,
  );
  return { selectedSourceId, setSelectedSourceId, findingsOpen, setFindingsOpen };
};

export const useRailWorkspaceBindings = <TSource>(props: AgentChatRailScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentChatRailData, TSource>(props);
  const model = useMemo<AgentChatRailData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_CHAT_RAIL_LABELS, ...props.labels }),
    [props.labels],
  );
  const resolvedStatus = resolveDataStatus(props.status, isAgentChatRailDataEmpty(adapted));
  const nav = useRailNavState(props, model);
  const inspector = useRailInspectorState(props, model);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [composerValue, setComposerValue] = useState("");
  const [webSearch, setWebSearch] = useState(true);
  const [pinnedOverrides, setPinnedOverrides] = useState<Record<string, boolean>>({});
  const [localMessages, setLocalMessages] = useState<AgentChatRailMessage[]>([]);
  const visibleSessions = useMemo(
    () => filterRailSessions(model.sessions ?? [], nav.activeProjectId, searchQuery),
    [model.sessions, nav.activeProjectId, searchQuery],
  );
  const visibleMessages = useMemo(
    () => filterRailSessionMessages(model.messages ?? [], localMessages, nav.activeSessionId),
    [model.messages, localMessages, nav.activeSessionId],
  );
  return {
    model,
    labels,
    resolvedStatus,
    ...nav,
    ...inspector,
    sidebarOpen,
    setSidebarOpen,
    searchQuery,
    setSearchQuery,
    composerValue,
    setComposerValue,
    webSearch,
    setWebSearch,
    pinnedOverrides,
    setPinnedOverrides,
    setLocalMessages,
    visibleSessions,
    visibleMessages,
  };
};

export type RailWorkspaceBindings = ReturnType<typeof useRailWorkspaceBindings>;

export const useRailWorkspaceHandlers = <TSource>(
  props: AgentChatRailScreenProps<TSource>,
  b: RailWorkspaceBindings,
) => {
  const selectProject = (projectId: string) => {
    b.setActiveProjectId(projectId);
    const first = b.model.sessions?.find((item) => item.projectId === projectId);
    if (first) b.setActiveSessionId(first.id);
  };
  const selectSource = (sourceId: string) => {
    b.setSelectedSourceId(sourceId);
    b.setFindingsOpen(true);
  };
  const togglePin = (sessionId: string, nextPinned: boolean) => {
    b.setPinnedOverrides((prev) => ({ ...prev, [sessionId]: nextPinned }));
    props.onTogglePinSession?.(sessionId, nextPinned);
  };
  const submitMessage = () => {
    const trimmed = b.composerValue.trim();
    if (!trimmed) return;
    b.setLocalMessages((prev) => [
      ...prev,
      {
        id: `local-${prev.length + 1}`,
        sessionId: b.activeSessionId,
        role: "user",
        content: trimmed,
      },
    ]);
    props.onSendMessage?.({
      content: trimmed,
      sessionId: b.activeSessionId,
      projectId: b.activeProjectId,
      webSearch: b.webSearch,
    });
    b.setComposerValue("");
  };
  return { selectProject, selectSource, togglePin, submitMessage };
};
