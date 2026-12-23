"use client";

/**
 * AgentChatRailScreen：双侧边栏 AI 助手工作台（紧凑图标导轨 + 项目与会话栏 + 联网引用对话流 + 右侧检索发现面板）。
 */
import { cn } from "@matt-ui/utils";
import { useId } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState } from "@matt-ui/ui/data-state";
import { stripRailScreenProps } from "./agent-chat-rail-screen.a-model.js";
import { RailIconStrip } from "./agent-chat-rail-screen.b-rail.js";
import { RailSessionSidebar } from "./agent-chat-rail-screen.b-sidebar.js";
import { RailChatHeader, RailComposer, RailMessageList } from "./agent-chat-rail-screen.c-chat.js";
import { RailFindingsPanel } from "./agent-chat-rail-screen.d-findings.js";
import {
  useRailWorkspaceBindings,
  useRailWorkspaceHandlers,
  type RailWorkspaceBindings,
} from "./agent-chat-rail-screen.e-hooks.js";
import type {
  AgentChatRailData,
  AgentChatRailScreenProps,
} from "./agent-chat-rail-screen.types.js";
import {
  agentChatRailRootVariants,
  railInsetCenterCardClass,
} from "./agent-chat-rail-screen.variants.js";

const resolveRailChatTitle = (b: RailWorkspaceBindings): string => {
  const activeSession = b.model.sessions?.find((item) => item.id === b.activeSessionId);
  return activeSession?.title ?? b.model.workspaceName ?? b.labels.assistantRoleLabel;
};

const RailCenterColumn = <TSource,>({
  props,
  b,
  onSelectSource,
  onSubmit,
}: {
  props: AgentChatRailScreenProps<TSource>;
  b: RailWorkspaceBindings;
  onSelectSource: (sourceId: string) => void;
  onSubmit: () => void;
}) => {
  const activeProject = b.model.projects?.find((item) => item.id === b.activeProjectId);
  return (
    <section className={railInsetCenterCardClass}>
      <RailChatHeader
        title={resolveRailChatTitle(b)}
        projectName={activeProject?.name}
        sourceCount={b.model.sources?.length ?? 0}
        findingsOpen={b.findingsOpen}
        labels={b.labels}
        formatValue={props.formatValue}
        onToggleFindings={() => b.setFindingsOpen(!b.findingsOpen)}
      />
      <RailMessageList
        messages={b.visibleMessages}
        selectedSourceId={b.selectedSourceId}
        suggestedPrompts={b.model.suggestedPrompts ?? []}
        labels={b.labels}
        onSelectSource={onSelectSource}
        onPickPrompt={b.setComposerValue}
      />
      <RailComposer
        value={b.composerValue}
        webSearch={b.webSearch}
        labels={b.labels}
        onChange={b.setComposerValue}
        onToggleWebSearch={() => {
          const next = !b.webSearch;
          b.setWebSearch(next);
          props.onToggleWebSearch?.(next);
        }}
        onSubmit={onSubmit}
      />
    </section>
  );
};

const RailLeftPanes = <TSource,>({
  props,
  b,
  uid,
  onSelectProject,
  onTogglePin,
}: {
  props: AgentChatRailScreenProps<TSource>;
  b: RailWorkspaceBindings;
  uid: string;
  onSelectProject: (projectId: string) => void;
  onTogglePin: (sessionId: string, pinned: boolean) => void;
}) => (
  <>
    <RailIconStrip
      workspaceName={b.model.workspaceName}
      items={b.model.railItems ?? []}
      activeRailId={b.activeRailId}
      sidebarOpen={b.sidebarOpen}
      navAriaLabel={`${b.labels.railNavLabel} (${uid})`}
      labels={b.labels}
      onSelectRail={b.setActiveRailId}
      onToggleSidebar={() => b.setSidebarOpen((prev) => !prev)}
    />
    {b.sidebarOpen && (
      <RailSessionSidebar
        projects={b.model.projects ?? []}
        sessions={b.visibleSessions}
        activeProjectId={b.activeProjectId}
        activeSessionId={b.activeSessionId}
        pinnedOverrides={b.pinnedOverrides}
        searchQuery={b.searchQuery}
        navAriaLabel={`${b.labels.sessionsNavLabel} (${uid})`}
        labels={b.labels}
        formatValue={props.formatValue}
        onSearchChange={b.setSearchQuery}
        onSelectProject={onSelectProject}
        onSelectSession={b.setActiveSessionId}
        onNewSession={() => props.onNewSession?.(b.activeProjectId)}
        onTogglePinSession={onTogglePin}
      />
    )}
  </>
);

const RailWorkspaceLayout = <TSource,>({
  props,
  b,
  uid,
}: {
  props: AgentChatRailScreenProps<TSource>;
  b: RailWorkspaceBindings;
  uid: string;
}) => {
  const h = useRailWorkspaceHandlers(props, b);
  return (
    <>
      <RailLeftPanes
        props={props}
        b={b}
        uid={uid}
        onSelectProject={h.selectProject}
        onTogglePin={h.togglePin}
      />
      <RailCenterColumn
        props={props}
        b={b}
        onSelectSource={h.selectSource}
        onSubmit={h.submitMessage}
      />
      {b.findingsOpen && (
        <RailFindingsPanel
          findings={b.model.findings ?? []}
          sources={b.model.sources ?? []}
          selectedSourceId={b.selectedSourceId}
          panelAriaLabel={`${b.labels.findingsPanelLabel} (${uid})`}
          labels={b.labels}
          formatValue={props.formatValue}
          onSelectSource={h.selectSource}
          onOpenSourceLink={props.onOpenSourceLink}
          onClose={() => b.setFindingsOpen(false)}
        />
      )}
    </>
  );
};

export const AgentChatRailScreen = <TSource = AgentChatRailData,>(
  props: AgentChatRailScreenProps<TSource>,
) => {
  const uid = useId();
  const b = useRailWorkspaceBindings(props);
  const inShell = Boolean(props.shell);
  const domProps = stripRailScreenProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-chat-rail-screen"
      data-in-shell={inShell ? "true" : "false"}
      className={cn(agentChatRailRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={b.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={b.labels}
        className="flex h-full min-h-0 w-full min-w-0"
      >
        <RailWorkspaceLayout props={props} b={b} uid={uid} />
      </DataState>
    </div>
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};
